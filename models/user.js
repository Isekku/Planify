const pool = require("../db/pool");

function createNewUser(req){
    return {
        nom: req.body.nom,
        prenom: req.body.prenom,
        email: req.body.email,
        password: req.body.password,
    }
}

function capitalizeWords(user) {
    return user
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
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

async function findUserWithLike(like, already= []){
    try {
        const result = await pool.query(
            "SELECT * FROM utilisateur WHERE (nom LIKE $1 OR nom LIKE $2) OR (prenom LIKE $1 OR prenom LIKE $2) OR (email LIKE $1 OR email Like $2)",
            [`${like}%`, `${capitalizeWords(like)}%`]
        );
        const filtered = result.rows.filter(user => !already.includes(user.email));
        return filtered;
    } catch(err) {
        console.log("Erreur lors de la recherche utilisateur pour l'autocomplétion", err);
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

module.exports = { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations };