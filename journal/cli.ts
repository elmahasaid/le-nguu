// Usage : npx tsx journal/cli.ts 2026-12-13 [date de début]
import fs from "node:fs";
import { generer } from "./generer";

generer(process.argv[2], process.argv[3]).then((j) => {
  fs.mkdirSync("journal/sortie", { recursive: true });
  fs.writeFileSync(`journal/sortie/${j.nom}.pdf`, j.numerique);
  if (j.impression) fs.writeFileSync(`journal/sortie/${j.nom}-impression-A3.pdf`, j.impression);
  console.log(j.rapport);
}).catch((e) => { console.error(e.message); process.exit(1); });
