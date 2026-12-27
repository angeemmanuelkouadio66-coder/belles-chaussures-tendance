(() => {
  const $ = BCT.$;
  const valeur = id => $(id).value.trim();

  function texteTotal(panier) {
    const total = panier.reduce((s, a) => s + BCT.trouver(a.id).prix * a.q, 0);
    const incomplet = panier.some(a => !BCT.trouver(a.id).prix);
    return BCT.prix(total) + (total && incomplet ? " (hors prix à confirmer)" : "");
  }

  function afficher() {
    const panier = BCT.lire();
    $("commande-vide").hidden = panier.length > 0;
    $("commande-contenu").hidden = panier.length === 0;
    $("recap").innerHTML = panier.map(a => {
      const p = BCT.trouver(a.id);
      return `<li class="total"><span>${BCT.echapper(p.nom)}, pointure ${a.pointure} × ${a.q}</span>
        <strong>${BCT.prix(p.prix * a.q)}</strong></li>`;
    }).join("");
    $("total").textContent = texteTotal(panier);
  }

  const erreur = texte => {
    $("erreur").textContent = texte;
    $("erreur").hidden = !texte;
  };

  $("form-commande").addEventListener("submit", e => {
    e.preventDefault();
    if (["nom", "telephone", "ville", "commune", "adresse"].some(id => !valeur(id))) {
      return erreur("Remplissez tous les champs obligatoires.");
    }
    if (valeur("telephone").replace(/\D/g, "").length < 10) {
      return erreur("Entrez un numéro d'au moins 10 chiffres.");
    }
    erreur("");
    const panier = BCT.lire();
    if (!panier.length) return afficher();

    const detail = panier.map(a => {
      const p = BCT.trouver(a.id);
      return `${p.nom}\nPointure : ${a.pointure}\nQuantité : ${a.q}\nPrix unitaire : ${BCT.prix(p.prix)}\nSous-total : ${BCT.prix(p.prix * a.q)}`;
    }).join("\n\n");

    const envoye = BCT.whatsapp(
`Bonjour ${CONFIG.nom}, je souhaite commander.

Nom : ${valeur("nom")}
Téléphone : ${valeur("telephone")}
Ville : ${valeur("ville")}
Commune / quartier : ${valeur("commune")}
Adresse : ${valeur("adresse")}

COMMANDE :

${detail}

TOTAL : ${texteTotal(panier)}
Infos : ${valeur("infos") || "Aucune"}`);

    if (!envoye) erreur("Le numéro WhatsApp de la boutique n'est pas encore configuré.");
  });

  window.addEventListener("pageshow", afficher);
  window.addEventListener("storage", afficher);
  afficher();
})();
