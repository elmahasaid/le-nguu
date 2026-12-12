import React from "react";
import { Document, Page, Text, View, StyleSheet, Image, Font } from "@react-pdf/renderer";
import type { Article } from "../lib/articles";

// Pas de césure automatique : les lignes sont calculées ici
Font.registerHyphenationCallback((mot) => [mot]);

const VERT = "#0f3d2e";
const COLONNE = 247; // largeur d'une colonne, en points
const PLEINE = 515; // largeur utile de la page
const LIGNE = 15; // hauteur d'une ligne de texte
const ESPACE = 8; // espace entre deux paragraphes
const HAUTEUR = 760; // hauteur utile de la page

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Times-Roman", backgroundColor: "#fff" },

  header: { height: 70, borderBottom: "1px solid #000", marginBottom: 20, alignItems: "center" },
  headerTitle: { fontFamily: "Times-Bold", fontSize: 30, letterSpacing: 2, color: VERT },
  headerDate: { fontSize: 10, marginTop: 4, color: "#555" },

  titre: { fontFamily: "Times-Bold", fontSize: 24, height: 30, color: VERT },
  chapeau: { fontFamily: "Times-Bold", fontSize: 12, height: 16, color: "#333" },
  image: { width: "100%", height: 250, objectFit: "cover", marginBottom: 15 },
  colonnes: { flexDirection: "row", justifyContent: "space-between" },
  colonne: { width: COLONNE + 1 },
  ligne: { fontSize: 10, height: LIGNE },

  unePage: { padding: 30, fontFamily: "Times-Roman", backgroundColor: "#fff" },
  devise: { backgroundColor: VERT, color: "#fff", fontFamily: "Times-Italic", fontSize: 10, padding: 6 },
  manchette: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 },
  logo: { width: 80, height: 45, objectFit: "contain" },
  nom: { fontFamily: "Times-Bold", fontSize: 44, textAlign: "center" },
  sousNom: { fontSize: 8, textAlign: "center", letterSpacing: 2 },
  slogan: { width: 110, fontFamily: "Times-Italic", fontSize: 10 },
  rubriques: { backgroundColor: VERT, color: "#fff", fontFamily: "Times-Bold", fontSize: 9, padding: 7, textAlign: "center" },
  principalePhoto: { width: "100%", height: 270, objectFit: "cover", marginTop: 12 },
  principaleTitre: { fontFamily: "Times-Bold", fontSize: 24, marginTop: 10, maxLines: 3, textOverflow: "ellipsis" },
  principaleChapeau: { fontFamily: "Times-Italic", fontSize: 11, lineHeight: 1.35, marginTop: 6, maxLines: 4, textOverflow: "ellipsis" },
  secondaires: { flexDirection: "row", gap: 12, marginTop: 14, paddingTop: 12, borderTop: `2px solid ${VERT}` },
  secondaire: { flex: 1 },
  secondairePhoto: { width: "100%", height: 100, objectFit: "cover", marginBottom: 6 },
  secondaireTitre: { fontFamily: "Times-Bold", fontSize: 11, maxLines: 5, textOverflow: "ellipsis" },

  classement: { width: "100%", height: 660, objectFit: "contain" },
});

let contexte: CanvasRenderingContext2D | null = null;

// Largeur réelle d'un texte (Times New Roman a les mêmes chasses que Times-Roman)
const largeur = (texte: string, taille: number, gras = false) => {
  contexte ??= document.createElement("canvas").getContext("2d")!;
  contexte.font = `${gras ? "bold " : ""}100px "Times New Roman", "Liberation Serif", serif`;
  return (contexte.measureText(texte).width * taille) / 100;
};

const couperEnLignes = (texte: string, max: number, taille: number, gras = false) => {
  const lignes: string[] = [];
  let courante = "";
  for (const mot of texte.split(" ").filter(Boolean)) {
    const essai = courante ? `${courante} ${mot}` : mot;
    if (courante && largeur(essai, taille, gras) > max) {
      lignes.push(courante);
      courante = mot;
    } else courante = essai;
  }
  if (courante) lignes.push(courante);
  return lignes;
};

const paragraphes = (html: string) =>
  html
    .replace(/<\/(p|li|h[1-6])>/g, "\n")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, "\u00a0")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((p) => p.trim().replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"))
    .filter(Boolean);

type Ligne = { texte: string; fin: boolean }; // fin = dernière ligne du paragraphe

const paginer = (article: Article) => {
  const file: Ligne[] = paragraphes(article.html).flatMap((p) => {
    const lignes = couperEnLignes(p, COLONNE - 1, 10);
    return lignes.map((texte, i) => ({ texte, fin: i === lignes.length - 1 }));
  });
  const titre = couperEnLignes(article.titre, PLEINE - 4, 24, true);
  const chapeau = couperEnLignes(article.chapeau, PLEINE - 4, 12, true);
  const entete = 90 + titre.length * 30 + 10 + (article.image ? 265 : 0) + chapeau.length * 16 + 15;

  const pages: Ligne[][][] = [];
  let disponible = HAUTEUR - entete;
  do {
    const colonnes = [0, 1].map(() => {
      const colonne: Ligne[] = [];
      let y = 0;
      while (file.length && y + LIGNE <= disponible) {
        const ligne = file.shift()!;
        colonne.push(ligne);
        y += LIGNE + (ligne.fin ? ESPACE : 0);
      }
      return colonne;
    });
    pages.push(colonnes);
    disponible = HAUTEUR;
  } while (file.length);

  return { titre, chapeau, pages };
};

// Justifie une ligne en répartissant l'espace restant entre les lettres
const justifier = ({ texte, fin }: Ligne) =>
  fin ? 0 : Math.min(0.6, Math.max(0, (COLONNE - 1 - largeur(texte, 10)) / texte.length));

export default function MyDocument({
  une,
  articles,
  logo,
  classements,
  startDate,
  endDate,
}: {
  une: Article[];
  articles: Article[];
  logo: string | null;
  classements: string[];
  startDate: string;
  endDate: string;
}) {
  const [principale, ...secondaires] = une;
  const entete = (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>LE NGUU</Text>
      <Text style={styles.headerDate}>Édition du {startDate} au {endDate}</Text>
    </View>
  );

  return (
    <Document>
      {principale && (
        <Page size="A4" style={styles.unePage}>
          <Text style={styles.devise}>Informer · Éclairer · Rassembler</Text>
          <View style={styles.manchette}>
            {logo ? <Image src={logo} style={styles.logo} /> : <View style={styles.logo} />}
            <View>
              <Text style={styles.nom}>LE NGUU</Text>
              <Text style={styles.sousNom}>LE JOURNAL DES COMORES ET D’AILLEURS</Text>
            </View>
            <Text style={styles.slogan}>Une information fiable, pour comprendre notre monde</Text>
          </View>
          <Text style={styles.rubriques}>
            Politique    Économie    Société    Santé    Diaspora    Monde / Afrique    Culture & Sport    Décryptage
          </Text>

          {principale.image ? <Image src={principale.image} style={styles.principalePhoto} /> : null}
          <Text style={styles.principaleTitre}>{principale.titre}</Text>
          <Text style={styles.principaleChapeau}>{principale.chapeau}</Text>

          {secondaires.length > 0 && (
            <View style={styles.secondaires}>
              {secondaires.map((a) => (
                <View key={a.slug} style={styles.secondaire}>
                  {a.image ? <Image src={a.image} style={styles.secondairePhoto} /> : null}
                  <Text style={styles.secondaireTitre}>{a.titre}</Text>
                </View>
              ))}
            </View>
          )}
        </Page>
      )}

      {articles.flatMap((article) => {
        const { titre, chapeau, pages } = paginer(article);
        return pages.map((colonnes, numero) => (
          <Page key={`${article.slug}-${numero}`} size="A4" style={styles.page}>
            {numero === 0 && (
              <View>
                {entete}
                {titre.map((l, i) => (
                  <Text key={i} style={styles.titre}>{l}</Text>
                ))}
                <View style={{ height: 10 }} />
                {article.image ? <Image src={article.image} style={styles.image} /> : null}
                {chapeau.map((l, i) => (
                  <Text key={i} style={styles.chapeau}>{l}</Text>
                ))}
                <View style={{ height: 15 }} />
              </View>
            )}
            <View style={styles.colonnes}>
              {colonnes.map((colonne, c) => (
                <View key={c} style={styles.colonne}>
                  {colonne.map((ligne, i) => (
                    <Text
                      key={i}
                      style={[styles.ligne, { letterSpacing: justifier(ligne), marginBottom: ligne.fin ? ESPACE : 0 }]}
                    >
                      {ligne.texte}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          </Page>
        ));
      })}

      {classements.map((image, i) => (
        <Page key={`classement-${i}`} size="A4" style={styles.page}>
          {entete}
          <Image src={image} style={styles.classement} />
        </Page>
      ))}
    </Document>
  );
}