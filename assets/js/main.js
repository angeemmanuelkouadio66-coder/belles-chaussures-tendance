const BCT = (() => {
  const CLE = "bct_panier", CLE_FAVORIS = "bct_favoris";
  let memoire = [], memoireFavoris = [];
  const $ = id => document.getElementById(id);
  const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const prix = n => n ? `${n.toLocaleString("fr-FR")} FCFA` : "Prix à confirmer";
  const trouver = id => PRODUITS.find(p => p.id === Number(id));

  function lire() {
    let brut = memoire;
    try { brut = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) {}
    return brut.filter(a => trouver(a.id)?.pointures.includes(a.pointure) && a.q > 0);
  }
  function ecrire(panier) {
    memoire = panier;
    try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch (e) {}
    compter();
  }
  function favoris() {
    let brut = memoireFavoris;
    try { brut = JSON.parse(localStorage.getItem(CLE_FAVORIS)) || []; } catch (e) {}
    return brut.filter(id => trouver(id));
  }
  function basculerFavori(id) {
    const liste = favoris();
    memoireFavoris = liste.includes(id) ? liste.filter(x => x !== id) : [...liste, id];
    try { localStorage.setItem(CLE_FAVORIS, JSON.stringify(memoireFavoris)); } catch (e) {}
    compter();
  }
  function coeur(id) {
    const actif = favoris().includes(id);
    return `<button type="button" class="coeur" data-favori="${id}" aria-pressed="${actif}" aria-label="Ajouter ou retirer des favoris">${actif ? "♥" : "♡"}</button>`;
  }
  function compter() {
    const total = lire().reduce((s, a) => s + a.q, 0);
    document.querySelectorAll(".compteur-panier").forEach(el => el.textContent = total);
    const liste = favoris();
    document.querySelectorAll(".compteur-favoris").forEach(el => el.textContent = liste.length);
    document.querySelectorAll("[data-favori]").forEach(b => {
      const actif = liste.includes(Number(b.dataset.favori));
      b.setAttribute("aria-pressed", actif);
      b.textContent = actif ? "♥" : "♡";
    });
  }
  let minuteur;
  function notifier(texte) {
    $("notification").textContent = texte;
    $("notification").classList.add("visible");
    clearTimeout(minuteur);
    minuteur = setTimeout(() => $("notification").classList.remove("visible"), 3000);
  }
  function ajouter(id, pointure, q = 1) {
    const produit = trouver(id);
    if (!produit || !produit.pointures.includes(pointure)) {
      notifier("Choisissez votre pointure.");
      return false;
    }
    const panier = lire();
    const ligne = panier.find(a => a.id === produit.id && a.pointure === pointure);
    if (ligne) ligne.q = Math.min(ligne.q + q, 99);
    else panier.push({ id: produit.id, pointure, q });
    ecrire(panier);
    notifier(`${produit.nom} (${pointure}) ajouté au panier`);
    return true;
  }
  function whatsapp(message) {
    const numero = CONFIG.whatsapp.replace(/\D/g, "");
    if (!numero) { notifier("Numéro WhatsApp à configurer."); return false; }
    location.href = `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
    return true;
  }
  function carte(p) {
    const promo = p.ancienPrix > p.prix && p.prix > 0;
    const badge = promo ? "Promotion" : p.nouveau ? "Nouveau" : "";
    return `
      <article class="carte-produit">
        ${badge ? `<span class="badge">${badge}</span>` : ""}
        ${coeur(p.id)}
        <img src="${echapper(p.images[0])}" alt="${echapper(p.nom)}" loading="lazy">
        <h3>${echapper(p.nom)}</h3>
        <p class="prix">${prix(p.prix)}${promo ? `<del>${prix(p.ancienPrix)}</del>` : ""}</p>
        <a class="bouton bouton-principal" href="produit.html?id=${p.id}">Voir</a>
      </article>`;
  }
  return { $, echapper, prix, trouver, lire, ecrire, compter, notifier, ajouter, whatsapp, carte, favoris, basculerFavori, coeur };
})();

// Images manquantes
const SECOURS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#3A2419"/><text x="50" y="53" font-size="9" fill="#F0D59A" text-anchor="middle">Photo à venir</text></svg>');
const secourir = img => { if (img.src !== SECOURS) img.src = SECOURS; };
document.addEventListener("error", e => { if (e.target.tagName === "IMG") secourir(e.target); }, true);
document.querySelectorAll("img").forEach(i => { if (i.complete && !i.naturalWidth) secourir(i); });

// Styles, boutons du haut, barre du bas et favoris
document.head.insertAdjacentHTML("beforeend", `<style>
  .actions{display:flex;gap:6px;margin-left:auto}
  .actions>*{min-width:46px;height:44px;padding:0 8px;display:flex;align-items:center;justify-content:center;gap:4px;border:1px solid rgba(255,248,238,.25);border-radius:22px;background:rgba(255,248,238,.14);cursor:pointer}
  .coeur{position:absolute;top:16px;right:16px;z-index:2;width:42px;height:42px;border:0;border-radius:50%;background:rgba(27,18,16,.75);color:#F0D59A;font-size:1.4rem;cursor:pointer}
  .coeur.fiche{position:static}
  .favoris-boite{margin:auto;width:min(92vw,420px);max-height:80vh;padding:18px;border:1px solid rgba(255,248,238,.25);border-radius:22px;background:#2A1C17;color:#FFF8EE}
  .favoris-boite::backdrop{background:rgba(0,0,0,.75)}
  .favoris-boite li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0}
  .favoris-boite li .coeur{position:static}
  .barre-app{display:none}
  @media (max-width:899px){
    body{padding-bottom:84px}
    .entete{justify-content:center;top:6px;padding:8px}
    .entete .menu-toggle,.entete .nav,.entete .actions,.pied{display:none}
    .section{padding-block:12px}
    .grille-categories{display:flex;overflow-x:auto;gap:14px;padding-block:8px}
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

BCT.$("menu-toggle").insertAdjacentHTML("beforebegin", `
  <div class="actions">
    <button type="button" id="ouvrir-favoris" aria-label="Voir mes favoris">♡ <span class="compteur-favoris">0</span></button>
    <a href="panier.html" aria-label="Voir mon panier">🛒 <span class="compteur-panier">0</span></a>
  </div>`);
document.body.insertAdjacentHTML("beforeend", `
  <dialog class="favoris-boite" id="boite-favoris">
    <form method="dialog"><button class="bouton bouton-principal">Fermer</button></form>
    <h2>Mes favoris</h2>
    <ul id="liste-favoris"></ul>
  </dialog>
  <nav class="barre-app" aria-label="Navigation">
    ${onglet("index.html", "⌂", "Accueil")}
    <button type="button" id="onglet-favoris"><b aria-hidden="true">♡</b>Favoris</button>
    ${onglet("panier.html", "🛒", 'Panier (<span class="compteur-panier">0</span>)')}
    ${onglet("contact.html", "✆", "Contact")}
  </nav>`);

function afficherFavoris() {
  const liste = BCT.favoris();
  BCT.$("liste-favoris").innerHTML = liste.length
    ? liste.map(id => `<li><a href="produit.html?id=${id}">${BCT.echapper(BCT.trouver(id).nom)}</a>${BCT.coeur(id)}</li>`).join("")
    : "<li>Aucun favori pour le moment.</li>";
}
const ouvrirFavoris = () => { afficherFavoris(); BCT.$("boite-favoris").showModal(); };
BCT.$("ouvrir-favoris").addEventListener("click", ouvrirFavoris);
BCT.$("onglet-favoris").addEventListener("click", ouvrirFavoris);

// Cœur sur la fiche produit
if (BCT.$("ajouter")) {
  const produit = BCT.trouver(new URLSearchParams(location.search).get("id"));
  if (produit) {
    BCT.$("ajouter").parentElement.insertAdjacentHTML("beforeend", BCT.coeur(produit.id));
    BCT.$("ajouter").parentElement.lastElementChild.classList.add("fiche");
  }
}

// Menu, favoris, WhatsApp et ajout depuis les suggestions
const menu = BCT.$("menu-toggle"), nav = BCT.$("nav");
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("ouvert")));
document.addEventListener("click", e => {
  const favori = e.target.closest("[data-favori]");
  if (favori) {
    BCT.basculerFavori(Number(favori.dataset.favori));
    if (favori.closest("#boite-favoris")) afficherFavoris();
  }
  if (e.target.closest(".js-whatsapp")) {
    e.preventDefault();
    BCT.whatsapp(`Bonjour ${CONFIG.nom}, je souhaite des informations.`);
  }
});

// Catégories, réseaux, pied de page
const remplir = (id, html) => { if (BCT.$(id)) BCT.$(id).innerHTML = html; };
remplir("categories", [...new Set(PRODUITS.map(p => p.categorie))].map(c => `
  <a class="categorie" href="index.html?categorie=${encodeURIComponent(c)}">
    <img src="${BCT.echapper(PRODUITS.find(p => p.categorie === c).images[0])}" alt="" loading="lazy">
    <span>${BCT.echapper(c)}</span>
  </a>`).join(""));
if (CONFIG.reseaux.length) {
  remplir("reseaux", CONFIG.reseaux.map(r => `<a href="${BCT.echapper(r.url)}" rel="noopener">${BCT.echapper(r.nom)}</a>`).join(" | "));
}
document.querySelectorAll(".js-numero").forEach(el => el.textContent = CONFIG.whatsapp ? "+" + CONFIG.whatsapp : "(numéro à confirmer)");
remplir("annee", new Date().getFullYear());
// ===== Icônes dessinées (sans emoji) =====
(() => {
  const icone = trace =>
    `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trace}</svg>`;

  const maison = icone('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>');
  const coeur = icone('<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>');
  const panier = icone('<path d="M2 3h3l2.5 12h11L21 7H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>');
  const bulle = icone('<path d="M4 5h16v11H9l-5 4z"/>');
  const compteur = '<span class="compteur-panier">0</span>';

  const remplacer = (selecteur, contenu) => {
    const element = document.querySelector(selecteur);
    if (element) element.innerHTML = contenu;
  };

  // Barre du bas
  remplacer('.barre-app a[href="index.html"]', `${maison}<span>Accueil</span>`);
  remplacer('#onglet-favoris', `${coeur}<span>Favoris</span>`);
  remplacer('.barre-app a[href="panier.html"]', `${panier}<span>Panier (${compteur})</span>`);
  remplacer('.barre-app a[href="contact.html"]', `${bulle}<span>Contact</span>`);

  // Boutons du haut (ordinateur)
  remplacer('.actions a[href="panier.html"]', `${panier} ${compteur}`);

  BCT.compter();
})();
BCT.compter();
window.addEventListener("pageshow", BCT.compter);
window.addEventListener("storage", BCT.compter);
