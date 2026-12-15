// Pages de classement construites depuis app/football/data.ts : mêmes chiffres, couleurs, zones et logos que le site
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { LEAGUES, ISLANDS, ISLAND_ORDER, SEASON } from "../app/football/data";
import { lireClassement } from "../app/journal/classements";
import { e } from "./gabarits";

const ZONES = { up: "#cdebd4", up2: "#e8f6ea", info: "#dcecfb", mid: "#ffe3c2", down: "#f2c4c4" };

function logo(club: string) {
  const nom = club.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const f = ["png", "jpg", "jpeg", "webp", "svg"].map((x) => path.resolve("public/clubs", `${nom}.${x}`)).find((x) => fs.existsSync(x));
  return f ? `<img src="${pathToFileURL(f).href}">` : `<i>${e(club.split(" ").map((m) => m[0]).join("").slice(0, 2))}</i>`;
}

// Une « rubrique » par division ; les divisions vides sont ignorées.
// Une division peut avoir plusieurs poules : chaque poule est une entrée de LEAGUES[île] ; le numéro vient du libellé (« Division 3 »)
export const pagesClassements = () => {
  const pages = new Map<number, string>();
  for (const ile of ISLAND_ORDER) {
    let dernier = 0;
    LEAGUES[ile].forEach((d, index) => {
      if (!d.table.trim()) return;
      const poule = /poule\s*([a-z0-9]+)/i.exec(`${d.label ?? ""} ${d.phase ?? ""}`)?.[1]?.toUpperCase();
      const numero = /division\s*(\d+)/i.exec(d.label ?? "")?.[1];
      const n = numero ? Number(numero) : poule && dernier ? dernier : index + 1;
      dernier = n;
      pages.set(n, (pages.get(n) ?? "") + tableau(ile, d, poule));
    });
  }
  return [...pages.keys()].sort((a, b) => a - b).map((n) => `<div data-titre="Division ${n}, saison ${e(SEASON)}">${pages.get(n)}</div>`).join("");
};

function tableau(ile: (typeof ISLAND_ORDER)[number], d: (typeof LEAGUES)[typeof ile][number], poule?: string) {
  const brut = new Map(d.table.split("\n").map((l) => l.split(/\||\t/).map((x) => x.trim())).map((c) => [c[0], c]));
  const rangs = lireClassement(d);
  const buts = rangs.some((r) => !["", "-", undefined].includes(brut.get(r.equipe)?.[5]));
  const diff = rangs.some((r) => r.diff !== null);
  const cols = ["MJ", "V", "N", "D", ...(buts ? ["BM", "BE"] : []), ...(diff ? ["Diff"] : []), "Pts"];
  const lignes = rangs.map((r, i) => {
    const c = brut.get(r.equipe) ?? [];
    const z = d.zones.find((z) => i + 1 >= z.from && i + 1 <= (z.to ?? z.from));
    const v = [r.mj, c[2], c[3], c[4], ...(buts ? [c[5], c[6]] : []), ...(diff ? [r.diff === null ? "-" : r.diff > 0 ? `+${r.diff}` : r.diff] : [])];
    return `<tr style="background:${z ? ZONES[z.type] : "transparent"}"><td>${i + 1}</td><td class="club">${logo(r.equipe)}${e(r.equipe)}</td>${v.map((x) => `<td>${e(x)}</td>`).join("")}<td><b>${r.pts}</b></td></tr>`;
  }).join("");
  const t = ISLANDS[ile];
  const nom = `${t.name}${poule ? ` · Poule ${poule}` : ""}`;
  const phase = (d.phase ?? "").replace(/poule\s*[a-z0-9]+\s*[·,;:-]?\s*/i, "");
  return `<div class="classement"><h4 style="background:${t.color};color:${t.on}"><span>${e(nom)}</span><small>${e(phase)}${d.updated ? `, au ${e(d.updated)}` : ""}</small></h4>
<table><tr><th>#</th><th class="club">Équipe</th>${cols.map((x) => `<th>${x}</th>`).join("")}</tr>${lignes}</table>
<div class="legende">${d.zones.map((z) => `<span><i style="background:${ZONES[z.type]}"></i>${e(z.label)}</span>`).join("")}</div></div>`;
}
