(() => {
  const $ = BCT.$;
  const champs = ["recherche", "categorie", "pointure", "prix-max", "tri"].map($);
  const [recherche, categorie, pointure, prixMax, tri] = champs;
  const normaliser = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // Listes créées depuis products.js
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

    // Les prix à confirmer restent à la fin
    const parPrix = sens => (a, b) => (!a.prix - !b.prix) || sens * (a.prix - b.prix);
    if (tri.value === "croissant") liste.sort(parPrix(1));
    else if (tri.value === "decroissant") liste.sort(parPrix(-1));
    else liste.sort((a, b) => b.nouveau - a.nouveau);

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
  afficher();
})();
