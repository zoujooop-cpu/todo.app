function envoyer() {
    const nom = document.getElementById("nom").value;
    const age = document.getElementById("age").value;
    const pays = document.getElementById("pays").value;
    const commentaire = document.getElementById("commentaire").value;

    let sexe = "";
    const radios = document.querySelectorAll('input[name="sexe"]');

    for (let r of radios) {
        if (r.checked) {
            sexe = r.value;
        }
    }

    let loisirs = [];
    const checkboxes = document.querySelectorAll(".loisir");

    checkboxes.forEach(cb => {
        if (cb.checked) {
            loisirs.push(cb.value);
        }
    });

    if (nom === "" || age === "" || pays === "" || commentaire === "" || !sexe || loisirs.length === 0) {
        document.getElementById("resultat").innerHTML =
            "<span style='color:red;'>Veuillez vérifier que tous les champs sont remplis</span>";
        return;
    }

    let resultat = `
        <h3>Données saisies :</h3>
        Nom : ${nom} <br>
        Âge : ${age} <br>
        Sexe : ${sexe} <br>
        Loisirs : ${loisirs.join(", ")} <br>
        Pays : ${pays} <br>
        Commentaire : ${commentaire}
    `;

    document.getElementById("resultat").innerHTML = resultat;
}

function validerFormulaire(event) {
    event.preventDefault(); // empêche l'envoi du formulaire

    let nom = document.getElementById("nom").value.trim();
    let age = document.getElementById("age").value.trim();
    let commentaire = document.getElementById("commentaire").value.trim();

    let sexe = document.querySelector('input[name="sexe"]:checked');
    let loisirs = document.querySelectorAll('input[name="loisir"]:checked');
    let pays = document.getElementById("pays").value;

    // Vérification
    if (nom === "" || age === "" || commentaire === "" || !sexe || loisirs.length === 0 || pays === "") {
        document.getElementById("resultat").innerHTML = "<span style='color:red;'>Veuillez remplir tous les champs !</span>";
        return;
    }

    // Récupération des loisirs
    let listeLoisirs = [];
    loisirs.forEach(l => listeLoisirs.push(l.value));

    // Affichage
    let resultat = `
        <h3>Données saisies :</h3>
        Nom : ${nom} <br>
        Âge : ${age} <br>
        Sexe : ${sexe.value} <br>
        Loisirs : ${listeLoisirs.join(", ")} <br>
        Pays : ${pays} <br>
        Commentaire : ${commentaire}
    `;

    document.getElementById("resultat").innerHTML = resultat;
}