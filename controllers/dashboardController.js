const eventMod = require('../models/event');
const userMod = require('../models/user');
const ICAL = require('ical.js');
/**
 * Méthode permettant l'affichage du dashboard
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function dashboard(req, res){
    if(!req.session.user) return res.redirect("/signin");
    
    
    let result = await userMod.getUserInvitations(req.session.user.email);
    for (let row of result) {
        row.users = await eventMod.getMeetingUsers(row);
    }
    
    return res.render("dashboard", {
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
        
        await eventMod.removeInvitation(invitation);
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
        
        await eventMod.acceptInvitation(invitation);
        res.json({ success: true });
    } catch (error) {
        console.error("Erreur lors de l'acceptation de l'invitation:", error);
        res.status(500).json({ error: "Erreur serveur" });
    }
}


/**
 * Traite l'importation d'un fichier ICS et détecte les conflits
 * @param {import('express').Request} req - L'objet de requête HTTP
 * @param {import('express').Response} res - L'objet de réponse HTTP
 */
async function uploadICS(req, res) {
try {
    // Vérifier si l'utilisateur est connecté
    if (!req.session.user || !req.session.user.email) {
    return res.status(401).json({ error: "Utilisateur non connecté" });
    }

    // Récupérer le contenu du fichier ICS
    const icsContent = req.body.icsContent;
    
    if (!icsContent) {
    return res.status(400).json({ error: "Aucun contenu ICS fourni" });
    }

    // Récupérer les invitations actuelles de l'utilisateur
    const userInvitations = await userMod.getUserInvitations(req.session.user.email);

    // Analyser le fichier ICS avec ical.js
    const jcalData = ICAL.parse(icsContent);
    const comp = new ICAL.Component(jcalData);
    const events = comp.getAllSubcomponents('vevent');

    // Stocker les périodes occupées du calendrier ICS
    const busyPeriods = [];
    
    // Extraire toutes les périodes occupées du fichier ICS
    for (const event of events) {
    try {
        const vevent = new ICAL.Event(event);
        
        // Ignorer les événements sans date de début ou de fin
        if (!vevent.startDate || !vevent.endDate) {
        continue;
        }
        
        // Obtenir les dates de début et de fin
        const startDate = vevent.startDate.toJSDate();
        const endDate = vevent.endDate.toJSDate();
        
        busyPeriods.push({
        title: vevent.summary || 'Événement sans titre',
        start: startDate,
        end: endDate
        });
    } catch (eventError) {
        console.error("Erreur lors du traitement d'un événement:", eventError);
    }
    }

    // Fonction pour vérifier si deux plages horaires sont en conflit
    function hasTimeConflict(start1, end1, start2, end2) {
    return (start1 < end2 && start2 < end1);
    }

    // Fonction pour convertir une chaîne d'heure au format "HH:MM:SS" en date JavaScript
    function timeStringToDate(dateStr, timeStr) {
    const [hours, minutes, seconds] = timeStr.split(':').map(Number);
    const date = new Date(dateStr);
    date.setHours(hours, minutes, seconds);
    return date;
    }

    // Vérifier les conflits avec les invitations
    const conflictResults = [];
    
    for (const invitation of userInvitations) {
    const invitStart = timeStringToDate(invitation.date, invitation.heure_debut);
    const invitEnd = timeStringToDate(invitation.date, invitation.heure_fin);
    
    // Vérifier les conflits avec les périodes occupées
    const conflicts = busyPeriods.filter(period => 
        hasTimeConflict(period.start, period.end, invitStart, invitEnd)
    );
    
    if (conflicts.length > 0) {
        conflictResults.push({
        invitation: invitation.id,
        conflicts: conflicts.map(c => ({
            title: c.title,
            start: c.start.toISOString(),
            end: c.end.toISOString()
        }))
        });
    }
    }

    // Stocker les informations de conflit dans la session
    req.session.calendarConflicts = conflictResults.reduce((map, item) => {
    map[item.invitation] = item.conflicts;
    return map;
    }, {});
    
    res.json({ 
    success: true, 
    message: `Calendrier importé avec succès. ${conflictResults.length} conflit(s) détecté(s).`,
    conflicts: conflictResults
    });
    
} catch (error) {
    console.error("Erreur lors du traitement du fichier ICS:", error);
    res.status(500).json({ 
    error: "Erreur lors du traitement du fichier ICS",
    details: error.message 
    });
}
}

/**
 * Vérifie si des conflits sont présent avec la réunion donné en paramètres.
 * @param {import('express').Request} req - L'objet de requête HTTP
 * @param {import('express').Response} res - L'objet de réponse HTTP
 */
function checkInvitationConflicts(req, res) {
    const invitationId = req.params.id;
    
    if (!req.session.calendarConflicts) {
      return res.json({ conflicts: [] });
    }
    
    const conflicts = req.session.calendarConflicts[invitationId] || [];
    res.json({ conflicts });
  }

module.exports = { dashboard, decline, accept, uploadICS, checkInvitationConflicts};