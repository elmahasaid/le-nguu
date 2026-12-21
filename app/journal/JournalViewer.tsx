"use client";

import { useState } from "react";
import { useAuth } from "../AuthProvider";

const champ = { padding: "10px", borderRadius: "6px", border: "1px solid #ccc", display: "block", width: "100%" };
const bouton = { background: "#103F31", color: "#fff", padding: "12px", border: 0, borderRadius: "6px", fontWeight: "bold" as const, cursor: "pointer" };

export default function JournalViewer() {
  const { requireLogin, openLogin } = useAuth();
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");
  const [attente, setAttente] = useState(false);
  const [message, setMessage] = useState("");
  const bloque = !debut || !fin || attente;

  const telecharger = async (type: "lecture" | "impression") => {
    // Pas connecté : on ouvre la fenêtre de connexion au lieu de télécharger
    if (!requireLogin("Connectez-vous pour télécharger le journal en PDF.")) return;
    setAttente(true);
    setMessage("Fabrication du journal...");
    try {
      const r = await fetch(`/api/journal?debut=${debut}&fin=${fin}&type=${type}`);
      if (r.status === 401) {
        setMessage("");
        return openLogin("Votre connexion a expiré. Reconnectez-vous pour télécharger.");
      }
      if (!r.ok) return setMessage(await r.text());
      const lien = document.createElement("a");
      lien.href = URL.createObjectURL(await r.blob());
      lien.download = r.headers.get("X-Nom") ?? "le-nguu.pdf";
      lien.click();
      setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
      setMessage(decodeURIComponent(r.headers.get("X-Rapport") ?? ""));
    } catch {
      setMessage("Le serveur ne répond pas.");
    } finally {
      setAttente(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "15px", maxWidth: "400px" }}>
      <label>Date de début<input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} style={champ} /></label>
      <label>Date de fin<input type="date" value={fin} onChange={(e) => setFin(e.target.value)} style={champ} /></label>
      <button style={{ ...bouton, opacity: bloque ? 0.5 : 1 }} disabled={bloque} onClick={() => telecharger("lecture")}>Télécharger le PDF de lecture (A4)</button>
      <button style={{ ...bouton, opacity: bloque ? 0.5 : 1 }} disabled={bloque} onClick={() => telecharger("impression")}>Télécharger le PDF d’impression (A3)</button>
      {message && <p role="status" style={{ whiteSpace: "pre-wrap" }}>{message}</p>}
    </div>
  );
}
