const BCT = (() => {
  const CLE = "bct_panier";
  let memoire = [];
  const $ = id => document.getElementById(id);
  const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const prix = n => n ? `${n.toLocaleString("fr-FR")} FCFA` : "Prix à confirmer";
  const trouver = id => PRODUITS.find(p => p.id === Number(id));

  // Panier : [{ id, pointure, q }]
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
  function compter() {
    const total = lire().reduce((s, a) => s + a.q, 0);
    document.querySelectorAll(".compteur-panier").forEach(el => el.textContent = total);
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

  return { $, echapper, prix, trouver, lire, ecrire, compter, notifier, ajouter, whatsapp, carte };
})();

// Images manquantes
const SECOURS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#3A2419"/><text x="50" y="53" font-size="9" fill="#F0D59A" text-anchor="middle">Photo à venir</text></svg>');
const secourir = img => { if (img.src !== SECOURS) img.src = SECOURS; };
document.addEventListener("error", e => { if (e.target.tagName === "IMG") secourir(e.target); }, true);
document.querySelectorAll("img").forEach(i => { if (i.complete && !i.naturalWidth) secourir(i); });

// Menu, panier, WhatsApp
const menu = BCT.$("menu-toggle"), nav = BCT.$("nav");
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("ouvert")));
document.addEventListener("click", e => {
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

// Contenus de l'accueil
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
window.addEventListener("pageshow", BCT.compter)
window.addEventListener("storage", BCT.compter);
