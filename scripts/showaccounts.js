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
const applicationName = "showaccounts";

// query parameters
const queryParameters = new URLSearchParams(window.location.search);
const paramAccountId = Number(queryParameters.get("accountId"));
let paramFixedCost = queryParameters.get("fixedCost");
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

      // Show vertical menu
      const html = objAccounts.showMenu(objAccounts.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      let resident = 'Y';
      await objUsers.loadUsersTable(objAccounts.condominiumId, resident, objAccounts.nineNine);
      //if (paramFixedCost !== 'Y' && paramFixedCost !== 'N') paramFixedCost = 'A';
      await objAccounts.loadAccountsTable(objAccounts.condominiumId);

      // Show filter
      showFilter(paramFixedCost);

      // Show account
      showAccounts();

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

      /*
      let fixedCost = document.querySelector('.filterFixedCost').value;
      if (fixedCost === constFixedCost) fixedCost = 'Y';
      if (fixedCost === constVariableCost) fixedCost = 'N';
      */
      await objAccounts.loadAccountsTable(objAccounts.condominiumId);

      // Show account
      showAccounts();
    };
  });

  // change budget
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('edit'))) {

      const arrayPrefixes = ['edit'];

      // Find the first matching class
      const className = arrayPrefixes
        .map(prefix => objAccounts.getClassByPrefix(event.target, prefix))
        .find(Boolean); // find the first non-null/undefined one

      // Extract the number in the class name
      let accountId = 0;
      let prefix = "";
      if (className) {
        prefix = arrayPrefixes.find(p => className.startsWith(p));
        accountId = Number(className.slice(prefix.length));
      }

      let fixedCost = document.querySelector('.filterFixedCost').value;
      if (fixedCost === constVariableCost) fixedCost = 'N';
      if (fixedCost === constFixedCost) fixedCost = 'Y';
      if (fixedCost === constAllCosts) fixedCost = 'A';
      //if (fixedCost !== 'Y' && fixedCost !== 'N') fixedCost = 'A';

      let URL = (objAccounts.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}account.html?backApplication=${applicationName}.html&accountId=${accountId}&fixedCost=${fixedCost}`;
      window.location.href = URL;
    };
  });
}

// Show filter
function showFilter(fixedCost) {

  // Start frame
  let html = startLineFilter('filter-frame');

  // Show types of account
  if (fixedCost === 'Y') fixedCost = constFixedCost;
  if (fixedCost === 'N') fixedCost = constVariableCost;
  if (fixedCost === 'A') fixedCost = constAllCosts;
  html += inputValues('filterFixedCost', 'Kostnadstype', true, fixedCost, constFixedCost, constVariableCost, 'Vis Alle')

  // End filter
  html += endLineFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show accounts
function showAccounts() {

  // Start table
  let html = startTable("Konti", "");
  html += tableHeader('Kostnadstype', 'Tekst', '');

  let fixedCost = document.querySelector('.filterFixedCost').value;
  if (fixedCost === constFixedCost) fixedCost = 'Y';
  if (fixedCost === constVariableCost) fixedCost = 'N';
  if (fixedCost === constAllCosts) fixedCost = 'A';

  objAccounts.arrayAccounts.forEach((account) => {
    if ((account.fixedCost === fixedCost)
      || (fixedCost === "A")) {

      html += objAccounts.insertTableRow('');

      // fixed cost
      let selected = "Ugyldig verdi";
      if (account.fixedCost === 'Y') selected = constFixedCost;
      if (account.fixedCost === 'N') selected = constVariableCost;

      let className = `fixedCost${account.accountId}`;
      html += showTableText(className, selected);

      // name
      const name = account.name;
      className = `name${account.accountId}`;
      html += showTableText(className, name);

      // Show button for maintnance
      className = `edit${account.accountId}`;
      //html += objAccounts.showTableButton(className, 'Rediger');
      html += showTableButton(className, 'Rediger');

      html += "</tr>";
    }
  });

  // The end of the table
  html += endTable();
  document.querySelector(".showAccounts").innerHTML = html;
}