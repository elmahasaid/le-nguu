import Link from "next/link";
import type { Article } from "./lib/articles";
import { imageFocusProps } from "./lib/imageFocus";
import "./focus.css";

/** Coupe un texte à environ `max` caractères, sans casser un mot. */
function excerpt(text: string, max = 230) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}

/**
 * La Une : grand article à gauche, 4 articles suivants à droite.
 * Utilisée par la page d'accueil et par le journal PDF (même rendu).
 */
export default function FrontSection({ articles }: { articles: Article[] }) {
  // La Une = l'article marqué "une: true" (sinon le plus récent).
  // À droite : les 4 articles suivants, du plus récent au plus ancien.
  const hero = articles.find((a) => a.une) ?? articles[0];
  if (!hero) return null;

  const others = articles.filter((a) => a !== hero).slice(0, 4);
  const columns =
    others.length >= 2 ? "minmax(0, 1.3fr) minmax(0, 1fr)" : others.length === 1 ? "minmax(0, 2fr) minmax(0, 1fr)" : "1fr";

  return (
    <section
      className="front"
      data-others={others.length}
      style={{ display: "grid", gridTemplateColumns: columns, gap: "20px" }}
    >
      {/* =========================
          GRANDE UNE
      ========================= */}
      <Link href={`/${hero.rubriqueSlug}/${hero.slug}`} className="hero">
        <img
          src={hero.image}
          alt={hero.titre}
          {...imageFocusProps(hero)}
          style={{
            ...imageFocusProps(hero).style,
            position: "absolute",
            height: "100%",
            width: "100%",
            inset: 0,
          }}
        />

        {/* Voile sombre pour améliorer la lisibilité */}
        <div className="hero-overlay" />

        <div className="hero-content">
          <span className="tag">{hero.categorie.toUpperCase()}</span>

          <h2
            className="hero-title"
            style={{ fontSize: "clamp(1.8rem, 3vw, 2.8rem)", lineHeight: "1.1", marginBottom: "15px" }}
          >
            {hero.titre}
          </h2>

          <div className="hero-separator" />

          <p className="hero-excerpt" style={{ fontSize: "1.15rem", lineHeight: "1.5", marginBottom: "20px" }}>
            {excerpt(hero.chapeau)}
          </p>

          <span className="more">
            Lire l’article <span>→</span>
          </span>
        </div>
      </Link>

      {/* =========================
          ARTICLES SUIVANTS (grille à droite de la Une)
      ========================= */}
      {others.length > 0 && (
        <div className="news-grid" data-count={others.length}>
          {others.map((a) => {
            const isLogo = a.image === "/logo.png";
            return (
              <Link key={a.slug} href={`/${a.rubriqueSlug}/${a.slug}`} className="news-card">
                <div className={`news-img${isLogo ? " logo" : ""}`}>
                  {isLogo ? (
                    <img src={a.image} alt={a.titre} />
                  ) : (
                    <img src={a.image} alt={a.titre} {...imageFocusProps(a)} />
                  )}
                  <span className="news-tag">{a.categorie}</span>
                </div>
                <div className="news-txt">
                  <h3>{a.titre}</h3>
                  <span className="news-more">Lire l'article →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}