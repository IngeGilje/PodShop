// maintenance of due

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objAppartments = new Appartments('appartments');
const objAccounts = new Accounts('accounts');
const objProjects = new Projects('projects');
const objDues = new Dues('dues');

// Fixed values
const enableChanges = (objDues.securityLevel > 5);
const applicationName = "due";

// query parameters
const queryParameters = new URLSearchParams(window.location.search);
const paramDueId = Number(queryParameters.get("dueId"));
const paramYear = Number(queryParameters.get("year"));
const paramBackApplication = queryParameters.get("backApplication");

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objDues.condominiumId === 0) || (objDues.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objDues.showMenu(objDues.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objDues.condominiumId, resident, objDues.nineNine);
      await objAppartments.loadAppartmentsTable(objDues.condominiumId);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objDues.condominiumId);
      await objProjects.loadProjectsTable(objDues.condominiumId);

      await objDues.loadDuesTable(objDues.condominiumId);

      let dueId = 0;
      if (paramDueId === 0) {

        await objDues.getHighestDueId(objDues.condominiumId);
        dueId = objDues.arrayDues.at(-1)?.dueId ?? 0;
        await objDues.loadDuesTable(objDues.condominiumId);
      } else {

        dueId = paramDueId;
      }

      // Show filter
      showFilter(dueId);

      // Show due
      showDue(dueId);

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for dues
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if ((event.target.classList.contains('filterFromdate'))
      || (event.target.classList.contains('filterToDate'))
      || (event.target.classList.contains('filterAppartmentId'))
      || (event.target.classList.contains('filterAccountId'))
      || (event.target.classList.contains('filterProjectId'))) {

      // get first dueId for fromDate, toDate, appartmentId,projectId
      let fromDate = document.querySelector('.filterFromdate').value;
      fromDate = formatISODateToNumber(fromDate);
      let toDate = document.querySelector('.filterToDate').value;
      toDate = formatISODateToNumber(toDate);
      const appartmentId = Number(document.querySelector('.filterAppartmentId').value);
      const accountId = Number(document.querySelector('.filterAccountId').value);
      const projectId = Number(document.querySelector('.filterProjectId').value);

      const dueId = objDues.getFirstDueId(fromDate, toDate, appartmentId, accountId, projectId);
      (dueId > 0)
        ? showDue(dueId)
        : resetValues();
    };
  });

  // return to bank account transactions
  document.addEventListener('click', async (event) => {
    //if ([...event.target.classList].some(cls => cls.startsWith('back'))) {
    if (event.target.classList.contains("back")) {

      let URL = (objDues.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}showdues.html?dueId=${paramDueId}&year=${paramYear}&backApplication=${paramBackApplication}`;
      window.location.href = URL;

      //history.back();
    };
  });

  /*
  // Delete dues row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      const dueId = Number(document.querySelector('.dueId').value);

      deleteDuesRow(dueId);
    };
  });
  */
  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette forfall?");
    };
  });

  // OK to delete a dues row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      const dueId = Number(document.querySelector('.dueId').value);
      deleteDuesRow(dueId);
      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a dues row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // insert a new dues row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      resetValues();
    };
  });

  // update a dues row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      const dueId = Number(document.querySelector(".dueId").value);
      await updateDueRow(dueId);
    }
  });
}

// Show filter
function showFilter(dueId) {

  // Start filter
  let html = startBoxFilter("Forfall");

  const rowNumberDue = objDues.arrayDues.findIndex(due => due.dueId === dueId);

  // from date
  let fromDate = objDues.arrayDues[rowNumberDue]?.date ?? 0;
  fromDate = formatNumberToISODate(fromDate);
  html += inputDate('filterFromdate', 'Fra Dato', fromDate, true);

  // to date
  let toDate = objDues.arrayDues[rowNumberDue]?.date ?? 0;
  toDate = formatNumberToISODate(toDate);
  html += inputDate('filterToDate', 'Til Dato', toDate, true);

  // appartment id
  const appartmentId = objDues.arrayDues[rowNumberDue]?.appartmentId ?? 0;
  html += objAppartments.showSelectedAppartmentsNew('filterAppartmentId', 'Leilighet', appartmentId, 'Velg Leilighet', '', true);

  // account
  const accountId = objDues.arrayDues[rowNumberDue]?.accountId ?? 0;
  html += objAccounts.showSelectedAccountsNew('filterAccountId', 'Konto', accountId, 'Velg Konto', '', true);

  // project
  const projectId = objDues.arrayDues[rowNumberDue]?.projectId ?? 0;
  html += objProjects.showSelectedProjectsNew('filterProjectId', 'Prosjekt', projectId, 'Velg Prosjekt', '', true);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show dues
function showDue(dueId) {

  const rowNumberDue = objDues.arrayDues.findIndex(due => due.dueId === dueId);

  let html = startGrid('Forfall');

  // due Id
  html += inputText('dueId', 'Forfall Id', dueId, 11, false)
  html += "<div></div>";

  // date
  let dueDate = objDues.arrayDues[rowNumberDue]?.date ?? 0;
  dueDate = formatNumberToISODate(dueDate);
  html += inputDate('dueDate', 'Dato', dueDate, enableChanges);
  html += "<div></div>";

  // appartment Id
  let appartmentId = objDues.arrayDues[rowNumberDue]?.appartmentId ?? 0;
  html += objAppartments.showSelectedAppartmentsNew('appartmentId', 'Leilighet', appartmentId, 'Velg Leilighet', '', enableChanges);

  // account Id
  const accountId = objDues.arrayDues[rowNumberDue]?.accountId ?? 0;
  html += objAccounts.showSelectedAccountsNew('accountId', 'Konto', accountId, 'Velg konto', '', enableChanges);

  // project Id
  const projectId = objDues.arrayDues[rowNumberDue]?.projectId ?? 0;
  html += objProjects.showSelectedProjectsNew('projectId', 'Prosjekt', projectId, 'Velg Prosjekt', '', enableChanges);
  html += "<div></div>";

  // kilowattHour
  let kilowattHour = objDues.arrayDues[rowNumberDue]?.kilowattHour ?? 0;
  kilowattHour = formatNumberToNorAmount(kilowattHour);
  html += inputText('kilowattHour', 'K.timer', kilowattHour, 11, enableChanges);

  // amount
  let amount = objDues.arrayDues[rowNumberDue]?.amount ?? 0;
  amount = formatNumberToNorAmount(amount);
  html += inputText('amount', 'Beløp', amount, 11, enableChanges);

  // text
  const text = objDues.arrayDues[rowNumberDue]?.text ?? "";
  html += inputText('text', 'Tekst', text, 45, enableChanges);
  html += "<div></div>";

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
  }


  // End buttons
  html += endButtons();

  document.querySelector('.showDue').innerHTML = html;

  // Hide dueId
  document.querySelector(".dueId").style.display = "none";
}

// Update a dues table row
async function updateDueRow(dueId) {

  dueId = Number(dueId);

  // date
  let dueDate = document.querySelector('.dueDate').value;
  dueDate = formatISODateToNumber(dueDate);
  const validDate = validateIntervalNew('dueDate', 'Ugyldig Dato', dueDate, 20150101, 20291231);

  // appartmentId
  const appartmentId = Number(document.querySelector('.appartmentId').value);
  const validCondoId = validateIntervalNew('appartmentId', 'Ugyldig Leilighet', appartmentId, 0, objDues.nineNine);

  // accountId
  const accountId = Number(document.querySelector('.accountId').value);
  const validAccountId = validateIntervalNew('accountId', 'Ugyldig Konto', accountId, 1, objDues.nineNine);

  // projectId
  const projectId = Number(document.querySelector('.projectId').value);
  const validProjectId = validateIntervalNew('projectId', 'Ugyldig Prosjekt', projectId, 0, objDues.nineNine);

  // kilowattHour
  let kilowattHour = document.querySelector('.kilowattHour').value;
  kilowattHour = formatNorAmountToNumber(kilowattHour);
  const validkilowattHour = validateIntervalNew('kilowattHour', 'Ugyldig Kilowatttime', kilowattHour, 0, objDues.nineNine);

  // amount
  let amount = document.querySelector('.amount').value;
  amount = formatNorAmountToNumber(amount);
  const validAmount = validateIntervalNew('amount', 'Ugyldig beløp', amount, 0, objDues.nineNine);

  // text
  const text = document.querySelector('.text').value;
  const validText = validateText('text', 'Ugyldig Tekst', text, 0, 45);

  // Validate dues columns
  if (validDate && validCondoId && validkilowattHour && validAmount && validAccountId && validProjectId && validText) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the due id exist
    rowNumberDue = objDues.arrayDues.findIndex(due => due.dueId === dueId);
    if (rowNumberDue !== -1) {

      // update a dues row
      await objDues.updateDuesTable(objDues.user, dueId, appartmentId, accountId, projectId, amount, dueDate, kilowattHour, text);
    } else {

      // Insert a dues row
      await objDues.insertDuesTable(objDues.condominiumId, objDues.user, appartmentId, accountId, projectId, amount, dueDate, kilowattHour, text);
      await objDues.getHighestDueId(objDues.condominiumId);
      dueId = objDues.arrayDues[0].dueId;
    }

    await objDues.loadDuesTable(objDues.condominiumId);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(dueId);

    // Show a dues row
    showDue(dueId);
  }
}

// Delete dues row
async function deleteDuesRow(dueId) {

  // Check if dues row exist
  const rowNumberDues = objDues.arrayDues.findIndex(due => due.dueId === dueId);
  if (rowNumberDues !== -1) {

    // delete dues row
    await objDues.deleteDuesTable(dueId, objDues.user);
    await objDues.getHighestDueId(objDues.condominiumId);

    //dueId = objDues.arrayDues[0].dueId;
    // Check for empty array
    dueId = 0;
    if (objDues.arrayDues.length > 0) dueId = objDues.arrayDues[0].dueId;
  }

  await objDues.loadDuesTable(objDues.condominiumId);

  // Show filter
  showFilter(dueId);

  // Show due
  showDue(dueId);
}

// resetValues
function resetValues() {

  // Filter
  /*
  document.querySelector('.filterFromdate').value = 0;
  document.querySelector('.filterToDate').value = 0;
  document.querySelector('.filterAppartmentId').value = 0;
  document.querySelector('.filterAccountId').value = 0;
  document.querySelector('.filterProjectId').value = 0;
  */

  // dueId
  document.querySelector('.dueId').value = "";

  // appartmentId
  document.querySelector('.appartmentId').value = 0;

  // accountId
  document.querySelector('.accountId').value = 0;

  // projectId
  document.querySelector('.projectId').value = 0;

  // date
  document.querySelector('.dueDate').value = "";

  // Kilowatt hours
  document.querySelector('.kilowattHour').value = "";

  // amount
  document.querySelector('.amount').value = "";

  // text
  document.querySelector('.text').value = "";


  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}