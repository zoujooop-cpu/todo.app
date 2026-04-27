
function changerTexte() {

  // 1. Récupérer l'élément h1 par son id
  const titre = document.getElementById("monTitre");

  // 2. Changer le texte
  titre.textContent = "Texte modifié !";

  // 3. Changer la couleur via une classe CSS
  titre.classList.add("titre-change");

}