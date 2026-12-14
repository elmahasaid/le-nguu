// Récupère les classements avec le bouton « Télécharger » de la page /football (même design que le site)
import fs from "node:fs";
import { chromium } from "playwright";
import { LEAGUES, ISLANDS, ISLAND_ORDER } from "../app/football/data";

export async function capturer(site: string) {
  const images: string[] = [], manquants: string[] = [];
  // Les divisions sans classement saisi sont ignorées
  const voulues = ISLAND_ORDER.flatMap((ile) => [1, 2, 3].map((n) => ({ ile, n }))).filter(({ ile, n }) => LEAGUES[ile][n - 1]?.table.trim());
  const navigateur = await chromium.launch();
  try {
    const page = await navigateur.newPage({ viewport: { width: 1100, height: 2400 }, deviceScaleFactor: 2 });
    for (const { ile, n } of voulues) {
      const nom = `${ISLANDS[ile].name} D${n}`;
      try {
        await page.goto(`${site}/football`, { waitUntil: "load", timeout: 60000 });
        await page.waitForTimeout(1500);
        const bouton = (texte: string) => page.locator("button:visible, a:visible, [role=tab]:visible").filter({ hasText: texte }).first();
        await bouton(ISLANDS[ile].name).click({ timeout: 15000 });
        await page.waitForTimeout(800);
        await bouton(`Division ${n}`).click({ timeout: 15000 });
        await page.waitForTimeout(1200);
        const [fichier] = await Promise.all([page.waitForEvent("download", { timeout: 25000 }), bouton("Télécharger").click()]);
        const octets = fs.readFileSync(await fichier.path());
        const type = octets[0] === 0x89 ? "png" : octets[0] === 0xff ? "jpeg" : "";
        if (!type) throw new Error("le fichier téléchargé n’est pas une image PNG ou JPEG");
        images.push(`data:image/${type};base64,${octets.toString("base64")}`);
      } catch (err) {
        manquants.push(`${nom} : ${(err as Error).message.split("\n")[0]}`);
      }
    }
  } finally {
    await navigateur.close();
  }
  return { images, manquants };
}
