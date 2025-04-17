const express = require('express');
const router = express.Router();
const {traitementInput, traitementFormulaire, traitementCalendar } = require('../controllers/eventController');

router.get("/newMeeting", (req, res) => {
    if(!req.session.user) return res.redirect("/signin");
    return res.render("new-meeting/newmeeting", { errorMessage: undefined, successMessage: undefined })
});

router.post("/api/newMeeting/traitementInput", traitementInput);

router.post("/api/newEvent/traitementFormulaire", traitementFormulaire);

router.post("/api/newMeeting/displayCalendar", traitementCalendar);

module.exports = router;