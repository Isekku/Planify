$(document).ready(() => {
    function formatDateToInput(dateObj) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // getMonth() est 0-based
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    let meeting = $('#meeting-data').data('meeting');

    let nomEvent = $("#nom_event");
    nomEvent.val(meeting.nom);

    let dateReunion = $("#date_reunion");
    let date = new Date(meeting.date);
    dateReunion.val(formatDateToInput(date));

    let heureDeb = $("#heure_deb")[0]; 
    heureDeb.value = meeting.heure_debut;

    let heureFin = $("#heure_fin")[0];
    heureFin.value = meeting.heure_fin;

    let description = $("#description");
    description.val(meeting.description);

})