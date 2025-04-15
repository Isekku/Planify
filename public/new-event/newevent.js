$(document).ready(function() {
    let dateReunion = $("#date_reunion");
    let heureDeb = $("#heure_deb");
    let heureFin = $("#heure_fin");
    let description = $("#description");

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

    description.on("input", function() {
        let content = description.val();
        console.log(content + "(je suis la quoi)");
        console.log("il y'a un changement")
        if(content.length > 200){
            description.val(content.substring(0, 200));
            description.css({"color" : "red"});
        }
        else {
            description.css({"color" : "black"});
        }
    })
});
