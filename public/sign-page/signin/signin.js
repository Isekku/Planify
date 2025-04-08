$(document).ready(function (){
    let password = $("#Password");
    let togglePassword = $(".togglePassword");
    let activate = 0;

    password.on("input", function(){
        if(this.value.length < 8) this.setCustomValidity("8 caractères minimum.");
        else this.setCustomValidity("");
        console.log(password.val());
    })

    togglePassword.on("click", function(){
        if(activate === 0){
            togglePassword.removeClass("bi-eye-slash");
            togglePassword.addClass("bi-eye");

            password.attr("type", "text");

            activate = 1;
        }
        else{
            togglePassword.removeClass("bi-eye");
            togglePassword.addClass("bi-eye-slash");

            password.attr("type", "password");
            
            activate = 0;
        }
    })
})