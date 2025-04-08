const express = require('express');
const path = require('path')
const app = express();
const PORT = 3000; // Utilise la variable d'environnement PORT ou 3000 par défaut

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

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
    res.sendFile(path.join(__dirname, "public", "sign-page/signup.html"));
})

app.post("/signup", (req, res) => {
    let user = createNewUser(req);
    console.log(user);
})

app.get("/signin", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "sign-page/signin.html"));
})

app.post("/signup", (req, res) => {
    let user = createNewUser(req);
    console.log(user);
})

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});