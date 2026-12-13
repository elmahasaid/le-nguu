import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Liste from "./Liste";

export const metadata: Metadata = { title: "Le journal en PDF - Le Nguu" };
export const dynamic = "force-static";

function listerEditions() {
  const dossier = path.join(process.cwd(), "public", "editions");
  if (!fs.existsSync(dossier)) return [];
  return fs
    .readdirSync(dossier)
    .flatMap((fichier) => {
      const date = fichier.match(/^le-nguu-(\d{4}-\d{2}-\d{2})\.pdf$/)?.[1];
      return date ? [{ fichier, date }] : [];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export default function EditionsPage() {
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 24 }}>
      <h1 style={{ color: "#103F31" }}>Le journal en PDF</h1>
      <Liste editions={listerEditions()} />
    </main>
  );
}
