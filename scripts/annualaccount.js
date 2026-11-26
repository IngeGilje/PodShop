// Show annual account for condominium

// Activate objects
const today = new Date();
const objUsers = new Users('users');
const objCondominiums = new Condominiums('condominiums');
const objBudgets = new Budgets('budgets');
const objAccounts = new Accounts('accounts');
const objBankAccounts = new BankAccounts('bankaccounts');
const objTransactions = new Transactions('bankTransactions');
const objAppartments = new Appartments('appartments');
const objCommonCosts = new CommonCosts('commoncosts');

const enableChanges = (objCommonCosts.securityLevel > 5);
const applicationName = "annualaccount";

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
      await objBankAccounts.loadBankAccountsTable(objCommonCosts.condominiumId);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objCommonCosts.condominiumId);

      // Show filter
      const accountYear = today.getFullYear();

      // From date
      const rowNumberCondominium = objCondominiums.arrayCondominiums.findIndex(condominium => condominium.condominiumId === objCommonCosts.condominiumId);
      let fromMonth = objCondominiums.arrayCondominiums[rowNumberCondominium]?.fromMonth ?? '';
      if (fromMonth < 10) fromMonth = "0" + fromMonth;
      let fromDate = String(accountYear - 1) + String(fromMonth) + "01";

      // To date
      let toMonth = objCondominiums.arrayCondominiums[rowNumberCondominium]?.toMonth ?? '';
      if (toMonth < 10) toMonth = "0" + toMonth;

      // last day in month
      const day = new Date(accountYear, toMonth, 0).getDate();
      let toDate = String(accountYear) + String(toMonth) + String(day);

      showFilter(accountYear, Number(fromDate), Number(toDate));

      const deleted = "N";
      fromDate = document.querySelector('.filterFromDate').value;
      fromDate = Number(objCommonCosts.formatDateToNumber(fromDate));

      toDate = document.querySelector('.filterToDate').value;
      toDate = Number(objCommonCosts.formatDateToNumber(toDate));

      // Show remote Heating
      // Get row number for payment Remote Heating Account Id
      if (rowNumberCondominium !== -1) {

        // Show annual accounts
        //const orderBy = 'appartmentId ASC';
        //await objTransactions.loadTransactionsTable(orderBy, objCommonCosts.condominiumId, deleted, objCommonCosts.nineNine, objCommonCosts.nineNine, objCommonCosts.nineNine, 0, fromDate, toDate);
        await objTransactions.loadTransactionsTable(objCommonCosts.condominiumId);
        objTransactions.arrayTransactions.sort((a, b) => a.appartmentId - b.appartmentId);
        showAnnualAccounts();

        // Show income for next year
        showIncomeNextYear();

        // Show bank deposit for next year
        const nextBudgetYear = Number(document.querySelector('.filterAccountYear').value) + 1;
        await objBudgets.loadBudgetsTable(objCommonCosts.condominiumId, nextBudgetYear, objCommonCosts.nineNine);
        showBankDeposit();

        // Events
        events();
      }
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Make events
async function events() {

  // Show after change of filter
  document.addEventListener('change', async (event) => {

    /*
    if ([...event.target.classList].some(cls => cls.startsWith('filterFromDate'))
      || [...event.target.classList].some(cls => cls.startsWith('filterToDate'))
      || [...event.target.classList].some(cls => cls.startsWith('filterAccountYear'))
      || [...event.target.classList].some(cls => cls.startsWith('filterPriceSquareMeter'))) {
    */
    if ((event.target.classList.contains('filterFromDate'))
      || (event.target.classList.contains('filterFromDate'))
      || (event.target.classList.contains('filterToDate'))
      || (event.target.classList.contains('filterAccountYear'))
      || (event.target.classList.contains('filterPriceSquareMeter')));

    const deleted = "N";

    fromDate = document.querySelector('.filterFromDate').value;
    fromDate = formatISODateToNumber(fromDate);

    toDate = document.querySelector('.filterToDate').value;
    toDate = formatISODateToNumber(toDate);

    // Show remote Heating
    // Get row number for payment Remote Heating Account Id
    const rowNumberCondominium = objCondominiums.arrayCondominiums.findIndex(condominium => condominium.condominiumId === objCommonCosts.condominiumId);
    if (rowNumberCondominium !== -1) {

      // Show annual accounts
      // Show bank deposit for next year
      const year = Number(document.querySelector('.filterAccountYear').value);
      await objBudgets.loadBudgetsTable(objCommonCosts.condominiumId, year, objCommonCosts.nineNine);

      //const orderBy = 'appartmentId ASC';
      //await objTransactions.loadTransactionsTable(orderBy, objCommonCosts.condominiumId, deleted, objCommonCosts.nineNine, objCommonCosts.nineNine, objCommonCosts.nineNine, 0, fromDate, toDate);
      showAnnualAccounts();

      // Show income for next year
      showIncomeNextYear();

      // Show bank deposit for next year
      const nextAccountYear = Number(document.querySelector('.filterAccountYear').value) + 1;
      await objBudgets.loadBudgetsTable(objCommonCosts.condominiumId, nextAccountYear, objCommonCosts.nineNine);
      showBankDeposit();
    }
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objCommonCosts.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;

      //history.back();
    };
  });
}

// Accumulate all transactions for specified account id
// and time interval
function getTotalMovementsBankAccount(accountId) {

  let accountAmount = 0;

  let fromDate = document.querySelector('.filterFromDate').value;
  fromDate = Number(objCommonCosts.formatDateToNumber(fromDate));

  let toDate = document.querySelector('.filterToDate').value;
  toDate = Number(objCommonCosts.formatDateToNumber(toDate));

  objTransactions.arrayTransactions.forEach((bankTransaction) => {

    if ((bankTransaction.deleted === "N")
      && (bankTransaction.date >= fromDate)
      && (bankTransaction.date <= toDate)
      && (bankTransaction.accountId === accountId)) {

      accountAmount += Number(bankTransaction.income);
      accountAmount += Number(bankTransaction.payment);
    }
  })

  return accountAmount;
}

// get budget amount
function getBudgetAmount(accountId, year) {

  let amount = 0;

  // Budget Amount
  objBudgets.arrayBudgets.forEach(budget => {
    if (budget.accountId === accountId
      && Number(budget.year) === year) {

      amount = budget.amount;
    }
  })

  return formatNumberToNorAmount(amount);
}

// Show filter
function showFilter(accountYear, fromDate, toDate) {

  // Start frame
  let html = startLineFilter('filter-frame');

  // Show year
  html += showSelectedNumbers('filterAccountYear', 'Regnskapsår', accountYear, 2020, 2030, true);

  // From date
  fromDate = formatNumberToISODate(fromDate);
  html += inputDateNew('filterFromDate', 'Fra Dato', fromDate, true);

  // To date
  // Current date
  toDate = formatNumberToISODate(toDate);
  html += inputDate('filterToDate', 'Til Dato', toDate, true)

  // price per square meter per month
  const commonCostSquareMeter = getpriceSquaremeter(accountYear + 1);
  html += inputText('filterCommonCostSquareMeter', 'Budsjett per m2', commonCostSquareMeter, 11, true);

  // End filter
  html += endLineFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show annual accounts
function showAnnualAccounts() {

  // start table
  const accountYear = document.querySelector('.filterAccountYear').value;
  let html = startTable(`Årsresultat for ${accountYear}`, "");
  html += tableHeader('Konto', 'Beløp', `Budsjett`, 'Avvik', '');

  let totalAccountAmount = 0;
  let totalBudgetAmount = 0;

  objAccounts.arrayAccounts.forEach((account) => {

    // Budget Amount for fiscal
    const accountYear = Number(document.querySelector('.filterAccountYear').value);
    let budgetAmount = getBudgetAmount(account.accountId, accountYear);
    const numBudgetAmount = Number(formatNorAmountToNumber(budgetAmount));

    // Transactions for selected account
    let accountAmount = getTotalMovementsBankAccount(account.accountId);
    accountAmount = formatNumberToNorAmount(accountAmount);
    const numAccountAmount = Number(formatNorAmountToNumber(accountAmount));

    if (numBudgetAmount !== 0 || numAccountAmount !== 0) {

      // account name
      html += showTableText('name', account.name);

      // accountAmount
      className = `accountAmount${account.accountId}`;
      html += showTableText('accountAmount', accountAmount);

      // budgetAmount
      className = `budgetAmount${account.accountId}`;
      html += showTableText('budgetAmount', budgetAmount);

      // Deviation
      accountAmount = Number(formatNorAmountToNumber(accountAmount));
      budgetAmount = Number(formatNorAmountToNumber(budgetAmount));
      let deviation = accountAmount - budgetAmount;
      deviation = formatNumberToNorAmount(deviation);
      className = `deviation${account.accountId}`;
      html += showTableText('deviation', deviation);
      html += "</tr>";

      // Accomulate
      totalAccountAmount += Number(accountAmount);
      totalBudgetAmount += Number(budgetAmount);
    }
  });

  // Sum row

  // Total amount annual accounts
  totalAccountAmount = formatNumberToNorAmount(totalAccountAmount);

  // Budget fiscal year
  totalBudgetAmount = formatNumberToNorAmount(String(totalBudgetAmount));

  // Total deviation
  totalAccountAmount = formatNorAmountToNumber(totalAccountAmount);
  totalBudgetAmount = formatNorAmountToNumber(totalBudgetAmount);
  let totalDeviation = Number(totalAccountAmount) - Number(totalBudgetAmount);
  totalDeviation = formatNumberToNorAmount(String(totalDeviation));

  totalAccountAmount = formatNumberToNorAmount(String(totalAccountAmount));
  totalBudgetAmount = formatNumberToNorAmount(String(totalBudgetAmount));

  html += objTransactions.insertTableRow('font-weight: 600;', 'Sum', totalAccountAmount, totalBudgetAmount, totalDeviation);

  // empty table row
  html += objTransactions.insertTableRow('', '', '', '', '', '');

  // The end of the table
  html += endTable();
  document.querySelector('.annualaccount').innerHTML = html;
}

// Show income for next year
function showIncomeNextYear() {

  // Start table
  const budgetYear = Number(document.querySelector('.filterAccountYear').value) + 1;
  let html = startTable(`Budsjeterte Leieinntekter for ${budgetYear}`, "");
  html += tableHeader('Leilighet', 'Areal', 'Fast beløp', 'Per måned', 'Årlig');

  let totalCommonCostsAppartmentMonth = 0;
  let totalCommonCostsAppartmentYear = 0;
  let totalSquareMeters = 0;
  let totalFixedCostsCondoYear = 0;

  // Get fixed costs per month
  const year = Number(document.querySelector(".filterAccountYear").value);
  let fixedCostAppartmentMonth = 0;
  const rowNumberCommonCost = objCommonCosts.arrayCommonCosts.findIndex(commonCost => commonCost.year === (year + 1));
  if (rowNumberCommonCost !== -1) {

    // Fixed cost per month per appartment
    fixedCostAppartmentMonth = Number(objCommonCosts.arrayCommonCosts[rowNumberCommonCost].fixedCostCondo);
  }

  objAppartments.arrayAppartments.forEach((appartment) => {

    // insert a table row (<tr></td>)
    html += objCommonCosts.insertTableRow('');

    // appartment name
    className = `name${appartment.appartmentId}`;
    html += showTableText(className, appartment.name);

    // Square meters
    let squareMeters = formatNumberToNorAmount(appartment.squareMeters);
    className = `squareMeters${appartment.appartmentId}`;
    html += showTableText(className, squareMeters);

    // fixed cost per month per appartment
    fixedCostAppartmentMonth = formatNumberToNorAmount(fixedCostAppartmentMonth);
    className = `fixedCostAppartmentMonth${appartment.appartmentId}`;
    html += showTableText(className, fixedCostAppartmentMonth);

    // Common cost per month per appartment
    let commonCostSquareMeter = document.querySelector('.filterCommonCostSquareMeter').value;
    commonCostSquareMeter = formatNorAmountToNumber(commonCostSquareMeter);
    squareMeters = formatNorAmountToNumber(squareMeters);
    let commonCostsMonth = ((squareMeters * commonCostSquareMeter) / 100) + formatNorAmountToNumber(fixedCostAppartmentMonth);
    commonCostsMonth = formatNumberToNorAmount(commonCostsMonth);
    className = `commonCostsMonth${appartment.appartmentId}`;
    html += showTableText(className, commonCostsMonth);

    // Common cost per year per appartment
    commonCostsMonth = formatNorAmountToNumber(commonCostsMonth);
    fixedCostAppartmentMonth = formatNorAmountToNumber(fixedCostAppartmentMonth);
    //let commonCostsCondoYear = (commonCostsMonth + fixedCostAppartmentMonth) * 12;
    let commonCostsCondoYear = commonCostsMonth * 12;
    commonCostsCondoYear = formatNumberToNorAmount(commonCostsCondoYear);
    className = `commonCostsCondoYear${appartment.appartmentId}`;
    html += showTableText(className, commonCostsCondoYear);

    html += "</tr>";

    // Accomulate
    totalSquareMeters += Number(squareMeters);
    totalFixedCostsCondoYear += Number(fixedCostAppartmentMonth);
    totalCommonCostsAppartmentMonth += Number(commonCostsMonth);
    commonCostsCondoYear = formatNorAmountToNumber(commonCostsCondoYear)
    totalCommonCostsAppartmentYear += commonCostsCondoYear;
  });

  totalSquareMeters = formatNumberToNorAmount(totalSquareMeters);
  totalFixedCostsCondoYear = formatNumberToNorAmount(totalFixedCostsCondoYear);
  totalCommonCostsAppartmentMonth = formatNumberToNorAmount(totalCommonCostsAppartmentMonth);
  totalCommonCostsAppartmentYear = formatNumberToNorAmount(totalCommonCostsAppartmentYear);

  html += objCommonCosts.insertTableRow('', 'Sum', totalSquareMeters, totalFixedCostsCondoYear, totalCommonCostsAppartmentMonth, totalCommonCostsAppartmentYear);
  html += "</tr>";

  // empty table row

  html += objCommonCosts.insertTableRow('', '', '', '', '', '');
  html += "</tr>";

  // The end of the table
  html += endTable();
  document.querySelector('.incomeNextYear').innerHTML = html;
}

// Show Bank Deposit for next year
function showBankDeposit() {

  // Start table
  let budgetYear = Number(document.querySelector('.filterAccountYear').value) + 1;
  let html = startTable(`Budsjett ${budgetYear}`, "");
  html += tableHeader('', '', 'Konto', 'Dato', 'Budsjett');

  //'', '', `Budsjett ${budgetYear}`, '', ''
  let accAmount = 0;

  // insert a table row (<tr></td>)
  html += objTransactions.insertTableRow('', '', '');

  // Text
  className = `text`;
  html += showTableText(className, 'Bankinnskudd');

  // closingBalanceDate
  let closingBalanceDate = "";
  let rowNumberBankAccount = objBankAccounts.arrayBankAccounts.findIndex(bankAccount => bankAccount.condominiumId === objCommonCosts.condominiumId);
  if (rowNumberBankAccount !== -1) {

    closingBalanceDate = (objBankAccounts.arrayBankAccounts[rowNumberBankAccount].closingBalanceDate);
    closingBalanceDate = formatNumberToNorDate(closingBalanceDate);
  }
  className = `closingBalanceDate`;
  html += showTableText(className, closingBalanceDate);

  // Bank deposit
  const bankDepositAmount = formatNumberToNorAmount(objBankAccounts.arrayBankAccounts[rowNumberBankAccount].closingBalance);
  className = `bankDepositAmount`;
  html += showTableText(className, bankDepositAmount);

  html += "</tr>";

  accAmount += Number(formatNorAmountToNumber(bankDepositAmount));

  // budget
  objBudgets.arrayBudgets.forEach((budget) => {
    if (Number(budget.amount) !== 0) {

      // insert a table row (<tr></td>)
      html += objCommonCosts.insertTableRow('', '', '');

      // Account Name
      let name = '';
      const rowNumberAccount = objAccounts.arrayAccounts.findIndex(account => account.accountId === budget.accountId);
      if (rowNumberAccount !== -1) {

        name = objAccounts.arrayAccounts[rowNumberAccount].name;
      }
      className = `name${budget.budgetId}`
      html += showTableText(className, name);

      //empty column
      className = `emptyColumn${budget.budgetId}`
      html += showTableText(className, "");

      // budget amount
      let amount = formatNumberToNorAmount(budget.amount);
      className = `amount${budget.budgetId}`
      html += showTableText(className, amount);

      html += "</tr>";

      // accumulate
      accAmount += Number(formatNorAmountToNumber(amount));
    }
  });

  // Sum

  // insert a table row (<tr></td>)
  html += objCommonCosts.insertTableRow('', '', '');

  className = `estimatedBankDeposit`;
  html += showTableText(className, 'Estimert bankinnskudd');

  // Next year
  closingBalanceDate = Number(objCommonCosts.formatDateToNumber(closingBalanceDate));
  let closingBalanceDateNextYear = closingBalanceDate + 10000;
  closingBalanceDateNextYear = formatNumberToNorDate(closingBalanceDateNextYear);
  className = `closingBalanceDateNextYear`;
  html += showTableText(className, closingBalanceDateNextYear);

  // Bank deposit next year
  const bankDepositNextYear = formatNumberToNorAmount(String(accAmount));
  className = `bankDepositNextYear`;
  html += showTableText(className, bankDepositNextYear);

  // insert table columns in start of a 

  html += objCommonCosts.insertTableRow('', '', '', '', '', '');

  // The end of the table
  html += endTable();
  document.querySelector('.bankDeposit').innerHTML = html;
}

// get price per squaremeter
function getpriceSquaremeter(accountYear) {

  accountYear = Number(accountYear);
  let commonCostSquareMeter = 0;
  objCommonCosts.arrayCommonCosts.forEach((commonCost) => {

    if (commonCost.year === accountYear) commonCostSquareMeter = commonCost.commonCostSquareMeter;
  });

  commonCostSquareMeter = formatNumberToNorAmount(commonCostSquareMeter);
  return commonCostSquareMeter;
}