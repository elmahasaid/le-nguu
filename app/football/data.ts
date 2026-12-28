// app/football/data.ts
// =====================================================================
//  C'EST LE SEUL FICHIER À MODIFIER POUR METTRE À JOUR LA PAGE FOOTBALL
// =====================================================================
//
//  CLASSEMENT — une ligne par club, colonnes séparées par  |
//      Équipe | MJ | V | N | D | BM | BE
//      Djabal FC | 4 | 2 | 1 | 1 | 4 | 1
//  → les points (3 par victoire, 1 par nul) et la différence de buts
//    sont calculés automatiquement. Pour imposer les points (retrait,
//    forfait…), ajoutez-les en dernière colonne :  … | 4 | 1 | 6
//  → Vous pouvez aussi COPIER-COLLER directement un tableau Excel /
//    Google Sheets (colonnes Équipe, MJ, V, N, D, BM, BE) : ça marche.
//    (le fichier football-nguu-modele.xlsx prépare ces lignes pour vous)
//  → L'ordre du classement est celui que vous tapez (celui de la ligue).
//    Mettez  autoSort: true  pour qu'il soit calculé automatiquement.
//  → Si les buts marqués / encaissés ne sont pas connus, mettez un tiret à la
//    place de BM et BE, puis donnez les points et la différence de buts :
//      Mrango Club | 4 | 3 | 1 | 0 | - | - | 10 | +6
//    (les colonnes BM et BE disparaissent alors du tableau)
//  → Si la différence de buts n'est pas connue non plus, mettez aussi un tiret
//    en dernière colonne : la colonne Diff disparaît à son tour du tableau.
//      Mrango Club | 5 | 3 | 1 | 1 | - | - | 10 | -
//    Et si V, N, D ne sont pas connus non plus : des tirets partout.
//      Étoile d'Or | 4 | - | - | - | - | - | 8 | -
//  → La mention rouge « −1 » (match en moins) est désactivée. Pour l'afficher
//    dans une division, ajoutez  showLate: true  dans cette division.
//
//  MATCHS ET COUPES — une ligne par match
//      Tour | Date | Équipe domicile | Score | Équipe extérieur
//      Journée 5 | 15 nov. | Volcan Club | 2-1 | US Zilimadjou
//      Journée 6 | 22 nov. 15h30 | FC Malé | - | Djabal FC          ← pas encore joué
//      Finale | 24 mai | Angelus Club | 1-1 | Elan Club | 4-3      ← tirs au but
//
//  Une ligne qui commence par # est ignorée (commentaire).
//
//  LOGOS DES CLUBS — déposez l'image dans  public/clubs/  avec le nom
//  du club en minuscules, sans accent, séparé par des tirets :
//      Atomic Ngomé  →  public/clubs/atomic-ngome.png
//      FC Malé       →  public/clubs/fc-male.png
//  Sans logo, un rond avec les initiales du club s'affiche à la place.
//
//  COULEURS DES LIGNES (zones) — du haut vers le bas du classement :
//      { from: 1, type: "up",   label: "…" }            vert          (champion / promu)
//      { from: 3, type: "up2",  label: "…" }            vert clair    (barrage de montée)
//      { from: 4, to: 6, type: "info", label: "…" }      bleu clair    (qualification coupe…)
//      { from: 10, type: "mid", label: "…" }            orange        (barrage de maintien)
//      { from: 11, to: 12, type: "down", label: "…" }   rouge foncé   (relégation)
//
//  COULEURS — Ngazidja = bleu, Ndzuani (Anjouan) = rouge, Mwali (Mohéli) = jaune,
//  National = vert Le Nguu. Elles se règlent dans ISLANDS et NATIONAL_THEME ci-dessous.
// =====================================================================

export type Island = "ngazidja" | "ndzuani" | "mwali";
export type ZoneType = "up" | "up2" | "info" | "mid" | "down";

export interface Zone {
  from: number; // première place concernée (1 = leader)
  to?: number; // dernière place concernée (par défaut = from)
  type: ZoneType; // up = vert, up2 = vert clair, info = bleu clair, mid = orange, down = rouge foncé
  label: string; // texte de la légende sous le tableau
}

export interface Division {
  label: string; // "Division 1"
  phase?: string; // "Classement J4"
  updated?: string; // "14 novembre 2026"
  table: string;
  matches: string;
  zones: Zone[];
  autoSort?: boolean;
  showLate?: boolean; // true = affiche « −1 » devant les MJ d'un club qui a un match en moins
}

export interface Cup {
  qualified?: string[]; // Liste des clubs qualifiés pour le tour suivant
  matches: string;
}

export const SEASON = "2026-2027";

export const ISLAND_ORDER: Island[] = ["ngazidja", "ndzuani", "mwali"];

export const ISLANDS: Record<
  Island,
  { name: string; alt: string; color: string; dark: string; on: string }
> = {
  ngazidja: { name: "Ngazidja", alt: "Grande Comore", color: "#1d63c4", dark: "#123f85", on: "#ffffff" },
  ndzuani: { name: "Ndzuani", alt: "Anjouan", color: "#c62828", dark: "#8f1a20", on: "#ffffff" },
  mwali: { name: "Mwali", alt: "Mohéli", color: "#f5b800", dark: "#8a6a00", on: "#1a1300" },
};

// Le championnat national a sa propre couleur : le vert du Nguu
export const NATIONAL_THEME = { color: "#1f8a3c", dark: "#0f3d2e", on: "#ffffff" };

// Division vide, à remplir
const blank = (label: string, zones: Zone[] = []): Division => ({
  label,
  table: ``,
  matches: ``,
  zones,
});

// =====================================================================
//  CHAMPIONNATS PAR ÎLE
// =====================================================================
export const LEAGUES: Record<Island, Division[]> = {
  // ---------------------------------------------------------------
  //  NGAZIDJA
  // ---------------------------------------------------------------
  ngazidja: [
    {
      label: "Division 1",
      phase: "Classement J10",
      updated: "26 décembre 2026",
      table: `
        Djabal FC          | 10 | 6 | 3 | 1 | 18 | 4  | 21
        US Zilimadjou      | 10 | 6 | 1 | 3 | 13 | 6  | 19
        Volcan Club        | 10 | 5 | 1 | 4 | 10 | 10 | 16
        FC Malé            | 10 | 4 | 4 | 2 | 12 | 11 | 16
        Elan Club          | 10 | 3 | 5 | 2 | 9  | 11 | 14
        FC Hantsindzi      | 10 | 3 | 3 | 4 | 12 | 10 | 12
        Angelus Club       | 10 | 3 | 3 | 4 | 10 | 14 | 12
        Etoile des Comores | 10 | 3 | 2 | 5 | 14 | 20 | 11
        Fekandza Club      | 10 | 3 | 2 | 5 | 6  | 15 | 11
        Amical Club        | 10 | 2 | 5 | 3 | 11 | 11 | 11
        Atomic Ngomé       | 10 | 2 | 5 | 3 | 10 | 9  | 11
        FC Chouani         | 10 | 1 | 4 | 5 | 6  | 10 | 7
      `,
      matches: `
        10e journée | Sam. 26 déc. | FC Hantsindzi      | 0-1 | US Zilimadjou      | @Stade de Hantsindzi 15h00
        10e journée | Sam. 26 déc. | Atomic Ngomé       | 0-0 | Fekandza Club      | @Stade de Mitsamiouli 15h00
        10e journée | Sam. 26 déc. | Angelus Club       | 2-0 | Etoile des Comores | @Stade de Moindzaza 15h00
        10e journée | Sam. 26 déc. | FC Malé            | 1-0 | Amical Club        | @Stade de Malé 15h00
        10e journée | Sam. 26 déc. | Elan Club          | 1-1 | Djabal FC          | @Stade de Mitsoudjé 15h00
        10e journée | Sam. 26 déc. | Volcan Club        | 2-1 | FC Chouani         | @Stade de Moroni 15h00
        9e journée | Sam. 19 déc. | US Zilimadjou      | 3-0 | Angelus Club        | @Stade de Moroni 15h00
        9e journée | Sam. 19 déc. | Fekandza Club      | 0-0 | FC Malé             | @Stade de Madjeouéni 15h00
        9e journée | Sam. 19 déc. | Etoile des Comores | 3-1 | Elan Club           | @Stade de Nioumadzaha 15h00
        9e journée | Sam. 19 déc. | Amical Club        | 1-1 | Volcan Club         | @Stade de Chezani 15h00
        9e journée | Sam. 19 déc. | Djabal FC          | 1-0 | FC Hantsindzi       | @Stade d'Iconi 15h00
        9e journée | Sam. 19 déc. | FC Chouani         | 0-0 | Atomic Ngomé        | @Stade de Mitsoudjé 15h00
        8e journée | Sam. 12 déc. | Djabal FC          | 2-1 | US Zilimadjou      | @Stade d'Iconi 15h00 | https://youtu.be/w36w3ODEruk
        8e journée | Sam. 12 déc. | FC Hantsindzi      | 4-1 | Etoile des Comores | @Stade de Hantsindzi 15h00
        8e journée | Sam. 12 déc. | Elan Club          | 1-1 | Angelus Club       | @Stade de Mitsoudjé 15h00
        8e journée | Sam. 12 déc. | Atomic Ngomé       | 1-1 | Amical Club        | @Stade de Mitsamiouli 15h00
        8e journée | Sam. 12 déc. | Volcan Club        | 3-0 | FC Malé            | @Stade de Moroni 15h00
        8e journée | Dim. 13 déc. | FC Chouani         | -   | Fekandza Club      | @Stade de Moroni 15h00
        7e journée | Sam. 05 déc. | Etoile des Comores | 0-3 | US Zilimadjou      | @Nioumadzaha
        7e journée | Sam. 05 déc. | Angelus Club       | 0-2 | Djabal FC          | @Moindzaza
        7e journée | Sam. 05 déc. | FC Hantsindzi      | 0-0 | Elan Club          | @Hantsindzi
        7e journée | Dim. 06 déc. | Fekandza Club      | 2-1 | Amical Club        | @Madjeouéni
        7e journée | Dim. 06 déc. | FC Malé            | 1-0 | FC Chouani         | @Malé
        7e journée | Dim. 06 déc. | Volcan Club        | 1-1 | Atomic Ngomé       | @Moroni
        6e journée | Sam. 21 nov. | US Zilimadjou      | 0-1 | Volcan Club        | @Moroni | https://youtu.be/il3bv6Pj1aI
        6e journée | Sam. 21 nov. | Fekandza Club      | 1-2 | Etoile des Comores | @Madjeouéni
        6e journée | Sam. 21 nov. | Amical Club        | 1-1 | Djabal FC          | @Chezani
        6e journée | Sam. 21 nov. | FC Chouani         | 1-1 | Angelus Club       | @Nioumadzaha
        6e journée | Sam. 21 nov. | FC Malé            | 3-3 | FC Hantsindzi      | @Malé
        6e journée | Sam. 21 nov. | Atomic Ngomé       | 1-2 | Elan Club          | @Mitsamiouli
        5e journée | Mer. 18 nov. | US Zilimadjou      | 1-0 | Atomic Ngomé       | @Moroni | https://youtu.be/n2-ZXuj03R4
        5e journée | Mer. 18 nov. | Etoile des Comores | 0-1 | Volcan Club        | @Nioumadzaha
        5e journée | Mer. 18 nov. | Djabal FC          | 6-0 | Fekandza Club      | @Iconi
        5e journée | Mer. 18 nov. | Angelus Club       | 0-2 | Amical Club        | @Moindzaza
        5e journée | Mer. 18 nov. | FC Hantsindzi      | 1-0 | FC Chouani         | @Hantsindzi
        5e journée | Mer. 18 nov. | Elan Club          | 1-4 | FC Malé            | @Mitsamiouli
        4e journée | Sam. 14 nov. | FC Malé            | 1-1 | US Zilimadjou      | @Malé
        4e journée | Sam. 14 nov. | Atomic Ngomé       | 2-3 | Etoile des Comores | @Mitsamiouli
        4e journée | Sam. 14 nov. | Volcan Club        | 0-2 | Djabal FC          | @Stade de Moroni | https://youtu.be/759cRbjocp8
        4e journée | Sam. 14 nov. | Fekandza Club      | 2-1 | Angelus Club       | @Madjeouéni
        4e journée | Sam. 14 nov. | Amical Club        | 1-1 | FC Hantsindzi      | @Chezani
        4e journée | Sam. 14 nov. | FC Chouani         | 0-0 | Elan Club          | @Nioumadzaha
        3e journée | Sam. 7 nov.  | US Zilimadjou      | 0-2 | FC Chouani
        3e journée | Sam. 7 nov.  | Etoile des Comores | 1-1 | FC Malé
        3e journée | Sam. 7 nov.  | Djabal FC          | 0-0 | Atomic Ngomé
        3e journée | Sam. 7 nov.  | Angelus Club       | 2-1 | Volcan Club
        3e journée | Sam. 7 nov.  | FC Hantsindzi      | 2-0 | Fekandza Club
        3e journée | Sam. 7 nov.  | Elan Club          | -   | Amical Club
        2e journée | Sam. 31 oct. | Amical Club        | 0-1 | US Zilimadjou      | @Chezani
        2e journée | Sam. 31 oct. | FC Malé            | 1-0 | Djabal FC          | @Malé
        2e journée | Sam. 31 oct. | Atomic Ngomé       | 1-1 | Angelus Club       | @Mitsamiouli
        2e journée | Sam. 31 oct. | Volcan Club        | 1-0 | FC Hantsindzi      | @Moroni
        2e journée | Sam. 31 oct. | Fekandza Club      | 0-1 | Elan Club          | @Madjeouéni
        2e journée | Dim. 1 nov.  | FC Chouani         | 2-2 | Etoile des Comores | @Moroni
        1re journée | Dim. 25 oct. | US Zilimadjou      | 2-0 | Fekandza Club      | @Moroni
        1re journée | Dim. 25 oct. | Etoile des Comores | 2-3 | Amical Club        | @Nioumadzaha
        1re journée | Dim. 25 oct. | Djabal FC          | 2-0 | FC Chouani         | @Iconi
        1re journée | Dim. 25 oct. | Angelus Club       | 2-0 | FC Malé            | @Moindzaza
        1re journée | Dim. 25 oct. | FC Hantsindzi      | 1-2 | Atomic Ngomé       | @Hantsindzi
        1re journée | Dim. 25 oct. | Elan Club          | 1-0 | Volcan Club        | @Mitsamiouli
      `,
      zones: [
        { from: 1, type: "up", label: "Champion" },
        { from: 10, type: "mid", label: "Barrage de maintien contre le 3e de la Division 2" },
        { from: 11, to: 12, type: "down", label: "Relégation en Division 2" },
      ],
    },
    {
      label: "Division 2",
      phase: "Classement J12",
      updated: "27 décembre 2026",
      table: `
        US Mbeni            | 12 | 9 | 2 | 1 | 26 | 14 | 29
        Alizé Fort          | 12 | 7 | 2 | 3 | 16 | 9  | 23
        FC Mtsamdou         | 12 | 6 | 5 | 1 | 18 | 10 | 23
        Ngaya Club          | 11 | 7 | 1 | 3 | 24 | 13 | 22
        AJSD Club           | 11 | 5 | 3 | 3 | 20 | 12 | 18
        FC Mvoumbari        | 12 | 4 | 6 | 2 | 19 | 16 | 18
        Twamaya Club        | 12 | 5 | 2 | 5 | 14 | 17 | 17
        US Selea            | 10 | 5 | 2 | 3 | 14 | 14 | 17
        Enfants des Comores | 12 | 4 | 5 | 3 | 16 | 15 | 17
        Petit Harlem        | 10 | 4 | 4 | 2 | 17 | 10 | 16
        Asim Club           | 12 | 4 | 1 | 7 | 18 | 22 | 13
        Avenir Club         | 12 | 3 | 4 | 5 | 13 | 19 | 13
        Dynamo Club Chamlé  | 11 | 4 | 1 | 6 | 12 | 16 | 13
        Kaz Club            | 12 | 2 | 7 | 3 | 15 | 19 | 13
        JACM                | 11 | 3 | 4 | 4 | 17 | 15 | 13
        Mlaouni Club        | 12 | 3 | 1 | 8 | 12 | 19 | 10
        Coin Nord           | 12 | 1 | 3 | 8 | 9  | 21 | 6
        FC Mdjoiezi         | 12 | 0 | 3 | 9 | 3  | 22 | 3
      `,
      matches: `
        12e journée | Dim. 27 déc. | Avenir Club         | 1-0 | FC Mvoumbari        | @Stade de Chindini 15h00
        12e journée | Dim. 27 déc. | Twamaya Club        | 0-1 | FC Mtsamdou         | @Stade de Mvouni 15h00
        12e journée | Dim. 27 déc. | Coin Nord           | 2-5 | Ngaya Club          | @Stade de Mitsamiouli 15h00
        12e journée | Dim. 27 déc. | AJSD Club           | 3-1 | Asim Club           | @Stade de Gnambeni 15h00
        12e journée | Dim. 27 déc. | JACM                | 1-2 | Petit Harlem        | @Stade de Mitsoudjé 15h00
        12e journée | Dim. 27 déc. | US Selea            | 0-2 | Alizé Fort          | @Stade de Nioumadzaha 15h00
        12e journée | Dim. 27 déc. | Mlaouni Club        | 0-1 | Dynamo Club Chamlé  | @Stade d'Itsinkoudi 15h00
        12e journée | Dim. 27 déc. | US Mbeni            | 3-2 | Kaz Club            | @Stade de Mbeni 15h00
        11e journée | Dim. 20 déc. | Avenir Club         | 2-2 | Kaz Club            | @Stade de Chindini 15h00
        11e journée | Dim. 20 déc. | Twamaya Club        | 1-0 | Asim Club           | @Stade de Mvouni 15h00
        11e journée | Dim. 20 déc. | Enfants des Comores | 1-1 | FC Mvoumbari        | @Stade de Moindzaza 15h00
        11e journée | Dim. 20 déc. | Coin Nord           | 4-2 | Mlaouni Club        | @Stade de Mitsamiouli 15h00
        11e journée | Dim. 20 déc. | AJSD Club           | 1-0 | Alizé Fort          | @Stade de Gnambeni 15h00
        11e journée | Dim. 20 déc. | JACM                | - | Dynamo Club Chamlé  | @Stade de Mitsoudjé 15h00
        11e journée | Dim. 20 déc. | US Selea            | - | Ngaya Club          | @Stade de Nioumadzaha 15h00
        11e journée | Dim. 20 déc. | US Mbeni            | 3-2 | Petit Harlem        | @Stade de Mbeni 15h00
        10e journée | Mer. 16 déc. | Asim Club          | - | FC Mtsamdou         | @Stade de Salimani 15h00
        10e journée | Jeu. 17 déc. | Kaz Club           | - | AJSD Club           | @Stade de Nioumadzaha 15h00
        10e journée | Jeu. 17 déc. | Petit Harlem       | - | US Selea            | @Stade d'Ourovéni 15h00
        10e journée | Jeu. 17 déc. | JACM               | - | Coin Nord           | @Stade de Mitsoudjé 15h00
        10e journée | Jeu. 17 déc. | FC Mvoumbari       | - | Twamaya Club        | @Stade de Foumbouni 15h00
        10e journée | Jeu. 17 déc. | Alizé Fort         | - | Enfants des Comores | @Stade de Salimani 15h00
        10e journée | Jeu. 17 déc. | Ngaya Club         | - | Avenir Club         | @Stade de Moroni 15h00
        10e journée | Jeu. 17 déc. | Mlaouni Club       | - | US Mbeni            | @Stade d'Itsinkoudi 15h00
        9e journée | Dim. 13 déc. | US Selea            | 1-0 | FC Mlaouni          | @Nioumadzaha 15h00
        9e journée | Dim. 13 déc. | Avenir Club         | 0-0 | Petit Harlem        | @Chindini 15h00
        9e journée | Dim. 13 déc. | Twamaya Club        | 1-0 | Alizé Fort          | @Mvouni 15h00
        9e journée | Dim. 13 déc. | Enfants des Comores | 1-1 | Kaz Club            | @Moindzaza 15h00
        9e journée | Dim. 13 déc. | Coin Nord           | 0-1 | Dynamo Club Chamlé  | @Mitsamiouli 15h00
        9e journée | Dim. 13 déc. | AJSD Club           | 1-3 | Ngaya Club          | @Gnambeni 15h00
        9e journée | Dim. 13 déc. | FC Mtsamdou         | 1-1 | FC Mvoumbari        | @Mtsamdou 15h00
        9e journée | Dim. 13 déc. | FC Mdjoiezi         | 0-3 | Asim Club           | @Nioumadzaha 15h00
        9e journée | Dim. 13 déc. | US Mbeni            | 3-1 | JACM                | @Mbeni 15h00
        8e journée | Dim. 06 déc. | Kaz Club            | - | Twamaya Club        | @Nioumadzaha 15h00
        8e journée | Dim. 06 déc. | Coin Nord           | - | US Mbeni            | @Mitsamiouli 15h00
        8e journée | Dim. 06 déc. | Petit Harlem        | - | AJSD Club           | @Ourovéni 15h00
        8e journée | Dim. 06 déc. | JACM                | - | US Selea            | @Mitsoudjé 15h00
        8e journée | Dim. 06 déc. | FC Mvoumbari        | - | FC Mdjoiezi         | @Foumbouni 15h00
        8e journée | Dim. 06 déc. | Alizé Fort          | - | FC Mtsamdou         | @Salimani 15h00
        8e journée | Dim. 06 déc. | Ngaya Club          | - | Enfants des Comores | @Moroni 15h00
        8e journée | Dim. 06 déc. | FC Mlaouni          | - | Avenir Club         | @Itsinkoudi 15h00
        8e journée | Dim. 06 déc. | Dynamo Club Chamlé  | - | Asim Club           | @Chamlé 15h00
        7e journée | Mer. 02 déc. | FC Mdjoiezi         | - | Alizé Fort          | @Nioumadzaha 15h00
        7e journée | Jeu. 03 déc. | Avenir Club         | - | JACM                | @Chindini 15h00
        7e journée | Jeu. 03 déc. | Twamaya Club        | - | Ngaya Club          | @Mvouni 15h00
        7e journée | Jeu. 03 déc. | Enfants des Comores | - | Petit Harlem        | @Moindzaza 15h00
        7e journée | Jeu. 03 déc. | AJSD Club           | - | FC Mlaouni          | @Gnambeni 15h00
        7e journée | Jeu. 03 déc. | Asim Club           | - | FC Mvoumbari        | @Salimani 15h00
        7e journée | Jeu. 03 déc. | FC Mtsamdou         | - | Kaz Club            | @Mtsamdou 15h00
        7e journée | Jeu. 03 déc. | US Selea            | - | Coin Nord           | @Nioumadzaha 15h00
        7e journée | Jeu. 03 déc. | US Mbeni            | - | Dynamo Club Chamlé  | @Mbeni 15h00
        6e journée | Mer. 25 nov. | Kaz Club            | 0-0 | FC Mdjoiezi         | @Stade de Mitsoudjé
        6e journée | Mer. 25 nov. | Coin Nord           | 0-1 | Avenir Club         | @Stade de Mitsamiouli
        6e journée | Mer. 25 nov. | Petit Harlem        | 3-0 | Twamaya Club        | @Stade de Moroni
        6e journée | Mer. 25 nov. | JACM                | 2-2 | AJSD Club           | @Stade de Nioumadzaha
        6e journée | Mer. 25 nov. | Alizé Fort          | 2-1 | Asim Club           | @Stade de Moindzaza
        6e journée | Mer. 25 nov. | Ngaya Club          | 1-2 | FC Mtsamdou         | @Stade de Madjeouéni
        6e journée | Mer. 25 nov. | FC Mlaouni          | 1-3 | Enfants des Comores | @Stade de Malé
        6e journée | Mer. 25 nov. | Dynamo Club Chamlé  | 1-2 | FC Mvoumbari        | @Stade de Mitsamiouli
        6e journée | Mer. 25 nov. | US Mbeni            | 4-1 | US Selea            | @Stade de Mbeni
        5e journée | Jeu. 19 nov. | Avenir Club         | 1-1 | US Mbeni            | @Stade de Chindini
        5e journée | Jeu. 19 nov. | Twamaya Club        | 0-0 | FC Mlaouni          | @Stade de Mvouni
        5e journée | Jeu. 19 nov. | Enfants des Comores | 0-2 | JACM                | @Stade de Moindzaza
        5e journée | Jeu. 19 nov. | AJSD Club           | 1-1 | Coin Nord           | @Stade de Gnambeni
        5e journée | Jeu. 19 nov. | Asim Club           | 2-3 | Kaz Club            | @Stade de Salimani
        5e journée | Jeu. 19 nov. | FC Mtsamdou         | 0-0 | Petit Harlem        | @Stade de Mtsamdou
        5e journée | Jeu. 19 nov. | FC Mdjoiezi         | 0-1 | Ngaya Club          | @Stade de Nioumadzaha
        5e journée | Jeu. 19 nov. | FC Mvoumbari        | 0-0 | Alizé Fort          | @Stade de Foumbouni
        5e journée | Ven. 20 nov. | US Selea            | 1-1 | Dynamo Club Chamlé  | @Stade de Nioumadzaha
        4e journée | Dim. 15 nov. | Kaz Club            | 1-1 | FC Mvoumbari        | @Stade d'Iconi
        4e journée | Dim. 15 nov. | Coin Nord           | 1-2 | Enfants des Comores | @Stade de Mitsamiouli
        4e journée | Dim. 15 nov. | Petit Harlem        | 2-0 | FC Mdjoiezi         | @Stade d'Ouroveni
        4e journée | Dim. 15 nov. | JACM                | 4-0 | Twamaya Club        | @Stade de Mitsoudjé
        4e journée | Dim. 15 nov. | Ngaya Club          | 3-0 | Asim Club           | @Stade de Moroni
        4e journée | Dim. 15 nov. | US Selea            | 5-2 | Avenir Club         | @Stade de Nioumadzaha
        4e journée | Dim. 15 nov. | FC Mlaouni          | 0-2 | FC Mtsamdou         | @Stade d'Itsinkoudi
        4e journée | Dim. 15 nov. | Dynamo Club Chamlé  | 0-2 | Alizé Fort          | @Stade de Chamlé
        4e journée | Dim. 15 nov. | US Mbeni            | 1-0 | AJSD Club           | @Stade de Mbeni
        3e journée | Dim. 1 nov.  | Avenir Club         | 1-0 | Dynamo Club Chamlé
        3e journée | Dim. 1 nov.  | Twamaya Club        | 4-1 | Coin Nord
        3e journée | Dim. 1 nov.  | Enfants des Comores | 2-3 | US Mbeni
        3e journée | Dim. 1 nov.  | AJSD Club           | 3-0 | US Selea
        3e journée | Dim. 1 nov.  | Asim Club           | 1-4 | Petit Harlem
        3e journée | Dim. 1 nov.  | FC Mtsamdou         | 1-1 | JACM
        3e journée | Dim. 1 nov.  | FC Mdjoiezi         | 1-3 | FC Mlaouni
        3e journée | Dim. 1 nov.  | FC Mvoumbari        | 1-2 | Ngaya Club
        3e journée | Dim. 1 nov.  | Alizé Fort          | 2-2 | Kaz Club
        1re journée | Mer. 21 oct. | Twamaya Club        | 2-0 | US Selea            | @Stade de Mvouni
        1re journée | Mer. 21 oct. | Enfants des Comores | 1-0 | Avenir Club         | @Stade de Chindini
        1re journée | Mer. 21 oct. | Kaz Club            | 1-3 | Ngaya Club          | @Stade de Moindzaza
        1re journée | Mer. 21 oct. | AJSD Club           | 4-0 | Dynamo Club Chamlé  | @Stade de Gnambeni
        1re journée | Mer. 21 oct. | FC Mtsamdou         | 0-0 | US Mbeni            | @Stade de Mtsamdou
        1re journée | Mer. 21 oct. | FC Mvoumbari        | 2-0 | FC Mlaouni          | @Stade de Foumbouni
        1re journée | Mer. 21 oct. | Alizé Fort          | 2-1 | Petit Harlem        | @Stade de Salimani
        1re journée | Sam. 24 oct. | Asim Club           | 3-1 | JACM                | @Stade de Mitsoudjé
        1re journée | Sam. 24 oct. | FC Mdjoiezi         | 1-1 | Coin Nord           | @Stade de Nioumadzaha
      `,
      zones: [
        { from: 1, to: 2, type: "up", label: "Promus en 1re division" },
        { from: 3, type: "up2", label: "Barrage du 3e contre le 10e de la D1" },
        { from: 4, to: 6, type: "info", label: "Du 1er au 6e de la phase aller : qualifiés pour la Coupe de la Ligue" },
        { from: 15, type: "mid", label: "Barrage de maintien contre le 4e du tournoi final du district" },
        { from: 16, to: 18, type: "down", label: "Relégation en D3" },
      ],
    },
    blank("Division 3"),
  ],

  // ---------------------------------------------------------------
  //  NDZUANI (Anjouan)
  // ---------------------------------------------------------------
  ndzuani: [
    {
      label: "Division 1",
      phase: "Classement J9",
      updated: "27 décembre 2026",
      table: `
        Mrango Club     | 9 | 6 | 2 | 1 | - | - | 20 | +10
        Gombessa Sport  | 9 | 5 | 3 | 1 | - | - | 18 | +3
        Hamumbu Club    | 9 | 5 | 2 | 2 | - | - | 17 | +11
        Chirazienne     | 8 | 3 | 5 | 0 | - | - | 14 | +4
        Steal Nouvel    | 9 | 2 | 4 | 3 | - | - | 10 | -2
        Beressé Club    | 9 | 2 | 4 | 3 | - | - | 10 | -6
        AS Singani      | 9 | 2 | 3 | 4 | - | - |  9 | -6
        AS Komorozine   | 8 | 1 | 5 | 2 | - | - |  8 | -1
        Ngazi Sport     | 9 | 1 | 2 | 6 | - | - |  5 | -7
        FC Djomakawe    | 9 | 0 | 4 | 5 | - | - |  4 | -6
      `,
      matches: `
        8e journée | Ven. 11 déc. | Hamumbu Club    | 2-1 | Beressé Club    | @Hombo
        8e journée | Sam. 12 déc. | Mrango Club     | 2-1 | Chirazienne     | @Sima Kavani
        8e journée | Sam. 12 déc. | Ngazi Sport     | 1-1 | Steal Nouvel    | @Hombo
        8e journée | Sam. 12 déc. | FC Djomakawe    | 0-1 | Gombessa Sport  | @Sima Kavani
        8e journée | Sam. 12 déc. | AS Singani      | 2-1 | AS Komorozine   | @Sima Kavani
        7e journée | Sam. 05 déc. | Mrango Club     | - | AS Komorozine   | @Sima Kavani
        7e journée | Dim. 06 déc. | AS Singani      | - | Steal Nouvel    | @Sima Kavani
        7e journée | Dim. 06 déc. | Chirazienne     | - | Hamumbu Club    | @Domoni
        7e journée | Sam. 05 déc. | Ngazi Sport     | - | FC Djomakawe    | @Hombo
        7e journée | Dim. 06 déc. | Gombessa Sport  | - | Beressé Club    | @Hombo
        6e journée | Ven. 27 nov. | Beressé Club    | - | Ngazi Sport     | @Sima Kavani
        6e journée | Sam. 28 nov. | Mrango Club     | - | Hamumbu Club    | @Sima Kavani
        6e journée | Sam. 28 nov. | FC Djomakawe    | - | AS Singani      | @Sima Kavani
        6e journée | Sam. 28 nov. | Chirazienne     | - | Gombessa Sport  | @Domoni
        6e journée | Jeu. 26 nov. | Steal Nouvel    | - | AS Komorozine   | @Sima Kavani
        5e journée | Ven. 20 nov. | Ngazi Sport     | - | Chirazienne
        5e journée | Sam. 21 nov. | AS Singani      | - | Beressé Club
        5e journée | Sam. 21 nov. | Gombessa Sport  | - | Mrango Club
        5e journée | Sam. 21 nov. | Hamumbu Club    | - | AS Komorozine
        5e journée | Sam. 21 nov. | Steal Nouvel    | - | FC Djomakawe
        4e journée | Sam. 14 nov. | Hamumbu Club    | - | Steal Nouvel
        4e journée | Sam. 14 nov. | Beressé Club    | - | FC Djomakawe
        4e journée | Sam. 14 nov. | AS Komorozine   | - | Gombessa Sport
        4e journée | Sam. 14 nov. | Chirazienne     | - | AS Singani
        4e journée | Sam. 14 nov. | Mrango Club     | - | Ngazi Sport
        3e journée | Sam. 07 nov. | Ngazi Sport     | - | AS Komorozine
        3e journée | Sam. 07 nov. | Mrango Club     | - | Beressé Club
        3e journée | Sam. 08 nov. | Gombessa Sport  | - | Steal Nouvel
        3e journée | Sam. 08 nov. | AS Singani      | - | Hamumbu Club
        3e journée | Sam. 06 nov. | FC Djomakawe    | - | Chirazienne
        2e journée | Sam. 01 nov. | Hamumbu Club    | - | Ngazi Sport
        2e journée | Sam. 30 oct. | AS Singani      | - | Gombessa Sport
        2e journée | Sam. 31 oct. | AS Komorozine   | - | FC Djomakawe
        2e journée | Sam. 31 oct. | Steal Nouvel    | - | Mrango Club
        2e journée | Sam. 01 nov. | Beressé Club    | - | Chirazienne
        1re journée | Mer. 21 oct. | Gombessa Sport  | - | Hamumbu Club
        1re journée | Mer. 24 oct. | Ngazi Sport     | - | AS Singani
        1re journée | Mer. 25 oct. | AS Komorozine   | - | Beressé Club
        1re journée | Mer. 24 oct. | Chirazienne     | - | Steal Nouvel
        1re journée | Mer. 24 oct. | FC Djomakawe    | - | Mrango Club
      `,
      zones: [
        { from: 1, type: "up", label: "Champion" },
        { from: 8, type: "mid", label: "Barrage de maintien" },
        { from: 9, to: 10, type: "down", label: "Relégation en Division 2" },
      ],
    },
    {
      label: "Division 2",
      phase: "Classement J5",
      updated: "",
      table: `
        Étoile d'Or             | 5 | 3 | 2 | 0 | 9  | 4  | 11
        Ensemble des Amis       | 5 | 2 | 3 | 0 | 9  | 6  | 9
        US Bambao               | 5 | 2 | 3 | 0 | 6  | 3  | 9
        Nouvelle Vague          | 4 | 3 | 0 | 1 | 4  | 2  | 9
        Barakane Sport          | 4 | 2 | 1 | 1 | 8  | 7  | 7
        Chavani Club            | 4 | 1 | 3 | 0 | 1  | 0  | 6
        FC Daoueni              | 4 | 2 | 0 | 2 | 4  | 5  | 6
        UJSM Simba              | 3 | 1 | 1 | 1 | 3  | 3  | 4
        FC Ouani                | 4 | 1 | 1 | 2 | 4  | 5  | 4
        JS Bazimini             | 4 | 0 | 3 | 1 | 4  | 5  | 3
        Ziarra Club             | 5 | 1 | 0 | 4 | 6  | 10 | 3
        AS Daoueni              | 4 | 0 | 2 | 2 | 3  | 5  | 2
        Café Sport              | 5 | 0 | 1 | 4 | 3  | 9  | 1
      `,
      matches: ``,
      zones: [
        { from: 1, to: 2, type: "up", label: "Promus en Division 1" },
        { from: 3, type: "up2", label: "Barrage de montée" },
        { from: 11, type: "mid", label: "Barrage de maintien" },
        { from: 12, to: 13, type: "down", label: "Relégation en Division 3" },
      ],
    },
    blank("Division 3"),
  ],

  // ---------------------------------------------------------------
  //  MWALI (Mohéli)
  // ---------------------------------------------------------------
  mwali: [
    {
      label: "Division 1",
      phase: "Classement J7",
      updated: "13 décembre 2026",
      table: `
        Fomboni FC        | 7 | 4 | 2 | 1 | 7  | 4  | 14
        Étoile du Centre  | 6 | 3 | 3 | 0 | 12 | 5  | 12
        Koukoulé FC       | 7 | 2 | 4 | 1 | 8  | 7  | 10
        Belle Lumière     | 7 | 3 | 1 | 3 | 6  | 8  | 10
        Ouragan Club      | 7 | 2 | 2 | 3 | 5  | 8  |  8
        US Wanani         | 6 | 2 | 0 | 4 | 8  | 9  |  6
        Nouvel Espoir     | 5 | 1 | 2 | 2 | 4  | 6  |  5
        Mbatsé Club       | 7 | 0 | 4 | 3 | 2  | 7  |  4
      `,
      matches: `
        7e journée | Sam. 12 déc. | Étoile du Centre  | 2-2 | Koukoulé FC         | @Stade de Hoani 15h00
        7e journée | Sam. 12 déc. | Belle Lumière     | 2-0 | Mbatsé Club         | @Stade de Hoani 15h00
        7e journée | Sam. 12 déc. | Fomboni FC        | 1-0 | US Wanani           | @Stade de El Hadj Matoir 15h00
        7e journée | Sam. 12 déc. | Ouragan Club      | 1-0 | Nouvel Espoir       | @Stade de Boingoma 15h00
        6e journée | Sam. 28 nov. | Fomboni FC        | 1-1 | Étoile du Centre    | @Stade de El Hadj Matoir 15h00
        6e journée | Sam. 28 nov. | Belle Lumière     | 2-1 | Coca Bole           | @Stade de Djioezi 15h00
        6e journée | Dim. 29 nov. | Koukoulé FC       | 1-1 | Sargonco            | @Stade de Ndronroni 15h00
        6e journée | Dim. 29 nov. | Ouragan Club      | 1-0 | Mbatsé Club         | @Stade de Boingoma 15h00
        5e journée | Sam. 21 nov. | Koukoulé FC       | 1-1 | Mbatsé Club
        5e journée | Sam. 21 nov. | Coca Bole         | 0-1 | Fomboni FC
        5e journée |              | Étoile du Centre  | 4-0 | Belle Lumière
        5e journée |              | Sargonco          | 1-0 | Ouragan Club
      `,
      zones: [
        { from: 1, type: "up", label: "Champion" },
        { from: 5, type: "mid", label: "Barrage de maintien" },
        { from: 6, to: 8, type: "down", label: "Relégation en Division 2" },
      ],
    },
    {
      label: "Division 2",
      phase: "Classement J9",
      updated: "20 décembre 2026",
      table: `
        11 Rockets       | 9 | 5 | 2 | 2 | 20 | 6  | 17
        FC Itsamia       | 9 | 5 | 2 | 2 | 15 | 8  | 17
        Juno Club        | 8 | 3 | 3 | 2 | 16 | 9  | 12
        Wemani Espoir    | 8 | 3 | 3 | 2 | 14 | 8  | 12
        Arsenal Club     | 9 | 3 | 3 | 3 | 14 | 13 | 12
        Silex Club       | 8 | 3 | 3 | 2 | 7  | 6  | 12
        Chikabwe USH     | 8 | 4 | 0 | 4 | 12 | 13 | 12
        Onze Étoiles     | 9 | 2 | 4 | 3 | 10 | 12 | 10
        Nkangani Sport   | 9 | 2 | 3 | 4 | 5  | 14 | 9
        Dynamique CM     | 9 | 1 | 1 | 7 | 6  | 30 | 4
      `,
      matches: `
        9e journée | Sam. 19 déc. | Juno Club        | 1-1 | Arsenal Club        | @Stade de Hoani 15h00
        9e journée | Sam. 19 déc. | Dynamique CM     | 1-1 | Silex Club          | @Stade de Hoani 15h00
        9e journée | Sam. 19 déc. | FC Itsamia       | 1-1 | 11 Rockets          | @Stade de Hoani 15h00
        8e journée | Mer. 09 déc. | Silex Club       | - | Wemani Espoir   | @Stade de Hoani 15h00
        8e journée | Mer. 09 déc. | Nkangani Sport   | 1-1 | FC Itsamia       | @Stade de Hoani 15h00
        8e journée | Mer. 09 déc. | Juno Club        | 1-0 | Dynamique CM    | @Stade de Hoani 15h00
        8e journée | Sam. 12 déc. | 11 Rockets       | 1-0 | Onze Etoiles    | @Stade de Hoani 15h00
        8e journée | Dim. 13 déc. | Arsenal Club     | - | Chikabwé        | @Stade de Hoani 15h00
        7e journée |              | Chikabwé USH     | 1-0 | Wemani FC
        7e journée |              | Onze Étoiles     | 1-3 | Juno Club
        7e journée |              | Dynamique DCM    | 0-8 | Onze Rockets
        7e journée |              | Kangani Sport    | 1-1 | Arsenal Club
        7e journée |              | FC Itsamia       | 2-0 | Silex Club
        5e journée | Mer. 18 nov. | Chikabwe USH     | - | 11 Rockets
        5e journée | Mer. 18 nov. | Juno Club        | 0-1 | Silex Club | @Stade de Hoani
        5e journée | Mer. 18 nov. | Dynamique CM     | - | FC Itsamia
        5e journée | Sam. 21 nov. | Kangani Sport    | - | Onze Étoiles
        5e journée | Dim. 22 nov. | Arsenal Club     | - | Wemani Espoir
        16 déc. (retard) | Mer. 16 déc. 2026 | Coca Bole | - | Sargonco | @Boingoma 15h00
        16 déc. (retard) | Mer. 16 déc. 2026 | Arsenal   | - | Chikabwe | @El Hadj 15h00
        16 déc. (retard) | Mer. 16 déc. 2026 | Silex Club | - | Wemani FC | @Miringoni 15h00
      `,
      zones: [
        { from: 1, to: 2, type: "up", label: "Promus en Division 1" },
        { from: 3, type: "up2", label: "Barrage de montée" },
        { from: 8, type: "mid", label: "Barrage de maintien" },
        { from: 9, to: 10, type: "down", label: "Relégation en Division 3" },
      ],
    },
    {
      label: "Division 3 – Poule A",
      phase: "Poule A – Classement J1",
      updated: "1re journée",
      table: `
        FC Rapide     | 1 | 1 | 0 | 0 | 4 | 0 | 3
        Atletico Club | 1 | 1 | 0 | 0 | 3 | 0 | 3
        Molhaily Club | 1 | 1 | 0 | 0 | 3 | 0 | 3
        FC Islamique  | 1 | 0 | 1 | 0 | 0 | 0 | 1
        FC Midzoueni  | 1 | 0 | 1 | 0 | 0 | 0 | 1
        FC Coopérant  | 1 | 0 | 0 | 1 | 0 | 3 | 0
        FC Pigeon     | 1 | 0 | 0 | 1 | 0 | 3 | 0
        FC Mawahoni   | 1 | 0 | 0 | 1 | 0 | 4 | 0
      `,
      matches: `
        1re journée | Poule A | FC Islamique  | 0-0 | FC Midzoueni
        1re journée | Poule A | Atletico Club | 3-0 | FC Coopérant
        1re journée | Poule A | FC Mawahoni   | 0-4 | FC Rapide
        1re journée | Poule A | Molhaily Club | 3-0 | FC Pigeon
      `,
      zones: [
        { from: 1, type: "up", label: "1er de la Poule A" },
      ],
    },
    {
      label: "Division 3 – Poule B",
      phase: "Poule B – Classement J1",
      updated: "1re journée",
      table: `
        US Mouzdalifa  | 1 | 1 | 0 | 0 | 5 | 2 | 3
        Stade FC       | 1 | 1 | 0 | 0 | 5 | 4 | 3
        FC Anzim       | 1 | 1 | 0 | 0 | 2 | 1 | 3
        FC Barsam      | 1 | 0 | 1 | 0 | 2 | 2 | 1
        FC Salamani    | 1 | 0 | 1 | 0 | 2 | 2 | 1
        Éléphant       | 1 | 0 | 0 | 1 | 4 | 5 | 0
        Belle Étoile   | 1 | 0 | 0 | 1 | 1 | 2 | 0
        FC Mwalimdjini | 1 | 0 | 0 | 1 | 2 | 5 | 0
      `,
      matches: `
        1re journée | Poule B | FC Salamani    | 2-2 | FC Barsam
        1re journée | Poule B | FC Anzim       | 2-1 | Belle Étoile
        1re journée | Poule B | US Mouzdalifa  | 5-2 | FC Mwalimdjini
        1re journée | Poule B | Stade FC       | 5-4 | Éléphant
      `,
      zones: [
        { from: 1, type: "up", label: "1er de la Poule B" },
      ],
    },
  ],
};

// =====================================================================
//  CHAMPIONNAT NATIONAL (phase nationale entre les champions des îles)
// =====================================================================
export const NATIONAL_LEAGUE = {
  champion: "", // ex. "Djabal FC" — s'affiche en bandeau si rempli
  updated: "",
  table: ``,
  matches: ``,
  zones: [{ from: 1, type: "up", label: "Champion des Comores" }] as Zone[],
};

// =====================================================================
//  COUPES DES COMORES
// =====================================================================
// Phase régionale : une coupe par île (une ligne par match, voir le format plus haut)
export const REGIONAL_CUPS: Record<Island, Cup> = {
  // Pour un match décidé aux tirs au but, le dernier champ donne le score des t.a.b. (équipe de gauche d'abord)
  ngazidja: {
    qualified: [
      "Etoile des Comores", "Volcan Club", "FC Mdjihari", "Amical Club", 
      "Atomic Ngomé", "Coin Nord", "Etoile du Sud", "Elan Club", 
      "Djabal FC", "FC Mvoumbari", "FC Garde Score", "US Ntsaoueni", 
      "Twamaya Club", "Petit Harlem", "Ngaya Club", "FC Panga"
    ],
    matches: `
      Phase éliminatoire D2 | Ven. 6 nov. | Asim Club           | 0-0 | Coin Nord   | 7-6
      Phase éliminatoire D2 | Ven. 6 nov. | Petit Harlem        | 4-0 | AJSD Club
      Phase éliminatoire D2 | Ven. 6 nov. | US Mbeni            | 1-1 | FC Mtsamdou | 2-4
      Phase éliminatoire D2 | Ven. 6 nov. | Enfants des Comores | 0-1 | US Selea
      Phase éliminatoire D2 | Dim. 8 nov. | Dynamo Club Chamlé  | 1-3 | FC Mvoumbari
      Phase éliminatoire D2 | Dim. 8 nov. | Twamaya Club        | 1-1 | Avenir Club | 10-11
      Phase éliminatoire D2 | Dim. 8 nov. | Kaz Club            | 1-1 | Ngaya Club  | 3-4
      Phase éliminatoire D2 | Dim. 8 nov. | Alizé Fort          | 3-2 | JACM
      Phase éliminatoire D2 | Dim. 8 nov. | FC Mlaouni          | 1-1 | FC Mdjoiezi | 4-3
      16es de finale | Sam. 28 nov. | Etoile des Comores | 4-0 | Fekandza Club | @Nioumadzaha 15h00
      16es de finale | Sam. 28 nov. | Angelus Club       | 1-2 | Volcan Club   | @Moindzaza 15h00
      16es de finale | Sam. 28 nov. | FC Mdjihari        | 1-1 | FC Chouani    | 4-3
      16es de finale | Sam. 28 nov. | Hahaya FC          | 0-2 | Amical Club   | @Chamlé 15h00
      16es de finale | Sam. 28 nov. | FC Iconi           | 0-3 | Atomic Ngomé  | @Iconi 15h00
      16es de finale | Sam. 28 nov. | Coin Nord          | 2-0 | Asim Club     | @Mitsamiouli 15h00
      16es de finale | Sam. 28 nov. | Etoile du Sud      | 1-0 | Alizé Fort    | @Foumbouni 15h00
      16es de finale | Dim. 29 nov. | US Selea           | 0-0 | Elan Club     | 3-4
      16es de finale | Dim. 29 nov. | FC Mtsamdou        | 1-3 | Djabal FC     | @Mtsamdou 15h00
      16es de finale | Dim. 29 nov. | FC Mvoumbari       | 1-0 | Mlaouni Club  | @Foumbouni 15h00
      16es de finale | Dim. 29 nov. | FC Garde Score     | 1-0 | Enfants des Comores | @Itsinkoudi 15h00
      16es de finale | Dim. 29 nov. | US Ntsaoueni       | 1-1 | Avenir Club   | 3-2
      16es de finale | Dim. 29 nov. | Maloudja Club      | 1-3 | Twamaya Club  | @Gnambeni 15h00
      16es de finale | Dim. 29 nov. | Petit Harlem       | 0-0 | US Zilimadjou | 8-7
      16es de finale | Dim. 29 nov. | Ngaya Club         | 2-1 | FC Hantsindzi | @Moroni 15h00
      16es de finale | Dim. 29 nov. | FC Panga           | 2-1 | FC Malé       | @Mitsoudjé 15h00
    `
  },
  ndzuani: {
    matches: ``
  },
  mwali: {
    matches: `
      1/8 de finale | Sam. 26 déc. | Mbatsé Club      | 1-2 | Fomboni FC
      1/8 de finale | Sam. 26 déc. | Espoir Club      | 1-2 | Dynamique
      1/8 de finale | Sam. 26 déc. | Force Club       | 2-7 | Koukoulé
      1/8 de finale | Dim. 27 déc. | Wemani Espoir    | 4-0 | Arsenale Club
      1/8 de finale | Dim. 27 déc. | Belle Lumière    | 1-0 | Sargonko
      1/8 de finale | Dim. 27 déc. | Onze Étoiles     | 0-1 | Coca Bolé
      1/8 de finale | Dim. 27 déc. | Belle Lumiere    | - | Nouvel Espoir
      1/8 de finale | Dim. 27 déc. | Onze Etoiles     | - | US Wanani
      1/8 de finale | Mer. 30 déc. | Ouragan Club     | - | Etoile Du Centre
      16es de finale | Mar. 01 déc. | Djando              | - | Dynamique CM
      16es de finale | Mar. 01 déc. | AS de Barakane      | - | Onze Étoiles
      16es de finale | Mar. 01 déc. | Espoir de Nioumachoi| - | Kangani Sport
      16es de finale | Mer. 02 déc. | Wemani Espoir       | - | 11 Rockets
      16es de finale | Mer. 02 déc. | FC Itsamia          | - | Juno Club
      16es de finale | Mer. 02 déc. | USM de Mouzdalifa   | - | Arsenal Club
      16es de finale | Mer. 02 déc. | Chikabwe USH        | - | Silex Club
    `
  },
};

// Phase nationale
export const NATIONAL_CUP = {
  holder: "", // tenant du titre — s'affiche en bandeau si rempli
  matches: ``,
};