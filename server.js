const express = require('express');
const path = require('path')
const app = express();
const PORT = 3000; // Utilise la variable d'environnement PORT ou 3000 par défaut

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'public')); // Dossier où sont stockés les fichiers .ejs

const usersTest = [
    {nom: "Cisse", prenom: "Sekou", email: "sekou@cisse.fr", password: "stronger"},
    {nom: "Qayyum", prenom: "Saif", email: "qayyum@saif.fr", password: "than"},
    {nom: "Codraro", prenom: "Marcello", email: "marcello@codraro.fr", password: "me"},
    {nom: "Lajnef", prenom: "Youssef", email: "laj9@youssef.fr", password: "amy"},
    {nom: "Bocoum", prenom: "Samba", email: "bocoum@deadlysins.fr", password: "winehouse"},
    {nom: "Lacy", prenom: "Steve", email: "dark@red.com", password: "j'laime"},
    {nom: "Orange County", prenom: "Rex", email: "rex@orangecounty.uk", password: "trop"}
]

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

function findUser(email, password){
    for(let user of usersTest){
        if(user.email === email){
            if(user.password === password) return user;
            else return -1;
        };
    }
    return -2;
}

app.get("/signup", (req, res) => {
    res.render("sign-page/signup/signup", {errorMessage: undefined});
})

app.post("/signup", (req, res) => {
    let user = findUser(req.body.email, req.body.password);
    if(user != -2){
        res.render("sign-page/signup/signup", {errorMessage: "Compte déjà existant"});
    }
    else{
        user = createNewUser(req);
        console.log(user);
    }
})

app.get("/signin", (req, res) => {
    res.render("sign-page/signin/signin", {errorMessage: undefined});
})

app.post("/signin", (req, res) => {
    let user = findUser(req.body.email, req.body.password);
    console.log(user);
    if(user === -1) res.render("sign-page/signin/signin", {errorMessage: "Mot de passe incorrect"});
    else if(user === -2) res.render("sign-page/signin/signin", {errorMessage: "L'e-mail n'est pas enregistré"});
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