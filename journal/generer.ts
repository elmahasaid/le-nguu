// Fabrique le journal. Utilisé par la page /journal (en local et sur Vercel) et par journal/cli.ts
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import { getAllArticles } from "../app/lib/articles";
import { pagesClassements } from "./classements-page";
import { RUBRIQUES } from "./chemin-de-fer";
import { CSS, bloc, essentiel, une, infographie, services, e, type Art } from "./gabarits";

// Polices installées dans le projet (paquets @fontsource) : pas besoin d'internet
const POLICES = ["libre-baskerville/700", "cormorant-garamond/500", "source-serif-4/400", "source-serif-4/700", "source-serif-4/400-italic", "inter/400", "inter/600"]
  .map((p) => `<link rel="stylesheet" href="${pathToFileURL(path.resolve("node_modules/@fontsource", `${p}.css`)).href}">`).join("");
const norme = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Réduit photos et logos avant de les mettre dans le PDF (sinon il pèse des dizaines de Mo)
async function alleger(html: string) {
  // sharp est facultatif : sans lui, les images sont intégrées telles quelles (PDF plus lourd)
  const sharp = await import("sharp").then((m) => m.default).catch(() => null);
  if (!sharp) return html;
  const urls = [...new Set([...html.matchAll(/src="(file:[^"]+)"/g)].map((m) => m[1]))];
  for (const url of urls) {
    try {
      const fichier = fileURLToPath(url.replace(/&amp;/g, "&"));
      const logo = /[\\/](clubs[\\/]|logo\.)/.test(fichier);
      const image = sharp(fichier).rotate().resize({ width: logo ? 240 : 1600, height: logo ? 240 : 1600, fit: "inside", withoutEnlargement: true });
      const octets = await (logo ? image.png() : image.flatten({ background: "#ffffff" }).jpeg({ quality: 80 })).toBuffer();
      html = html.split(`src="${url}"`).join(`src="data:image/${logo ? "png" : "jpeg"};base64,${octets.toString("base64")}"`);
    } catch {
      // Fichier absent ou illisible : laissé tel quel, le rapport le signalera
    }
  }
  return html;
}

async function lancer() {
  if (!process.env.VERCEL) return chromium.launch();
  const serveur = (await import("@sparticuz/chromium")).default;
  return chromium.launch({ executablePath: await serveur.executablePath(), args: serveur.args, headless: true });
}

export async function generer(fin: string, debutChoisi?: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fin ?? "")) throw new Error("Date attendue : AAAA-MM-JJ");
  const debut = debutChoisi ?? new Date(Date.parse(fin) - 6 * 864e5).toISOString().slice(0, 10);
  const date = new Date(fin).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const data = JSON.parse(fs.readFileSync("journal/edition.json", "utf8"));

  const articles: Art[] = getAllArticles()
    .filter((a) => a.date.slice(0, 10) >= debut && a.date.slice(0, 10) <= fin)
    .map((a) => {
      const m = matter(fs.readFileSync(path.join("content", "articles", `${a.slug}.md`), "utf8")).data;
      return { ...a, format: m.format ? norme(String(m.format)) : undefined };
    });

  if (!articles.length) throw new Error(`Aucun article entre le ${debut} et le ${fin}.`);
  const erreurs: string[] = [];
  const avis: string[] = [];
  const tries = [...articles].sort((x, y) => Number(y.une) - Number(x.une) || y.date.localeCompare(x.date));

  // Une page par rubrique qui a du contenu ; rien n'est perdu si la rubrique est inconnue
  const rubriqueDe = (a: Art) => {
    let cle = norme(a.rubriqueSlug);
    if (cle.includes("culture") && cle.includes("sport")) cle = /sport|foot|basket/.test(norme(a.categorie)) ? "sport" : "culture";
    return RUBRIQUES.find((r) => r.cles.some((c) => cle.includes(c)))?.titre ?? "Autres actualités";
  };
  const sources = [...RUBRIQUES.map((r) => r.titre), "Autres actualités"].map((titre) => {
    let contenu = tries.filter((a) => rubriqueDe(a) === titre).map(bloc).join("");
    if (titre === "Économie") contenu += infographie(data.infographie);
    if (titre.startsWith("Magazine")) contenu += services(data);
    return contenu ? `<div data-titre="${e(titre)}">${contenu}</div>` : "";
  }).join("");
  const corps = `<main>${une(tries, data, date)}</main><template id="essentiel">${essentiel(tries.slice(1), data, date)}</template><div id="sources" style="display:none">${sources}${pagesClassements()}</div>`;

  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), "journal-"));
  const html = path.join(dossier, "edition.html");
  fs.writeFileSync(html, await alleger(`<!doctype html><html lang="fr"><head><meta charset="utf-8">${POLICES}<style>${CSS}</style></head><body>${corps}</body></html>`));

  const navigateur = await lancer();
  let brut: Buffer;
  let finales = 0; // nombre de pages de classement, gardées à la fin du livret
  try {
    const page = await navigateur.newPage();
    await page.emulateMedia({ media: "print" });
    await page.goto(pathToFileURL(html).href, { waitUntil: "networkidle" });
    const manquantes = await page.evaluate(`Promise.all(["700 12px 'Libre Baskerville'","500 12px 'Cormorant Garamond'","12px 'Source Serif 4'","12px Inter"].map(f=>document.fonts.load(f).then(r=>r.length?null:f))).then(l=>l.filter(Boolean))`) as string[];
    if (manquantes.length) throw new Error(`Polices non chargées : ${manquantes.join(", ")}`);
    await page.evaluate("document.fonts.ready");
    await page.addScriptTag({ path: path.join(process.cwd(), "journal", "flux.js") });
    const bilan = (await page.evaluate(`composer(${JSON.stringify(date)})`)) as { erreurs: string[]; avis: string[]; classements: number };
    finales = bilan.classements;
    erreurs.push(...bilan.erreurs);
    avis.push(...bilan.avis);
    brut = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  } finally {
    await navigateur.close();
  }

  const doc = await PDFDocument.load(brut);
  const total = doc.getPageCount();
  if (total % 4) avis.push(`${total} pages : ${4 - (total % 4)} page(s) blanche(s) ajoutée(s) au livret d’impression (multiple de 4 obligatoire).`);
  doc.setTitle(`LE NGUU, ${date}`);
  doc.setAuthor("LE NGUU");
  doc.setSubject("Le journal des Comores et d’ailleurs");
  const numerique = await doc.save();
  let impression: Uint8Array | undefined;

  // Imposition en livret (A3 paysage, retournement sur le bord court)
  if (!erreurs.length) {
    const livret = await PDFDocument.create();
    const a4 = await livret.embedPdf(numerique, Array.from({ length: total }, (_, i) => i));
    const n = Math.ceil(total / 4) * 4;
    for (let i = 0; i < n / 4; i++) {
      for (const paire of [[n - 2 * i, 2 * i + 1], [2 * i + 2, n - 1 - 2 * i]]) {
        const feuille = livret.addPage([1190.55, 841.89]);
        // Les pages blanches éventuelles se placent avant les classements, qui restent à la fin
        paire.map((p) => (p <= total - finales ? p : p > n - finales ? p - (n - total) : 0)).forEach((p, c) => p && feuille.drawPage(a4[p - 1], { x: c * 595.275, y: 0, width: 595.275, height: 841.89 }));
      }
    }
    impression = await livret.save();
  }
  fs.rmSync(dossier, { recursive: true, force: true });
  const rapport = [...erreurs.map((x) => `BLOQUANT : ${x}`), ...avis.map((x) => `À vérifier : ${x}`)].join("\n") || "Aucune anomalie détectée.";
  return { numerique, impression, rapport, nom: `le-nguu-${fin}${erreurs.length ? "-BROUILLON" : ""}` };
}

// Mode ligne de commande, comme avant : npx tsx journal/generer.ts 2026-12-13 [date de début]
if (/journal[\\/]generer\.ts$/.test(process.argv[1] ?? "")) {
  generer(process.argv[2], process.argv[3])
    .then((j) => {
      const base = `journal/sortie/le-nguu-${process.argv[2]}`;
      fs.mkdirSync("journal/sortie", { recursive: true });
      for (const f of [".pdf", "-BROUILLON.pdf", "-impression-A3.pdf"]) fs.rmSync(base + f, { force: true });
      fs.writeFileSync(`journal/sortie/${j.nom}.pdf`, j.numerique);
      fs.writeFileSync(`${base}-rapport.txt`, j.rapport);
      if (j.impression) fs.writeFileSync(`${base}-impression-A3.pdf`, j.impression);
      console.log(j.nom.endsWith("BROUILLON") ? `BROUILLON :\n${j.rapport}` : `Édition prête.\n${j.rapport}`);
    })
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
