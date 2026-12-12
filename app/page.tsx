import Image from "next/image";
import { getAllArticles } from "./lib/articles";
import FrontSection from "./FrontSection";
import "./home.css";

export default function Home() {
  const articles = getAllArticles();

  return (
    <main>
      <div className="wrap">
        <FrontSection articles={articles} />

        {/* =========================
            DÉCRYPTAGE
        ========================= */}
        <section className="deco">
          <div>
            <div className="band">
              <h2>Décryptage</h2>
              <em>Analyser. Comprendre. Aller plus loin.</em>
            </div>

            <div className="art">
              <div className="th">
                <Image
                  src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=400&auto=format&fit=crop"
                  alt="Economie"
                  width={330}
                  height={165}
                  style={{ objectFit: "cover", width: "100%", height: "100%" }}
                />
              </div>

              <div>
                <h3>Économie des Comores : quelles perspectives ?</h3>
                <p>Entre opportunités et défis, décryptage des enjeux économiques pour le pays.</p>
                <a className="more" href="#">
                  Lire l'analyse →
                </a>
              </div>
            </div>
          </div>

          <aside className="miss">
            <h2>À ne pas manquer</h2>
            <hr />

            <ul>
              <li><a href="#">Le calendrier des événements culturels</a></li>
              <li><a href="/football">Résultats du championnat comorien</a></li>
              <li><a href="#">Portrait : une femme qui inspire</a></li>
              <li><a href="#">Les clés pour réussir à l'étranger</a></li>
            </ul>
          </aside>
        </section>
      </div>

      {/* --- BANNIÈRE PARTENAIRE / SOUTIEN --- */}
      <div className="partner-banner">
        <div className="partner-container">
          <div className="partner-box">
            <h4>JUWU – Vêtements de sport</h4>
            <p>Découvrez nos maillots, tenues et collections sportives pour affirmer votre style sur et en dehors du terrain.</p>
            <a href="https://www.juwu.fr" target="_blank" rel="noopener noreferrer" className="partner-btn">
              Découvrir la collection
            </a>
          </div>



          <div className="partner-box">
            <h4>Soutenir Le Nguu</h4>
            <p>Aidez-nous à garder une information indépendante et de qualité.</p>
            <a href="#" className="partner-btn highlight">
              Faire un don
            </a>
          </div>

          <div className="partner-box">
            <h4>Nguzo Ya Msomo</h4>
            <p>Soutenez l'éducation et l'avenir de la jeunesse comorienne.</p>
            <a href="https://www.nguzoyamsomo.fr" target="_blank" rel="noopener noreferrer" className="partner-btn">
              Découvrir l'association
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
