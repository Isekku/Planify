const { createEvent, findEvent, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting } = require('../models/event');
const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations } = require('../models/user');

async function dashboard(req, res){
    if(!req.session.user) return res.redirect("/signin");
    
    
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
}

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