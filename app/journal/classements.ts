// app/journal/classements.ts : lit les classements dans data.ts (remplace capture.ts)
import { LEAGUES, ISLANDS, ISLAND_ORDER, type Division } from "../football/data";

export type Rang = { equipe: string; mj: number; pts: number; diff: number | null };

const nombre = (v?: string) => (v && v !== "-" ? Number(v) : null);

export function lireClassement(d: Division): Rang[] {
  const rangs = d.table
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const c = l.split(/\||\t/).map((x) => x.trim());
      const [bm, be] = [nombre(c[5]), nombre(c[6])];
      const connus = bm !== null && be !== null;
      // Sans BM/BE : colonne 8 = points, colonne 9 = différence
      const pts = nombre(c[7]) ?? 3 * Number(c[2]) + Number(c[3]);
      const diff = connus ? bm - be : nombre(c[8]);
      if (!c[0] || Number.isNaN(pts) || Number.isNaN(Number(c[1])))
        throw new Error(`Ligne de classement illisible : ${l}`);
      return { equipe: c[0], mj: Number(c[1]), pts, diff, bm: bm ?? 0 };
    });
  if (d.autoSort)
    rangs.sort((a, b) => b.pts - a.pts || (b.diff ?? 0) - (a.diff ?? 0) || b.bm - a.bm);
  return rangs.map(({ bm, ...r }) => r);
}

export const classementsDivision1 = () =>
  ISLAND_ORDER.map((ile) => {
    const d = LEAGUES[ile][0];
    return { ile: ISLANDS[ile].name, phase: d.phase, arreteAu: d.updated, rangs: lireClassement(d) };
  });
