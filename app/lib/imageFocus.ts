// app/lib/imageFocus.ts
// « Régulateur » des photos : point de cadrage (PC / mobile) et mode d'affichage.
// À utiliser sur toute balise <img> d'article :  <img src={a.image} {...imageFocusProps(a)} />
import type { CSSProperties } from "react";
import type { Article } from "./articles";

/** Cadrage par défaut : centré, mais plutôt vers le haut (pour ne plus couper les visages). */
export const DEFAULT_FOCUS = "50% 22%";

export function imageFocusProps(a: Pick<Article, "imageFocus" | "imageFocusMobile" | "imageFit">) {
  const style = {
    "--focus": a.imageFocus ?? DEFAULT_FOCUS,
    "--focus-m": a.imageFocusMobile ?? a.imageFocus ?? DEFAULT_FOCUS,
  } as CSSProperties;
  return {
    className: "focus-img",
    style,
    "data-fit": a.imageFit ?? "cover",
  } as const;
}
