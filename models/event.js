const pool = require("../db/pool");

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

async function findEvent(event){
    try {
        const result = await pool.query(
            'SELECT * FROM reunion WHERE email_organisateur = $1 AND nom = $2 AND date = $3 AND heure_debut = $4 AND heure_fin = $5 AND description = $6',
            [event.email_organisateur, event.nom, event.date, event.heure_deb, event.heure_fin, event.description]
        );
        if(result.rows.length > 0) return true;
        else return false;
    } catch(err) {
        console.error("Erreur lors de la recherche de l'évènements");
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
    } catch(err) {
        console.error("Erreur de récupération des utilisateurs de la réunion :", err);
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
            'INSERT INTO reunion (nom, email_organisateur, description, date, heure_debut, heure_fin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [event.nom, event.email_organisateur, event.description, event.date, event.heure_deb, event.heure_fin]
        );
        console.log(`Reunion ${event.nom} inséré`);
        
        const id = result.rows[0].id;

        if(event.users != undefined){
            for(let user of event.users){
                await pool.query(
                    'INSERT INTO invitation (id_reunion, email_participant) VALUES ($1, $2)',
                    [id, user]
                );
                console.log(`Utilisateur ${user} inséré`);
            }
        }
        console.log("Meeting ajouté avec succès");
    } catch(err) {
        console.error("Erreur lors de l'insertion du meeting :", err);
        return [];
    }
}

module.exports = { createEvent, findEvent, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting };