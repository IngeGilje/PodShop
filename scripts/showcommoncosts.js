// Show common costs for condos

// Activate objects
const today = new Date();
const objUsers = new Users('users');
const objCondominiums = new Condominiums('condominiums');
const objBudgets = new Budgets('budgets');
const objAccounts = new Accounts('accounts');
const objTransactions = new Transactions('bankTransactions');
const objAppartments = new Appartments('appartments');
const objCommonCosts = new CommonCosts('commoncosts');

// Fixed values
const enableChanges = (objCommonCosts.securityLevel > 5);
const applicationName = "commoncost";

// query parameters
const queryParameters = new URLSearchParams(window.location.search);
const paramYear = Number(queryParameters.get("year"));
const paramCommonCostId = Number(queryParameters.get("commonCostId"));
const paramBackApplication = queryParameters.get("backApplication");

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objCommonCosts.condominiumId === 0) || (objCommonCosts.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objCommonCosts.showMenu(objCommonCosts.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objCommonCosts.condominiumId, resident, objCommonCosts.nineNine);
      await objCondominiums.loadCondominiumsTable();
      await objAppartments.loadAppartmentsTable(objCommonCosts.condominiumId);
      await objCommonCosts.loadCommonCostsTable(objCommonCosts.condominiumId);
      await objBudgets.loadBudgetsTable(objCommonCosts.condominiumId, objCommonCosts.nineNine, objCommonCosts.nineNine);
      //await objBankAccounts.loadBankAccountsTable(objCommonCosts.condominiumId);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objCommonCosts.condominiumId);

      // Show filter
      const year = today.getFullYear();
      showFilter(year);

      const rowNumberCondominium = objCondominiums.arrayCondominiums.findIndex(condominium => condominium.condominiumId === objCommonCosts.condominiumId);
      if (rowNumberCondominium !== -1) {

        // Show common costs
        showCommonCosts();

        // Events
        events();
      }
    }
  } else {

        showMessage('Server er ikke startet.'); 
  }
}

// events
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterYear')) {

      // Show common costs
      showCommonCosts();
    };
  });

  // maintain commoncost
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('change'))) {

      const arrayPrefixes = ['change'];

      // Find the first matching class
      const className = arrayPrefixes
        .map(prefix => objCommonCosts.getClassByPrefix(event.target, prefix))
        .find(Boolean); // find the first non-null/undefined one

      // Extract the number in the class name
      let commonCostId = 0;
      let prefix = "";
      if (className) {
        prefix = arrayPrefixes.find(p => className.startsWith(p));
        commonCostId = Number(className.slice(prefix.length));
      }

      const year = Number(document.querySelector('.filterYear').value);

      let URL = (objCommonCosts.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}commoncost.html?backApplication=${applicationName}.html&year=${year}&commonCostId=${commonCostId}`;
      window.location.href = URL;
    }
  });
}

// Show filter
function showFilter(year) {

  // Start frame
  //let html = startLineFilter('filter-frame');

  // Start frame
  let html = startLineFilter('filter-frame');

  // Show years
  html += showSelectedNumbers('filterYear', 'År', year, 2020, 2030, true);

  // End frame
  html += endLineFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show common costs
function showCommonCosts() {

  const year = Number(document.querySelector(".filterYear").value);
  const rowNumberCommonCost = objCommonCosts.arrayCommonCosts.findIndex(commonCost => commonCost.year === year);

  // Start table
  let html = startTable("Felleskostnader", "");
  html += tableHeader( 'Leilighet', 'Areal', 'Fast beløp', 'Per måned', 'Årlig');

  let totalCommonCostsCondoMonth = 0;
  let totalCommonCostsCondoYear = 0;
  let totalSquareMeters = 0;
  let totalFixedCostsCondoYear = 0;

  // Get fixed costs per month
  let fixedCostCondoMonth = 0;
  if (rowNumberCommonCost !== -1) {

    // Fixed cost per month
    fixedCostCondoMonth = Number(objCommonCosts.arrayCommonCosts[rowNumberCommonCost].fixedCostCondo);
  }

  objAppartments.arrayAppartments.forEach((appartment) => {

    const year = Number(document.querySelector(".filterYear").value);
    const rowNumberCommonCost = objCommonCosts.arrayCommonCosts.findIndex(commonCost => commonCost.year === year);
    const commonCostId = objCommonCosts.arrayCommonCosts[rowNumberCommonCost]?.commonCostId || 0;

    html += objCommonCosts.insertTableRow('');

    // appartment name
    let className = `name${appartment.appartmentId}`;
    html += showTableText(className, appartment.name);

    // Square meters
    let squareMeters = formatNumberToNorAmount(appartment.squareMeters);
    className = `squareMeters${appartment.appartmentId}`;
    html += showTableText(className, squareMeters);

    // fixed cost 
    fixedCostCondoMonth = formatNumberToNorAmount(fixedCostCondoMonth);
    className = `fixedCostCondoMonth${appartment.appartmentId}`;
    html += showTableText(className, fixedCostCondoMonth);

    // Common cost per month
    let commonCostSquareMeter = 0;
    if (rowNumberCommonCost !== -1) commonCostSquareMeter = objCommonCosts.arrayCommonCosts[rowNumberCommonCost].commonCostSquareMeter;
    squareMeters = formatNorAmountToNumber(squareMeters);
    fixedCostCondoMonth = formatNorAmountToNumber(fixedCostCondoMonth);
    let commonCostsMonth = (((squareMeters * commonCostSquareMeter) / 100) + (fixedCostCondoMonth));
    className = `commonCostsMonth${appartment.appartmentId}`;
    commonCostsMonth = formatNumberToNorAmount(commonCostsMonth);
    html += showTableText(className, commonCostsMonth);

    // Common cost per year
    commonCostsMonth = formatNorAmountToNumber(commonCostsMonth);
    let commonCostsCondoYear = commonCostsMonth * 12;
    commonCostsCondoYear = formatNumberToNorAmount(commonCostsCondoYear);
    className = `commonCostsCondoYear${appartment.appartmentId}`;
    html += showTableText(className, commonCostsCondoYear);

    /*
    // Change commoncosts row
    className = `change${appartment.appartmentId}`;
    html += showTableButton(className, 'Rediger');
    html += "</tr>";
    */

    // Accomulate
    totalSquareMeters += Number(squareMeters);
    totalFixedCostsCondoYear += Number(fixedCostCondoMonth);
    totalCommonCostsCondoMonth += Number(commonCostsMonth);
    commonCostsCondoYear = formatNorAmountToNumber(commonCostsCondoYear)
    totalCommonCostsCondoYear += commonCostsCondoYear;
  });

  totalSquareMeters = formatNumberToNorAmount(totalSquareMeters);
  totalFixedCostsCondoYear = formatNumberToNorAmount(totalFixedCostsCondoYear);
  totalCommonCostsCondoMonth = formatNumberToNorAmount(totalCommonCostsCondoMonth);
  totalCommonCostsCondoYear = formatNumberToNorAmount(totalCommonCostsCondoYear);

  html += objCommonCosts.insertTableRow('', 'Sum', totalSquareMeters, totalFixedCostsCondoYear, totalCommonCostsCondoMonth, totalCommonCostsCondoYear);
  html += "</tr>";

  // The end of the table
  html += endTable();
  document.querySelector('.showCommonCosts').innerHTML = html;
}