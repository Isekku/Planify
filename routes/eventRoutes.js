const express = require('express');
const router = express.Router();
const {traitementInput, traitementFormulaire } = require('../controllers/eventController');

router.get("/newEvent", (req, res) => {
    if(!req.session.user) return res.redirect("/signin");
    return res.render("new-event/newevent", { errorMessage: undefined, successMessage: undefined })
});

router.post("/newEvent/traitementInput", traitementInput);

router.post("/newEvent/traitementFormulaire", traitementFormulaire);

module.exports = router;