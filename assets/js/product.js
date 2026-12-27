(() => {
  const $ = BCT.$;
  const p = BCT.trouver(new URLSearchParams(location.search).get("id"));
  if (!p) {
    $("introuvable").hidden = false;
    $("fiche").hidden = $("similaires").hidden = true;
    return;
  }

  document.title = `${p.nom} | ${CONFIG.nom}`;
  $("nom").textContent = p.nom;
  $("cat").textContent = p.categorie;
  $("prix").textContent = BCT.prix(p.prix);
  $("description").textContent = p.description;

  // Photos et agrandissement
  const image = $("image");
  image.src = p.images[0];
  image.alt = p.nom;
  p.images.forEach((src, i) => {
    if (p.images.length < 2) return;
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Photo ${i + 1}`);
    b.innerHTML = `<img src="${BCT.echapper(src)}" alt="">`;
    b.addEventListener("click", () => image.src = src);
    $("miniatures").appendChild(b);
  });
  image.tabIndex = 0;
  const agrandir = () => { $("image-zoom").src = image.src; $("zoom").showModal(); };
  image.addEventListener("click", agrandir);
  image.addEventListener("keydown", e => { if (e.key === "Enter") agrandir(); });

  // Pointure
  let pointure = 0;
  p.pointures.forEach(t => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      pointure = t;
      [...$("tailles").children].forEach(x => {
        x.classList.toggle("actif", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
    });
    $("tailles").appendChild(b);
  });

  const quantite = () => Math.min(Math.max(parseInt($("quantite").value, 10) || 1, 1), 99);
  $("ajouter").addEventListener("click", () => BCT.ajouter(p.id, pointure, quantite()));
  $("commander").addEventListener("click", () => {
    if (!pointure) return BCT.notifier("Choisissez votre pointure.");
    BCT.whatsapp(`Bonjour ${CONFIG.nom}, je souhaite commander :\n${p.nom}\nPointure : ${pointure}\nQuantité : ${quantite()}\nPrix unitaire : ${BCT.prix(p.prix)}`);
  });

  const autres = PRODUITS.filter(x => x.id !== p.id)
    .sort((a, b) => (b.categorie === p.categorie) - (a.categorie === p.categorie))
    .slice(0, 4);
  $("liste-similaires").innerHTML = autres.map(BCT.carte).join("");
})();
