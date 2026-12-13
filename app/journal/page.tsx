import type { Metadata } from "next";
import JournalViewer from "./JournalViewer";

export const metadata: Metadata = { title: "Journal PDF - Le Nguu", robots: { index: false, follow: false } };

export default function JournalPage() {
  return (
    <main style={{ padding: "40px", maxWidth: "1000px", margin: "0 auto", fontFamily: "Arial, sans-serif" }}>
      <h1>Générer le journal</h1>
      <p>Choisissez une période : le journal de 16 pages est fabriqué puis téléchargé.</p>
      <JournalViewer />
    </main>
  );
}
