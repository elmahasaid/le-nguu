"use client";

import { useState, useMemo } from "react";
import { pdf } from "@react-pdf/renderer";
import type { Article } from "../lib/articles";
import MyDocument from "./MyDocument";
import { capturerClassements, preparerImage } from "./capture";

const champ = { padding: "10px", borderRadius: "6px", border: "1px solid #ccc" };
const etiquette = { display: "flex", flexDirection: "column" as const, gap: "5px", fontWeight: "bold" };
const enFrancais = (date: string) => date.split("-").reverse().join("/");

// Remplace l'adresse de la photo par une version JPEG prête pour le PDF
const avecPhoto = async (article: Article): Promise<Article> => ({
  ...article,
  image: article.image
    ? (await preparerImage(new URL(article.image, window.location.origin).href)) ?? ""
    : "",
});

export default function JournalViewer({ articles }: { articles: Article[] }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [etape, setEtape] = useState("");
  const [erreur, setErreur] = useState("");

  const filteredArticles = useMemo(() => {
    if (!startDate || !endDate) return [];
    const start = new Date(startDate).getTime();
    const endOfDay = new Date(endDate).getTime() + 86400000;
    return articles.filter((article) => {
      const date = new Date(article.date).getTime();
      return date >= start && date < endOfDay;
    });
  }, [articles, startDate, endDate]);

  const desactive = filteredArticles.length === 0 || etape !== "";

  const handleDownload = async () => {
    setErreur("");
    try {
      setEtape("Préparation des photos...");
      // La Une : les 4 premiers articles parus à la date de fin
      const limite = new Date(endDate).getTime() + 86400000;
      const une = await Promise.all(
        articles.filter((a) => new Date(a.date).getTime() < limite).slice(0, 4).map(avecPhoto)
      );
      const contenu = await Promise.all(filteredArticles.map(avecPhoto));
      const logo = await preparerImage(new URL("/logo.png", window.location.origin).href, 400);

      setEtape("Récupération des classements...");
      const { images, manquants } = await capturerClassements();

      setEtape("Création du PDF...");
      const blob = await pdf(
        <MyDocument
          une={une}
          articles={contenu}
          logo={logo}
          classements={images}
          startDate={enFrancais(startDate)}
          endDate={enFrancais(endDate)}
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Le-Nguu-Journal-${startDate}-au-${endDate}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      if (manquants.length) setErreur(`Classements absents du PDF : ${manquants.join(", ")}.`);
    } catch (error) {
      console.error("[journal] erreur PDF", error);
      setErreur("Le PDF n'a pas pu être généré. Le détail est dans la console.");
    } finally {
      setEtape("");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "15px", maxWidth: "400px" }}>
      <label style={etiquette}>
        <span>Date de début :</span>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={champ} />
      </label>

      <label style={etiquette}>
        <span>Date de fin :</span>
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={champ} />
      </label>

      <button
        onClick={handleDownload}
        disabled={desactive}
        style={{
          backgroundColor: desactive ? "#ccc" : "#0f3d2e",
          color: "white",
          padding: "12px 24px",
          border: "none",
          borderRadius: "6px",
          fontSize: "16px",
          fontWeight: "bold",
          cursor: desactive ? "not-allowed" : "pointer",
          marginTop: "10px",
        }}
      >
        {etape || `📥 Télécharger le PDF (${filteredArticles.length} articles)`}
      </button>

      {erreur && <p role="alert" style={{ color: "#a40000" }}>{erreur}</p>}
    </div>
  );
}