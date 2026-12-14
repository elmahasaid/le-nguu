// Exécuté dans Chromium : crée les pages selon le contenu, les articles longs continuent à la page suivante
window.composer = function (date) {
  const erreurs = [], avis = [], renvois = [], departs = {};
  const el = (balise, classe, texte) => Object.assign(document.createElement(balise), { className: classe, textContent: texte || "" });
  const deborde = (c) => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1;
  const sortie = document.querySelector("main");
  const MM = 96 / 25.4;

  function nouvellePage(titre) {
    const page = el("section", "page");
    page.innerHTML = `<header><h1></h1><span>LE NGUU, ${date}, page <b class="num"></b></span></header><div class="zone"></div><footer><span>LE NGUU. Le journal des Comores et d’ailleurs</span><b class="num"></b></footer>`;
    page.querySelector("h1").textContent = titre;
    sortie.append(page);
    return page.querySelector(".zone");
  }
  const pleine = (z) => z.scrollHeight > z.clientHeight + 1;
  const libre = (z) => z.getBoundingClientRect().bottom - (z.lastElementChild ?? z).getBoundingClientRect()[z.lastElementChild ? "bottom" : "top"];

  // Coupe un paragraphe au mot, en gardant gras, italiques et liens
  function couper(p, corps) {
    const points = [], w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode()); ) for (const m of t.data.matchAll(/ /g)) points.push([t, m.index]);
    const partie = (i, debut) => {
      const r = document.createRange();
      r.selectNodeContents(p);
      debut ? r.setEnd(...points[i]) : r.setStart(...points[i]);
      const n = p.cloneNode(false);
      n.append(r.cloneContents());
      return n;
    };
    let bas = 0, haut = points.length - 1, ok = -1;
    while (bas <= haut) {
      const m = (bas + haut) >> 1, essai = partie(m, true);
      corps.append(essai);
      deborde(corps) ? (haut = m - 1) : ((ok = m), (bas = m + 1));
      essai.remove();
    }
    if (ok < 0) return null;
    const tete = partie(ok, true);
    tete.style.textAlignLast = "justify";
    corps.append(tete);
    return partie(ok, false);
  }

  // Place un article ; renvoie la zone où il se termine
  function placer(art, zone, titre) {
    const nom = art.dataset.titre, slug = art.dataset.slug;
    if (zone.children.length && libre(zone) < 95 * MM) zone = nouvellePage(titre);
    for (let tour = 0; tour < 40; tour++) {
      const corps = art.querySelector(".corps");
      zone.append(art);
      if (slug && !departs[slug]) departs[slug] = art;
      if (!pleine(zone)) return zone;
      const renvoi = el("div", "renvoi", "Suite page 00");
      art.append(renvoi);
      const h = zone.getBoundingClientRect().bottom - corps.getBoundingClientRect().top - renvoi.offsetHeight - 3 * MM;
      const noeuds = [...corps.childNodes], reste = [];
      if (h > 20 * MM) {
        Object.assign(corps.style, { height: `${h}px`, columnFill: "auto" });
        while (deborde(corps) && corps.lastChild) {
          const dernier = corps.lastChild;
          dernier.remove();
          if (deborde(corps)) { reste.unshift(dernier); continue; }
          const suite = dernier.nodeName === "P" ? couper(dernier, corps) : null;
          reste.unshift(suite || dernier);
        }
        while (/^H[1-6]$/.test(corps.lastElementChild?.nodeName)) { reste.unshift(corps.lastElementChild); corps.lastElementChild.remove(); }
      }
      if (h <= 20 * MM || !corps.textContent.trim()) {
        // Trop peu de place : l'article entier passe à la page suivante
        renvoi.remove();
        corps.replaceChildren(...noeuds);
        corps.removeAttribute("style");
        if (zone.children.length === 1) { erreurs.push(`« ${nom} » : un élément est plus grand qu’une page.`); return zone; }
        art.remove();
        if (departs[slug] === art) delete departs[slug];
        zone = nouvellePage(titre);
        continue;
      }
      if (!reste.some((x) => x.textContent.trim() || x.nodeName !== "#text")) { renvoi.remove(); return zone; }
      const suite = el("article", "art");
      suite.dataset.titre = nom;
      const tete = el("div", "tete"), sur = el("div", "sur"), c = el("div", "corps");
      tete.append(sur, el("h2", "", nom));
      c.append(...reste);
      suite.append(tete, c);
      renvois.push({ renvoi, sur, origine: art, suite });
      art = suite;
      zone = nouvellePage(titre);
    }
    erreurs.push(`« ${nom} » est trop long (plus de 40 pages).`);
    return zone;
  }

  for (const rub of document.querySelectorAll("#sources > div")) {
    let zone = nouvellePage(rub.dataset.titre);
    for (const bloc of [...rub.children]) {
      if (bloc.classList.contains("art")) zone = placer(bloc, zone, rub.dataset.titre);
      else {
        zone.append(bloc);
        if (pleine(zone) && zone.children.length > 1) (zone = nouvellePage(rub.dataset.titre)).append(bloc);
        if (pleine(zone)) erreurs.push(`Page « ${rub.dataset.titre} » : un tableau ou une publicité dépasse la page.`);
      }
    }
  }

  // L'essentiel : seulement s'il apporte quelque chose, ou pour atteindre un multiple de 4
  const essentiel = document.querySelector("#essentiel").content.firstElementChild;
  if (essentiel) {
    const utile = essentiel.dataset.utile === "1";
    if (utile || document.querySelectorAll(".page").length % 4) {
      document.querySelector(".une").after(essentiel);
      if (deborde(essentiel)) erreurs.push("La page « L’essentiel » dépasse : réduisez les chiffres clés ou la chronologie.");
    }
  }

  const pages = [...document.querySelectorAll(".page")];
  const numero = (e) => pages.indexOf(e.closest(".page")) + 1;
  pages.forEach((p, i) => p.querySelectorAll(".num").forEach((n) => (n.textContent = i + 1)));
  for (const r of renvois) {
    r.renvoi.textContent = `Suite page ${numero(r.suite)}`;
    r.sur.textContent = `Suite de la page ${numero(r.origine)}`;
  }
  for (const r of document.querySelectorAll("[data-ref]")) r.textContent = `Lire page ${numero(departs[r.dataset.ref])}`;
  if (deborde(document.querySelector(".une"))) erreurs.push("La une dépasse : titre ou chapô principal trop long.");

  for (const i of document.querySelectorAll(".page img")) {
    if (!i.naturalWidth) erreurs.push(`Image introuvable : ${i.src}`);
    else if (i.clientWidth && i.naturalWidth / (i.clientWidth / 96) < 150) avis.push(`Photo trop petite pour l’impression (${i.naturalWidth} px de large) : ${i.src.split("/").pop()}`);
  }
  return { erreurs, avis, classements: pages.filter((p) => p.querySelector(".classement")).length };
};
