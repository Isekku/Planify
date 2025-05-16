/**
 * Convertit une heure au format "00:00:00" en format "00h00"
 * @param {string} timeString - L'heure au format "00:00:00"
 * @returns {string} L'heure au format "00h00"
 */
function convertToHourFormat(timeString) {
    // Vérifier si le format d'entrée est valide
    if (!/^\d{2}:\d{2}:\d{2}$/.test(timeString)) {
        throw new Error("Format d'entrée invalide. Utilisez le format 00:00:00");
    }
    const [hours, minutes] = timeString.split(':');
    return `${hours}h${minutes}`;
}

/**
 * Affiche une date au format personnalisé
 * @param {Date} date - La date à formater
 * @returns {string} La date au format "JJ Mois AAAA"
 */
function afficheDate(date) {
    const months = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    return date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
}

// Exporter les fonctions pour les rendre disponibles à d'autres fichiers
export { convertToHourFormat, afficheDate };
