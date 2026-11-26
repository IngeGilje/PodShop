// Maintenance of user bank account

// Activate objects
const today = new Date();
const objUsers = new Users('users');
const objAccounts = new Accounts('accounts');
const objUserBankAccounts = new UserBankAccounts('userbankaccounts');

const enableChanges = (objUserBankAccounts.securityLevel > 5);
const applicationName = "userbankaccount";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objUserBankAccounts.condominiumId === 0) || (objUserBankAccounts.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objUserBankAccounts.showMenu(objUserBankAccounts.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objUserBankAccounts.condominiumId, resident, objUserBankAccounts.nineNine);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objUserBankAccounts.condominiumId);
      await objUserBankAccounts.loadUserBankAccountsTable(objUserBankAccounts.condominiumId, objUserBankAccounts.nineNine, objUserBankAccounts.nineNine);

      // Show filter
      const userBankAccountId = objUserBankAccounts.arrayUserBankAccounts[0]?.userBankAccountId ?? 0;
      showFilter(userBankAccountId);

      showUserBankAccount(userBankAccountId);

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for user bank accounts
async function events() {

  // user filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterUserBankAccountId')) {

      const userBankAccountId = Number(document.querySelector('.filterUserBankAccountId').value);
      showUserBankAccount(userBankAccountId);
    };
  });

  // update a user bank accounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      // Update user bank account
      const userBankAccountId = Number(document.querySelector('.filterUserBankAccountId').value);
      updateUserBankAccountsRow(userBankAccountId);
    };
  });

  // insert a new user bank accounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      // insert a new user bank account
      resetValues();
    };
  });

  /*
  // Delete userbankaccounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      // Delete user bank account
      let userBankAccountId = Number(document.querySelector('.filterUserBankAccountId').value);
      await deleteUserBankAccountsRow(userBankAccountId);
    };
  });
  */

  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette bankkontoen?");
    };
  });

  // OK to delete a userbankaccounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      const userBankAccountId = Number(document.querySelector('.filterUserBankAccountId').value);
      await deleteUserBankAccountsRow(userBankAccountId);
      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a userbankaccounts row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });
}

// Show filter
function showFilter(userBankAccountId) {

  // Start filter
  let html = startBoxFilter("Bankkonto");

  // Show user bank accounts filter
  html += objUserBankAccounts.showSelectedUserBankAccountsNew('filterUserBankAccountId', 'Brukerkonto', userBankAccountId, '', '', true);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show user bank account
function showUserBankAccount(userBankAccountId) {

  const rowNumberUserBankAccount = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.userBankAccountId === userBankAccountId);

  let html = startGrid('Bankkonto');

  // user
  const userId = objUserBankAccounts.arrayUserBankAccounts[rowNumberUserBankAccount]?.userId ?? 0;
  //html += objUsers.showSelectedUsersNew('Bruker', 'userId', userId, 'Velg bruker', '', true);
  //html += "</div>";
  html += objUsers.showSelectedUsersNew('userId', 'Bruker', userId, 'Velg bruker', '', true);
  html += "<div></div>";

  // account
  const accountId = objUserBankAccounts.arrayUserBankAccounts[rowNumberUserBankAccount]?.accountId ?? 0;
  html += objAccounts.showSelectedAccountsNew('accountId', 'Konto', accountId, 'Velg konto', '', true);
  html += "<div></div>";

  // bank account
  const bankAccount = objUserBankAccounts.arrayUserBankAccounts[rowNumberUserBankAccount]?.bankAccount ?? '';
  //html += showTextNew('bankAccount', 'Bankkonto', bankAccount, enableChanges, 'Oppgi Bankkonto');
  html += inputText('bankAccount', 'Bankkonto', bankAccount, 11, enableChanges);
  html += "<div></div>";

  html += endGrid();

  // Buttons
  if (enableChanges) {

    // Start buttons
    html += startButtons();

    html += inputButton("update secondary", "Oppdater", "submit");
    html += inputButton("insert secondary", "Ny", "button");
    //html += inputButton("cancel secondary", "Angre", "reset");
    html += inputButton("delete danger", "Slett", "button");

    // End buttons
    html += endButtons();
  }

  document.querySelector('.showUserBankAccount').innerHTML = html;
}

/*
// Delete userbankaccounts  row
async function deleteUserBankAccountRow(userBankAccountId) {

  // Check if account row exist
  accountsRowNumber = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.userBankAccountId === userBankAccountId);
  if (accountsRowNumber !== -1) {

    // delete user bank account row
    await objUserBankAccounts.deleteUserBankAccountsTable(userBankAccountId, objUserBankAccounts.user);
  }

  await objUserBankAccounts.loadUserBankAccountsTable(objUserBankAccounts.condominiumId, objUserBankAccounts.nineNine, objUserBankAccounts.nineNine);
}
*/

// Delete userBankAccounts row
async function deleteUserBankAccountsRow(userBankAccountId) {

  // Check if userBankAccounts row exist
  const rowNumberUserBankAccounts = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.userBankAccountId === userBankAccountId);
  if (rowNumberUserBankAccounts !== -1) {

    // delete userBankAccounts row
    await objUserBankAccounts.deleteUserBankAccountsTable(userBankAccountId, objUserBankAccounts.user);
    await objUserBankAccounts.getHighestUserBankAccountId(objUserBankAccounts.condominiumId);

    // Check for empty array
    userBankAccountId = 0;
    if (objUserBankAccounts.arrayUserBankAccounts.length > 0) userBankAccountId = objUserBankAccounts.arrayUserBankAccounts[0].userBankAccountId;
  }

  await objUserBankAccounts.loadUserBankAccountsTable(objUserBankAccounts.condominiumId);

  // Show filter
  showFilter(userBankAccountId);

  // Show userBankAccount
  showUserBankAccount(userBankAccountId);
}


// Update userbankaccounts row
async function updateUserBankAccountsRow(userBankAccountId) {

  userBankAccountId = Number(userBankAccountId);

  // User Id
  let className = 'userId';
  let userId = Number(document.querySelector(`.${className}`).value);
  const validUserId = validateIntervalNew(className, 'Ugyldig Bruker', userId, 1, objUserBankAccounts.nineNine, objUserBankAccount);

  // account Id
  className = 'accountId';
  let accountId = Number(document.querySelector(`.${className}`).value);
  const validAccountId = validateIntervalNew(className, 'Ugyldig Konto', accountId, 1, objUserBankAccounts.nineNine);

  // bank account
  className = 'bankAccount';
  const bankAccount = document.querySelector(`.${className}`).value;
  const validBankAccount = validateBankAccountNew(className, bankAccount, 'Ugyldig bankkonto');

  if (validUserId && validAccountId && validBankAccount) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the userbankaccounts row exist
    const rowNumberUserBankAccount = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.userBankAccountId === userBankAccountId);
    if (rowNumberUserBankAccount !== -1) {

      // update the userbankaccounts row
      await objUserBankAccounts.updateUserBankAccountsTable(userBankAccountId, objUserBankAccounts.condominiumId, objUserBankAccounts.user, userId, accountId, bankAccount);
    } else {

      // Insert the userbankaccounts row 
      await objUserBankAccounts.insertUserBankAccountsTable(objUserBankAccounts.condominiumId, objUserBankAccounts.user, userId, accountId, bankAccount);
      await objUserBankAccounts.getHighestUserBankAccountId(objUserBankAccounts.condominiumId);
      userBankAccountId = objUserBankAccounts.arrayUserBankAccounts[objUserBankAccounts.arrayUserBankAccounts.length - 1].userBankAccountId;
    }

    await objUserBankAccounts.loadUserBankAccountsTable(objUserBankAccounts.condominiumId, objUserBankAccounts.nineNine, objUserBankAccounts.nineNine);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(userBankAccountId);

    // Show user bank account
    showUserBankAccount(userBankAccountId);
  }
}

function resetValues() {

  // User Id
  document.querySelector('.filterUserBankAccountId').value = 0;

  // User Id
  document.querySelector('.userId').value = 0;

  // account Id
  document.querySelector('.accountId').value = 0;

  // bank account
  document.querySelector('.bankAccount').value = '';

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}
