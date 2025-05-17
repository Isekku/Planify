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

    function resetStyle(){

        modificationLeftArrow.css({"color": "grey", "cursor": "initial"});
        modificationLeftArrow.off();

        modificationRightArrow.css({"color": "grey", "cursor": "initial"});
        modificationRightArrow.off();

        modifyButton.css({"background-color": "grey", "border-color": "grey"});
        deleteButton.css({"background-color": "grey", "border-color": "grey"});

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
        meetingTitle.text(reunions[current].nom);

        let date = new Date(reunions[current].date);
        dateText.text(afficheDate(date));
        hourText.text(convertToHourFormat(reunions[current].heure_debut) + "-" + convertToHourFormat(reunions[current].heure_fin));

        modifyButton.css({"background-color": "#8e2de2", "border-color": "#8e2de2"});
        modifyButton.on("click", modifyButtonClicked);

        deleteButton.css({"background-color": "#ef4444", "border-color": "#ef4444"});
        deleteButton.on("click", deleteButtonClicked);

        fillParticipant();
        let length = reunions.length;

        if(isLeft){
            if(current === 0){
                modificationLeftArrow.css({"color": "grey", "cursor": "initial", "border-color": "grey"});
                modificationLeftArrow.off();
            }

            if(length > 0){
                modificationRightArrow.off();
                modificationRightArrow.css({"color": "#6d28d9", "cursor": "pointer"});
                modificationRightArrow.on("click", () => {
                    current = (current + 1) % reunions.length;
                    arrowButtonClicked(false);
                });
            }
        }

        else{
            if(current === length-1){
                modificationRightArrow.css({"color": "grey", "cursor": "initial", "border-color": "grey"});
                modificationRightArrow.off();
            }

            modificationLeftArrow.css({"color": "#6d28d9", "cursor": "pointer"});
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

    function createParticipantTag(invitationsPending, invitationsAccept, invitationNotRegisteredPending, invitationNotRegisteredAccept) {
        let participantsContainer = [];
        participantsMeeting = [];
    
        const appendParticipant = (participantData, statusText, cssClass, indexSuffix, i, isRegistered = true) => {
            const participant = $(`<div class="participant" id="participant-${indexSuffix}-${i}">`);
            const info = $(`<p class="participant-info ${cssClass}">`);
            const status = $(`<p class="participant-status ${cssClass}">`);
            const deleteIcon = $('<i class="bi bi-x-square-fill delete-participant">');
    
            let displayEmail = isRegistered ? `${participantData.email}` : `${participantData.email_participant}`;
            let displayName = isRegistered ? ` (${participantData.prenom} ${participantData.nom})` : '';
            info.text(`${displayEmail}${displayName}`);
            status.text(statusText);
    
            deleteIcon.on("click", () => {
                participant.remove();
                const email = isRegistered ? participantData.email : participantData.email_participant;
                participantsMeeting = participantsMeeting.filter(user => (user.email || user.email_participant) !== email);
    
                $.ajax({
                    url: "/api/newMeeting/getMeetingsByDate/deleteUser",
                    type: "POST",
                    data: { user: participantData, meeting: reunions[current] }
                });
            });
    
            participant.append(info, status, deleteIcon);
    
            // Pour trier, on utilise email ou prénom si dispo
            const compareValue = isRegistered ? participantData.prenom : displayEmail;
            let index = participantsMeeting.findIndex(participant => compareValue < (participant.prenom || participant.email_participant));
            if (index !== -1) {
                participantsMeeting.splice(index, 0, participantData);
                participantsContainer.splice(index, 0, participant);
            } else {
                participantsMeeting.push(participantData);
                participantsContainer.push(participant);
            }
        };
    
        for (let i = 0; i < invitationsPending.length; i++) {
            appendParticipant(invitationsPending[i], 'Invitation envoyée', 'invitation-pending', 'pending', i);
        }
    
        for (let i = 0; i < invitationsAccept.length; i++) {
            appendParticipant(invitationsAccept[i], 'Invitation acceptée', 'invitation-accept', 'accept', i);
        }
    
        for (let i = 0; i < invitationNotRegisteredPending.length; i++) {
            appendParticipant(invitationNotRegisteredPending[i], 'Invitation envoyée', 'invitation-pending', 'pending-nr', i, false);
        }
    
        for (let i = 0; i < invitationNotRegisteredAccept.length; i++) {
            appendParticipant(invitationNotRegisteredAccept[i], 'Invitation acceptée', 'invitation-accept', 'accept-nr', i, false);
        }
    
        for (let container of participantsContainer) {
            participantPanel.append(container);
        }
    }
    

    function fillParticipant(){
        participantPanel.empty();
        let invitationsPending = [];
        let invitationNotRegisteredPending = [];
        let invitationsAccept = [];
        let invitationNotRegisteredAccept = [];

        $.ajax({
            url: "/api/newMeeting/getMeetingsByDate/getUsersMeeting",
            type: "POST",
            data: reunions[current],
            success: function(res){
                invitationsPending = res[0];
                invitationsAccept = res[1];
                invitationNotRegisteredPending = res[2];
                invitationNotRegisteredAccept = res[3];

                createParticipantTag(invitationsPending, invitationsAccept, invitationNotRegisteredPending, invitationNotRegisteredAccept);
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

            modifyButton.css({"background-color": "#8e2de2", "border-color": "#8e2de2"});
            modifyButton.on("click", modifyButtonClicked);

            deleteButton.css({"background-color": "#ef4444", "border-color": "#ef4444"});
            deleteButton.one("click", deleteButtonClicked);

            modificationLeftArrow

            if(reunions.length > 1){
                modificationRightArrow.css({"color": "#6d28d9", "cursor": "pointer"});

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
        displayCalendar();
    });

    resetStyle();
    displayCalendar();
    onDayClick(new Date().getDate());
})