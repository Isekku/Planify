const express = require('express');
const path = require('path')
require('dotenv').config();
const app = express();
const PORT = 2700; // Utilise la variable d'environnement PORT ou 3000 par défaut

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

const session = require('express-session');
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 30
    }
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'public')); // Dossier où sont stockés les fichiers .ejs

const pool = require('./db');

function createNewUser(req){
    let role;
    if(req.body.participant) role = false;
    else role = true;
    return {
        nom: req.body.nom,
        prenom: req.body.prenom,
        email: req.body.email,
        password: req.body.password,
        isOrganisateur: role
    }
}

async function findUser(email, password){
    try {
        const result  = await pool.query('SELECT * FROM utilisateur');
        for(let user of result.rows){
            if(user.email === email){
                if(user.password === password) return user;
                else return -1;
            }
        }
        return -2;
    } catch (err) {
        console.error("Erreur lors de la recherche de l'utilisateur :", err);
        return [];
    }
}

async function insertUser(user){
    try {
        await pool.query(
            'INSERT INTO utilisateur (nom, prenom, email, password) VALUES ($1, $2, $3, $4)',
            [user.nom, user.prenom, user.email, user.password]
        );
        console.log(`Utilisateur ${user.email} inséré`);
    } catch(err) {
        console.error("Erreur lors de l'insertion de l'utilisateur :", err);
        return [];
    }
}

async function getUserMeetings(user){
    try {
        const result = await pool.query(
            'SELECT reunion.* FROM reunion JOIN participation ON id = id_reunion WHERE email_participant = $1 ',
            [user.email]
        );
        console.log(result);
        return result;
    } catch(err) {
        console.error("Erreur de récupération des réunions utilisateur :", err);
        return [];
    }
}

async function getMeetingUsers(meeting){
    try {
        const result = await pool.query(
            'SELECT utilisateur.* FROM utilisateur JOIN participation ON email = email_participant WHERE id_reunion = $1',
            [meeting.id]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des utilisateurs de la réunion :", err);
        return [];
    }
}

async function getUserInvitations(user){
    try {
        const result = await pool.query(
            'SELECT reunion.* FROM reunion JOIN invitation ON id = id_reunion WHERE email_participant = $1 ',
            [user.email]
        );
        console.log(result);
        return result;
    } catch(err) {
        console.error("Erreur de récupération des invitations utilisateur :", err);
        return [];
    }
}

async function removeInvitation(invitation){
    try{
        await pool.query(
            'DELETE FROM invitation WHERE id_reunion = $1 and email_participant = $2',
            [invitation.id_reunion,invitation.email]
        );
        console.log(`L'invitation:${invitation.id_reunion} pour l'utilisateur ${user.email} à été supprimée`);
    } catch(err){
        console.error("Erreur de suppression d'invitation: ",err);
        return [];
    }
}

async function acceptInvitation(invitation) {
    try{
        await pool.query(
            'INSERT INTO participation (id_reunion,email_participant) VALUES ($1,$2)',
            [invitation.id_reunion,invitation.email_participant]
        );
        console.log(`L'invitation:${invitation.id_reunion} pour l'utilisateur ${user.email} à été insérée comme participation`)
        removeInvitation(invitation);
    }catch(err){
        console.error("Erreur lors de l'acceptation d'une invitation : ",err);
        return[];
    }
}






app.get("/", (req, res) => {
    if (!req.session.user) {
        console.log("Bref, je suis pas connecté");
        return res.redirect("/signin");
    }
    console.log(req.session.user);
})

app.get("/dashboard", (req, res) => {
    let event1 = {
        nom: "Les Pavlovas",
        description: "Réunion de gestion de patrimoine",
        date: "2025-04-12",
        users: [
            {nom: "Cisse", prenom: "Sekou", email: "sekou@cisse.fr"},
            {nom: "Qayyum", prenom: "Saif", email: "qayyum@saif.fr"},
            {nom: "Codraro", prenom: "Marcello", email: "marcello@codraro.fr"},
            {nom: "Lajnef", prenom: "Youssef", email: "laj9@youssef.fr"},
            {nom: "Bocoum", prenom: "Samba", email: "bocoum@deadlysins.fr"}
        ]
    };

    let event2 = {
        nom: "Les demoiselles du téléphones",
        description: "Soirée sans téléphones",
        date: "2025-04-10",
        users: [
            {nom: "Lacy", prenom: "Steve", email: "dark@red.com"},
            {nom: "Orange County", prenom: "Rex", email: "rex@orangecounty.uk"},
        ]
    };

    let events = [event1,event2];

    res.render("dashboard/dashboard", {prenom: "Mamadou", nom: "Cisse", nombreEvent: events.length, events: events});
})

app.get("/signup", (req, res) => {
    res.render("sign-page/signup/signup", {errorMessage: undefined});
})

app.post("/signup", async (req, res) => {
    let user = await findUser(req.body.email, req.body.password);
    console.log(user);
    if(user != -2){
        res.render("sign-page/signup/signup", {errorMessage: "Compte déjà existant"});
    }
    else{
        user = createNewUser(req);
        await insertUser(user);
    }
})

app.get("/signin", (req, res) => {
    res.render("sign-page/signin/signin", {errorMessage: undefined});
})

app.post("/signin", async (req, res) => {
    let user = await findUser(req.body.email, req.body.password);
    console.log(user);
    if(user === -1){
        res.render("sign-page/signin/signin", {errorMessage: "Mot de passe incorrect"});
    }
    else if(user === -2){
        res.render("sign-page/signin/signin", {errorMessage: "L'e-mail n'est pas enregistré"});
    }
    else {
        req.session.user = {
            email: user.email,
            prenom: user.prenom,
            nom: user.nom
        };
        console.log("Utilisateur connecté : ", req.session.user);
        res.redirect("/");
    }
})

app.get('/forgotPassword', (req, res) => {
    res.render("sign-page/forgot-password/forgot-password", {errorMessage: undefined});
});

app.post('/forgotPassword', (req, res) => {
    if(findUser(req.body.email, undefined) === -1){
        console.log("Mettre en place la gestion d'envoi de mail");
    }
    else{
        res.render("sign-page/forgot-password/forgot-password", {errorMessage: "L'e-mail n'est pas enregistré"});
    }
});


app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});