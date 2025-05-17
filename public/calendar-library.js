/**
* Bibliothèque de fonctions pour gérer un calendrier
* 
* Bootstrap est necessaire
* Pour utiliser le calendrier dans votre HTML/EJS, ajoutez ce bloc :
* 
      <div id="calendar" class="col-md-7 col-lg-5">
        <div id="calendarBackground" class="shadow rounded-4 h-100 d-flex flex-column">
          <div class="p-3">
            <h3 id="month-name" class="text-center"></h3>
          </div>

          <div class="table">
            <table class="table table-bordered text-center">
              <thead><tr id="weekDays"></tr></thead>
              <tbody id="calendarDays"></tbody>
            </table>
          </div>
        </div>
      </div>
*
*/


const CalendarLib = {
  weekDays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
  monthNames: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", 
               "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"],
  
  displayMonth: new Date().getMonth(),
  displayYear: new Date().getFullYear(),
  
  /**
   * Nettoie le calendrier
   */
  clearCalendar: function() {
    $('#month-name').empty();
    $('#weekDays').empty();
    $('#calendarDays').empty();
  },
  
  /**
   * Crée un calendrier 
   * @param {Array} reunions - Liste des réunions
   * @param {Function} dayClickCallback - Fonction à exécuter lors du clic sur un jour
   */
  createCalendar: function(reunions, dayClickCallback) {
    this.clearCalendar();
    
    // Date actuelle 
    const today = new Date();
    const todayDay = today.getDate();
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();
    
    // Jour du mois courant
    const daysInMonth = new Date(this.displayYear, this.displayMonth + 1, 0).getDate();
    const firstDay = new Date(this.displayYear, this.displayMonth, 1).getDay();
    const adjustedFirstDay = (firstDay === 0) ? 6 : firstDay - 1; // Ajustement pour commencer par lundi
    
    // Jours du mois précédent
    const prevMonth = this.displayMonth === 0 ? 11 : this.displayMonth - 1;
    const prevMonthYear = this.displayMonth === 0 ? this.displayYear - 1 : this.displayYear;
    const daysInPrevMonth = new Date(prevMonthYear, prevMonth + 1, 0).getDate();
    
    $('#month-name').html(`
      <div class="d-flex justify-content-between align-items-center">
        <button id="prevMonth" class="btn btn-sm btn-link text-white"><i class="bi bi-caret-left-fill"></i></button>
        <span id="monthTitle">${this.monthNames[this.displayMonth]} ${this.displayYear}</span>
        <button id="nextMonth" class="btn btn-sm btn-link text-white"><i class="bi bi-caret-right-fill"></i></button>
      </div>
    `);

    $('#monthTitle').click(() => {
      this.displayMonth = todayMonth;
      this.displayYear  = todayYear;
      this.createCalendar(reunions, dayClickCallback);
      
    });

    
    $('#prevMonth').click(() => {
      this.navigateMonth(-1);
      this.createCalendar(reunions, dayClickCallback);
    });
    
    $('#nextMonth').click(() => {
      this.navigateMonth(1);
      this.createCalendar(reunions, dayClickCallback);
    });
    
    // Entête des jours de la semaine
    this.weekDays.forEach(day => {
      const shortDay = day.charAt(0);
      $('#weekDays').append(`
        <th>
          <span class="d-none d-md-inline">${day}</span>
          <span class="d-inline d-md-none">${shortDay}</span>
        </th>
      `);
    });
    
    // Toujours créer 6 lignes de calendrier (6 semaines)
    const totalRows = 6;
    
    // Cellules des jours
    let dayNum = 1;
    let nextMonthDay = 1;
    
    for (let row = 0; row < totalRows; row++) {
      let tr = document.createElement('tr');
      
      for (let col = 0; col < 7; col++) {
        let td = document.createElement('td');
        
        // Cases du mois précédent
        if (row === 0 && col < adjustedFirstDay) {
          const prevMonthDate = daysInPrevMonth - (adjustedFirstDay - col - 1);
          td.textContent = prevMonthDate;
          $(td).addClass("text-muted adjacent-month");
        } 
        // Cases du mois courant
        else if (dayNum <= daysInMonth) {
          td.textContent = dayNum;
          td.id = `day-${dayNum}`;
          
          if (dayNum === todayDay && this.displayMonth === todayMonth && this.displayYear === todayYear) {
            $(td).addClass("today");
          }
          
          if (dayClickCallback) {
            $(td).click(function() {
              dayClickCallback(Number($(this).text()));
            });
          }
          
          dayNum++;
        } 
        // Cases du mois suivant
        else {
          td.textContent = nextMonthDay;
          $(td).addClass("text-muted adjacent-month");
          nextMonthDay++;
        }
        
        tr.appendChild(td);
      }
      
      $('#calendarDays').append(tr);
    }
    
    this.addReunionsToCalendar(reunions);
  },
  
  /**
   * Ajoute des réunions au calendrier
   * @param {Array} reunions - Liste des réunions
   */
  addReunionsToCalendar: function(reunions) {
    reunions.forEach(reunion => {
      const reunionDate = new Date(reunion.date);
      
      if (this.displayMonth === reunionDate.getMonth() && this.displayYear === reunionDate.getFullYear()) {
        const dayCell = $(`#day-${reunionDate.getDate()}`);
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
   * Change le mois affiché
   * @param {Number} direction - Direction (1 pour suivant, -1 pour précédent)
   */
  navigateMonth: function(direction) {
      this.displayMonth += direction;
      
      if (this.displayMonth > 11) {
        this.displayMonth = 0;
        this.displayYear++;
      } else if (this.displayMonth < 0) {
        this.displayMonth = 11;
        this.displayYear--;
      }
  },

  
  /**
   * Récupère les IDs des réunions pour un jour spécifique
   * @param {Number} dayNumber - Numéro du jour
   * @returns {Array} Liste des IDs de réunions
   */
  getReunionsForDay: function(dayNumber) {
    const dayCell = $(`#day-${dayNumber}`);
    const reunionIdsAttr = dayCell.attr('data-reunion-ids');
    
    if (reunionIdsAttr) {
      return JSON.parse(reunionIdsAttr);
    }
    return [];
  },
  
  /**
   * Récupère le mois actuellement affiché
   * @returns {Number} Mois (0-11)
   */
  getCurrentMonth: function() {
    return this.displayMonth;
  },
  
  /**
   * Récupère l'année actuellement affichée
   * @returns {Number} Année
   */
  getCurrentYear: function() {
    return this.displayYear;
  }
};

export default CalendarLib;