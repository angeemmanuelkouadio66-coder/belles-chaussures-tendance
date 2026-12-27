// Filtres repliés : seule la recherche reste visible
(() => {
  const outils = document.querySelector(".outils");
  const caches = [...outils.children].slice(1);
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "bouton bouton-contour";
  bouton.textContent = "Filtres";
  bouton.setAttribute("aria-expanded", "false");
  caches.forEach(element => element.hidden = true);
  outils.children[0].after(bouton);
  bouton.addEventListener("click", () => {
    const ouvrir = caches[0].hidden;
    caches.forEach(element => element.hidden = !ouvrir);
    bouton.setAttribute("aria-expanded", ouvrir);
    bouton.textContent = ouvrir ? "Masquer les filtres" : "Filtres";
  });
})();
