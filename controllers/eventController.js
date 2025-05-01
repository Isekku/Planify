const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations, getUserMeetingsByDate } = require('../models/user');
const { Meeting, findMeeting, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting, getInvitationUsers, removeParticipation} = require('../models/event');

/**
 * Méthode gérant l'autocomplétion dans le formulaire des nouvelles réunions.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementInput(req, res){
    const input = req.body.input;
    const already = req.body.already;
    return res.json(await findUserWithLike(input, already));
}

/**
 * Méthode permettant de gérer l'envoi du formulaire des nouvelles réunions.
 * 
 * @param {import('express').Request} req  - L'objet de reqûete HTTP.
 * @param {import('express').Response} res - L'objet de réponse HTTP.
 */
async function traitementFormulaire(req, res) {
    const meeting = new Meeting(
        req.session.user.email,
        req.body.nom_event,
        req.body.description, 
        req.body.date_reunion, 
        req.body.heure_deb, 
        req.body.heure_fin, 
        req.body.participant
    );

    if(await findMeeting(meeting)){
        return res.status(400).send("Un évènement identique est déjà existant");
    }
    else{
        await createMeeting(meeting);
        return res.send("Évènement créé avec succès !");
    }
}

async function traitementCalendar(req, res){
    if(!req.session.user) res.redirect("/signin");
    res.send(await getUserMeetings(req.session.user.email));
}

async function traitementModificationReunion(req, res){
    if(!req.session.user) res.redirect("/signin");
    let {day, month, year} = req.body;


    if(month >= 1 && month <= 9) month = "0" + month;

    res.send(await getUserMeetingsByDate(req.session.user.email, year + "-" + month + "-" + day));
}

async function traitementRecuperationUtilisateur(req, res){
    if(!req.session.user) res.redirect("/signin");
    let meeting = req.body;


    let invitationsAccept = await getMeetingUsers(meeting);

    let invitationsPending = await getInvitationUsers(meeting);

    res.send([invitationsPending, invitationsAccept]);
}

async function traitementSuppressionUtilisateur(req, res){
    if(!req.session.user) res.redirect("/signin");
    let {user, meeting} = req.body;

    res.send(await removeParticipation(user, meeting))
}

module.exports = { traitementInput, traitementFormulaire, traitementCalendar, traitementModificationReunion, traitementRecuperationUtilisateur, traitementSuppressionUtilisateur };