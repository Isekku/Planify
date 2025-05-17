const pool = require("../utils/pool");
const sendInvitationMail = require('../utils/mailer'); // <-- chemin relatif

/**
 * Classe permettant de créer une réunion sous une forme JSON
 */
class Meeting {
    constructor(organisateur, nom, description, date, heure_deb, heure_fin, users) {
      this.email_organisateur = organisateur;
      this.nom = nom;
      this.description = description;
      this.date = date;
      this.heure_deb = heure_deb;
      this.heure_fin = heure_fin;
      this.users = users;
    }
  
    toString() {
      return `${this.nom} organisé par ${this.email_organisateur} le ${this.date} de ${this.heure_deb} à ${this.heure_fin}`;
    }
}

/**
 * Fonction permettant de vérifier si la réunion donné en paramètre se trouve déjà dans la base de donnée
 * @param {Meeting} - Évènement sous forme JSON 
 * @returns true si l'évènement se trouve dans la base de donnée et false sinon. Retourne aussi [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function findMeeting(meeting){
    try {
        const result = await pool.query(
            'SELECT * FROM reunion WHERE email_organisateur = $1 AND nom = $2 AND date = $3 AND heure_debut = $4 AND heure_fin = $5 AND description = $6',
            [   meeting.email_organisateur, 
                meeting.nom, meeting.date, 
                meeting.heure_deb, 
                meeting.heure_fin, 
                meeting.description
            ]
        );
        if(result.rows.length > 0) return true;
        else return false;
    } catch(err) {
        console.error("Erreur lors de la recherche de l'évènements");
        return [];
    }
}

/**
 * Méthode permettant de récupérer les utilisateurs d'une réunion donné en paramètre.
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns Liste des utilisateurs de la réunion donné en paramètre.
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function getMeetingUsers(meeting){
    try {
        const result = await pool.query(
            'SELECT utilisateur.* FROM utilisateur JOIN participation ON email = email_participant WHERE id_reunion = $1',
            [meeting.id]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des utilisateurs de la réunion :", err);
        return [];
    }
}

/**
 * Méthode permettant de récupérer les utilisateurs d'une réunion donné en paramètre n'ayant pas de compte utilisateur
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns Liste des utilisateurs non connecté de la réunion donné en paramètre.
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function getParticipantNotRegisteredUsers(meeting){
    try {
        const result = await pool.query(
            'SELECT email_participant FROM participation WHERE id_reunion = $1 AND email_participant NOT IN (SELECT email FROM utilisateur)',
            [meeting.id]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des utilisateurs de la réunion :", err);
        return [];
    }
}

/**
 * Méthode permettant de récupérer une réunion par l'id donné en paramètre et l'organisateur de la réunion.
 * @param {int} id - Identifiant de la réunion
 * @param {string} user_email - Mail de l'organisateur
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function getMeetingById(id, user_email){
    try {
        const result = await pool.query(
            'SELECT * FROM reunion WHERE id = $1 AND email_organisateur = $2',
            [id, user_email]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération de la réunion :", err);
        return [];
    }
}

/**
 * Méthode permettant de récupérer les participants et les invités d'une réunions donné en paramètre
 * @param {int} id - Identifiant de la réunion
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function getUserAlreadyInMeeting(id){
    try {
        const result1 = await pool.query(
            'SELECT email_participant FROM invitation WHERE id_reunion = $1',
            [id]
        );
        let invitation = result1.rows.map(n => n.email_participant);

        const result2 = await pool.query(
            'SELECT email_participant FROM participation WHERE id_reunion = $1',
            [id]
        );
        let participation = result2.rows.map(n => n.email_participant);

        return invitation.concat(participation);
    } catch(err) {
        console.error("Erreur de récupération de la réunion :", err);
        return [];
    }
}

/**
 * Méthode permettant de récupérer les utilisateurs invité à une réunion donné en paramètre.
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns Liste des utilisateurs invité de la réunion donné en paramètre.
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function getInvitationUsers(meeting){
    try {
        const result = await pool.query(
            'SELECT utilisateur.* FROM utilisateur JOIN invitation ON email = email_participant WHERE id_reunion = $1',
            [meeting.id]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des utilisateurs de la réunion :", err);
        return [];
    }
}

/**
 * Méthode permettant de récupérer les utilisateurs invité à une réunion donné en paramètre.
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns Liste des utilisateurs invité de la réunion donné en paramètre.
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function getInvitationNotRegisteredUsers(meeting){
    try {
        const result = await pool.query(
            'SELECT email_participant FROM invitation WHERE id_reunion = $1 AND email_participant NOT IN (SELECT email FROM utilisateur)',
            [meeting.id]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération des utilisateurs de la réunion :", err);
        return [];
    }
}

/**
 * Méthode permettant de retirer une invitation donné en paramètre de la base de donnée
 * @param {*} invitation - Invitation sous format JSON (Contenant l'id de la réunion et le mail du participant)
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function removeInvitation(invitation){
    try{
        await pool.query(
            'DELETE FROM invitation WHERE id_reunion = $1 and email_participant = $2',
            [   invitation.id_reunion,
                invitation.email
            ]
        );
        console.log(`L'invitation:${invitation.id_reunion} pour l'utilisateur ${invitation.email} à été supprimée`);
    } catch(err){
        console.error("Erreur de suppression d'invitation: ",err);
        return [];
    }
}

/**
 * Méthode permettant de supprimer un participant d'une réunion
 * @param {user} - Utilisateur souhaitant être retiré.
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function removeParticipation(user, meeting){
    try{
        await pool.query(
            'DELETE FROM invitation WHERE id_reunion = $1 and email_participant = $2',
            [   meeting.id,
                user.email
            ]
        );
        console.log(`L'invitation à l'évènement ${meeting.id} pour l'utilisateur ${user.email} à été supprimée`);

        await pool.query(
            'DELETE FROM participation WHERE id_reunion = $1 and email_participant = $2',
            [   meeting.id,
                user.email
            ]
        );
        console.log(`La participation à l'évènement ${meeting.id} pour l'utilisateur ${user.email} à été supprimée`);
    } catch(err){
        console.error("Erreur de suppression d'invitation: ",err);
        return [];
    }
}

/**
 * Méthode permettant d'ajouter un participant à une réunion
 * @param {user} - Utilisateur souhaitant être ajouté.
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns {Promise} - Renvoie une promesse vide en cas de succès et une erreur en cas d'échec.
 */
async function addParticipation(user, meeting) {
    try {
        // Ajouter à la table participation
        await pool.query(
            'INSERT INTO participation (id_reunion, email_participant) VALUES ($1, $2)',
            [
                meeting.id,
                user.email
            ]
        );
        console.log(`La participation à l'évènement ${meeting.id} pour l'utilisateur ${user.email} a été ajoutée`);

    } catch (err) {
        console.error("Erreur d'ajout de participation: ", err);
        throw new Error("Erreur d'ajout de participation");
    }
}

/**
 * Méthode permettant d'ajouter une invitation à une réunion
 * @param {user} - Utilisateur souhaitant être ajouté.
 * @param {Meeting} meeting - Réunion sous format JSON 
 * @returns {Promise} - Renvoie une promesse vide en cas de succès et une erreur en cas d'échec.
 */
async function addInvitation(user, meeting) {
    try {
        // Ajouter à la table invitation
        await pool.query(
            'INSERT INTO invitation (id_reunion, email_participant) VALUES ($1, $2)',
            [
                meeting.id,
                user.email
            ]
        );
        console.log(`L'invitation à l'évènement ${meeting.id} pour l'utilisateur ${user.email} a été envoyée`);

    } catch (err) {
        console.error("Erreur d'ajout de participation: ", err);
        throw new Error("Erreur d'ajout de participation");
    }
}


/**
 * Méthode permettant d'accepte l'invitation donné en paramètre dans la base de donnée.
 * @param {*} invitation - Invitation sous format JSON (Contenant l'id de la réunion et le mail du participant)
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function acceptInvitation(invitation) {
    try{
        await pool.query(
            'INSERT INTO participation (id_reunion,email_participant) VALUES ($1,$2)',
            [   invitation.id_reunion,
                invitation.email_participant
            ]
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

/**
 * Fonction permettant d'envoiyer un e-mail d'invitation à un participant pour une réunion spécifique.
 *
 * @param {string} nomMeeting - Le nom de la réunion.
 * @param {string} emailOrganisateur - L'adresse e-mail de l'organisateur de la réunion.
 * @param {number|string} idMeeting - L'identifiant unique de la réunion.
 * @param {string} mailParticipant - L'adresse e-mail du participant à inviter.
 */
async function envoiMail(nomMeeting, emailOrganisateur, idMeeting, mailParticipant){
    const url = `http://127.0.0.1:2700/participation/${idMeeting}/${emailOrganisateur}/${mailParticipant}`;

    await sendInvitationMail({
        email: mailParticipant,
        url,
        nomReunion: nomMeeting
    });
}

/**
 * Méthode permettant de créer une réunion et de la mettre dans la base de donnée
 * @param {Meeting} meeting - Une réunion sous format JSON
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function createMeeting(meeting){
    try{
       const result = await pool.query(
            'INSERT INTO reunion (nom, email_organisateur, description, date, heure_debut, heure_fin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [   meeting.nom, 
                meeting.email_organisateur, 
                meeting.description, 
                meeting.date, 
                meeting.heure_deb, 
                meeting.heure_fin
            ]
        );
        console.log(`Reunion ${meeting.nom} inséré`);
        
        const id = result.rows[0].id;

        if(meeting.users != undefined){
            for(let user of meeting.users){
                await pool.query(
                    'INSERT INTO invitation (id_reunion, email_participant) VALUES ($1, $2)',
                    [id, user]
                );
                console.log(`Utilisateur ${user} inséré`);
                envoiMail(meeting.nom, meeting.email_organisateur, id, user);
            }
        }
        console.log("Meeting ajouté avec succès");
    } catch(err) {
        console.error("Erreur lors de l'insertion du meeting :", err);
        return [];
    }
}

/**
 * Méthode permettant de modifié une réunion donné en argument
 * @param {int} id - Identifiant de la réunion
 * @param {Meeting} meeting - Nouvelles valeurs de la réunion sous format JSON
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function modifyMeeting(id, meeting){
    try{
        const result = await pool.query(
             'UPDATE reunion SET nom = $1, description = $2, date = $3, heure_debut = $4, heure_fin = $5 WHERE id = $6',
             [   meeting.nom, 
                 meeting.description, 
                 meeting.date, 
                 meeting.heure_deb, 
                 meeting.heure_fin,
                 id
             ]
         );
         console.log(`Reunion ${meeting.nom} modifié`);

         if(meeting.users != undefined){
            for(let user of meeting.users){
                await pool.query(
                    'INSERT INTO invitation (id_reunion, email_participant) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                    [id, user]
                );
                console.log(`Utilisateur ${user} inséré`);
                envoiMail(meeting.nom, meeting.email_organisateur, id, user);
            }
        }
     } catch(err) {
         console.error("Erreur lors de l'insertion du meeting :", err);
         return [];
     }
}

/**
 * Méthode permettant de supprimer une réunions donné en paramètre.
 * @param {Meeting} meeting - Réunion sous format JSON.
 * @param user_email - Email de l'organisateur de la réunion.
 * @returns [] en cas d'erreur sur la base de donnée et rien sinon.
 */
async function removeMeeting(meeting, user_email){
    try{
        await pool.query(
            'DELETE FROM reunion WHERE id = $1 AND email_organisateur = $2',
            [   meeting.id,
                user_email
            ]
        );
        console.log(`La réunions ${meeting.id} de l'utilisateur ${user_email} à été supprimée`);
    } catch(err){
        console.error("Erreur de suppression d'invitation: ",err);
        return [];
    }
}

/**
 * Méthode permettant de vérifier l'existence d'une réunion.
 * @param meetingID - Identifiant de la réunion.
 * @param organisateur_email - Email de l'organisateur de la réunion.
 * @returns [] en cas d'erreur, sinon un tableau de résultats.
 */
async function isMeetingExist(meetingID, organisateur_email){
    try {
        const result = await pool.query(
            'SELECT * FROM reunion WHERE id = $1 AND email_organisateur = $2',
            [meetingID, organisateur_email]
        );
        return result.rows;
    } catch(err) {
        console.error("Erreur de récupération de la réunion :", err);
        return [];
    }
}

module.exports = { Meeting, findMeeting, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting, getInvitationUsers, removeParticipation, removeMeeting, getMeetingById, getUserAlreadyInMeeting, modifyMeeting, isMeetingExist, addParticipation, addInvitation, getParticipantNotRegisteredUsers, getInvitationNotRegisteredUsers};