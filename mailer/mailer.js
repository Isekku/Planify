const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'nepasrepondre.planify@gmail.com',
        pass: process.env.MAIL_PASSWORD
    }
});

const sendInvitationMail = async ({email, url, nomReunion}) => {
    const mailOptions = {
        from: '"Planify" <nepasrepondre.planify@gmail.com>',
        to: email,
        subject: `Invitation à la réunion : ${nomReunion}`,
        text: `
        Bonjour ${email},

        Vous avez reçu une nouvelle invitation à la réunion : ${nomReunion} !
        Pour répondre à l'invitation, il vous suffit de cliquer sur le lien suivant :
        ${url}.

        À très bientôt,
        L'équie de Planify
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Mail de confirmation envoyé à ", email);
    } catch(error) {
        console.error("Erreur lors de l'envoi :", error);
    }
}

module.exports = sendInvitationMail;