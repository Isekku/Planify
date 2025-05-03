import CalendarLib from "../../calendar-library.js";

$(document).ready(function (){

    let organisateur = {};

    let meetingTitle = $("#meetingTitle")
    let dateText = $("#dateText");
    let hourText = $("#hourText");

    let modificationLeftArrow = $("#modification-left-arrow");
    let modificationRightArrow = $("#modification-right-arrow");

    let modifyButton = $("#modifyButton");

    let deleteButton = $("#deleteButton");
    let overlay = $("#overlay");
    let confirmButtonOverlay = $("#confirmButtonOverlay");
    let closeOverlay = $("#closeOverlay");

    let participantPanel = $("#participantPanel");

    let reunions = undefined;
    let participantsMeeting = [];
    let current = 0;

    let submitButton = $("#submitButton");
  
    //TODO : Mettre cette fonction dans un fichier à part car utilisé par dashboard et calendar.js
    function afficheDate(date){
        const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
        return date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear()
      }

    function convertToHourFormat(timeString) {
    // Vérifier si le format d'entrée est valide
        if (!/^\d{2}:\d{2}:\d{2}$/.test(timeString)) {
            throw new Error("Format d'entrée invalide. Utilisez le format 00:00:00");
        }
        const [hours, minutes] = timeString.split(':');
        return `${hours}h${minutes}`;
    }
      
    //TODO : Mettre cette fonction dans un fichier à part car utilisé par dashboard et calendar.js
      

    function resetStyle(){

        modificationLeftArrow.css({"color": "grey", "cursor": "initial"});
        modificationLeftArrow.off();

        modificationRightArrow.css({"color": "grey", "cursor": "initial"});
        modificationRightArrow.off();

        modifyButton.css("background-color", "grey");
        deleteButton.css("background-color", "grey");

        meetingTitle.text("-");
        dateText.text("-");
        hourText.text("-");

        deleteButton.off();
        confirmButtonOverlay.off();
        closeOverlay.off();

        modifyButton.off();

        participantPanel.empty();
    }

    function arrowButtonClicked(isLeft){

        console.log("Je suis là et maintenant je suis : " + current);

        meetingTitle.text(reunions[current].nom);

        let date = new Date(reunions[current].date);
        dateText.text(afficheDate(date));
        hourText.text(convertToHourFormat(reunions[current].heure_debut) + "-" + convertToHourFormat(reunions[current].heure_fin));

        modifyButton.css("background-color", "#8e2de2");
        modifyButton.on("click", modifyButtonClicked);

        deleteButton.css("background-color", "#ef4444");
        deleteButton.on("click", deleteButtonClicked);

        fillParticipant();
        let length = reunions.length;

        if(isLeft){
            if(current === 0){
                modificationLeftArrow.css({"color": "grey", "cursor": "initial"});
                modificationLeftArrow.off();
            }

            if(length > 0){
                modificationRightArrow.off();
                modificationRightArrow.css({"color": "black", "cursor": "pointer"});
                modificationRightArrow.on("click", () => {
                    current = (current + 1) % reunions.length;
                    arrowButtonClicked(false);
                });
            }
        }

        else{
            if(current === length-1){
                modificationRightArrow.css({"color": "grey", "cursor": "initial"});
                modificationRightArrow.off();
            }

            modificationLeftArrow.css({"color": "black", "cursor": "pointer"});
            modificationLeftArrow.off();
            modificationLeftArrow.on("click", () => {
                current = (current - 1) % reunions.length;
                arrowButtonClicked(true);
            });
        }
    }

    function modifyButtonClicked(e){
        e.preventDefault();

        $.ajax({
            url: '/api/newMeeting/get-redirect-url',
            method: 'POST',
            data: {id: reunions[current].id},
            success: function (url) {
                if(url){
                    window.location.href = url;
                } else {
                    console.error('Aucune URL de redirection reçue');
                }
            }
        });
    }

    function deleteButtonClicked(e){
        e.preventDefault();

        overlay.css("display", "flex");

        confirmButtonOverlay.on("click", () => {
            $.ajax({
                url: "/api/newMeeting/deleteMeeting",
                type: "POST",
                data: reunions[current],
                success: function(res){
                    reunions = reunions.filter(reu => reu != reunions[current]);
                    if(current > 0) current = (current - 1) % reunions.length;
                    modifyCarroussel();

                    overlay.css("display", "none");
                }
            })
        })

        closeOverlay = $("#closeOverlay");
        closeOverlay.on("click", () => {
            overlay.css("display", "none");
        })
    }

    function createParticipantTag(invitationsPending, invitationsAccept){
        let participantsContainer = [];
        participantsMeeting = [];

        for(let i = 0; i < invitationsPending.length; i++){
            const participant = $(`<div class="participant" id="participant-pending-${i}">`);
            const info = $('<p class="participant-info invitation-pending">');
            const status = $('<p class="participant-status invitation-pending">');
            const deleteIcon = $('<i class="bi bi-x-square-fill delete-participant">');

            info.text(`${invitationsPending[i].email} (${invitationsPending[i].prenom} ${invitationsPending[i].nom})`);
            status.text('Invitation envoyé');

            deleteIcon.on("click", () => {
                participant.remove();
                participantsMeeting.filter(user => user.email != invitationsPending[i].email);

                $.ajax({
                    url: "/api/newMeeting/getMeetingsByDate/deleteUser",
                    type: "POST",
                    data: {user: invitationsPending[i], meeting: reunions[current]}
                });
            })

            participant.append(info, status, deleteIcon);

            let index = participantsMeeting.findIndex(participant => invitationsPending[i].prenom < participant.prenom);
            if (index !== -1) {
                participantsMeeting.splice(index, 0, invitationsPending[i]);
                participantsContainer.splice(index, 0, participant);
            } else {
                participantsMeeting.push(invitationsPending[i]);
                participantsContainer.push(participant);
            }
        }

        for(let i = 0; i < invitationsAccept.length; i++){
            const participant = $(`<div class="participant" id="participant-accept-${i}">`);
            const info = $('<p class="participant-info invitation-accept">');
            const status = $('<p class="participant-status invitation-accept">');
            const deleteIcon = $('<i class="bi bi-x-square-fill delete-participant">');

            info.text(`${invitationsAccept[i].email} (${invitationsAccept[i].prenom} ${invitationsAccept[i].nom})`);
            status.text('Invitation accepté');

            deleteIcon.on("click", () => {
                participant.remove();
                participantsMeeting.filter(user => user.email != invitationsAccept[i].email);

                $.ajax({
                    url: "/api/newMeeting/getMeetingsByDate/deleteUser",
                    type: "POST",
                    data: {user: invitationsAccept[i], meeting: reunions[current]}
                });
            })

            participant.append(info, status, deleteIcon);

            let index = participantsMeeting.findIndex(participant => invitationsAccept[i].prenom < participant.prenom);
            if (index !== -1) {
                participantsMeeting.splice(index, 0, invitationsAccept[i]);
                participantsContainer.splice(index, 0, participant);
            } else {
                participantsMeeting.push(invitationsAccept[i]);
                participantsContainer.push(participant);
            }
        }

        for(let container of participantsContainer){
            participantPanel.append(container);
        }
    }

    function fillParticipant(){
        participantPanel.empty();
        let invitationsPending = [];
        let invitationsAccept = [];

        $.ajax({
            url: "/api/newMeeting/getMeetingsByDate/getUsersMeeting",
            type: "POST",
            data: reunions[current],
            success: function(res){
                invitationsPending = res[0];
                invitationsAccept = res[1];

                createParticipantTag(invitationsPending, invitationsAccept);
            }
        });
    }

    function modifyCarroussel(){
        if(reunions === undefined || reunions.length == 0) resetStyle();
        else {
            modificationLeftArrow.css({"color": "grey", "cursor": "initial"});
            modificationLeftArrow.off();

            meetingTitle.text(reunions[0].nom);

            let date = new Date(reunions[0].date);
            dateText.text(afficheDate(date));
            hourText.text(convertToHourFormat(reunions[0].heure_debut) + "-" + convertToHourFormat(reunions[0].heure_fin));

            modifyButton.css("background-color", "#8e2de2");
            modifyButton.on("click", modifyButtonClicked);

            deleteButton.css("background-color", "#ef4444");
            deleteButton.one("click", deleteButtonClicked);

            modificationLeftArrow

            if(reunions.length > 1){
                modificationRightArrow.css({"color": "black", "cursor": "pointer"});

                modificationRightArrow.on("click", () => {
                    current = (current + 1) % reunions.length;
                    arrowButtonClicked(false);
                })
            }

            else{
                modificationRightArrow.css({"color": "grey", "cursor": "initial"});
                modificationRightArrow.off();

                modificationLeftArrow.css({"color": "grey", "cursor": "initial"});
                modificationLeftArrow.off();
            }

            fillParticipant();
        }
    }

    function onDayClick(day){
        current = 0;
        resetStyle();

        const displayMonth = CalendarLib.getCurrentMonth() + 1;
        const displayYear = CalendarLib.getCurrentYear();

        $.ajax({
            url: "/api/newMeeting/getMeetingsByDate",
            type: "POST",
            data: {day: day, month: displayMonth, year: displayYear},
            success: function(res){
                reunions = res;
                current = 0;

                modifyCarroussel();
            }
        })
    }

    function displayCalendar(){
        $.ajax({
            url: "/api/newMeeting/displayCalendar",
            type: "POST",
            data: {},
            success: function(res){
                organisateur = res;
                CalendarLib.createCalendar(organisateur, onDayClick);
            }
        });
    }

    submitButton.on("click", () => {
        console.log("j'ai cliqué sur ce vilain bouton");
        displayCalendar();
    });

    resetStyle();
    displayCalendar();
})