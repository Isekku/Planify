const pool = require("../utils/pool");

/**
 * Classe permettant de créer un utilisateur sous une forme JSON
 */
class User {
    constructor(nom, prenom, email, password){
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.password = password;
    }
}

/**
 * Fonction permettant de créer un nouvel utilisateur en fonction qu'une requête POST en HTTP
 * @param {import('express').Request} req - L'objet de reqûete HTTP.
 * @returns Un nouvel utilisateur sous forme JSON.
 */
function createNewUser(req){
    return new User(req.body.nom, req.body.prenom, req.body.email, req.body.password)
}

/**
 * Fonction permettant de mettre en majuscule chaque mot d'une phrase séparé par un espace
 * @param {string} input - Une chaîne de caractère
 * @returns La nouvelle chaîne de caractère avec les majuscules au bon endroit.
 */
function capitalizeWords(input) {
    return input
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
}

/**
 * Fonction permettant de retrouver un utilisateur dans une base de donnée.
 * @param {string} email - Chaîne de caractère représentant le mail de l'utilisateur
 * @param {string} password - Chaîne de caractère représentant le mot de passe
 * @returns L'utilisateur sous format JSON si le mot de passe et l'email sont corrects, -1 si seul le mail est correct et -2 sinon.
 */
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

/**
 * Méthode permettant de rechercher un utilisateur dans la base de donnée pouvant correspondra à l'entrée donné en argument.
 * @param {string} like - L'entrée pouvant correspondre à un ou plusieurs utilisateur(s)
 * @param {string[]} already - Les utilisateurs n'étant pas concernés.
 * @returns La liste des potentiels utilisateurs correspondant.
 */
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

/**
 * Fonction permettant d'insérer un utilisateur à une base de donnée
 * @param {User} user - Utilisateur sous format JSON.
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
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

/**
 * Fonction permettant de récupérer les réunions où participe un utilisateur donné en argument.
 * @param {User} user - Utilisateur sous format JSON.
 * @returns La liste des réunions auquels l'utilisateur est participant. Retourne aussi [] en cas d'erreur sur la base de donnée.
 */
async function getUserMeetings(user){
    try {
        const result = await pool.query(
            'SELECT reunion.* FROM reunion JOIN participation ON id = id_reunion WHERE email_participant = $1 ',
            [user]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des réunions utilisateur :", err);
        return [];
    }
}

/**
 * Fonction permettant de récupérer les réunion d'un utilisateur donné en argument.
 * @param {User} user_email - Email de l'organisateur.
 */
async function getOwnerMeetings(user){
    try {
        const result = await pool.query(
            'SELECT reunion.* FROM reunion WHERE email_organisateur = $1 ',
            [user]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des réunions utilisateur :", err);
        return [];
    }
}

/**
 * Fonction permettant de récupérer les réunion d'un utilisateur en fonction d'une date donné en argument.
 * @param {User} user_email - Email de l'organisateur.
 * @param {date} date - Date de la réunion
 */
async function getOwnerMeetingsByDate(user_email, date){
    try {
        const result = await pool.query(
            'SELECT reunion.* FROM reunion WHERE email_organisateur = $1 AND date = $2',
            [user_email, date]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des réunions utilisateur :", err);
        return [];
    }
}

/**
 * Fonction permettant de récupérer les invitation d'un utilisateur donné en argument.
 * @param {User} user - Utilisateur sous format JSON.
 * @returns La liste des réunions auquels l'utilisateur est invité. Retourne aussi [] en cas d'erreur sur la base de donnée.
 */
async function getUserInvitations(user){
    try {
        const result = await pool.query(
            'SELECT reunion.* FROM reunion JOIN invitation ON id = id_reunion WHERE email_participant = $1 ',
            [user]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des invitations utilisateur :", err);
        return [];
    }
}

/**
 * Fonction permettant de savoir si l'utilisateur donné en argument est bien invité.
 * @param {User} user_email - Mail de l'utilisateur.
 * @returns true si l'utilisateur est bien invité au meeting ou false sinon.
 */
async function isUserInInvitation(user_email, meetingID){
    try {
        const result = await pool.query(
            'SELECT * FROM invitation WHERE id_reunion = $1 AND email_participant = $2',
            [meetingID, user_email]
        );
        return result.rows.length == 1;
    } catch(err){
        console.error("Erreur lors de la récupération des invitations de l'utilisateur");
        return [];
    }
}

/**
 * Fonction permettant de savoir si l'utilisateur donné en argument est bien participant.
 * @param {User} user_email - Mail de l'utilisateur.
 * @returns true si l'utilisateur est bien invité au meeting ou false sinon.
 */
async function isUserInParticipation(user_email, meetingID){
    try {
        const result = await pool.query(
            'SELECT * FROM participation WHERE id_reunion = $1 AND email_participant = $2',
            [meetingID, user_email]
        );
        return result.rows.length == 1;
    } catch(err){
        console.error("Erreur lors de la récupération des invitations de l'utilisateur");
        return [];
    }
}

/**
 * Méthode permettant de vérifier si un utilisateur est inscrit.
 * @param user_email - Email de l'utilisateur à vérifier.
 * @returns true si l'utilisateur existe, [] en cas d'erreur.
 */
async function isUserRegistered(user_email){
    try {
        const result = await pool.query(
            'SELECT * FROM utilisateur WHERE user_email = $1',
            [user_email]
        );
        return result.rows.length == 1;
    } catch(err){
        console.error("Erreur lors de la récupération de l'utilisateur", err);
        return [];
    }
}

module.exports = { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations, getOwnerMeetingsByDate, getOwnerMeetings, isUserInInvitation, isUserInParticipation, isUserRegistered };