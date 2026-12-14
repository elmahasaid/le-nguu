import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Article } from "../app/lib/articles";
import { LEAGUES, ISLANDS, ISLAND_ORDER } from "../app/football/data";
import { classementsDivision1 } from "../app/journal/classements";

export type Art = Article & { page?: number; format?: string };
export const e = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const src = (u: string) => (u.startsWith("/") ? pathToFileURL(path.join(process.cwd(), "public", u)).href : u);

const photo = (a: Art, c = "") =>
  `<figure class="${c}"><img src="${e(src(a.image))}"><figcaption>${e(a.legende)}${a.credit ? ` Crédit : ${e(a.credit)}` : ""}</figcaption></figure>`;

export const bloc = (a: Art) => {
  const interview = a.format === "interview", tribune = ["editorial", "tribune"].includes(a.format ?? ""), breve = a.format === "breve";
  return `<article class="art f-${e(a.format)}" data-titre="${e(a.titre)}" data-slug="${e(a.slug)}">
<div class="tete"><div class="sur">${e(a.categorie)}</div><h2>${e(a.titre)}</h2>
${a.soustitre ? `<h3>${e(a.soustitre)}</h3>` : ""}${breve ? "" : `<p class="chapo">${e(a.chapeau)}</p>`}
<div class="sign">${tribune || interview ? "" : "Par "}${e(a.auteur)}${a.fonction ? `, ${e(a.fonction)}` : ""}. ${e(a.dateLabel)}</div>
${breve ? "" : photo(a, "grande")}</div>
<div class="corps">${a.html.replace(/src="\//g, `src="${pathToFileURL(path.join(process.cwd(), "public")).href}/`)}</div></article>`;
};

const table = (t: string, tete: string[], l: unknown[][]) =>
  l.length ? `<div class="tab"><h4>${e(t)}</h4><table><tr>${tete.map((x) => `<th>${e(x)}</th>`).join("")}</tr>${l.map((r) => `<tr>${r.map((x) => `<td>${e(x)}</td>`).join("")}</tr>`).join("")}</table></div>` : "";

export const resultats = () => {
  const matchs = ISLAND_ORDER.map((ile) => {
    const l = LEAGUES[ile][0].matches.split("\n").map((x) => x.split("|").map((c) => c.trim())).filter((c) => c.length >= 5 && !c[0].startsWith("#"));
    const tour = l.find((c) => /\d/.test(c[3]))?.[0];
    return table(`${ISLANDS[ile].name}, ${tour ?? ""}`, ["Domicile", "Score", "Extérieur"], tour ? l.filter((c) => c[0] === tour).map((c) => [c[2], c[3], c[4]]) : []);
  }).join("");
  const cl = classementsDivision1().map((c) => table(`${c.ile}, au ${c.arreteAu}`, ["Équipe", "J", "Diff", "Pts"],
    c.rangs.map((r, i) => [`${i + 1}. ${r.equipe}`, r.mj, r.diff ?? "", r.pts]))).join("");
  return `<div class="trio">${matchs}</div><div class="trio">${cl}</div>`;
};

export const infographie = (i: any) => {
  if (!i?.donnees?.length) return "";
  if (!i.source) throw new Error("Infographie sans source");
  const max = Math.max(...i.donnees.map((d: any) => d.valeur));
  return `<div class="info"><h4>${e(i.titre)}</h4><div class="barres">${i.donnees.map((d: any) => `<div><b>${e(d.valeur)}</b><i style="height:${(100 * d.valeur) / max}px"></i>${e(d.label)}</div>`).join("")}</div><small>Source : ${e(i.source)}</small></div>`;
};

export const services = (d: any) => {
  const tables =
    table("Météo", ["Lieu", "Temps", "Temp."], d.meteo.map((m: any) => [m.lieu, m.temps, m.temperature])) +
    table("Agenda", ["Date", "Événement"], d.agenda.map((a: any) => [a.date, a.titre])) +
    table("Annonces", ["Objet", "Contact"], d.annonces.map((a: any) => [a.objet, a.contact]));
  const pub = d.publicite ? `<div class="pub"><small>Publicité</small><img src="${e(src(d.publicite))}"></div>` : "";
  return (tables ? `<div class="trio">${tables}</div>` : "") + pub;
};

// Page « L'essentiel » : placée par flux.js seulement si nécessaire
export function essentiel(liste: Art[], d: any, date: string) {
  if (liste.length < 2 && !d.chiffres.length && !d.chronologie.length) return "";
  const utile = liste.length >= 6 || d.chiffres.length || d.chronologie.length ? 1 : 0;
  return `<section class="page" data-utile="${utile}"><header><h1>L’essentiel</h1><span>LE NGUU, ${date}, page <b class="num"></b></span></header>
${table("Chiffres clés", ["Chiffre", "Signification", "Source"], d.chiffres.map((c: any) => [c.valeur, c.label, c.source]))}
${table("Chronologie", ["Date", "Fait"], d.chronologie.map((c: any) => [c.date, c.fait]))}
<div class="breves">${liste.slice(0, 8).map((a) => `<div><div class="sur">${e(a.rubrique)}</div><h4>${e(a.titre)}</h4><p>${e(a.chapeau)}</p><b data-ref="${e(a.slug)}"></b></div>`).join("")}</div>
<footer><span>LE NGUU. Le journal des Comores et d’ailleurs</span><b class="num"></b></footer></section>`;
}

export function une(liste: Art[], d: any, date: string) {
  const [p, ...s] = liste;
  return `<section class="page une" data-n="1"><div class="devise">Informer · Éclairer · Rassembler</div>
<div class="manchette"><img class="logo" src="${src("/logo.png")}"><h1>LE NGUU</h1><p>Une information fiable, pour comprendre notre monde</p></div>
<div class="ours"><span>${date}</span><span>Le journal des Comores et d’ailleurs</span><span>${d.numero ? `N° ${e(d.numero)}` : ""} ${e(d.prix)}</span></div>
${p ? `<div class="deux"><div><div class="sur">${e(p.categorie)}</div><h2>${e(p.titre)}</h2><p class="chapo">${e(p.chapeau)}</p>${photo(p, "grande")}<b class="lire" data-ref="${e(p.slug)}"></b></div>
<aside>${s.slice(0, 4).map((a) => `<div><div class="sur">${e(a.rubrique)}</div><h4>${e(a.titre)}</h4><b class="lire" data-ref="${e(a.slug)}"></b></div>`).join("")}</aside></div>` : ""}</section>`;
}

export const CSS = `@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:9.5pt/11.5pt 'Source Serif 4',serif;color:#242424}
.page{width:210mm;height:297mm;padding:9mm 10mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;gap:3mm;background:#fff}
h1,h2,h4{font-family:'Libre Baskerville',serif;font-weight:700}h3,.chapo{font:500 13pt/15pt 'Cormorant Garamond',serif}
header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2.5pt solid #103F31;color:#103F31}header h1{font-size:16pt;line-height:24pt}
header span,footer,.sign,.sur,figcaption,.renvoi,.lire,table,small,.ours,.breves b,.barres{font:7.5pt/10pt Inter,sans-serif;color:#555}
footer{display:flex;justify-content:space-between;border-top:.5pt solid #E2E2E2;padding-top:1.5mm;margin-top:auto}
.sur{color:#198C43;font-weight:600}h2{font-size:22pt;line-height:26pt;margin:1mm 0}h4{font-size:10.5pt;line-height:14pt}
.zone{flex:1;min-height:0;display:flex;flex-direction:column;gap:4mm;overflow:hidden}
.art{flex:none;display:flex;flex-direction:column;gap:1.5mm;border-top:.5pt solid #E2E2E2;padding-top:1.5mm}.sign{margin:1mm 0}
.corps{column-count:3;column-gap:4mm;column-rule:.5pt solid #E2E2E2;overflow:hidden;text-align:justify;hyphens:auto}
.corps p,.corps ul,.corps ol,.corps blockquote{margin-bottom:2mm}.corps ul,.corps ol{padding-left:4mm}.corps h2,.corps h3{font:700 10pt/12pt 'Libre Baskerville',serif;margin:1mm 0;break-after:avoid}
.corps img{max-width:100%;max-height:40mm}.corps blockquote{border-left:1.5pt solid #103F31;padding-left:2mm;font-style:italic}
.f-editorial,.f-tribune{background:#F8F7F3;padding:2mm}.f-interview .corps h3{color:#103F31}
figure img{display:block;margin:0 auto;max-width:100%}.grande img{max-height:105mm}.une figure img{width:100%;object-fit:cover;object-position:top}
.renvoi{text-align:right;font-weight:600;color:#103F31}
.trio{display:flex;gap:4mm}.trio .tab{flex:1;min-width:0}table{width:100%;border-collapse:collapse;color:#242424}th{background:#103F31;color:#fff;text-align:left}td,th{padding:.4mm 1mm;border-bottom:.5pt solid #E2E2E2}
.breves{columns:2;column-gap:6mm}.breves>div{break-inside:avoid;border-bottom:.5pt solid #E2E2E2;padding:2mm 0}
.zone>.trio,.info,.pub{flex:none}.une .grande img{max-height:none}
.classement{flex:none}.classement h4{display:flex;justify-content:space-between;align-items:center;padding:1mm 2mm}.classement h4 small{color:inherit}
.classement table{font-size:8pt;line-height:9pt}.classement th{background:#242424;text-align:center;padding:.5mm}.classement td{text-align:center;height:4.4mm;padding:0 .5mm}
.classement .club{text-align:left;width:46%;white-space:nowrap}.club img,.club i{display:inline-block;width:3.6mm;height:3.6mm;object-fit:contain;vertical-align:middle;margin-right:1.5mm}.club i{border-radius:50%;background:#103F31;color:#fff;font:600 4.5pt/3.6mm Inter,sans-serif;text-align:center}
.legende{display:flex;flex-wrap:wrap;gap:3mm;margin-top:1mm;font:7pt Inter,sans-serif;color:#555}.legende i{display:inline-block;width:2.5mm;height:2.5mm;margin-right:1mm}
.info,.pub{background:#F8F7F3;padding:3mm}.barres{display:flex;align-items:flex-end;gap:3mm}.barres div{flex:1;text-align:center}.barres i{display:block;background:#198C43}.pub img{max-width:100%;max-height:60mm}
.devise{background:#103F31;color:#fff;padding:1mm 2mm;font:8pt Inter,sans-serif}.manchette{display:flex;align-items:center;gap:4mm}.logo{width:24mm;height:15mm;object-fit:contain}.manchette h1{flex:1;text-align:center;font-size:48pt;line-height:52pt;color:#103F31;white-space:nowrap}.manchette p{width:30mm;font-style:italic}
.ours{display:flex;justify-content:space-between;border-top:2pt double #103F31;border-bottom:.5pt solid #103F31;padding:1mm 0}
.deux{display:flex;gap:5mm}.deux>div{flex:3}.deux aside{flex:1}.une h2{font-size:28pt;line-height:33pt}.deux{flex:1;min-height:0}.deux>div{display:flex;flex-direction:column;gap:2mm}.une .grande{flex:1;min-height:0;display:flex;flex-direction:column}.une .grande img{flex:1 1 0;height:auto;min-height:0}.une figcaption{flex:none}aside>div{border-bottom:.5pt solid #E2E2E2;padding:3mm 0}`;
