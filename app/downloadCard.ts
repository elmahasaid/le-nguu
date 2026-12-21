import { toPng } from "html-to-image";

/**
 * Télécharge une carte de classement (foot ou basket) en image PNG.
 *
 * On ne photographie pas la carte affichée à l'écran (avec ses barres de
 * défilement et son tableau coupé) mais une COPIE posée hors écran :
 *  - le tableau y est déroulé en entier (plus de barres, plus de ligne coupée),
 *  - toutes les colonnes y sont visibles, même celles cachées sur téléphone,
 *  - le bouton « Télécharger » n'y figure pas.
 * La page affichée n'est jamais modifiée.
 */
export async function downloadCardPng(card: HTMLElement, fileName: string) {
  // La copie est posée à côté de la carte d'origine pour garder les mêmes
  // couleurs (variables CSS de l'île) et les mêmes styles.
  const host = card.parentElement ?? document.body;

  const stage = document.createElement("div");
  stage.style.cssText =
    "position:absolute;left:-100000px;top:0;width:max-content;min-width:620px;pointer-events:none;";

  const clone = card.cloneNode(true) as HTMLElement;
  clone.style.maxWidth = "none";
  clone.style.overflow = "visible";
  clone.classList.add("fb-capture"); // mise en page compacte pour l'image (voir football.css)

  // le bouton n'apparaît pas sur l'image
  clone.querySelectorAll("[data-no-capture]").forEach((el) => el.remove());

  // plus de défilement : le tableau est montré en entier
  clone.querySelectorAll<HTMLElement>(".fb-scroll").forEach((el) => {
    el.style.overflow = "visible";
    el.style.maxHeight = "none";
    el.style.height = "auto";
    el.style.width = "auto";
  });

  // toutes les colonnes, même celles cachées sur petit écran
  clone.querySelectorAll<HTMLElement>(".fb-hide-sm").forEach((el) => {
    el.style.setProperty("display", "table-cell", "important");
  });

  stage.appendChild(clone);
  host.appendChild(stage);

  // Feuilles de style d'autres sites (ex. la connexion Google) : le navigateur interdit
  // d'en lire les règles, ce qui fait échouer la capture. On les désactive le temps de
  // la capture, puis on les remet.
  const etrangeres: CSSStyleSheet[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      void sheet.cssRules;
    } catch {
      if (!sheet.disabled) {
        sheet.disabled = true;
        etrangeres.push(sheet);
      }
    }
  }

  try {
    if (document.fonts) await document.fonts.ready;

    const width = Math.ceil(clone.offsetWidth);
    const height = Math.ceil(clone.offsetHeight);

    const dataUrl = await toPng(clone, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: "#ffffff",
      width,
      height,
    });

    const link = document.createElement("a");
    link.download = fileName;
    link.href = dataUrl;
    link.click();
  } finally {
    etrangeres.forEach((s) => {
      s.disabled = false;
    });
    stage.remove();
  }
}