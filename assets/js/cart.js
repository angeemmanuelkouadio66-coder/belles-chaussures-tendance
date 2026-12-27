(() => {
  const $ = BCT.$;

  function afficher() {
    const panier = BCT.lire();
    $("panier-vide").hidden = panier.length > 0;
    $("panier-contenu").hidden = panier.length === 0;

    $("liste-panier").innerHTML = panier.map((a, i) => {
      const p = BCT.trouver(a.id);
      return `
        <li class="article-panier">
          <img src="${BCT.echapper(p.images[0])}" alt="${BCT.echapper(p.nom)}">
          <div>
            <h3>${BCT.echapper(p.nom)}</h3>
            <p>Pointure ${a.pointure} · ${BCT.prix(p.prix)}</p>
            <div class="quantite">
              <button type="button" data-i="${i}" data-action="moins" aria-label="Diminuer">−</button>
              <span>${a.q}</span>
              <button type="button" data-i="${i}" data-action="plus" aria-label="Augmenter">+</button>
            </div>
            <p>Sous-total : ${BCT.prix(p.prix * a.q)}</p>
            <button type="button" class="supprimer" data-i="${i}" data-action="supprimer">Supprimer</button>
          </div>
        </li>`;
    }).join("");

    const total = panier.reduce((s, a) => s + BCT.trouver(a.id).prix * a.q, 0);
    const incomplet = panier.some(a => !BCT.trouver(a.id).prix);
    const texte = BCT.prix(total) + (total && incomplet ? " (partiel)" : "");
    $("sous-total").textContent = $("total").textContent = texte;
  }

  $("liste-panier").addEventListener("click", e => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    const panier = BCT.lire();
    const i = Number(b.dataset.i);
    if (!panier[i]) return afficher();
    if (b.dataset.action === "plus") panier[i].q = Math.min(panier[i].q + 1, 99);
    if (b.dataset.action === "moins") panier[i].q = Math.max(panier[i].q - 1, 1);
    if (b.dataset.action === "supprimer") panier.splice(i, 1);
    BCT.ecrire(panier);
    afficher();
  });

  $("vider").addEventListener("click", () => {
    if (confirm("Vider tout le panier ?")) {
      BCT.ecrire([]);
      afficher();
    }
  });

  window.addEventListener("pageshow", afficher);
  window.addEventListener("storage", afficher);
  afficher();
})();
