import Link from "next/link";
import { searchArticles } from "../lib/articles";

// Pages spéciales (classements, etc.)
const PAGES_FIXES = [
  {
    titre: "Classements et Résultats de Football",
    description: "Tous les classements des championnats de Ngazidja, Ndzuani, Mwali et le national.",
    href: "/football",
    motsCles: ["football", "classement", "championnat", "foot", "match", "résultat", "coupe", "d1", "d2", "but"],
  },
  {
    titre: "Classements et Résultats de Basket-ball",
    description: "Classements des catégories Excellence, Honneur et Dames.",
    href: "/basket",
    motsCles: ["basket", "classement", "championnat", "basket-ball", "match", "résultat"],
  },
  {
    titre: "Éliminatoires CAN 2027",
    description: "Suivez le parcours des Comores et les classements des 12 groupes.",
    href: "/can-2027",
    motsCles: ["can", "can 2027", "éliminatoires", "comores", "classement", "football", "caf"],
  },
  {
    titre: "Télécharger le Journal en PDF",
    description: "Générez un PDF avec les articles de la semaine ou du mois.",
    href: "/journal",
    motsCles: ["journal", "pdf", "télécharger", "hebdo", "édition"],
  },
];

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q || "").trim();
  const qLower = query.toLowerCase();

  // Recherche dans les articles
  const articleResults = query ? searchArticles(query) : [];

  // Recherche dans les pages fixes
  const pageResults = query
    ? PAGES_FIXES.filter((page) => {
        return (
          page.titre.toLowerCase().includes(qLower) ||
          page.description.toLowerCase().includes(qLower) ||
          page.motsCles.some((mot) => mot.toLowerCase().includes(qLower))
        );
      })
    : [];

  const hasResults = articleResults.length > 0 || pageResults.length > 0;

  return (
    <main style={{ padding: "40px", maxWidth: "800px", margin: "0 auto" }}>
      <Link
        href="/"
        style={{
          display: "inline-block",
          marginBottom: "20px",
          color: "#0f3d2e",
          textDecoration: "none",
          fontWeight: 600,
        }}
      >
        ← Retour à la Une
      </Link>

      <h1 style={{ fontSize: "2rem", marginBottom: "20px" }}>
        {query ? `Résultats de recherche pour « ${query} »` : "Recherche"}
      </h1>

      {/* Champ de recherche sur la page */}
      <form
        action="/recherche"
        method="get"
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "30px",
        }}
      >
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Rechercher un article, une page…"
          style={{
            flex: 1,
            padding: "10px 14px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            fontSize: "1rem",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "10px 18px",
            backgroundColor: "#0f3d2e",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Rechercher
        </button>
      </form>

      {!query && (
        <p style={{ fontSize: "1.1rem", color: "#666" }}>
          Tapez un mot-clé pour lancer la recherche.
        </p>
      )}

      {query && !hasResults && (
        <p style={{ fontSize: "1.1rem", color: "#666" }}>
          Aucun résultat trouvé pour « {query} ».
        </p>
      )}

      {/* SECTION PAGES SPÉCIALES */}
      {pageResults.length > 0 && (
        <div style={{ marginBottom: "40px" }}>
          <h2
            style={{
              fontSize: "1.2rem",
              textTransform: "uppercase",
              color: "#e8862a",
              borderBottom: "2px solid #e8862a",
              paddingBottom: "5px",
              marginBottom: "15px",
            }}
          >
            Pages spéciales
          </h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {pageResults.map((page) => (
              <li
                key={page.href}
                style={{
                  marginBottom: "15px",
                  padding: "15px",
                  backgroundColor: "#f8f9fa",
                  borderRadius: "8px",
                }}
              >
                <Link
                  href={page.href}
                  style={{ textDecoration: "none", color: "#0f3d2e" }}
                >
                  <h3 style={{ fontSize: "1.3rem", marginBottom: "5px" }}>
                    {page.titre}
                  </h3>
                  <p style={{ color: "#555", margin: 0 }}>{page.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* SECTION ARTICLES */}
      {articleResults.length > 0 && (
        <div>
          <h2
            style={{
              fontSize: "1.2rem",
              textTransform: "uppercase",
              color: "#0f3d2e",
              borderBottom: "2px solid #0f3d2e",
              paddingBottom: "5px",
              marginBottom: "15px",
            }}
          >
            Articles
          </h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {articleResults.map((article: any) => {
              const rubriqueSlug =
                article.rubriqueSlug ||
                (article.rubrique
                  ? article.rubrique
                      .normalize("NFD")
                      .replace(/[\u0300-\u036f]/g, "")
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "")
                  : "article");

              const href = article.href || `/${rubriqueSlug}/${article.slug}`;

              return (
                <li
                  key={article.slug}
                  style={{
                    marginBottom: "20px",
                    borderBottom: "1px solid #eee",
                    paddingBottom: "10px",
                  }}
                >
                  <Link
                    href={href}
                    style={{ textDecoration: "none", color: "#0f3d2e" }}
                  >
                    <h2 style={{ fontSize: "1.5rem", marginBottom: "5px" }}>
                      {article.titre}
                    </h2>
                    <p style={{ color: "#555" }}>{article.chapeau}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}