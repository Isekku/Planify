$(document).ready(() => {
    function formatDateToInput(dateObj) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${day}/${month}/${year}`; // format FR (jj/mm/aaaa)
    }
    const body = $("body");

    let meeting = JSON.parse($('#meeting-data').attr('data-meeting'));
    let emailParticipant = $('#meeting-data').attr('data-participant');
    let isAlready = $('#meeting-data').attr('data-isalready') === 'true';

    $("#nom_event").text(meeting.nom);

    let dateReunion = $("#date_reunion");
    let date = new Date(meeting.date);
    dateReunion.text(formatDateToInput(date));

    let heure = meeting.heure_debut.slice(0, 5) + " - " + meeting.heure_fin.slice(0, 5)
    
    $("#heure").text(heure);

    function sendInvitationAction(action) {
        const url = action === "accept" 
          ? "/api/invitation/addInParticipant" 
          : "/api/invitation/removeInParticipant";
  
        $.ajax({
          url: url,
          method: "POST",
          data: { 
            emailParticipant: emailParticipant,
            idReunion: meeting.id
          }
        });
      }

    $("#btn-accepter").click(function() {
      body.removeClass("bg-refuser").addClass("bg-accepter");
      $(this).removeClass("btn-outline-success").addClass("btn-success");
      $("#btn-refuser").removeClass("btn-danger").addClass("btn-outline-danger");

      sendInvitationAction("accept");
    });

    $("#btn-refuser").click(function() {
      body.removeClass("bg-accepter").addClass("bg-refuser");
      $(this).removeClass("btn-outline-danger").addClass("btn-danger");
      $("#btn-accepter").removeClass("btn-success").addClass("btn-outline-success");

      sendInvitationAction("refuse");
    });

  if (isAlready) {
    body.removeClass("bg-refuser").addClass("bg-accepter");
    $("#btn-accepter").removeClass("btn-outline-success").addClass("btn-success");
    $("#btn-refuser").removeClass("btn-danger").addClass("btn-outline-danger");
  }
  else{
    body.removeClass("bg-accepter").addClass("bg-refuser");
    $("#btn-refuser").removeClass("btn-outline-danger").addClass("btn-danger");
    $("#btn-accepter").removeClass("btn-success").addClass("btn-outline-success");
  }
});
