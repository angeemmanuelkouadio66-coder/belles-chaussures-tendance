const BCT = (() => {
  const CLE = "bct_panier", CLE_FAVORIS = "bct_favoris";
  let memoire = [], memoireFavoris = [];
  const $ = id => document.getElementById(id);
  const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const prix = n => n ? `${n.toLocaleString("fr-FR")} FCFA` : "Prix à confirmer";
  const trouver = id => PRODUITS.find(p => p.id === Number(id));
  const stocker = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} };
  const charger = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) || defaut; } catch (e) { return defaut; } };

  const lire = () => charger(CLE, memoire).filter(a => trouver(a.id)?.pointures.includes(a.pointure) && a.q > 0);
  const ecrire = panier => { memoire = panier; stocker(CLE, panier); compter(); };
  const favoris = () => charger(CLE_FAVORIS, memoireFavoris).filter(id => trouver(id));
  function basculerFavori(id) {
    const liste = favoris();
    memoireFavoris = liste.includes(id) ? liste.filter(x => x !== id) : [...liste, id];
    stocker(CLE_FAVORIS, memoireFavoris);
    compter();
  }
  const coeur = id => `<button type="button" class="coeur ${favoris().includes(id) ? "aime" : ""}" data-favori="${id}" aria-label="Favori"><svg viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/></svg></button>`;

  function compter() {
    const total = lire().reduce((s, a) => s + a.q, 0);
    document.querySelectorAll(".compteur-panier").forEach(el => el.textContent = total);
    const liste = favoris();
    document.querySelectorAll("[data-favori]").forEach(b => b.classList.toggle("aime", liste.includes(Number(b.dataset.favori))));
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
    if (!produit || !produit.pointures.includes(pointure)) { notifier("Choisissez votre pointure."); return false; }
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
  const carte = p => `
    <article class="carte-produit">
      ${coeur(p.id)}
      <img src="${echapper(p.images[0])}" alt="${echapper(p.nom)}" loading="lazy">
      <h3>${echapper(p.nom)}</h3>
      <p class="prix">${prix(p.prix)}</p>
      <a class="bouton bouton-principal" href="produit.html?id=${p.id}">Choisir ma pointure</a>
    </article>`;

  return { $, echapper, prix, trouver, lire, ecrire, compter, notifier, ajouter, whatsapp, carte, favoris, basculerFavori, coeur };
})();

// ----- Apparence (comme MAKOSHOP) : couleurs modifiables ici -----
document.head.insertAdjacentHTML("beforeend", `<style>
  :root{--fond:#0A0A0A;--or:#FF6B00;--or2:#FF8500;--creme:#FFF;--doux:#B5B5B5;--verre:rgba(255,255,255,.08)}
  body{background:radial-gradient(circle at 0 45%,rgba(255,107,0,.35),transparent 28rem),var(--fond)}
  h1,h2,h3,.logo{font-family:system-ui,Roboto,sans-serif}
  svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .icones{display:flex;margin-left:auto}
  .icones>*,.menu-toggle{position:relative;width:44px;height:44px;padding:0;display:grid;place-content:center;border:0;background:none;cursor:pointer}
  .icones .compteur-panier{position:absolute;top:0;right:0;min-width:18px;border-radius:9px;background:var(--or);color:#000;font-size:.7rem;font-weight:800;text-align:center}
  .hero,.categorie{background:#141414}
  .hero-contenu,.categorie span{background:rgba(10,10,10,.6)}
  .nav,.notification{background:rgba(20,20,20,.97)}
  input,select,textarea{background:rgba(10,10,10,.65)}
  .categorie span{text-align:left;font-weight:700}
  .coeur{position:absolute;top:16px;right:16px;z-index:2;width:40px;height:40px;display:grid;place-content:center;border:0;border-radius:50%;background:rgba(10,10,10,.75);color:#fff;cursor:pointer}
  .coeur.aime{color:var(--or)} .coeur.aime svg{fill:currentColor}
  .coeur.fiche{position:static}
  .haut{position:fixed;right:14px;bottom:14px;z-index:15;width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(20,20,20,.85);cursor:pointer;display:grid;place-content:center}
  #produits,#bloc-categories{scroll-margin-top:90px}
</style>`);

// ----- Images manquantes -----
const SECOURS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#141414"/></svg>');
const secourir = img => {
  // Sans hero.jpg, on utilise la photo du premier article
  if (img.id === "hero-image" && !img.dataset.essai && PRODUITS[0]) {
    img.dataset.essai = "1";
    img.src = PRODUITS[0].images[0];
  } else if (img.src !== SECOURS) img.src = SECOURS;
};
document.addEventListener("error", e => { if (e.target.tagName === "IMG") secourir(e.target); }, true);
document.querySelectorAll("img[src]").forEach(i => { if (i.complete && !i.naturalWidth) secourir(i); });

// ----- En-tête : loupe, panier dessiné, menu -----
const icone = trace => `<svg viewBox="0 0 24 24" aria-hidden="true">${trace}</svg>`;
const menu = BCT.$("menu-toggle"), nav = BCT.$("nav");
menu.innerHTML = icone('<path d="M3 6h18M3 12h18M3 18h18"/>');
menu.setAttribute("aria-label", "Menu");
menu.insertAdjacentHTML("beforebegin", `
  <div class="icones">
    <a href="index.html?recherche=1#produits" id="loupe" aria-label="Rechercher">${icone('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')}</a>
    <a href="panier.html" aria-label="Panier">${icone('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>')}<span class="compteur-panier">0</span></a>
  </div>`);
nav.innerHTML = `<a href="index.html">Accueil</a><a href="index.html#bloc-categories">Catégories</a>
  <a href="#" id="voir-favoris">Mes favoris</a><a href="panier.html">Mon panier</a><a href="contact.html">Contact</a>`;
const fermerMenu = () => { nav.classList.remove("ouvert"); menu.setAttribute("aria-expanded", "false"); };
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("ouvert")));
nav.addEventListener("click", fermerMenu);

if (BCT.$("recherche")) {
  BCT.$("loupe").addEventListener("click", e => { e.preventDefault(); BCT.$("recherche").focus(); });
  if (new URLSearchParams(location.search).has("recherche")) setTimeout(() => BCT.$("recherche").focus(), 100);
}

// ----- Favoris -----
document.body.insertAdjacentHTML("beforeend", `
  <dialog class="zoom" id="boite-favoris">
    <div class="panneau" style="background:#141414;color:#fff">
      <form method="dialog"><button class="bouton bouton-principal">Fermer</button></form>
      <h2>Mes favoris</h2><ul id="liste-favoris"></ul>
    </div>
  </dialog>
  <button type="button" class="haut" id="haut" aria-label="Retour en haut">${icone('<path d="M12 19V5M6 11l6-6 6 6"/>')}</button>`);
BCT.$("voir-favoris").addEventListener("click", e => {
  e.preventDefault();
  const liste = BCT.favoris();
  BCT.$("liste-favoris").innerHTML = liste.length
    ? liste.map(id => `<li><p><a href="produit.html?id=${id}">${BCT.echapper(BCT.trouver(id).nom)} : ${BCT.prix(BCT.trouver(id).prix)}</a></p></li>`).join("")
    : "<li>Aucun favori pour le moment.</li>";
  BCT.$("boite-favoris").showModal();
});
BCT.$("haut").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Cœur sur la fiche produit
if (BCT.$("ajouter")) {
  const produit = BCT.trouver(new URLSearchParams(location.search).get("id"));
  if (produit) {
    BCT.$("ajouter").parentElement.insertAdjacentHTML("beforeend", BCT.coeur(produit.id));
    BCT.$("ajouter").parentElement.lastElementChild.classList.add("fiche");
  }
}

document.addEventListener("click", e => {
  const favori = e.target.closest("[data-favori]");
  if (favori) BCT.basculerFavori(Number(favori.dataset.favori));
  if (e.target.closest(".js-whatsapp")) {
    e.preventDefault();
    BCT.whatsapp(`Bonjour ${CONFIG.nom}, je souhaite des informations.`);
  }
});

// ----- Contenus -----
const remplir = (id, html) => { if (BCT.$(id)) BCT.$(id).innerHTML = html; };
remplir("categories", [...new Set(PRODUITS.map(p => p.categorie))].map(c => `
  <a class="categorie" href="index.html?categorie=${encodeURIComponent(c)}#produits">
    <img src="${BCT.echapper(PRODUITS.find(p => p.categorie === c).images[0])}" alt="" loading="lazy">
    <span>${BCT.echapper(c)}</span>
  </a>`).join(""));
if (CONFIG.reseaux.length) {
  remplir("reseaux", CONFIG.reseaux.map(r => `<a href="${BCT.echapper(r.url)}" rel="noopener">${BCT.echapper(r.nom)}</a>`).join(" | "));
}
document.querySelectorAll(".js-numero").forEach(el => el.textContent = CONFIG.whatsapp ? "+" + CONFIG.whatsapp : "");
remplir("annee", new Date().getFullYear());
BCT.compter();
window.addEventListener("pageshow", BCT.compter);
window.addEventListener("storage", BCT.compter);

// ===== Retouches de présentation =====
(() => {
  document.head.insertAdjacentHTML("beforeend", `<style>
    .entete{background:rgba(15,15,15,.9)}

    /* Petites cartes, 2 par ligne */
    .grille-produits{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .carte-produit{padding:6px;gap:4px;border-radius:16px}
    .carte-produit img{border-radius:12px}
    .carte-produit h3{font-size:.85rem}
    .carte-produit .prix{font-size:.9rem;margin:0}
    .carte-produit .bouton{min-height:40px;padding:6px;font-size:.75rem}
    .carte-produit .coeur{width:34px;height:34px;top:10px;right:10px}
    @media (min-width:700px){.grille-produits{grid-template-columns:repeat(4,minmax(0,1fr))}}

    /* Catégories : le nom seulement */
    .grille-categories{display:flex;flex-wrap:wrap;gap:10px}
    .categorie{aspect-ratio:auto;border-radius:30px;background:none}
    .categorie img{display:none}
    .categorie span{position:static;display:block;padding:10px 22px;border-radius:30px;border:1px solid var(--or)}

    /* Nouvelle bannière */
    .hero{min-height:420px;background:
      radial-gradient(circle at 85% 12%,#FF8500 0 70px,transparent 71px),
      radial-gradient(circle at 85% 12%,rgba(255,107,0,.3) 0 130px,transparent 131px),
      linear-gradient(150deg,#2b1205,#0A0A0A 60%,#5a2400)}
    .hero-image{display:none}
    .hero-contenu{background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}

    /* Texte qui défile */
    .defilant{overflow:hidden;white-space:nowrap;margin:14px 0;padding:10px 0;background:var(--or);color:#000;font-weight:800}
    .defilant div{display:inline-block;animation:defile 14s linear infinite}
    .defilant span{padding-right:40px}
    @keyframes defile{to{transform:translateX(-50%)}}

    .retour{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;margin-bottom:12px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);cursor:pointer}
  </style>`);

  // Texte défilant sous la bannière
  const hero = document.querySelector(".hero");
  if (hero) {
    const texte = "<span>Nouvelle collection</span><span>Choisissez votre pointure</span><span>Commandez sur WhatsApp</span>";
    hero.insertAdjacentHTML("afterend", `<div class="defilant"><div>${texte}${texte}</div></div>`);
  } else {
    // Flèche retour sur les autres pages
    document.querySelector('#contenu > p > a[href="boutique.html"]')?.parentElement.remove();
    BCT.$("contenu").insertAdjacentHTML("afterbegin", `<button type="button" class="retour" aria-label="Retour"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>`);
    document.querySelector(".retour").addEventListener("click", () => {
      if (document.referrer.startsWith(location.origin) && history.length > 1) history.back();
      else location.href = "index.html";
    });
  }

  // Effet quand on appuie
  document.addEventListener("pointerdown", e => {
    const cible = e.target.closest(".bouton, button, .categorie");
    if (!cible) return;
    cible.animate([
      { transform: "scale(1)", filter: "brightness(1)" },
      { transform: "scale(.92)", filter: "brightness(1.4)", boxShadow: "0 0 0 8px rgba(255,107,0,.35)" },
      { transform: "scale(1)", filter: "brightness(1)" }
    ], { duration: 320, easing: "ease-out" });
  });
})();
