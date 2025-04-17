const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations } = require('../models/user');
const { createEvent, findEvent, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting } = require('../models/event');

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
    const event = createEvent(
        req.session.user.email,
        req.body.nom_event,
        req.body.description, 
        req.body.date_reunion, 
        req.body.heure_deb, 
        req.body.heure_fin, 
        req.body.participant
    );
    console.log(event);
    if(await findEvent(event)){
        return res.status(400).send("Un évènement identique est déjà existant");
    }
    else{
        await createMeeting(event);
        return res.send("Évènement créé avec succès !");
    }
}

module.exports = { traitementInput, traitementFormulaire };