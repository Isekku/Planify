$(document).ready(function() {
    let dateReunion = $("#date_reunion");
    let heureDeb = $("#heure_deb");
    let heureFin = $("#heure_fin");

    dateReunion.on("input", function() {
        let today = new Date().toISOString().split('T')[0];
        if (this.value < today) {
            this.setCustomValidity("La date de l'événement doit être supérieure ou égale à aujourd'hui.");
        } else {
            this.setCustomValidity("");
        }
    });

    heureDeb.on("input", function() {
        let startTime = heureDeb.val();
        let endTime = heureFin.val();

        console.log(heureDeb.val() + "; " + heureFin.val());

        if (startTime >= endTime) {
            this.setCustomValidity("L'heure de début doit être supérieure à l'heure de fin.");
        } else {
            this.setCustomValidity("");
            heureFin.setCustomValidity("");
        }
    });

    heureFin.on("input", function() {
        let startTime = heureDeb.val();
        let endTime = heureFin.val();

        console.log(heureDeb.val() + "; " + heureFin.val());


        if (startTime >= endTime) {
            this.setCustomValidity("L'heure de début doit être supérieure à l'heure de fin.");
        } else {
            this.setCustomValidity("");
        }
    });
});
