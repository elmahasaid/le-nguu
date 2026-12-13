// Copie les éditions terminées dans public/editions (les brouillons sont ignorés)
import fs from "node:fs";

const source = "journal/sortie";
const cible = "public/editions";

const editions = fs.existsSync(source)
  ? fs.readdirSync(source).filter((f) => /^le-nguu-\d{4}-\d{2}-\d{2}\.pdf$/.test(f))
  : [];

if (editions.length === 0) {
  console.log("Aucune édition terminée dans journal/sortie.");
} else {
  fs.mkdirSync(cible, { recursive: true });
  for (const fichier of editions) {
    fs.copyFileSync(`${source}/${fichier}`, `${cible}/${fichier}`);
    console.log(`Publié : ${cible}/${fichier}`);
  }
}
