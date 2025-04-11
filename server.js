const express = require('express');
const path = require('path')
const app = express();
const PORT = 2700; // Utilise la variable d'environnement PORT ou 3000 par défaut

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'public'));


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

app.get("/signup", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "signup.html"));
})

app.post("/signup", (req, res) => {
    let user = createNewUser(req);
    console.log(user);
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


app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});