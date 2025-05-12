const express = require('express');
const router = express.Router();
const { traitementInput, traitementFormulaire, traitementCalendar, traitementModificationReunion, traitementRecuperationUtilisateur, traitementSuppressionUtilisateur, traitementSuppressionReunion, traitementURLRedirection, traitementRecuperationReunion, traitementApplicationModificationReunion, traitementInvitationParMail, traitementAjoutParticipant, traitementSuppressionParticipant } = require('../controllers/eventController');

router.get("/newMeeting", (req, res) => {
    if(!req.session.user) return res.redirect("/signin");
    return res.render("meeting/new-meeting/newmeeting", { errorMessage: undefined, successMessage: undefined })
});

router.get("/modifyEvent/:id", traitementRecuperationReunion);

router.get("/participation/:id/:emailOrganisateur/:emailParticipant", traitementInvitationParMail);

router.post("/api/newMeeting/traitementInput", traitementInput);

router.post("/api/newMeeting/traitementFormulaire", traitementFormulaire);

router.post("/api/newMeeting/displayCalendar", traitementCalendar);

router.post("/api/newMeeting/getMeetingsByDate", traitementModificationReunion);

router.post("/api/newMeeting/getMeetingsByDate/getUsersMeeting", traitementRecuperationUtilisateur);

router.post("/api/newMeeting/getMeetingsByDate/deleteUser", traitementSuppressionUtilisateur);

router.post("/api/newMeeting/deleteMeeting", traitementSuppressionReunion);

router.post("/api/newMeeting/get-redirect-url", traitementURLRedirection);

router.post("/api/modifyEvent/applyModification", traitementApplicationModificationReunion);

router.post("/api/invitation/addInParticipant", traitementAjoutParticipant);

router.post("/api/invitation/removeInParticipant", traitementSuppressionParticipant);

module.exports = router;