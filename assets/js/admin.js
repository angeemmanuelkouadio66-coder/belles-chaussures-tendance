// Clé publique : les règles de sécurité de la base protègent les données
const base = supabase.createClient(
  "https://tithfjinhskacnjmnmyg.supabase.co",
  "sb_publishable_pjC4uNgZ3BqOjkh01RLgzw_Oz1GgNd_"
);
const $ = id => document.getElementById(id);
const dire = texte => { $("message").textContent = texte; window.scrollTo(0, 0); };
let enCours = null;

async function verifier() {
  const { data: { session } } = await base.auth.getSession();
  let admin = false;
  if (session) {
    const { data } = await base.from("admins").select("user_id");
    admin = !!data && data.length > 0;
    if (!admin) dire("Ce compte n'a pas encore les droits admin.");
  }
  $("connexion").hidden = admin;
  $("espace").hidden = !admin;
  if (admin) charger();
}

$("connexion").addEventListener("submit", async e => {
  e.preventDefault();
  const { error } = await base.auth.signInWithPassword({ email: $("email").value.trim(), password: $("mdp").value });
  if (error) return dire("Connexion refusée : vérifie l'e-mail et le mot de passe.");
  dire("");
  verifier();
});
$("deconnexion").addEventListener("click", async () => { await base.auth.signOut(); location.reload(); });

async function charger() {
  const { data, error } = await base.from("produits").select("*").order("id");
  if (error) return dire("Chargement impossible : " + error.message);
  $("liste").replaceChildren(...data.map(p => {
    const li = document.createElement("li");
    li.className = "article-panier";
    const img = document.createElement("img");
    img.src = p.images[0] || "";
    img.alt = "";
    const infos = document.createElement("div");
    const titre = document.createElement("h3");
    titre.textContent = p.nom;
    const prix = document.createElement("p");
    prix.textContent = p.prix ? `${p.prix} FCFA` : "Prix à confirmer";
    infos.append(titre, prix);
    [["Modifier", modifier], ["Supprimer", supprimer]].forEach(([texte, action]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "supprimer";
      b.style.marginRight = "20px";
      b.textContent = texte;
      b.addEventListener("click", () => action(p));
      infos.append(b);
    });
    li.append(img, infos);
    return li;
  }));
}

function modifier(p) {
  enCours = p;
  ["nom", "categorie", "prix", "description"].forEach(c => $(c).value = p[c]);
  $("ancien").value = p.ancien_prix;
  $("pointures").value = p.pointures.join(",");
  $("nouveau").checked = p.nouveau;
  $("vente").checked = p.vente;
  $("photos").value = "";
  $("titre-form").textContent = "Modifier l'article";
  $("form-produit").scrollIntoView();
}
function vider() {
  enCours = null;
  $("form-produit").reset();
  $("titre-form").textContent = "Ajouter un article";
}
$("annuler").addEventListener("click", vider);

// Réduit la photo avant l'envoi
async function envoyerPhoto(fichier, numero) {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, 1000 / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  const dessin = toile.getContext("2d");
  dessin.fillStyle = "#fff";
  dessin.fillRect(0, 0, toile.width, toile.height);
  dessin.drawImage(image, 0, 0, toile.width, toile.height);
  const blob = await new Promise(ok => toile.toBlob(ok, "image/jpeg", 0.82));
  const nom = `${Date.now()}-${numero}.jpg`;
  const { error } = await base.storage.from("photos").upload(nom, blob, { contentType: "image/jpeg" });
  if (error) throw error;
  return base.storage.from("photos").getPublicUrl(nom).data.publicUrl;
}

$("form-produit").addEventListener("submit", async e => {
  e.preventDefault();
  const pointures = [...new Set($("pointures").value.split(",").map(Number))]
    .filter(n => Number.isInteger(n) && n > 0);
  if (!pointures.length) return dire("Indique au moins une pointure.");
  $("enregistrer").disabled = true;
  dire("Envoi en cours…");
  try {
    const produit = {
      nom: $("nom").value.trim(),
      categorie: $("categorie").value,
      prix: Number($("prix").value),
      ancien_prix: Number($("ancien").value),
      pointures,
      description: $("description").value.trim(),
      nouveau: $("nouveau").checked,
      vente: $("vente").checked
    };
    const fichiers = [...$("photos").files];
    if (fichiers.length) produit.images = await Promise.all(fichiers.map(envoyerPhoto));
    const requete = enCours
      ? base.from("produits").update(produit).eq("id", enCours.id)
      : base.from("produits").insert(produit);
    const { data, error } = await requete.select();
    if (error || !data.length) throw error || new Error("droits insuffisants");
    vider();
    dire("Article enregistré.");
    charger();
  } catch (erreur) {
    dire("Échec : " + erreur.message);
  } finally {
    $("enregistrer").disabled = false;
  }
});

async function supprimer(p) {
  if (!confirm(`Supprimer « ${p.nom} » ?`)) return;
  const { data, error } = await base.from("produits").delete().eq("id", p.id).select();
  if (error || !data.length) return dire("Suppression refusée.");
  dire("Article supprimé.");
  charger();
}

verifier();
