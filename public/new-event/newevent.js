$(document).ready(function() {

    /*                  Côté formulaire                 */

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
    })

    /*                  Côté Invitation : Partie 1                   */

    let participantList = [];

    let addParticipantButton = $("#addParticipantButton");
    let tagInput = $("#tagInput");

    let autocompleteList = $("#autocompleteList");

    function isMail(text){
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(text);
    }

    /**
     * Fonction permettant de créer un tag qui sera afficher à côté de l'input des invitations.
     * @param {string} text - Le texte que contiendra le tag.
     */
    function createTag(text) {
        const tag = $("<div>").addClass("tag");
        const tagText = $("<span>").text(text);
        const closeBtn = $("<span>").addClass("tag-close").html("&times;");

        closeBtn.on("click", function(e) {
            e.stopPropagation();
            tag.remove();
            participantList = participantList.filter(p => p !== text);
        });

        tag.append(tagText).append(closeBtn);

        tag.insertBefore(tagInput);
    }

    /**
     * Fonction permettant d'ajouter l'utilisateur correspondant à l'entrée donné en argument dans la liste des participant et d'ajouter son tag avant l'input des invitations.
     * @param {string} user_email - L'email du l'utilisateur correspondant.
     */
    function addElementInAutocomplete(user_email){
        createTag(user_email);
        participantList.push(user_email);
        tagInput.val("");
        autocompleteList.empty();
    }


    /**
     * Fonction permettant d'ajouter les utilisateurs donné en argument dans le conteneur d'autocomplétion
     * @param {string[]} users - Les utilisateurs qui seront ajoutés.
     */
    function addUserInAutocomplete(users){
        for(let user of users){
            let userPanel = $(`<div class="elementList">${user.nom} ${user.prenom} (${user.email})</div>`)
            userPanel.on("click", function(){
                tagInput.val("");
                addElementInAutocomplete(`${user.email}`)
            });

            autocompleteList.append(userPanel);
        }
    }

    tagInput.on("input", function() {
        if(this.value.length == 0) autocompleteList.empty();

        else{
            $.ajax({
                url: "/newEvent/traitementInput",
                type: "POST",
                data: {input: this.value, already: participantList},
                success: function(res){
                    autocompleteList.empty();
                    addUserInAutocomplete(res);
                }
            })
        }
    });

    addParticipantButton.on("click", function (e) {
        e.preventDefault();
        let input = tagInput.val();

        if(isMail(input)) addElementInAutocomplete(input);
    });

    tagInput.on("keydown", function(e) {
        let input = tagInput.val();
        if(e.key === "Enter"){
            if(isMail(input)) addElementInAutocomplete(input);
        }
    })

    /*                  Côté Formulaire + Invitation : Partie 2                 */

    let nomEvent = $("#nom_event");
    let submitButton = $("#submitButton");


    /**
     * Fonction permettant de remettre à zéro le formulaire
     */
    function resetForm(){
        nomEvent.val("");
        dateReunion.val("");
        heureDeb.value = "";
        heureFin.value = "";
        description.val("");
        tagInput.val("");
        $("#invitationTextArea .tag").remove();
        $("#errorPanel").remove();
        $("#successPanel").remove();
        participantList = [];
        autocompleteList.empty();
    }

    submitButton.on("click", function(e){
        e.preventDefault();

        let form = $("form")[0]; 
        if (!form.checkValidity()) {
            form.reportValidity(); 
            return;
        }

        $.ajax({
            url: "/newEvent/traitementFormulaire",
            type: "POST",
            data: {
                nom_event: nomEvent.val(),
                description: description.val(),
                date_reunion: dateReunion.val(),
                heure_deb: heureDeb.value,
                heure_fin: heureFin.value,
                participant: participantList},
            success: function(res){
                let successPanel = $(
                    `<div id="successPanel">
                        <p class="panelMessage" id="successMessage">${res}</p>
                    </div>`);
                resetForm();
                submitButton.after(successPanel);
            },
            error: function(res){
                let errorPanel = $(
                    `<div id="errorPanel">
                        <p class="panelMessage" id="successMessage">${res}</p>
                    </div>`);
                $("#errorPanel").remove();
                $("#successPanel").remove();
                submitButton.after(errorPanel);
            }
        })
    })
});
