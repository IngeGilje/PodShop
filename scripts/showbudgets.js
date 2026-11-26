// Budget maintenance

// Activate objects
const today = new Date();
const objUsers = new Users('users');
const objAccounts = new Accounts('accounts');
const objBudgets = new Budgets('budgets');

const enableChanges = (objBudgets.securityLevel > 5);
const applicationName = "showbudgets";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objBudgets.condominiumId === 0) || (objBudgets.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objBudgets.showMenu(objBudgets.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objBudgets.condominiumId, resident, objBudgets.nineNine);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objBudgets.condominiumId);

      // Show filter
      showFilter();

      const year = Number(document.querySelector('.filterYear').value);
      await objBudgets.loadBudgetsTable(objBudgets.condominiumId, year, objBudgets.nineNine);

      // Show budgets
      showBudgets();

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Make budget events
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterYear')) {

      const year = Number(document.querySelector('.filterYear').value);
      await objBudgets.loadBudgetsTable(objBudgets.condominiumId, year, objBudgets.nineNine);

      showBudgets();
    };
  });

  // change budget
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('edit'))) {

      const arrayPrefixes = ['edit'];

      // Find the first matching class
      const className = arrayPrefixes
        .map(prefix => objBudgets.getClassByPrefix(event.target, prefix))
        .find(Boolean); // find the first non-null/undefined one

      // Extract the number in the class name
      let budgetId = 0;
      let prefix = "";
      if (className) {
        prefix = arrayPrefixes.find(p => className.startsWith(p));
        budgetId = Number(className.slice(prefix.length));
      }

      const year = Number(document.querySelector('.filterYear').value);
      let URL = (objBudgets.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}budget.html`;
      window.location.href = URL;
    };
  });
}

// Calculate sum budget
function calculateSum() {

  let sumAmount = 0;

  objBudgets.arrayBudgets.forEach((budget) => {

    // accumulate (øre)
    sumAmount += Number(budget.amount);
  });

  sumAmount = formatNumberToNorAmount(String(sumAmount));
  document.querySelector('.sum2').value = sumAmount;
};

// Show filter
function showFilter() {

  // Start frame
  let html = startLineFilter('filter-frame');

  // Show years
  const year = today.getFullYear();
  html += showSelectedNumbers('filterYear', 'År', year, 2020, 2030, true);

  // End filter
  html += endLineFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show budgets
function showBudgets() {

  let html = startTable("Budsjett", "");
  html += tableHeader('År', 'Konto', 'Budsjett', 'Tekst', '');

  let sumAmount = 0;

  objBudgets.arrayBudgets.forEach((budget) => {

    // Show menu
    html += objBudgets.insertTableRow('');

    // Year (<td></td>)
    const year = Number(budget.year);
    let className = `year${budget.budgetId}`;
    html += showTableText(className, year);

    // accountId
    className = `accountId${budget.budgetId}`;
    //html += objAccounts.showSelectedAccounts(className, '', budget.accountId, '', '', enableChanges);
    const accountName = objAccounts.getAccountNameById(budget.accountId);
    html += showTableText(className, accountName);

    // due amount
    const amount = formatNumberToNorAmount(budget.amount);
    className = `amount${budget.budgetId}`;
    html += showTableText(className, amount);

    // text
    const text = (budget.text === null) ? '' : budget.text;
    className = `text${budget.budgetId}`;
    html += showTableText(className, text);

    // Edit budget
    className = `edit${budget.budgetId}`;
    html += showTableButton(className, 'Rediger');
    html += "</tr>";

    // accumulate
    sumAmount += Number(budget.amount);
  });

  // Show table sum row
  sumAmount = formatNumberToNorAmount(sumAmount);

  html += objBudgets.insertTableRow('font-weight: 600;', '', 'Sum', sumAmount, '', '');

  // The end of the table
  html += endTable();
  document.querySelector('.showBudgets').innerHTML = html;
}