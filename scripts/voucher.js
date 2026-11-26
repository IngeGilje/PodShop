// Voucher maintenapplicationNameance

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objAccounts = new Accounts('accounts');
const objTransactions = new Transactions('transactions');
const objVoucher = new Voucher('voucher');

const enableChanges = (objVoucher.securityLevel > 5);
const applicationName = "voucher";

const queryParameters = new URLSearchParams(window.location.search);
const paramTransactionId = Number(queryParameters.get("transactionId"));
const paramCondoId = Number(queryParameters.get("appartmentId"));
const paramAccountId = Number(queryParameters.get("accountId"));
const paramProjectId = Number(queryParameters.get("projectId"));
const paramFromDate = Number(queryParameters.get("fromDate"));
const paramToDate = Number(queryParameters.get("toDate"));
const paramAmount = Number(queryParameters.get("amount"));
let paramBackApplication = queryParameters.get("backApplication")

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objVoucher.condominiumId === 0) || (objVoucher.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objVoucher.showMenu(objVoucher.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objVoucher.condominiumId);

      //let fromDate = 20000101;
      //let toDate = 20991231;
      //const orderBy = 'transactionId DESC, date DESC, income DESC';
      //await objTransactions.loadTransactionsTable(orderBy, objTransactions.condominiumId, 'N', objVoucher.nineNine, objVoucher.nineNine, objTransactions.nineNine, 0, fromDate, toDate);
      await objTransactions.loadTransactionsTable(objProjects.condominiumId);
      objTransactions.arrayTransactions.sort((a, b) => b.transactionId - a.transactionId);

      // Show result
      showVoucher(paramTransactionId);

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for voucher
async function events() {

  // return to bank account transactions
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('back')) {


      let URL = (objVoucher.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      URL = `${URL}showtransactions.html?transactionId=${paramTransactionId}&appartmentId=${paramCondoId}&accountId=${paramAccountId}&projectId=${paramProjectId}&fromDate=${paramFromDate}&toDate=${paramToDate}&amount=${paramAmount}`;
      window.location.href = URL;

      //history.back();
    };
  });
}

// Show voucher
function showVoucher(transactionId) {

  // row number voucher
  const rowNumberTransaction = objTransactions.arrayTransactions.findIndex(transaction => transaction.transactionId === transactionId);

  let html = startGrid('Bilag');

  // transaction Id
  //html += showTextNew('transactionId', 'Bilagsnummer', transactionId, false, "Bilagsnummer");
  html += inputText('transactionId', 'Bilagsnummer', transactionId, 11, false);
  html += "<div></div>";

  // Date
  let date = objTransactions.arrayTransactions[rowNumberTransaction]?.date ?? '';
  date = formatNumberToISODate(date);
  //html += showTextNew('date', 'Dato', date, false);
  html += inputText('date', 'Dato', date, 11, enableChanges);

  // amount
  const income = objTransactions.arrayTransactions[rowNumberTransaction]?.income ?? 0;
  const payment = objTransactions.arrayTransactions[rowNumberTransaction]?.payment ?? 0;
  const amount = formatNumberToNorAmount((income) ? income : payment);
  //html += showTextNew('amount', 'Beløp', amount, false, "Beløp");
  html += inputText('amount', 'Beløp', amount, 11, false);

  // Account
  const accountId = objTransactions.arrayTransactions[rowNumberTransaction]?.accountId ?? 0;
  const accountName = objAccounts.getAccountNameById(accountId);
  //html += showTextNew('accountName', 'Konto', accountName, false);
  html += inputText('accountName', 'Konto', accountName, 45, false);
  html += "<div></div>";
  //html += "<div></div>";

  // File name
  let voucherFileName = objTransactions.arrayTransactions[rowNumberTransaction]?.voucherFileName ?? '';
  voucherFileName = (voucherFileName)
    ? ''
    : `${transactionId}.pdf`;
  //html += showTextNew('voucherFileName', 'Filnavn', voucherFileName, false, "Filnavn");
  html += inputText('voucherFileName', 'Filnavn', voucherFileName, 45, false);
  html += "<div></div>";
  //html += "<div></div>";

  // Start buttons
  html += startButtons();

  html += inputButton("back primary", "Tilbake", "submit");

  // End buttons
  html += endButtons();

  /*
  className = `back`;
  html += showButtonNew(className, 'Tilbake');
    html += "<div></div>";
      html += "<div></div>";
  */

  /*
  html += `
  <iframe
    src="/data/${voucherFileName}"
  >`;
  html += "</div>";
  */

  /*
  html += `
  <iframe 
    src="/data/${voucherFileName}"
    width="100%" 
    height="400px"
  >
    </iframe>
  `;
  */
  html += endGrid();
  document.querySelector('.showVoucher').innerHTML = html;

  // Show Voucher
  const path = `/data/${voucherFileName}`;

  const iframe = document.createElement("iframe");
  iframe.src = path;
  iframe.width = "100%";
  iframe.height = "600px";

  document.body.appendChild(iframe);
}