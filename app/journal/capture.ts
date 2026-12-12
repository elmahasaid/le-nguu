// Récupère les classements avec le bouton "Télécharger" du site lui-même
const ILES = ["Ngazidja", "Ndzuani", "Mwali"];
const DIVISIONS = [1]; // mettre [1, 2, 3] pour ajouter les autres divisions

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Convertit une image (PNG, JPG, WebP...) en JPEG léger, lisible par le PDF
export function preparerImage(src: string, largeurMax = 1400): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const echelle = Math.min(1, largeurMax / img.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * echelle);
      canvas.height = Math.round(img.naturalHeight * echelle);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = () => {
      console.warn("[journal] image ignorée :", src);
      resolve(null);
    };
    img.src = src;
  });
}

async function ouvrirPage(url: string): Promise<HTMLIFrameElement> {
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: "1100px",
    height: "2400px",
    border: "0",
  });
  await new Promise<void>((resolve) => {
    iframe.onload = () => resolve();
    iframe.src = url;
    document.body.appendChild(iframe);
  });
  await pause(1500);
  return iframe;
}

// Cherche un élément visible, en patientant au besoin
async function attendreElement(iframe: HTMLIFrameElement, texte: string): Promise<HTMLElement> {
  for (let essai = 0; essai < 20; essai++) {
    const trouve = Array.from(
      iframe.contentDocument!.querySelectorAll<HTMLElement>("button, a, [role='tab']")
    ).find((e) => e.textContent?.includes(texte) && e.getClientRects().length > 0);
    if (trouve) return trouve;
    await pause(500);
  }
  throw new Error(`Bouton introuvable : ${texte}`);
}

// Clique sur "Télécharger" et récupère le fichier au lieu de l'enregistrer
function intercepterTelechargement(iframe: HTMLIFrameElement, bouton: HTMLElement): Promise<Blob> {
  const fenetre = iframe.contentWindow as Window & typeof globalThis;
  const proto = fenetre.HTMLAnchorElement.prototype;
  const clic = proto.click;
  const envoi = proto.dispatchEvent;

  return new Promise((resolve, reject) => {
    const terminer = () => {
      clearTimeout(delai);
      proto.click = clic;
      proto.dispatchEvent = envoi;
    };
    const delai = setTimeout(() => {
      terminer();
      reject(new Error("Le bouton Télécharger n'a produit aucun fichier"));
    }, 25000);
    const saisir = (lien: HTMLAnchorElement) => {
      fetch(lien.href)
        .then((r) => r.blob())
        .then(resolve, reject)
        .finally(terminer);
    };

    proto.click = function (this: HTMLAnchorElement) {
      if (this.hasAttribute("download")) saisir(this);
      else clic.call(this);
    };
    proto.dispatchEvent = function (this: HTMLAnchorElement, evenement: Event) {
      if (evenement.type === "click" && this.hasAttribute("download")) {
        saisir(this);
        return true;
      }
      return envoi.call(this, evenement);
    };

    bouton.click();
  });
}

export async function capturerClassements(): Promise<{ images: string[]; manquants: string[] }> {
  const iframe = await ouvrirPage("/football");
  const images: string[] = [];
  const manquants: string[] = [];
  try {
    for (const ile of ILES) {
      for (const division of DIVISIONS) {
        try {
          (await attendreElement(iframe, ile)).click();
          await pause(800);
          (await attendreElement(iframe, `Division ${division}`)).click();
          await pause(1200);
          const bouton = await attendreElement(iframe, "Télécharger");
          const fichier = await intercepterTelechargement(iframe, bouton);
          const url = URL.createObjectURL(fichier);
          const image = await preparerImage(url, 1700);
          URL.revokeObjectURL(url);
          if (!image) throw new Error("Image illisible");
          images.push(image);
        } catch (erreur) {
          console.error(`[journal] ${ile} D${division}`, erreur);
          manquants.push(`${ile} (division ${division})`);
        }
      }
    }
    return { images, manquants };
  } finally {
    iframe.remove();
  }
}