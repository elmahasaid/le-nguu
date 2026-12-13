"use client";

import { useState } from "react";

type Edition = { fichier: string; date: string };

const champ = { display: "block", width: "100%", padding: 10, border: "1px solid #ccc", borderRadius: 6, marginTop: 4 };

const enClair = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { dateStyle: "full", timeZone: "UTC" });

export default function Liste({ editions }: { editions: Edition[] }) {
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");

  // Un champ vide ne limite pas la recherche
  const visibles = editions.filter((e) => (!debut || e.date >= debut) && (!fin || e.date <= fin));

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, margin: "16px 0" }}>
        <label style={{ flex: 1, minWidth: 200 }}>
          Date de début
          <input type="date" value={debut} max={fin || undefined} onChange={(e) => setDebut(e.target.value)} style={champ} />
        </label>
        <label style={{ flex: 1, minWidth: 200 }}>
          Date de fin
          <input type="date" value={fin} min={debut || undefined} onChange={(e) => setFin(e.target.value)} style={champ} />
        </label>
      </div>

      {(debut || fin) && (
        <button
          type="button"
          onClick={() => { setDebut(""); setFin(""); }}
          style={{ background: "none", border: 0, padding: 0, color: "#198C43", textDecoration: "underline", cursor: "pointer" }}
        >
          Afficher toutes les éditions
        </button>
      )}

      {visibles.length === 0 && <p role="status">Aucune édition publiée sur cette période.</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {visibles.map(({ fichier, date }) => (
          <li key={fichier} style={{ borderBottom: "1px solid #E2E2E2", padding: "14px 0" }}>
            <a href={`/editions/${fichier}`} download style={{ color: "#103F31", fontWeight: 700 }}>
              Télécharger l’édition du {enClair(date)}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
