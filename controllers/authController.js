const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations, getOwnerMeetingsByDate, getOwnerMeetings } = require('../models/user');


/**
 * Méthode permettant de gérer l'inscription d'un utilisateur.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function signup(req, res) {
    let user = await findUser(req.body.email, req.body.password);
    console.log(user);
    if(user != -2){
        return res.render("sign-page/signup/signup", {errorMessage: "Compte déjà existant", successMessage: undefined});
    }
    else{
        user = createNewUser(req);
        await insertUser(user);
        return res.redirect("/dashboard")
    }
}

/**
 * Méthode permettant de gérer la connexion d'un utilisateur.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function  signin(req, res) {
    let user = await findUser(req.body.email, req.body.password);
    console.log(user);
    if(user === -1){
        return res.render("sign-page/signin/signin", {errorMessage: "Mot de passe incorrect", successMessage: undefined});
    }
    else if(user === -2){
        return res.render("sign-page/signin/signin", {errorMessage: "L'e-mail n'est pas enregistré", successMessage: undefined});
    }
    else {
        req.session.user = {
            email: user.email,
            prenom: user.prenom,
            nom: user.nom
        };
        console.log("Utilisateur connecté : ", req.session.user);
        res.redirect("/dashboard");
    }
}


/**
 * Méthode permettant de gérer l'oubli du mot de passe d'un utilisateur.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function forgotPassword(req, res){
    if(await findUser(req.body.email, undefined) === -1){
        console.log("Mettre en place la gestion d'envoi de mail");
    }
    else{
        return res.render("sign-page/forgot-password/forgot-password", {errorMessage: "L'e-mail n'est pas enregistré", successMessage: undefined});
    }
}

module.exports = { signup, signin, forgotPassword };