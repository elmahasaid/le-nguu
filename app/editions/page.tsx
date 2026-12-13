import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Le journal en PDF - Le Nguu" };
export const dynamic = "force-static";

function listerEditions() {
  const dossier = path.join(process.cwd(), "public", "editions");
  if (!fs.existsSync(dossier)) return [];
  return fs
    .readdirSync(dossier)
    .filter((f) => f.endsWith(".pdf"))
    .sort()
    .reverse()
    .map((fichier) => {
      const date = fichier.match(/\d{4}-\d{2}-\d{2}/)?.[0];
      return {
        fichier,
        titre: date
          ? new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { dateStyle: "full", timeZone: "UTC" })
          : fichier,
      };
    });
}

export default function EditionsPage() {
  const editions = listerEditions();

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 24 }}>
      <h1 style={{ color: "#103F31" }}>Le journal en PDF</h1>
      {editions.length === 0 && <p>Aucune édition publiée pour le moment.</p>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {editions.map(({ fichier, titre }) => (
          <li key={fichier} style={{ borderBottom: "1px solid #E2E2E2", padding: "14px 0" }}>
            <a href={`/editions/${fichier}`} download style={{ color: "#103F31", fontWeight: 700 }}>
              Télécharger l’édition du {titre}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
