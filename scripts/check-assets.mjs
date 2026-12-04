#!/usr/bin/env node
// scripts/check-assets.mjs
// ---------------------------------------------------------------------
// Vérifie que TOUTES les images utilisées par le site seront bien présentes en ligne (Vercel) :
//   logos des clubs de football  (public/clubs/)
//   logos des clubs de basket    (public/clubs-basket/)
//   logos des ligues             (public/ligues/)
//   images des articles          (champ « image: » de content/articles/*.md)
//   images écrites en dur dans le code (src="/...")
//
// Pourquoi : en local sous Windows tout fonctionne même si une image n'est pas envoyée à git ou si
// son nom n'a pas les bonnes majuscules. En ligne (Linux), l'image est alors introuvable.
//
// Utilisation (depuis le dossier du projet) :
//   node scripts/check-assets.mjs          → affiche le diagnostic
//   node scripts/check-assets.mjs --fix    → renomme automatiquement les fichiers mal nommés
// ---------------------------------------------------------------------
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const FIX = process.argv.includes("--fix");
const APP = fs.existsSync(path.join(ROOT, "app")) ? path.join(ROOT, "app") : path.join(ROOT, "src", "app");

export const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ===================================================================
   1. Liste des fichiers attendus
   =================================================================== */

/** Noms de clubs lus dans un fichier data.ts (classements et matchs) */
export function namesFromData(file) {
  const names = new Set();
  if (!fs.existsSync(file)) return names;
  for (const raw of fs.readFileSync(file, "utf8").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("//") || line.startsWith("#") || !line.includes("|")) continue;
    const p = line.split("|").map((s) => s.trim());
    if (p.length < 5) continue;
    if (/^\d+$/.test(p[1]) && p[0]) names.add(p[0]); // ligne de classement : Équipe | MJ | …
    else if (/^(-|\d+\s*-\s*\d+)$/.test(p[3])) {
      // ligne de match : Tour | Date | Domicile | Score | Extérieur
      if (p[2]) names.add(p[2]);
      if (p[4]) names.add(p[4]);
    }
  }
  return names;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function expectedAssets() {
  /** @type {Map<string, string>} chemin relatif à public/ -> origine */
  const map = new Map();
  const add = (rel, why) => { if (!map.has(rel)) map.set(rel, why); };

  for (const n of namesFromData(path.join(APP, "football", "data.ts"))) add(`clubs/${slugify(n)}.png`, `logo football « ${n} »`);
  for (const n of namesFromData(path.join(APP, "basket", "data.ts"))) add(`clubs-basket/${slugify(n)}.png`, `logo basket « ${n} »`);
  for (const k of ["ngazidja", "ndzuani", "mwali"]) add(`ligues/${k}.png`, `logo de la ligue de ${k}`);

  // images des articles
  const dir = path.join(ROOT, "content", "articles");
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md") && !x.startsWith("_"))) {
      const m = fs.readFileSync(path.join(dir, f), "utf8").match(/^image:\s*["']?([^"'\n]+?)["']?\s*$/m);
      if (m && m[1].startsWith("/")) add(m[1].slice(1), `image de l'article ${f}`);
    }
  }

  // images écrites en dur dans le code
  for (const f of walk(APP).filter((x) => /\.(tsx|ts)$/.test(x))) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/src=["'](\/[^"'$`{}]+\.(?:png|jpe?g|webp|svg|gif|ico))["']/gi)) {
      add(m[1].slice(1), `image du code (${path.relative(ROOT, f).replace(/\\/g, "/")})`);
    }
  }
  return map;
}

/* ===================================================================
   2. Le fichier existe-t-il avec EXACTEMENT ce nom (majuscules comprises) ?
   =================================================================== */

function listDir(dir) {
  try { return fs.readdirSync(dir); } catch { return null; }
}

/** status : ok | case (mêmes lettres, autres majuscules) | name (autre écriture du nom) | ext | missing */
export function resolveAsset(rel) {
  const segs = rel.split("/");
  let cur = PUBLIC;
  const actual = [];
  let caseIssue = false;

  for (let i = 0; i < segs.length; i++) {
    const names = listDir(cur);
    if (!names) return { status: "missing" };
    const want = segs[i];
    if (names.includes(want)) { actual.push(want); cur = path.join(cur, want); continue; }

    const ci = names.find((n) => n.toLowerCase() === want.toLowerCase());
    if (ci) { actual.push(ci); cur = path.join(cur, ci); caseIssue = true; continue; }

    if (i === segs.length - 1) {
      // dernier segment : on cherche une autre écriture du même nom (espaces, _, accents…) ou un autre format
      const wantBase = slugify(want.replace(/\.[^.]+$/, ""));
      const wantExt = path.extname(want).toLowerCase();
      const similar = names.filter((n) => slugify(n.replace(/\.[^.]+$/, "")) === wantBase);
      const sameExt = similar.find((n) => path.extname(n).toLowerCase() === wantExt);
      if (sameExt) return { status: "name", actual: [...actual, sameExt].join("/") };
      if (similar.length) return { status: "ext", actual: [...actual, similar[0]].join("/") };
    }
    return { status: "missing" };
  }
  return { status: caseIssue ? "case" : "ok", actual: actual.join("/") };
}

/** Renomme (en passant par un nom temporaire pour les changements de majuscules seulement) */
function renameSafe(fromRel, toRel) {
  const from = path.join(PUBLIC, fromRel);
  const to = path.join(PUBLIC, toRel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const tmp = `${from}.tmp-rename`;
  fs.renameSync(from, tmp);
  fs.renameSync(tmp, to);
}

/* ===================================================================
   3. Le fichier est-il bien suivi par git (donc envoyé à Vercel) ?
   =================================================================== */

function gitInfo() {
  try {
    const out = execFileSync("git", ["ls-files", "-z", "--", "public"], { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
    return new Set(out.split("\0").filter(Boolean));
  } catch {
    return null; // git absent ou dossier hors dépôt
  }
}
function isIgnored(p) {
  try {
    execFileSync("git", ["check-ignore", "-q", "--", p], { cwd: ROOT, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/* ===================================================================
   4. Diagnostic
   =================================================================== */

export function main() {
  if (!fs.existsSync(PUBLIC)) {
    console.error("Dossier public/ introuvable : lancez la commande depuis le dossier du projet.");
    return 1;
  }
  const expected = expectedAssets();
  const problems = [];
  const gitAdd = [];
  const gitFixCase = []; // [ancien nom suivi par git, nouveau nom]
  let ok = 0;
  let fixed = 0;

  const tracked = gitInfo();
  const trackedLower = new Map();
  if (tracked) for (const t of tracked) trackedLower.set(t.toLowerCase(), t);

  for (const [rel, why] of [...expected].sort()) {
    let r = resolveAsset(rel);

    // réparation automatique des noms
    if (FIX && (r.status === "case" || r.status === "name")) {
      renameSafe(r.actual, rel);
      fixed++;
      r = resolveAsset(rel);
    }

    if (r.status === "missing") {
      problems.push({ rel, why, kind: "missing", msg: "Fichier introuvable dans public/. Ajoutez-le avec exactement ce nom." });
      continue;
    }
    if (r.status === "case") {
      problems.push({ rel, why, kind: "case", msg: `Le fichier s'appelle « ${r.actual} » : les majuscules ne correspondent pas. Il faut « ${rel} » (tout en minuscules). Ça marche sous Windows mais PAS en ligne.` });
      continue;
    }
    if (r.status === "name") {
      problems.push({ rel, why, kind: "name", msg: `Le fichier s'appelle « ${r.actual} » : il faut « ${rel} » (minuscules, tirets à la place des espaces et des accents).` });
      continue;
    }
    if (r.status === "ext") {
      problems.push({ rel, why, kind: "ext", msg: `Le fichier existe en autre format (« ${r.actual} ») : le site attend un .png. Convertissez-le en PNG.` });
      continue;
    }

    // le fichier existe avec le bon nom : est-il envoyé à git ?
    const gitPath = `public/${rel}`;
    if (tracked) {
      if (!tracked.has(gitPath)) {
        const old = trackedLower.get(gitPath.toLowerCase());
        if (old) {
          problems.push({ rel, why, kind: "gitcase", msg: `git a gardé l'ancien nom « ${old} » (changement de majuscules non pris en compte). En ligne, le fichier est donc introuvable.` });
          gitFixCase.push([old, gitPath]);
        } else if (isIgnored(gitPath)) {
          problems.push({ rel, why, kind: "ignored", msg: "Fichier ignoré par git (règle dans .gitignore) : il n'est jamais envoyé en ligne." });
          gitAdd.push(gitPath);
        } else {
          problems.push({ rel, why, kind: "untracked", msg: "Présent sur votre ordinateur mais PAS envoyé à git : il sera absent en ligne." });
          gitAdd.push(gitPath);
        }
        continue;
      }
    }
    const size = fs.statSync(path.join(PUBLIC, rel)).size;
    if (size > 400 * 1024) {
      problems.push({ rel, why, kind: "heavy", msg: `Fichier lourd (${Math.round(size / 1024)} Ko) : redimensionnez-le (256 px suffisent pour un logo).`, soft: true });
    }
    ok++;
  }

  // ----- affichage -----
  const hard = problems.filter((p) => !p.soft);
  console.log(`\nContrôle des images : ${expected.size} fichiers attendus, ${ok} sont bons.`);
  if (!tracked) console.log("(git n'a pas pu être interrogé : le contrôle « envoyé à git » est ignoré)");
  if (fixed) console.log(`${fixed} fichier(s) renommé(s) automatiquement.`);

  if (problems.length === 0) {
    console.log("\n✓ Tout est en ordre.\n");
    return 0;
  }

  const labels = {
    missing: "INTROUVABLES", case: "MAJUSCULES INCORRECTES", name: "NOM INCORRECT", ext: "MAUVAIS FORMAT",
    untracked: "NON ENVOYÉS À GIT", ignored: "IGNORÉS PAR GIT", gitcase: "ANCIEN NOM DANS GIT", heavy: "TROP LOURDS",
  };
  for (const kind of Object.keys(labels)) {
    const list = problems.filter((p) => p.kind === kind);
    if (!list.length) continue;
    console.log(`\n✗ ${labels[kind]} (${list.length})`);
    for (const p of list) console.log(`   • public/${p.rel}   [${p.why}]\n       ${p.msg}`);
  }

  console.log("\n--------------------------------------------------");
  if (hard.some((p) => p.kind === "case" || p.kind === "name")) {
    console.log("Renommer automatiquement les fichiers mal nommés :\n   node scripts/check-assets.mjs --fix");
  }
  if (gitFixCase.length) {
    console.log("\nCorriger le nom gardé par git :");
    for (const [old, now] of gitFixCase) console.log(`   git rm --cached "${old}"\n   git add "${now}"`);
  }
  if (gitAdd.length) {
    console.log("\nEnvoyer les fichiers manquants à git :");
    const uniq = [...new Set(gitAdd)];
    console.log("   git add -f " + uniq.map((x) => `"${x}"`).join(" "));
  }
  if (hard.length) {
    console.log('\nPuis enregistrer et publier :\n   git commit -m "Correction des images"\n   git push\n');
  }
  return hard.length ? 1 : 0;
}

import { pathToFileURL } from "node:url";
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main());
}
