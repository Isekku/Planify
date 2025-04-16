/**
 * Bibliothèque de fonctions pour gérer un calendrier
 */
const CalendarLib = {
    // Tableaux pour les noms des jours et des mois
    weekDays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    monthNames: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", 
                 "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"],
    
 
    clearCalendar: function() {
      $('#month-name').empty();
      $('#weekDays').empty();
      $('#calendarDays').empty();
    },
    
    /**
     * Crée un calendrier pour la date fournie
     * @param {Date} currentDate - Date actuelle
     * @param {Function} dayClickCallback - Fonction à exécuter lors du clic sur un jour
     */
    createCalendar: function(currentDate, dayClickCallback) {
      this.clearCalendar();
      
      const todayDay = currentDate.getDate();
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      

      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstDay = new Date(year, month, 1).getDay();
      const adjustedFirstDay = (firstDay === 0) ? 6 : firstDay - 1; // Ajustement pour commencer par lundi
      
      $('#month-name').text(this.monthNames[month]);
      
      //Entête
      this.weekDays.forEach(day => {
        const shortDay = day.charAt(0);
        $('#weekDays').append(`
          <th>
            <span class="d-none d-md-inline">${day}</span>
            <span class="d-inline d-md-none">${shortDay}</span>
          </th>
        `);
      });
      
      //Cellules des jours
      let dayNum = 1;
      const totalRows = Math.ceil((daysInMonth + adjustedFirstDay) / 7);
      
      for (let row = 0; row < totalRows; row++) {
        let tr = document.createElement('tr');
        
        for (let col = 0; col < 7; col++) {
          let td = document.createElement('td');
          
          if ((row === 0 && col < adjustedFirstDay) || (dayNum > daysInMonth)) {
            td.textContent = '';
          } else {
            td.textContent = dayNum;
            td.id = dayNum;
            
            if (dayNum === todayDay) {
              $(td).addClass("today");
            }
            
           
            if (dayClickCallback) {
              $(td).click(function() {
                dayClickCallback(Number($(this).text()));
              });
            }
            
            dayNum++;
          }
          tr.appendChild(td);
        }
        
        $('#calendarDays').append(tr);
      }
    },
    
    /**
     * Ajoute des réunions au calendrier
     * @param {Array} reunions - Liste des réunions
     * @param {Number} month - Mois actuel (0-11)
     */
    addReunionsToCalendar: function(reunions, month) {
      reunions.forEach(reunion => {
        const reunionDate = new Date(reunion.date);
        
        if (month === reunionDate.getMonth()) {
          const dayCell = $(`#${reunionDate.getDate()}`);
          dayCell.addClass('has-event');
          
          let reunionIds = dayCell.attr('data-reunion-ids');
          if (reunionIds) {
            reunionIds = JSON.parse(reunionIds);
            reunionIds.push(reunion.id);
          } else {
            reunionIds = [reunion.id];
          }
          
          dayCell.attr('data-reunion-ids', JSON.stringify(reunionIds));
        }
      });
    },
    
    /**
     * Récupère les IDs des réunions pour un jour spécifique
     * @param {Number} dayNumber - Numéro du jour
     * @returns {Array} Liste des IDs de réunions
     */
    getReunionsForDay: function(dayNumber) {
      const dayCell = $(`#${dayNumber}`);
      const reunionIdsAttr = dayCell.attr('data-reunion-ids');
      
      if (reunionIdsAttr) {
        return JSON.parse(reunionIdsAttr);
      }
      return [];
    }
  };