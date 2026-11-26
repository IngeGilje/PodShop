// maintenance of accounts

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objAccounts = new Accounts('accounts');

// Fixed values
const constVariableCost = 'Variabel kostnad';
const constFixedCost = 'Fast kostnad';
const constAllCosts = 'Vis Alle';

const enableChanges = (objAccounts.securityLevel > 5);
const applicationName = "account";

// query parameters
const queryParameters = new URLSearchParams(window.location.search);
const paramAccountId = Number(queryParameters.get("accountId"));
const paramFixedCost = queryParameters.get("fixedCost");
const paramBackApplication = queryParameters.get("backApplication");

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objAccounts.condominiumId === 0) || (objAccounts.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show menu
      const html = objAccounts.showMenu(objAccounts.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objAccounts.condominiumId, resident, objAccounts.nineNine);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objAccounts.condominiumId);

      let accountId = 0;
      if (paramAccountId === 0) {

        await objAccounts.getHighestAccountId(objAccounts.condominiumId);
        accountId = objAccounts.arrayAccounts.at(-1)?.accountId ?? 0;
        await objAccounts.loadAccountsTable(objAccounts.condominiumId);
      } else {

        accountId = paramAccountId;
      }

      // Show filter
      showFilter(accountId);

      // Show account
      showAccount(accountId);

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for accounts
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterFixedCost')) {

      await objAccounts.loadAccountsTable(objAccounts.condominiumId);

      // Show account
      showAccount(accountId);
    };
  });

  // Insert a bankaccounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      resetValues();
    };
  });

  // update a accounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      const accountId = document.querySelector('.filterAccountId').value;
      updateAccountsRow(accountId);
    };
  });

  // return to accounts
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('back')) {

      let URL = (objAccounts.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}showaccounts.html?accountId=${paramAccountId}&fixedCost=${paramFixedCost}`;
      window.location.href = URL;

      //history.back();
    };
  });

  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette kontoen?");
    };
  });

  // OK to delete a accounsts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      const accountId = Number(document.querySelector('.filterAccountId').value);
      await deleteAccountsRow(accountId);
      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a accounsts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });
}

// Show filter
function showFilter(accountId) {

  // Start filter
  let html = startBoxFilter("Tømmekalender");

  // Show types of account
  html += objAccounts.showSelectedAccountsNew('filterAccountId', 'Konto', accountId, '', '', true);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show account
function showAccount(accountId) {

  const rowNumberAccount = objAccounts.arrayAccounts.findIndex(account => account.accountId === accountId);

  let html = startGrid('Konto');

  // fixed cost
  let selected = objAccounts.arrayAccounts[rowNumberAccount]?.fixedCost ?? '';
  if (selected === 'Y') selected = constFixedCost;
  if (selected === 'N') selected = constVariableCost;
  if (selected !== constFixedCost && selected !== constVariableCost) selected = "Ukjent kostnad";
  html += inputValues('fixedCost', 'Kostnadstype', enableChanges, selected, constFixedCost, constVariableCost);
  html += "<div></div>";

  // name
  const name = objAccounts.arrayAccounts[rowNumberAccount]?.name ?? '';
  //html += showTextNew('name', 'Kontonavn', name, enableChanges, 'Kontonavn');
  html += inputText('name', 'Kontonavn', name, 45, enableChanges);
  html += "<div></div>";

  html += endGrid();

  // Buttons
  if (enableChanges) {

    // Start buttons
    html += startButtons();

    html += inputButton("update secondary", "Oppdater", "submit");
    html += inputButton("insert secondary", "Ny", "button");

    // check for return back to an application
    if (paramBackApplication) {

      html += inputButton("back secondary", "Tilbake", "button");
    }
    html += inputButton("delete danger", "Slett", "button");

    // End buttons
    html += endButtons();
  }
  document.querySelector('.showAccount').innerHTML = html;
}

function resetValues() {

  // fixed cost
  document.querySelector('.fixedCost').value = '';

  // account Name
  document.querySelector('.name').value = '';

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);

    // Filter
    disableButton('filterAccountId', true);
  }
}

// Delete a accounts row
async function deleteAccountsRow(accountId) {

  // Check if account row exist
  rowNumberAccounts = objAccounts.arrayAccounts.findIndex(account => account.accountId === accountId);
  if (rowNumberAccounts !== -1) {

    // delete account row
    await objAccounts.deleteAccountsTable(accountId, objAccounts.user);
    await objAccounts.getHighestAccountId(objAccounts.condominiumId);

    // Check for empty array
    accountId = 0;
    if (objAccounts.arrayAccounts.length > 0) accountId = objAccounts.arrayAccounts[0].accountId;
  }

  //const fixedCost = 'A';
  await objAccounts.loadAccountsTable(objAccounts.condominiumId);

  // Show filter
  showFilter(accountId);

  // Show account
  showAccount(accountId);
}

// Update a accounts table row
async function updateAccountsRow(accountId) {

  accountId = Number(accountId);

  // name
  const name = document.querySelector('.name').value;
  const validName = validateText('name', 'Ugyldig Kontonavn', name, 3, 50);

  className = `.fixedCost`;
  let fixedCost = document.querySelector(className).value;
  className = `fixedCost`;
  if (fixedCost === constFixedCost) fixedCost = 'Y';
  if (fixedCost === constVariableCost) fixedCost = 'N';
  const validFixedCost = validateValuesNew(className, 'Ugyldig kostnadstype', fixedCost, 'Y', 'N');

  // Validate accounts columns
  if (validName && validFixedCost) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the account Id exist
    const rowNumberAccount = objAccounts.arrayAccounts.findIndex(account => account.accountId === accountId);
    if (rowNumberAccount !== -1) {

      // update a accounts row
      await objAccounts.updateAccountsTable(objAccounts.user, accountId, fixedCost, name);
    } else {

      // Insert a accounts row
      await objAccounts.insertAccountsTable(objAccounts.condominiumId, objAccounts.user, name, fixedCost);
      await objAccounts.getHighestAccountId(objAccounts.condominiumId);
      accountId = objAccounts.arrayAccounts.at(-1)?.accountId ?? 0;
    }

    //const fixedCost = 'A';
    await objAccounts.loadAccountsTable(objAccounts.condominiumId);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(accountId);

    // Show account
    showAccount(accountId);
  }
}