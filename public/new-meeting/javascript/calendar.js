import CalendarLib from "../../calendar-library.js";

$(document).ready(function (){
    let organisateur = {};

    

    $.ajax({
        url: "/api/newMeeting/displayCalendar",
        type: "POST",
        data: {},
        success: function(res){
            organisateur = res;
            console.log("\n\n\n\n\n\n\n\n JE SUIS NOUVEAU" + res);
            CalendarLib.createCalendar(organisateur, () => {});
        }
    });
})