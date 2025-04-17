$(document).ready(function() {
    let dateReunion = $("#date_reunion");
    let heureDeb = $("#heure_deb")[0]; //Contraint d'utiliser le DOM sinon parfois l'heure ne voulait pas fonctionner.
    let heureFin = $("#heure_fin")[0];
    let description = $("#description");

    dateReunion.on("input", function() {
        let today = new Date().toISOString().split('T')[0];
        if (this.value < today) {
            this.setCustomValidity("La date de l'événement doit être supérieure ou égale à aujourd'hui.");
        } else {
            this.setCustomValidity("");
        }
    });

    heureDeb.addEventListener("input", function() {
        let startTime = heureDeb.value;
        let endTime = heureFin.value;
    
        if (startTime >= endTime) {
            heureDeb.setCustomValidity("L'heure de début doit être avant l'heure de fin.");
            heureFin.setCustomValidity("L'heure de fin doit être après l'heure de début.");
        } else {
            heureDeb.setCustomValidity("");
            heureFin.setCustomValidity("");
        }
    });
    
    heureFin.addEventListener("input", function() {
        let startTime = heureDeb.value;
        let endTime = heureFin.value;
    
        if (startTime >= endTime) {
            heureDeb.setCustomValidity("L'heure de début doit être avant l'heure de fin.");
            heureFin.setCustomValidity("L'heure de fin doit être après l'heure de début.");
        } else {
            heureDeb.setCustomValidity("");
            heureFin.setCustomValidity("");
        }
    });

    description.on("input", function() {
        let content = description.val();
        if(content.length > 200){
            description.val(content.substring(0, 200));
            description.css({"color" : "red"});
        }
        else {
            description.css({"color" : "black"});
        }
    });
})