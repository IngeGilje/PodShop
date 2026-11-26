// Show empty calendar
class EmptyCalendars extends PodShop {

  // Empty Calendar
  arrayEmptyCalendars = Array;

  // Find selected empty calendar id
  getSelectedEmptyCalendarId(className) {

    let emptyCalendarId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      emptyCalendarId = Number(document.querySelector(`.${className}`).value);
      emptyCalendarId = (emptyCalendarId === 0) ? this.arrayEmptyCalendars.at(-1)?.emptyCalendarId ?? 0 : emptyCalendarId;
    } else {

      // Get last id in last object in empty calendar array
      emptyCalendarId = this.arrayEmptyCalendars.at(-1)?.emptyCalendarId ?? 0;
    }

    return emptyCalendarId;
  }

  // Select empty calendar Id
  selectEmptyCalendarId(emptyCalendarId, className) {

    // Check if empty calendar id exist
    const rowNumberEmptyCalendar = this.arrayEmptyCalendars.findIndex(emptycalendar => emptycalendar.emptyCalendarId === emptyCalendarId);
    if (rowNumberEmptyCalendar !== -1) {

      document.querySelector(`.select-${className}`).value =
        emptyCalendarId;
      return true;
    } else {

      return false;
    }
  }

  // Show emptycalendars
  showSelectedEmptyCalendarsNew(className, label, emptyCalendarId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedEmptyCalendarsNew -->
    <div 
      class="field"
    >
      <label 
        for="${className}"
        ${label}
      >
      </label>
      <select 
        id="${className}"
        class="${className}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    `;

    // Check if emptycalendars array is empty
    if (this.arrayEmptyCalendars.length > 0) {
      this.arrayEmptyCalendars.forEach((emptyCalendar) => {

        const emptyCalendarDate = formatNumberToNorDate(emptyCalendar.date);

        html += `
          <option 
            value=${emptyCalendar.emptyCalendarId}
            ${(emptyCalendar.emptyCalendarId === emptyCalendarId) ? 'selected' : ''}
          >
            ${emptyCalendarDate}
          </option> 
        `;
        if (emptyCalendar.emptyCalendarId === emptyCalendarId) selectedValue = true;
      });
    } else {

      // No emptycalendars
      html += `
        <option
          value = 0 
          ${(selectedValue) ? '' : 'selected'} 
        >
          Ingen Tømmekalender
        </option>
      `;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayEmptyCalendars.length > 0)) {

      html += `
        <option
          value = ${this.nineNine}
          ${(selectedValue) ? '' : 'selected'} 
        >
          ${selectAll}
        </option>
      `;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayEmptyCalendars.length > 0)) {
      html += `
        <option
          value = 0
          ${(!selectedValue) ? 'selected' : ''}
        >
          ${selectNone}
        </option>
        `;
      if (!selectedValue) selectedValue = true;
    }

    html += `
        </select>
      </div>
    <!--end showSelectedEmptyCalendarsNew -->
    `;

    return html;
  }

  /*
  // get emtying calendar table
  async loadEmptyCalendarsTable(condominiumId, orderBy) {

    // Get empty calendar
    const URL = (this.serverStatus === 1)
      ? '/api/emptycalendars'
      : 'http://localhost:3001/emptycalendars';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          condominiumId: condominiumId,
          orderBy: orderBy
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error loading empty calendar:", error);
    }
  }
  */

  // get emtying calendar table
  async loadEmptyCalendarsTable(condominiumId) {

    // Get empty calendar
    const URL = (this.serverStatus === 1)
      ? '/api/emptycalendars'
      : 'http://localhost:3001/emptycalendars';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error loading empty calendar:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestEmptyCalendarId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/emptycalendars'
      : 'http://localhost:3001/emptycalendars';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestEmptyCalendarId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error selecting empty calendars:", error);
    }
  }

  // update empty calendar row in empty calendar table
  async updateEmptyCalendarTable(emptyCalendarId, user, appartmentId, date, residualWaste, paper, food, plastic, christmasTree) {

    const URL = (this.serverStatus === 1)
      ? '/api/emptycalendars'
      : 'http://localhost:3001/emptycalendars';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          emptyCalendarId: emptyCalendarId,
          user: user,
          appartmentId: appartmentId,
          date: date,
          residualWaste: residualWaste,
          paper: paper,
          food: food,
          plastic: plastic,
          christmasTree: christmasTree
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error updating empty calendar:", error);
    }
  }

  // insert empty calendar row in empty calendar table
  async insertEmptyCalendarTable(condominiumId, user, appartmentId, date, residualWaste, paper, food, plastic, christmasTree) {
    const URL = (this.serverStatus === 1)
      ? '/api/emptycalendars'
      : 'http://localhost:3001/emptycalendars';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          condominiumId: condominiumId,
          user: user,
          appartmentId: appartmentId,
          date: date,
          appartmentId: appartmentId,
          residualWaste: residualWaste,
          paper: paper,
          food: food,
          plastic: plastic,
          christmasTree: christmasTree
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error inserting empty calendar:", error);
    }
  }

  // delete empty calendar row
  async deleteEmptyCalendarsTable(emptyCalendarId, user) {

    const URL = (this.serverStatus === 1)
      ? '/api/emptycalendars'
      : 'http://localhost:3001/emptycalendars';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          emptyCalendarId: emptyCalendarId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error deleting empty calendar:", error);
    }
  }
}