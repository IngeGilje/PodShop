// maintenance of empty calendar

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objAppartments = new Appartments('appartments');
const objEmptyCalendars = new EmptyCalendars("emptycalendars");

const enableChanges = (objEmptyCalendars.securityLevel > 5);
const applicationName = "showemptycalendars";

// query parameters
const queryParameters = new URLSearchParams(window.location.search);
const paramEmptyCalendarId = Number(queryParameters.get("emptyCalendarId"));
const paramYear = Number(queryParameters.get("year"));
const paramMonth = Number(queryParameters.get("month"));
const paramBackApplication = Number(queryParameters.get("backApplication"));

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objEmptyCalendars.condominiumId === 0) || (objEmptyCalendars.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objEmptyCalendars.showMenu(objEmptyCalendars.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      await objAppartments.loadAppartmentsTable(objEmptyCalendars.condominiumId);

      // Show filter
      calendarDate = getCurrentDate();
      const year = String(calendarDate).slice(6, 10);
      const month = String(calendarDate).slice(3, 5);

      //const orderBy = "date ASC";
      //await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId, orderBy);
      await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId);
      objEmptyCalendars.arrayEmptyCalendars.sort((a, b) => b.date - a.date);
      showFilter(Number(year), Number(month));

      // Show emtyingcalendars
      showEmptyCalendars(Number(year), Number(month));

      // events for emptycalendar
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for emptycalendar
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterYear')
      || event.target.classList.contains('filterMonth')) {

      const year = Number(document.querySelector('.filterYear').value);
      const month = Number(document.querySelector('.filterMonth').value);
      const orderBy = "date ASC";
      await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId, orderBy);

      // Show emtyingcalendar
      showEmptyCalendars(year, month);
    };
  });

  // change empty calendar
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('change'))) {
      const arrayPrefixes = ['change'];

      // Find the first matching class
      let className = arrayPrefixes
        .map(prefix => objEmptyCalendars.getClassByPrefix(event.target, prefix))
        .find(Boolean); // find the first non-null/undefined one

      // Extract the number in the class name
      let emptyCalendarId = 0;
      let prefix = "";
      if (className) {
        prefix = arrayPrefixes.find(p => className.startsWith(p));
        emptyCalendarId = Number(className.slice(prefix.length));
      }

      const year = Number(document.querySelector(".filterYear").value)
      const month = Number(document.querySelector(".filterMonth").value)
      let URL = (objEmptyCalendars.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}emptycalendar.html?backApplication=${applicationName}.html&emptyCalendarId=${emptyCalendarId}&year=${year}&month=${month}`;
      window.location.href = URL;
    };
  });
}

// Show filter
function showFilter(year, month) {

  // Start frame
  let html = startLineFilter('filter-frame');

  // Show years
  html += showSelectedNumbers('filterYear', 'År', year, 2020, 2030, true);

  // Show months
  html += showSelectedMonthsNew('filterMonth', 'Måned', month, true);

  // End table filter
  html += endLineFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// show emptycalendars
function showEmptyCalendars(year, month) {

  // Show emptyingcalenders
  const text = findNameOfMonth(month) + " " + String(year);

  let html = startTable("Tømmeplan", text);
  html += tableHeader("Ansvarlig", "Dato", "Restavfall", "Papiravfall", "Matavfall", "Plastavfall", "Juletre", " ");

  if (Number(document.querySelector('.filterMonth').value) < 10) month = "0" + month;
  const fromDate = Number(document.querySelector('.filterYear').value + month + "01");

  // last day in month
  const day = new Date(year, month, 0).getDate();
  const toDate = Number(document.querySelector('.filterYear').value + month + String(day));
  if (objEmptyCalendars.arrayEmptyCalendars.length > 0) {
    objEmptyCalendars.arrayEmptyCalendars.forEach((emptycalendar) => {

      if ((emptycalendar.deleted === "N")
        && (emptycalendar.date >= fromDate && emptycalendar.date <= toDate)) {

        // New table row
        html += "<tr>";

        // appartmentId 1
        const appartmentName = objAppartments.getAppartmentNameById(emptycalendar.appartmentId);
        html += showTableText("condoId22", appartmentName);

        // date 2
        let date = emptycalendar.date;
        date = formatNumberToNorDate(date);
        className = `date${emptycalendar.emptyCalendarId}`;
        html += showTableText(className, date);

        // residual waste 3
        className = `residualWaste${emptycalendar.emptyCalendarId}`;
        html += (emptycalendar.residualWaste === 'Y')
          ? showTableIcon("bi bi-trash-fill", "black")
          : `<td></td>`;

        // Paper waste 4
        className = `paper${emptycalendar.emptyCalendarId}`;
        html += (emptycalendar.paper === 'Y')
          ? showTableIcon("bi bi-newspaper", "blue")
          : `<td></td>`;

        // food waste 5
        className = `food${emptycalendar.emptyCalendarId}`;
        html += (emptycalendar.food === 'Y')
          ? showTableIcon("bi bi-apple", "green")
          : `<td></td>`;

        // plastic waste 6
        className = `plastic${emptycalendar.emptyCalendarId}`;
        html += (emptycalendar.plastic === 'Y')
          ? showTableIcon("bi-recycle", "greenyellow")
          : `<td></td>`;

        // Christmas tree 7
        className = `christmasTree${emptycalendar.emptyCalendarId}`;
        html += (emptycalendar.christmasTree === 'Y')
          ? showTableIcon("bi bi-tree-fill", "green")
          : `<td></td>`;

        // Change emptycalenders 8
        className = `change${emptycalendar.emptyCalendarId}`;
        html += showTableButton(className, 'Rediger');
        html += "</tr>";
      }
    });
  }

  html += endTable();
  document.querySelector('.showEmptyCalendars').innerHTML = html;
}
