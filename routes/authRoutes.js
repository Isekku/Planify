const express = require('express');
const router = express.Router();
const path = require('path')
const { signup, signin, forgotPassword } = require('../controllers/authController');

router.get("/signup", (req, res) => {
    if (req.session.user) return res.redirect('/dashboard');
    res.render("signup", {errorMessage: undefined, successMessage: undefined});
});

router.get("/logout", (req, res) => {
    req.session.destroy(err => {
        if(err){
            console.error("Erreur de destruction de session :", err);
            return res.redirect('/dashboard');
        }

        res.clearCookie('connect.sid');
        return res.redirect('/');
    });
})

router.post("/signup", signup);

router.get("/signin", (req, res) => {
    if(req.session.user) return res.redirect("/dashboard")
    return res.render("signin", {errorMessage: undefined, successMessage: undefined});
})

router.post("/signin", signin);

router.get("/forgotPassword", (req, res) => {
    if(req.session.user) return res.redirect("/dashboard");
    return res.render("forgot-password", {errorMessage: undefined, successMessage: undefined});
})

router.post("/forgotPassword", forgotPassword);

module.exports = router;