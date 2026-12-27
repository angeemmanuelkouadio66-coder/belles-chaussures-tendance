// ===== Présentation type application (téléphone) =====
(() => {
  document.head.insertAdjacentHTML("beforeend", `<style>
    .barre-app{display:none}
    @media (max-width:899px){
      body{padding-bottom:84px}
      .entete{justify-content:center;top:6px;padding:8px}
      .entete .menu-toggle,.entete .nav,.entete .actions,.pied,.section-secondaire{display:none}
      .hero{min-height:320px}
      .hero-contenu{padding:16px;margin:10px}
      .hero-contenu h1{font-size:1.7rem}
      .section{padding-block:20px}
      .grille-categories{display:flex;overflow-x:auto;gap:14px;padding-bottom:6px}
      .categorie{flex:0 0 88px;aspect-ratio:1;border-radius:50%}
      .categorie span{inset:auto 4px 6px;padding:3px;font-size:.72rem}
      .barre-app{display:flex;position:fixed;left:8px;right:8px;bottom:8px;z-index:25;padding:6px;border:1px solid rgba(255,248,238,.22);border-radius:26px;background:rgba(42,28,23,.94)}
      .barre-app>*{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:54px;border:0;border-radius:20px;background:none;font-size:.72rem;cursor:pointer}
      .barre-app b{font-size:1.25rem;line-height:1.2}
      .barre-app .courant{background:rgba(217,179,108,.22);color:#F0D59A}
      .notification{bottom:88px}
    }
  </style>`);

  const page = location.pathname.split("/").pop() || "index.html";
  const onglet = (lien, icone, nom) =>
    `<a href="${lien}" ${page === lien ? 'class="courant" aria-current="page"' : ""}><b aria-hidden="true">${icone}</b>${nom}</a>`;

  document.body.insertAdjacentHTML("beforeend", `
    <nav class="barre-app" aria-label="Navigation">
      ${onglet("index.html", "⌂", "Accueil")}
      ${onglet("boutique.html", "⌕", "Boutique")}
      <button type="button" id="onglet-favoris"><b aria-hidden="true">♡</b>Favoris</button>
      ${onglet("panier.html", "🛒", 'Panier (<span class="compteur-panier">0</span>)')}
      ${onglet("contact.html", "✆", "Contact")}
    </nav>`);

  BCT.$("onglet-favoris").addEventListener("click", () => BCT.$("ouvrir-favoris").click());

  // Accueil plus court sur téléphone
  document.querySelectorAll(".grille-avantages").forEach(g => g.closest("section").classList.add("section-secondaire"));
  BCT.compter();
})();
