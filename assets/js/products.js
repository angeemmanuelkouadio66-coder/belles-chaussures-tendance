// Modèles de démonstration. prix: 0 = prix à confirmer.
// id, nom, catégorie, pointures, nouveau, meilleure vente
const PRODUITS = [
  [1, "Escarpin démo", "Femme", [36, 37, 38, 39, 40], true, false],
  [2, "Mocassin démo", "Homme", [40, 41, 42, 43, 44], true, false],
  [3, "Basket démo", "Baskets", [38, 39, 40, 41, 42], true, true],
  [4, "Sandale démo", "Sandales", [36, 37, 38, 39], true, true],
  [5, "Ballerine démo", "Femme", [36, 37, 38, 39], false, true],
  [6, "Derby démo", "Homme", [40, 41, 42, 43], false, true],
  [7, "Basket montante démo", "Baskets", [39, 40, 41, 42, 43], false, false],
  [8, "Mule démo", "Sandales", [37, 38, 39, 40], false, false]
].map(([id, nom, categorie, pointures, nouveau, vente]) => ({
  id, nom, categorie, pointures, nouveau, vente,
  prix: 0,
  ancienPrix: 0, // supérieur au prix = badge Promotion
  images: [`assets/images/produit-${id}.jpg`],
  description: "Description à compléter avec les informations de la boutique."
}));
