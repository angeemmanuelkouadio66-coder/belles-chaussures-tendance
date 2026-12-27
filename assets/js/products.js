// Les articles viennent de la base Supabase (ajoutés depuis admin.html)
const PRODUITS = (() => {
  const url = "https://tithfjinhskacnjmnmyg.supabase.co/rest/v1/produits?select=*&order=id";
  const cle = "sb_publishable_pjC4uNgZ3BqOjkh01RLgzw_Oz1GgNd_";
  try {
    // Chargement bloquant : simple pour la démo, à améliorer en version finale
    const requete = new XMLHttpRequest();
    requete.open("GET", url, false);
    requete.setRequestHeader("apikey", cle);
    requete.send();
    if (requete.status !== 200) throw new Error("Erreur " + requete.status);
    return JSON.parse(requete.responseText).map(p => ({
      ...p,
      ancienPrix: p.ancien_prix,
      pointures: [...p.pointures].sort((a, b) => a - b),
      images: p.images.length ? p.images : ["assets/images/aucune.jpg"]
    }));
  } catch (erreur) {
    console.error("Chargement des articles impossible", erreur);
    return [];
  }
})();
