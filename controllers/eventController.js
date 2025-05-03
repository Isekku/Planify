const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations, getOwnerMeetingsByDate, getOwnerMeetings } = require('../models/user');
const { Meeting, findMeeting, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting, getInvitationUsers, removeParticipation, removeMeeting, getMeetingById, getUserAlreadyInMeeting, modifyMeeting} = require('../models/event');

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
    console.log("On m'a appelé ?");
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
        console.log("je suis dans ce cas");
        return res.status(400).send("Un évènement identique est déjà existant");
    }
    else{
        await createMeeting(meeting);
        console.log("je suis dans ce cas");
        return res.send("Évènement créé avec succès !");
    }
}

async function traitementApplicationModificationReunion(req, res){
    const id = req.body.id;
    const meeting = new Meeting(
        req.session.user.email,
        req.body.nom_event,
        req.body.description, 
        req.body.date_reunion, 
        req.body.heure_deb, 
        req.body.heure_fin, 
        req.body.participant
    );

    await modifyMeeting(id, meeting);
    return res.send("Évènement modifié avec succès !");
}

async function traitementCalendar(req, res){
    if(!req.session.user) res.redirect("/signin");
    res.send(await getOwnerMeetings(req.session.user.email));
}

async function traitementModificationReunion(req, res){
    if(!req.session.user) res.redirect("/signin");
    let {day, month, year} = req.body;


    if(month >= 1 && month <= 9) month = "0" + month;

    res.send(await getOwnerMeetingsByDate(req.session.user.email, year + "-" + month + "-" + day));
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

async function traitementSuppressionReunion(req, res){
    if(!req.session.user) res.redirect("/signin");
    let reunion = req.body;

    await removeMeeting(reunion, req.session.user.email);
    res.send();
}

function traitementURLRedirection(req, res){
    if(!req.session.user) res.redirect("/signin");
    let reunion_id = req.body.id;

    const redirect_url = `/modifyEvent/${reunion_id}`;
    
    res.send(redirect_url);
}

async function traitementRecuperationReunion(req, res){
    if(!req.session.user) return res.redirect("/signin");
    let user_email = req.session.user.email;
    let reunion = await getMeetingById(req.params.id, user_email);
    let invite_participant = await getUserAlreadyInMeeting(req.params.id)

    if(reunion.length != 1){
        console.log("Quelqu'un essaye de pirater la base de donnée !");
        return res.redirect("/dashboard"); //TODO: CRÉER UNE PAGE D'ERREUR
    }

    console.log(reunion);

    res.render("modify-event/modify-event", {meeting: JSON.stringify(reunion[0]), already: JSON.stringify(invite_participant)});
}

module.exports = { traitementInput, traitementFormulaire, traitementCalendar, traitementModificationReunion, traitementRecuperationUtilisateur, traitementSuppressionUtilisateur, traitementSuppressionReunion, traitementURLRedirection, traitementRecuperationReunion, traitementApplicationModificationReunion };