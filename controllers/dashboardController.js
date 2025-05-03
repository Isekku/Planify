const { Meeting, findMeeting, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting, getInvitationUsers, removeParticipation, removeMeeting, getMeetingById, getUserAlreadyInMeeting, modifyMeeting} = require('../models/event');
const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations, getOwnerMeetingsByDate, getOwnerMeetings } = require('../models/user');

/**
 * Méthode permettant l'affichage du dashboard
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function dashboard(req, res){
    if(!req.session.user) return res.redirect("/signin");
    
    
    let result = await getUserInvitations(req.session.user.email);
    for (let row of result) {
        row.users = await getMeetingUsers(row);
    }
    
    return res.render("dashboard/dashboard", {
        prenom: req.session.user.prenom,
        nom: req.session.user.nom,
        nombreEvent: result.length,
        events: result
    });
}

/**
 * Méthode permettant de refuser une invitation.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function decline(req, res){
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
}

/**
 * Méthode permettant d'accepter une invitation.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function accept(req, res){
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
}

module.exports = { dashboard, decline, accept };