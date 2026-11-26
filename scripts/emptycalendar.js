// maintenance of empty calendar

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objAppartments = new Appartments('appartments');
const objEmptyCalendars = new EmptyCalendars("emptycalendars");

const enableChanges = (objEmptyCalendars.securityLevel > 5);
const applicationName = "emptycalendar";

// query parameters
const queryParameters = new URLSearchParams(window.location.search);
const paramemptyCalendarId = Number(queryParameters.get("emptyCalendarId"));
const paramYear = Number(queryParameters.get("year"));
const paramMonth = Number(queryParameters.get("month"));
const paramBackApplication = queryParameters.get("backApplication");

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

      // Show menu
      const html = objEmptyCalendars.showMenu(objEmptyCalendars.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      await objAppartments.loadAppartmentsTable(objEmptyCalendars.condominiumId);

      // Show filter
      let emptyCalendarId = 0;
      if (paramemptyCalendarId) {

        emptyCalendarId = paramemptyCalendarId;
      } else {

        // Last emptycalendars row
        await objEmptyCalendars.getHighestEmptyCalendarId(objEmptyCalendars.condominiumId);
        emptyCalendarId = objEmptyCalendars.arrayEmptyCalendars[0]?.emptyCalendarId ?? 0;
      }

      //const orderBy = "date DESC";
      //await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId, orderBy);
      await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId);
      objEmptyCalendars.arrayEmptyCalendars.sort((a, b) => b.date - a.date);

      showFilter(emptyCalendarId);

      // Show empty calendar
      showEmptyCalendar(emptyCalendarId);

      // Events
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
    if (event.target.classList.contains('filterEmptyCalendarId')) {

      const emptyCalendarId = Number(document.querySelector('.filterEmptyCalendarId').value);
      //const rowNumberEmptyCalendars = objEmptyCalendars.arrayEmptyCalendars.findIndex((emptycalendar) => emptycalendar.date === date);
      //const emptyCalendarId = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendars]?.emptyCalendarId ?? 0;
      //const emptyCalendarId = getemptyCalendarId(date);
      showEmptyCalendar(emptyCalendarId);
    };
  });

  // insert a new items row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      // Insert new items row
      resetValues();
    };
  });

  // return to emptycalendars
  document.addEventListener('click', async (event) => {
    //if ([...event.target.classList].some(cls => cls.startsWith('back'))) {
    if (event.target.classList.contains("back")) {

      let URL = (objEmptyCalendars.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}showemptycalendars.html?emptyingCalendarsId=${paramemptyCalendarId}&year=${paramYear}&month=${paramMonth}`;
      window.location.href = URL;

      //history.back();
    }
  })

  // update a emptycalendars row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      const emptyCalendarId = Number(document.querySelector('.filterEmptyCalendarId').value);
      updateEmptyingCalendarRow(emptyCalendarId);
    };
  });

  /*
  // Delete emptycalendars row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      const emptyCalendarId = Number(document.querySelector('.filterEmptyCalendarId').value)
      await deleteEmptyCalendarsRow(emptyCalendarId);
    };
  });
  */
}

// Show delete dialog
document.addEventListener('click', async (event) => {
  if (event.target.classList.contains('delete')) {

    inputDialog("dialog", "Vil du slette kontoen?");
  };
});

// OK to delete a emptycalendars row
document.addEventListener('click', async (event) => {
  if (event.target.classList.contains('okButton')) {

    const emptyCalendarId = Number(document.querySelector('.filterEmptyCalendarId').value)
    await deleteEmptyCalendarsRow(emptyCalendarId);
    //document.querySelector('.showDialog').style.display = "none";
    const dialog = document.querySelector('.dialog');
    dialog.close();
  };
});

// Not OK to delete a emptycalendars row
document.addEventListener('click', async (event) => {
  if (event.target.classList.contains('cancelButton')) {

    //document.querySelector('.showDialog').style.display = "none";
    const dialog = document.querySelector('.dialog');
    dialog.close();
  };
});

// Show filter
function showFilter(emptyCalendarId) {

  // Start filter
  let html = startBoxFilter("Tømmekalender");

  // Show date
  html += objEmptyCalendars.showSelectedEmptyCalendarsNew('filterEmptyCalendarId', 'Tømmedato', emptyCalendarId, 'Velg Dato', '', true);

  // End filter
  html += endBoxFilter();

  document.querySelector(".showFilter").innerHTML = html;
}

// show EmptyCalendar
function showEmptyCalendar(emptyCalendarId) {

  // row number emptycalendar array
  const rowNumberEmptyCalendar = objEmptyCalendars.arrayEmptyCalendars.findIndex(emptycalendar => emptycalendar.emptyCalendarId === emptyCalendarId);

  let html = startGrid('Tømmekalender');

  // date
  let emptyingCalendarDate = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.date ?? 0;
  emptyingCalendarDate = formatNumberToISODate(emptyingCalendarDate);
  html += inputDate('emptyingCalendarDate', 'Dato', emptyingCalendarDate, enableChanges);

  // appartment id
  const appartmentId = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.appartmentId ?? 0;
  html += objAppartments.showSelectedAppartmentsNew('appartmentId', 'Ansvarlig', appartmentId, 'Velg ansvarlig', '', true);

  // residual waste 
  let residualWaste = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.residualWaste ?? "N";
  if (residualWaste === 'Y') residualWaste = "Ja";
  if (residualWaste === 'N') residualWaste = "Nei";
  html += inputValues('residualWaste', 'Restavfall', enableChanges, residualWaste, 'Nei', 'Ja');

  // Paper waste
  let paper = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.paper ?? "N";
  if (paper === 'Y') paper = "Ja";
  if (paper === 'N') paper = "Nei";
  html += inputValues('paper', 'Papiravfall', enableChanges, paper, 'Nei', 'Ja');

  // food waste
  let food = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.food ?? "N";
  if (food === 'Y') food = "Ja";
  if (food === 'N') food = "Nei";
  html += inputValues('food', 'Matavfall', enableChanges, food, 'Nei', 'Ja');

  // plastic waste
   let plastic = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.plastic ?? "N";
  if (plastic === 'Y') plastic = "Ja";
  if (plastic === 'N') plastic = "Nei";
  html += inputValues('plastic', 'Plastavfall', enableChanges, plastic, 'Nei', 'Ja');
  //html += "<div></div>";

  // Christmas tree
   let christmasTree = objEmptyCalendars.arrayEmptyCalendars[rowNumberEmptyCalendar]?.christmasTree ?? "N";
  if (christmasTree === 'Y') christmasTree = "Ja";
  if (christmasTree === 'N') christmasTree = "Nei";
  html += inputValues('christmasTree', 'Juletre', enableChanges, christmasTree, 'Nei', 'Ja');

  html += endGrid();

  // Buttons
  if (enableChanges) {

    // Start buttons
    html += startButtons();

    html += inputButton("update secondary", "Oppdater", "submit");
    html += inputButton("insert secondary", "Ny", "button");
    //html += inputButton("cancel secondary", "Angre", "reset");

    // check for return back to an application
    if (paramBackApplication) {

      html += inputButton("back secondary", "Tilbake", "button");
    }

    html += inputButton("delete danger", "Slett", "button");

    // End buttons
    html += endButtons();
  }

  document.querySelector('.showEmptyCalendar').innerHTML = html;
}

// Update a emptycalendar table row
async function updateEmptyingCalendarRow(emptyCalendarId) {

  emptyCalendarId = Number(emptyCalendarId);

  // appartmentId
  appartmentId = Number(document.querySelector('.appartmentId').value);
  const validCondoId = validateIntervalNew('appartmentId', 'Ugyldig ansvarlig', appartmentId, 1, objAppartments.nineNine);

  // date
  let date = document.querySelector('.emptyingCalendarDate').value;
  //let validDate = validateISODate('emptyingCalendarDate', date, 'Ugyldig Dato');
  date = formatISODateToNumber(date);

  let residualWaste = document.querySelector('.residualWaste').value;
  const validResidualWaste = validateValuesNew('residualWaste', 'Ugylgig valg', residualWaste, 'Nei', 'Ja');
  if (residualWaste === "Ja") residualWaste = 'Y';
  if (residualWaste === "Nei") residualWaste = 'N';

  let paper = document.querySelector('.paper').value;
  const validPaper = validateValuesNew('paper', 'Ugylgig valg', paper, 'Nei', 'Ja');
  if (paper === "Ja") paper = 'Y';
  if (paper === "Nei") paper = 'N';

  let food = document.querySelector('.food').value;
  const validFood = validateValuesNew('food', 'Ugylgig valg', food, 'Nei', 'Ja');
  if (food === "Ja") food = 'Y';
  if (food === "Nei") food = 'N';

  let plastic = document.querySelector('.plastic').value;
  const validPlastic = validateValuesNew('plastic', 'Ugylgig valg', plastic, 'Nei', 'Ja');
  if (plastic === "Ja") plastic = 'Y';
  if (plastic === "Nei") plastic = 'N';

  let christmasTree = document.querySelector('.christmasTree').value;
  const validChristmasTree = validateValuesNew('christmasTree', 'Ugylgig valg', christmasTree, 'Nei', 'Ja');
  if (christmasTree === "Ja") christmasTree = 'Y';
  if (christmasTree === "Nei") christmasTree = 'N';

  // Validate emptycalendar columns
  if (validCondoId && validPaper && validResidualWaste && validFood && validPlastic && validChristmasTree) {

    document.querySelector('.showMessage').style.display = "none";

    const rowNumberEmptyCalendar = objEmptyCalendars.arrayEmptyCalendars.findIndex((emptyCalendar) => emptyCalendar.emptyCalendarId = emptyCalendarId);

    // Check if the emptycalendars row exist
    if (rowNumberEmptyCalendar !== -1) {

      // update a emptycalendars row
      await objEmptyCalendars.updateEmptyCalendarTable(emptyCalendarId, objEmptyCalendars.user, appartmentId, date, residualWaste, paper, food, plastic, christmasTree);
    } else {

      // Insert a emptycalendars row
      await objEmptyCalendars.insertEmptyCalendarTable(objEmptyCalendars.condominiumId, objEmptyCalendars.user, appartmentId, date, residualWaste, paper, food, plastic, christmasTree);
      await objEmptyCalendars.getHighestEmptyCalendarId(objEmptyCalendars.condominiumId);
      emptyCalendarId = objEmptyCalendars.arrayEmptyCalendars.at(-1)?.emptyCalendarId ?? 0;
    }

    //const orderBy = "date DESC";
    //await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId, orderBy);
    await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId);
    objEmptyCalendars.arrayEmptyCalendars.sort((a, b) => b.date - a.date);


    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(emptyCalendarId);

    // Show emtyingcalendar
    showEmptyCalendar(emptyCalendarId);
  }
}

// get empty calendar date
function getEmptyingCalendarDate(emptyCalendarId) {

  let date = 0;
  objEmptyCalendars.arrayEmptyCalendars.forEach(emptycalendar => {

    if (emptycalendar.emptyCalendarId === emptyCalendarId) date = emptycalendar.date;
  });

  return date;
}

/*
// get empty calendar Id
function getemptyCalendarId(date) {

  let emptyCalendarId = 0;
  objEmptyCalendars.arrayEmptyCalendars.forEach(emptycalendar => {

    if (emptycalendar.date === date) emptyCalendarId = emptycalendar.emptyCalendarId;
  });

  return emptyCalendarId;
}
*/

/*
// get empty calendar Id
function getemptyCalendarId(date) {

  let emptyCalendarId = 0;
  objEmptyCalendars.arrayEmptyCalendars.forEach(emptycalendar => {

    if (emptycalendar.date === date) emptyCalendarId = emptycalendar.emptyCalendarId;
  });

  return emptyCalendarId;
}
*/

// resetValues
function resetValues() {

  document.querySelector('.filterEmptyCalendarId').value = 0;

  // appartmentId
  document.querySelector('.appartmentId').value = 0;

  // date
  document.querySelector('.emptyingCalendarDate').value = 0;

  //  residualWaste
  document.querySelector('.residualWaste').value = 'Nei';

  // paper
  document.querySelector('.paper').value = 'Nei';

  // food
  document.querySelector('.food').value = 'Nei';

  // plastic
  document.querySelector('.plastic').value = 'Nei';

  // christmasTree
  document.querySelector('.christmasTree').value = 'Nei';

  document.querySelector('.filterEmptyCalendarId').disabled = true;

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}

// Delete emptyCalendars row
async function deleteEmptyCalendarsRow(emptyCalendarId) {

  // Check if emptyCalendars row exist
  const rowNumberEmptyCalendars = objEmptyCalendars.arrayEmptyCalendars.findIndex(emptyCalendar => emptyCalendar.emptyCalendarId === emptyCalendarId);
  if (rowNumberEmptyCalendars !== -1) {

    // delete emptyCalendars row
    await objEmptyCalendars.deleteEmptyCalendarsTable(emptyCalendarId, objEmptyCalendars.user);
    await objEmptyCalendars.getHighestEmptyCalendarId(objEmptyCalendars.condominiumId);

    // Check for empty array
    emptyCalendarId = 0;
    if (objEmptyCalendars.arrayEmptyCalendars.length > 0) emptyCalendarId = objEmptyCalendars.arrayEmptyCalendars[0].emptyCalendarId;
  }

  //await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId);
  await objEmptyCalendars.loadEmptyCalendarsTable(objEmptyCalendars.condominiumId);
  objEmptyCalendars.arrayEmptyCalendars.sort(a, b) = (b.date - a.date);


  // Show filter
  showFilter(emptyCalendarId);

  // Show emptyCalendar
  showEmptyCalendar(emptyCalendarId);
}

