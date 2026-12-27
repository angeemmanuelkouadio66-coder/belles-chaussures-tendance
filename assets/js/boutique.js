(() => {
  const $ = BCT.$;
  const champs = ["recherche", "categorie", "pointure", "prix-max", "tri"].map($);
  const [recherche, categorie, pointure, prixMax, tri] = champs;
  const normaliser = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  [...new Set(PRODUITS.map(p => p.categorie))].forEach(c => categorie.add(new Option(c)));
  [...new Set(PRODUITS.flatMap(p => p.pointures))].sort((a, b) => a - b)
    .forEach(t => pointure.add(new Option(t)));
  categorie.value = new URLSearchParams(location.search).get("categorie") || "";
  if (categorie.selectedIndex < 0) categorie.value = "";

  function afficher() {
    const mot = normaliser(recherche.value.trim());
    const max = Number(prixMax.value);
    const liste = PRODUITS.filter(p =>
      normaliser(p.nom).includes(mot) &&
      (!categorie.value || p.categorie === categorie.value) &&
      (!pointure.value || p.pointures.includes(Number(pointure.value))) &&
      (!max || (p.prix > 0 && p.prix <= max)));

    const parPrix = sens => (a, b) => (!a.prix - !b.prix) || sens * (a.prix - b.prix);
    if (tri.value === "croissant") liste.sort(parPrix(1));
    else if (tri.value === "decroissant") liste.sort(parPrix(-1));
    else liste.sort((a, b) => b.nouveau - a.nouveau || b.id - a.id);

    $("catalogue").innerHTML = liste.map(BCT.carte).join("");
    $("nombre").textContent = `${liste.length} modèle${liste.length > 1 ? "s" : ""}`;
    $("vide").hidden = liste.length > 0;
  }

  champs.forEach(c => c.addEventListener("input", afficher));
  $("reinitialiser").addEventListener("click", () => {
    recherche.value = categorie.value = pointure.value = prixMax.value = "";
    tri.value = "nouveau";
    afficher();
  });

  // Filtres repliés
  const outils = document.querySelector(".outils");
  const caches = [...outils.children].slice(1);
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "bouton bouton-contour";
  bouton.textContent = "Filtres";
  caches.forEach(e => e.hidden = true);
  outils.children[0].after(bouton);
  bouton.addEventListener("click", () => {
    const ouvrir = caches[0].hidden;
    caches.forEach(e => e.hidden = !ouvrir);
    bouton.textContent = ouvrir ? "Masquer les filtres" : "Filtres";
  });

  afficher();
})();
