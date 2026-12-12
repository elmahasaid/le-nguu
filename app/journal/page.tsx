import type { Metadata } from "next";
import { getAllArticles } from "../lib/articles";
import JournalViewer from "./JournalViewer";

export const metadata: Metadata = {
  title: "Journal PDF - Le Nguu",
  robots: { index: false, follow: false },
};

export default function JournalPage() {
  const articles = getAllArticles();

  return (
    <main style={{ padding: "40px", maxWidth: "1000px", margin: "0 auto", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "20px" }}>Générer le journal</h1>
      <p style={{ fontSize: "1.1rem", marginBottom: "30px", color: "#444" }}>
        Choisissez une période : la Une, les articles complets et les classements de football
        seront assemblés dans un seul document PDF.
      </p>
      <JournalViewer articles={articles} />
    </main>
  );
}