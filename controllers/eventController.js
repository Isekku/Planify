const userMod = require('../models/user');
const eventMod = require('../models/event');

/**
 * Méthode gérant l'autocomplétion dans le formulaire des nouvelles réunions.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementInput(req, res){
    const input = req.body.input;
    const already = req.body.already;
    return res.json(await userMod.findUserWithLike(input, already));
}

/**
 * Méthode permettant de gérer l'envoi du formulaire des nouvelles réunions.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementFormulaire(req, res) {
    const meeting = new eventMod.Meeting(
        req.session.user.email,
        req.body.nom_event,
        req.body.description, 
        req.body.date_reunion, 
        req.body.heure_deb, 
        req.body.heure_fin, 
        req.body.participant
    );

    if(await eventMod.findMeeting(meeting)){
        return res.status(400).send("Un évènement identique est déjà existant");
    }
    else{
        await eventMod.createMeeting(meeting);
        return res.send("Évènement créé avec succès !");
    }
}

/**
 * Méthode permettant de gérer l'application de modification des réunions existantes.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementApplicationModificationReunion(req, res){
    const id = req.body.id;
    const meeting = new eventMod.Meeting(
        req.session.user.email,
        req.body.nom_event,
        req.body.description, 
        req.body.date_reunion, 
        req.body.heure_deb, 
        req.body.heure_fin, 
        req.body.participant
    );

    await eventMod.modifyMeeting(id, meeting);
    return res.send("Évènement modifié avec succès !");
}

/**
 * Méthode permettant de gérer l'affichage du calendrier.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementCalendar(req, res){
    if(!req.session.user) res.redirect("/signin");
    return res.send(await userMod.getOwnerMeetings(req.session.user.email));
}

/**
 * Méthode permettant de récupérer les réunions de l'utilisateurs actuel en fonction de la date donné.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementModificationReunion(req, res){
    if(!req.session.user) res.redirect("/signin");
    let {day, month, year} = req.body;


    if(month >= 1 && month <= 9) month = "0" + month;

    return res.send(await userMod.getOwnerMeetingsByDate(req.session.user.email, year + "-" + month + "-" + day));
}

/**
 * Méthode permettant de récupérer les utilisateurs d'une réunions donné.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementRecuperationUtilisateur(req, res){
    if(!req.session.user) res.redirect("/signin");
    let meeting = req.body;


    let invitationsAccept = await eventMod.getMeetingUsers(meeting);
    let invitationNotRegisteredUserAccept = await eventMod.getParticipantNotRegisteredUsers(meeting);

    let invitationsPending = await eventMod.getInvitationUsers(meeting);
    let invitationNotRegisteredUserPending = await eventMod.getInvitationNotRegisteredUsers(meeting);

    return res.send([invitationsPending, invitationsAccept, invitationNotRegisteredUserPending, invitationNotRegisteredUserAccept]);
}

/**
 * Méthode permettant de gérer la suppression d'un utilisateurs dans une réunion donné.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementSuppressionUtilisateur(req, res){
    if(!req.session.user) res.redirect("/signin");
    let {user, meeting} = req.body;

    return res.send(await eventMod.removeParticipation(user, meeting))
}

/**
 * Méthode permettant de gérer la suppréssion d'une réunion donné en paramètre.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementSuppressionReunion(req, res){
    if(!req.session.user) res.redirect("/signin");
    let reunion = req.body;

    await eventMod.removeMeeting(reunion, req.session.user.email);
    return res.send();
}

/**
 * Méthode permettant de renvoyé l'URL spécifique à une réunion donné en paramètre.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
function traitementURLRedirection(req, res){
    if(!req.session.user) res.redirect("/signin");
    let reunion_id = req.body.id;

    const redirect_url = `/modifyEvent/${reunion_id}`;
    
    return res.send(redirect_url);
}

/**
 * Méthode permettant de récupéré la réunion, les participants et les invités donné en paramètre par GET.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementRecuperationReunion(req, res){
    if(!req.session.user) return res.redirect("/signin");
    let user_email = req.session.user.email;
    let reunion = await eventMod.getMeetingById(req.params.id, user_email);
    let invite_participant = await eventMod.getUserAlreadyInMeeting(req.params.id)

    if(reunion.length != 1){
        return res.redirect("/dashboard"); //TODO: CRÉER UNE PAGE D'ERREUR
    }

    return res.render("modify-meeting", {meeting: JSON.stringify(reunion[0]), already: JSON.stringify(invite_participant)});
}

/**
 * Méthode permettant de charger une page web d'invitation en fonction de la réunion et des informations 'unique' donné en GET.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementInvitationParMail(req, res){
    const id = req.params.id;
    const emailOrganisateur = req.params.emailOrganisateur;
    const emailParticipant = req.params.emailParticipant;

    let meeting = await eventMod.isMeetingExist(id, emailOrganisateur);
    if(meeting.length != 1){
        return res.render("error", {message: "La réunion donné n'existe pas"});
    }
    let isUserInInvitation = await userMod.isUserInInvitation(emailParticipant, id);
    let isUserInParticipation = await userMod.isUserInParticipation(emailParticipant, id);

    if(!isUserInInvitation && !isUserInParticipation){
        return res.render("error", {message: "L'utilisateur donné n'est pas invité ou ne participe par à la réunion."});
    }

    return res.render("invitation", {reunion: meeting[0], emailParticipant: emailParticipant, isAlready: isUserInParticipation});
}

/**
 * Méthode permettant à un utilisateur non connecté d'accepter une réunion via le lien fourni par mail.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementAjoutParticipant(req, res){
    const { emailParticipant, idReunion } = req.body;

    await eventMod.removeParticipation({email: emailParticipant}, {id: idReunion});
    await eventMod.addParticipation({email: emailParticipant}, {id: idReunion});

    console.log("Acceptation de l'invitation mis à jour");
}

/**
 * Méthode permettant à un utilisateur non connecté de refuser une réunion via le lien fourni par mail.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementSuppressionParticipant(req, res){
    const emailParticipant = req.body.emailParticipant;
    const idReunion = req.body.idReunion

    await eventMod.removeParticipation({email: emailParticipant}, {id: idReunion});
    await eventMod.addInvitation({email: emailParticipant}, {id: idReunion});

    console.log("Refus de l'invitation mis à jour");
}

module.exports = { traitementInput, traitementFormulaire, traitementCalendar, traitementModificationReunion, traitementRecuperationUtilisateur, traitementSuppressionUtilisateur, traitementSuppressionReunion, traitementURLRedirection, traitementRecuperationReunion, traitementApplicationModificationReunion, traitementInvitationParMail, traitementAjoutParticipant, traitementSuppressionParticipant };