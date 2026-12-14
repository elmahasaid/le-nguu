// Lance le générateur et renvoie le PDF. Fonctionne sur l'ordinateur de la rédaction (npm run dev).
import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production")
    return new Response("La génération fonctionne uniquement en local (npm run dev).", { status: 403 });
  const q = new URL(req.url).searchParams;
  const debut = q.get("debut") ?? "", fin = q.get("fin") ?? "";
  if (![debut, fin].every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) || debut > fin)
    return new Response("Dates invalides.", { status: 400 });
  try {
    await promisify(execFile)(process.execPath, ["node_modules/tsx/dist/cli.mjs", "journal/generer.ts", fin, debut], { timeout: 280000, env: { ...process.env, SITE_URL: new URL(req.url).origin } });
  } catch (e) {
    return new Response(`Génération impossible : ${(e as { stderr?: string }).stderr || (e as Error).message}`, { status: 500 });
  }
  const base = `journal/sortie/le-nguu-${fin}`;
  const rapport = fs.readFileSync(`${base}-rapport.txt`, "utf8");
  const final = fs.existsSync(`${base}.pdf`);
  const impression = q.get("type") === "impression";
  if (impression && !final) return new Response(`PDF d’impression non produit.\n${rapport}`, { status: 409 });
  const fichier = impression ? `${base}-impression-A3.pdf` : final ? `${base}.pdf` : `${base}-BROUILLON.pdf`;
  return new Response(new Uint8Array(fs.readFileSync(fichier)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fichier.split("/").pop()}"`,
      "X-Nom": fichier.split("/").pop()!,
      "X-Rapport": encodeURIComponent(rapport.slice(0, 2000)),
    },
  });
}
