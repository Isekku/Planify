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
    return {
        nom: req.body.nom,
        prenom: req.body.prenom,
        email: req.body.email,
        password: req.body.password,
    }
}

function createEvent(organisateur,nom, description, date, heure_deb, heure_fin, users){
    return {
        email_organisateur: organisateur,
        nom: nom,
        description: description,
        date: date,
        heure_deb: heure_deb,
        heure_fin: heure_fin,
        users: users
    }
}

function verif_connection(req, res){
    if (!req.session.user) {
        res.redirect("/signin");
        return false;
    }
    return true;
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
            [user]
        );
        console.log(result.rows);
        return result.rows;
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
            [user]
        );
        console.log(result.rows);
        return result.rows;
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
        console.log(`L'invitation:${invitation.id_reunion} pour l'utilisateur ${invitation.email} à été supprimée`);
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
        console.log(`L'invitation:${invitation.id_reunion} pour l'utilisateur ${invitation.email_participant} à été insérée comme participation`);
        const invitationRemove = {
            id_reunion: invitation.id_reunion,
            email: invitation.email_participant  
        };
        removeInvitation(invitationRemove);
    }catch(err){
        console.error("Erreur lors de l'acceptation d'une invitation : ",err);
        return[];
    }
}

async function createMeeting(event){
    try{
       const result = await pool.query(
            'INSERT INTO reunion (nom, email_organisateur, description, date_reunion, heure_debut, heure_fin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [event.nom, event.email_organisateur, event.description, event.date, event.heure_deb, event.heure_fin]
        );
        console.log(`Reunion ${event.nom} inséré`);
        
        const id = result.rows[0].id;

        for(let user of event.users){
            await pool.query(
                'INSERT INTO participation (id_reunion, email_participant) VALUES ($1, $2)',
                [id, user]
            );
            console.log(`Utilisateur ${user.email} inséré`);
        }
        console.log("Meeting ajouté avec succès");
    } catch(err) {
        console.error("Erreur lors de l'insertion du meeting :", err);
        return [];
    }
}

app.get("/", (req, res) => {
    
})


app.get("/dashboard", async (req, res) => {
    // Vérifier si l'utilisateur est connecté
    //if(!verif_connection(req, res)) return;
    
    
    let result = await getUserInvitations(req.session.user.email);
    for (let row of result) {
        row.users = await getMeetingUsers(row);
    }
    
    res.render("dashboard/dashboard", {
        prenom: req.session.user.prenom,
        nom: req.session.user.nom,
        nombreEvent: result.length,
        events: result
    });
});


app.get("/api/invitations", async (req, res) => {
    
    //if(!verif_connection(req, res)) return;
    
    let result = await getUserInvitations(req.session.user.email);
    for(let row of result){
        row.users = await getMeetingUsers(row);
    }
    res.json(result);
});

app.post("/api/invitations/accept", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: "Non authentifié" });
    }
    
    try {
        const invitation = {
            id_reunion: req.body.id_reunion,
            email_participant: req.session.user.email
        };
        
        await acceptInvitation(invitation);
        res.json({ success: true });
    } catch (error) {
        console.error("Erreur lors de l'acceptation de l'invitation:", error);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

app.post("/api/invitations/decline", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: "Non authentifié" });
    }
    
    try {
        const invitation = {
            id_reunion: req.body.id_reunion,
            email: req.session.user.email
        };
        
        await removeInvitation(invitation);
        res.json({ success: true });
    } catch (error) {
        console.error("Erreur lors du refus de l'invitation:", error);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

app.get("/api/participations", async (req,res) => {
    let result = await getUserMeetings(req.session.user.email);
    for(let row of result){
        row.users = await getMeetingUsers(row);
    }
    res.json(result);
});

app.get("/signup", (req, res) => {
    //if(verif_connection(req, res)) return res.redirect('/dashboard');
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
    if(req.session.user) return res.redirect("/dashboard")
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
        res.redirect("/dashboard");
    }
})

app.get('/forgotPassword', (req, res) => {
    //if(verif_connection(req, res)) return res.redirect("/dashboard");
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