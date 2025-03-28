//const express = require('express');
//const app = express();

$(document).ready(function (){
    let password = $("#Password");
    let confirmPassword = $("#MdpConf");

    password.on("input", function(){
        if(this.value.length < 8) this.setCustomValidity("8 caractères minimum.");
        else this.setCustomValidity("");
        console.log(password.val());
    })

    confirmPassword.on("input", function(){
        if(this.value !== password.val()) this.setCustomValidity("Ne corespond pas au mot de passe.");
        else this.setCustomValidity("");
    })
})

function createNewUser(req){
    let role;
    if(req.body.participant) role = false;
    else role = true;
    return {
        nom: req.body.nom,
        prenom: req.body.prenom,
        email: req.body.email,
        password: req.body.password,
        isOrganisateur: role
    }
}