const BCT = (() => {
  const CLE = "bct_panier", CLE_FAVORIS = "bct_favoris";
  let memoire = [], memoireFavoris = [];
  const $ = id => document.getElementById(id);
  const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const prix = n => n ? `${n.toLocaleString("fr-FR")} FCFA` : "Prix à confirmer";
  const trouver = id => PRODUITS.find(p => p.id === Number(id));

  // ----- Panier -----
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

  // ----- Favoris -----
  function favoris() {
    let brut = memoireFavoris;
    try { brut = JSON.parse(localStorage.getItem(CLE_FAVORIS)) || []; } catch (e) {}
    return brut.filter(id => trouver(id));
  }
  function basculerFavori(id) {
    const liste = favoris();
    const nouvelle = liste.includes(id) ? liste.filter(x => x !== id) : [...liste, id];
    memoireFavoris = nouvelle;
    try { localStorage.setItem(CLE_FAVORIS, JSON.stringify(nouvelle)); } catch (e) {}
    compter();
  }
  function coeur(id) {
    const actif = favoris().includes(id);
    return `<button type="button" class="coeur" data-favori="${id}" aria-pressed="${actif}" aria-label="Ajouter ou retirer des favoris">${actif ? "♥" : "♡"}</button>`;
  }

  // Met à jour les compteurs et les cœurs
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
        <select aria-label="Pointure pour ${echapper(p.nom)}">
          <option value="">Pointure</option>
          ${p.pointures.map(t => `<option>${t}</option>`).join("")}
        </select>
        <button type="button" class="bouton bouton-principal" data-ajouter="${p.id}">Ajouter au panier</button>
        <a class="bouton bouton-contour" href="produit.html?id=${p.id}">Voir le détail</a>
      </article>`;
  }

  return { $, echapper, prix, trouver, lire, ecrire, compter, notifier, ajouter, whatsapp, carte, favoris, basculerFavori, coeur };
})();

// ----- Images manquantes -----
const SECOURS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#3A2419"/><text x="50" y="53" font-size="9" fill="#F0D59A" text-anchor="middle">Photo à venir</text></svg>');
const secourir = img => {
  if (img.classList.contains("hero-image")) return img.remove();
  if (img.src !== SECOURS) img.src = SECOURS;
};
document.addEventListener("error", e => { if (e.target.tagName === "IMG") secourir(e.target); }, true);
document.querySelectorAll("img").forEach(i => { if (i.complete && !i.naturalWidth) secourir(i); });

// ----- Boutons favoris et panier en haut -----
document.head.insertAdjacentHTML("beforeend", `<style>
  .actions{display:flex;gap:6px;margin-left:auto}
  .actions>*{min-width:46px;height:44px;padding:0 8px;display:flex;align-items:center;justify-content:center;gap:4px;border:1px solid rgba(255,248,238,.25);border-radius:22px;background:rgba(255,248,238,.14);cursor:pointer}
  .coeur{position:absolute;top:16px;right:16px;z-index:2;width:42px;height:42px;border:0;border-radius:50%;background:rgba(27,18,16,.75);color:#F0D59A;font-size:1.4rem;cursor:pointer}
  .coeur.fiche{position:static}
  .favoris-boite{margin:auto;width:min(92vw,420px);max-height:80vh;padding:18px;border:1px solid rgba(255,248,238,.25);border-radius:22px;background:#2A1C17;color:#FFF8EE}
  .favoris-boite::backdrop{background:rgba(0,0,0,.75)}
  .favoris-boite li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0}
  .favoris-boite li .coeur{position:static}
</style>`);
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
  </dialog>`);

function afficherFavoris() {
  const liste = BCT.favoris();
  BCT.$("liste-favoris").innerHTML = liste.length
    ? liste.map(id => `<li><a href="produit.html?id=${id}">${BCT.echapper(BCT.trouver(id).nom)}</a>${BCT.coeur(id)}</li>`).join("")
    : "<li>Aucun favori pour le moment.</li>";
}
BCT.$("ouvrir-favoris").addEventListener("click", () => {
  afficherFavoris();
  BCT.$("boite-favoris").showModal();
});

// Cœur sur la fiche produit
if (BCT.$("ajouter")) {
  const produit = BCT.trouver(new URLSearchParams(location.search).get("id"));
  if (produit) {
    BCT.$("ajouter").parentElement.insertAdjacentHTML("beforeend", BCT.coeur(produit.id));
    BCT.$("ajouter").parentElement.lastElementChild.classList.add("fiche");
  }
}

// ----- Menu, panier, favoris, WhatsApp -----
const menu = BCT.$("menu-toggle"), nav = BCT.$("nav");
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("ouvert")));
document.addEventListener("click", e => {
  const favori = e.target.closest("[data-favori]");
  if (favori) {
    BCT.basculerFavori(Number(favori.dataset.favori));
    if (favori.closest("#boite-favoris")) afficherFavoris();
  }
  const bouton = e.target.closest("[data-ajouter]");
  if (bouton) {
    const choix = bouton.closest(".carte-produit").querySelector("select").value;
    BCT.ajouter(bouton.dataset.ajouter, Number(choix));
  }
  if (e.target.closest(".js-whatsapp")) {
    e.preventDefault();
    BCT.whatsapp(`Bonjour ${CONFIG.nom}, je souhaite des informations.`);
  }
});

// ----- Contenus de l'accueil -----
const remplir = (id, html) => { if (BCT.$(id)) BCT.$(id).innerHTML = html; };
remplir("nouveautes", PRODUITS.filter(p => p.nouveau).map(BCT.carte).join(""));
remplir("meilleures-ventes", PRODUITS.filter(p => p.vente).map(BCT.carte).join(""));
remplir("categories", [...new Set(PRODUITS.map(p => p.categorie))].map(c => `
  <a class="categorie" href="boutique.html?categorie=${encodeURIComponent(c)}">
    <img src="${PRODUITS.find(p => p.categorie === c).images[0]}" alt="" loading="lazy">
    <span>${BCT.echapper(c)}</span>
  </a>`).join(""));
remplir("temoignages", CONFIG.temoignages.map(t => `
  <blockquote class="verre"><p>${BCT.echapper(t.texte)}</p><p>${BCT.echapper(t.auteur)}</p></blockquote>`).join(""));
if (CONFIG.reseaux.length) {
  remplir("reseaux", CONFIG.reseaux.map(r => `<a href="${BCT.echapper(r.url)}" rel="noopener">${BCT.echapper(r.nom)}</a>`).join(" | "));
}
document.querySelectorAll(".js-numero").forEach(el => el.textContent = CONFIG.whatsapp ? "+" + CONFIG.whatsapp : "(numéro à confirmer)");
remplir("annee", new Date().getFullYear());
BCT.compter();
window.addEventListener("pageshow", BCT.compter);
window.addEventListener("storage", BCT.compter);
