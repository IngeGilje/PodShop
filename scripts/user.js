// Maintenance of users

// Activate objects
const today = new Date();
const objUsers = new Users('users');
const objPodshops = new Podshops('podshops');

const enableChanges = (objUsers.securityLevel > 5);
const applicationName = "user";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objUsers.podshopId === 0) || (objUsers.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show menu
      const html = objUsers.showMenu(objUsers.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      await loadAllTables(objUsers.podshopId);

      // Show filter
      showFilter(objUsers.podshopId, objUsers.userId);

      // Show user
      showUser(objUsers.userId);

      // Events
      events();
    }
  } else {

    showMessage('server.js er ikke startet.');
  }
}

// Events for users
async function events() {

  // Filter podshop
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterpodshopId')) {

      const podshopId = Number(document.querySelector('.filterpodshopId').value);

      await loadAllTables(podshopId);

      // Show filter
      showFilter(podshopId, 0);

      // Show user
      const userId = Number(document.querySelector('.filterUserId').value);
      showUser(userId);
    };
  });

  // Filter user
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterUserId')) {

      const podshopId = Number(document.querySelector('.filterpodshopId').value);
      const userId = Number(document.querySelector('.filterUserId').value);

      // Show filter
      showFilter(podshopId, userId)

      // Show user
      showUser(userId);
    };
  });

  // update/insert a user row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      // Because of check of unique email
      await objUsers.loadAllUsersTable();

      const userId = document.querySelector('.filterUserId').value;
      await updateUserRow(userId);
    };
  });

  /*
  // Delete users row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      const userId = Number(document.querySelector('.filterUserId').value);
      await deleteUsersRow(userId);
    };
  });
  */

  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette brukeren?");
    };
  });

  // OK to delete a users row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      const userId = Number(document.querySelector('.filterUserId').value);
      await deleteUsersRow(userId);
      //document.querySelector('.showDialog').style.display = "none";
       const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a users row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
       const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Insert a user row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      resetValues();
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show filter
function showFilter(podshopId, userId) {

  // Start filter
  let html = startBoxFilter("Bruker");

  // Show podshops
  html += objPodshops.showSelectedPodshopsNew('filterpodshopId', 'podShop', podshopId, '', '', enableChanges);

  // Show users
  html += objUsers.showSelectedUsersNew('filterUserId', 'Bruker', userId, '', '', true);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show user
function showUser(userId) {

  // row number user
  const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.userId === userId);

  let html = startGrid('Bruker');

  // email
  const email = objUsers.arrayUsers[rowNumberUser]?.email ?? '';
  html += inputText('email', 'E-mail', email, 45, enableChanges);

  // first Name
  const firstName = objUsers.arrayUsers[rowNumberUser]?.firstName ?? '';
  html += inputText('firstName', 'Fornavn', firstName, 45, enableChanges);

  // last Name
  const lastName = objUsers.arrayUsers[rowNumberUser]?.lastName ?? '';
  html += inputText('lastName', 'Etternavn', lastName, 45, enableChanges);

  // phone
  const phone = objUsers.arrayUsers[rowNumberUser]?.phone ?? '';
  html += inputText('phone', 'Telefonnummer', phone, 20, enableChanges);

  // security level
  const securityLevel = objUsers.arrayUsers[rowNumberUser]?.securityLevel ?? 0;
  html += showSelectedNumbers('securityLevel', 'Sikkerhetsnivå', Number(securityLevel), 1, 9, enableChanges);

  // password 
  const password = objUsers.arrayUsers[rowNumberUser]?.password ?? '';
  html += inputText('password', 'Passord', password, 45, enableChanges);
  html += "<div></div>";

  html += endGrid();

  // Buttons
  if (enableChanges) {

    // Start buttons
    html += startButtons();

    html += inputButton("update secondary", "Oppdater", "submit");
    html += inputButton("insert secondary", "Ny", "button");
    html += inputButton("delete danger", "Slett", "button");

    // End buttons
    html += endButtons();
  }

  document.querySelector('.showUser').innerHTML = html;
}

// Update a users row
async function updateUserRow(userId) {

  // UserId
  if (userId === '') userId = -1;
  userId = Number(userId);
  const validUserId = validateIntervalNew('userId', 'Ugyldig Bruker', userId, -1, objUsers.nineNine);

  // email
  const email = document.querySelector('.email').value;
  //let validEmail = validateEmail('email', email, objUser, 'Ugyldig mail');
  let validEmail = validateEmail('email', email, 'Ugyldig mail');

  if (validEmail) {

    // Check for duplicate email
    const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.userId === userId);
    if (rowNumberUser === -1) {

      // user does not exist
      // check for unique email
      validEmail = objUsers.checkUiqueEmail(email, 'E-mail finnes fra før.')
    } else {

      // user exist
      // check for unique email
      if (objUsers.arrayUsers[rowNumberUser].email.toLowerCase() !== email.toLowerCase()) {
        // check if email exist
        validEmail = objUsers.checkUiqueEmail(email, objUser, '', 'Ugyldig e-mail. Finnes fra før.');
      }
    }
  } else {

    showMessage('Ugyldig email.');
  }

  // appartmentId
  const appartmentId = Number(document.querySelector('.appartmentId').value);
  const validCondoId = validateIntervalNew('appartmentId', 'Ugyldig Leilighet', appartmentId, 0, objUsers.nineNine);

  // validate firstName
  const firstName = document.querySelector('.firstName').value;
  const validFirstName = validateText('firstName', 'Ugyldig fornavn', firstName, 3, 45);

  // validate lastName
  const lastName = document.querySelector('.lastName').value;
  const validLastName = validateText('lastName', 'Ugyldig etternavn', lastName, 3, 45);

  // validate phone
  const phone = document.querySelector('.phone').value;
  const validPhone = objUsers.validatePhone('phone', phone);

  // security level
  const securityLevel = Number(document.querySelector('.securityLevel').value);
  const validSecurityLevel = validateIntervalNew('securityLevel', 'Ugyldig Sikkerhestnivå', securityLevel, 1, 9);

  // validate password
  const password = document.querySelector('.password').value;
  const validPassword = validateText('password', 'Ugyldig passord', password, 5, 45);

  if (validUserId && validEmail && validCondoId && validFirstName && validLastName
    && validPhone && validSecurityLevel && validPassword) {

    document.querySelector('.showMessage').style.display = "none";
    const podshopId = Number(document.querySelector(".filterpodshopId").value)

    // Check if the userId exist
    const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.userId === userId);
    if (rowNumberUser !== -1) {

      // update the users row
      await objUsers.updateUsersTable(podshopId, objUsers.user, email, userId, appartmentId, firstName, lastName, phone);
    } else {

      // Insert a accounts row
      await objUsers.insertUsersTable(podshopId, objUsers.user, email, appartmentId, firstName, lastName, phone, securityLevel, password);
      await objUsers.getHighestUserId(podshopId);
      userId = objUsers.arrayUsers.at[-1].userId;
    }

    await objUsers.loadUsersTable(podshopId);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(podshopId, userId);

    // Show user
    showUser(userId);
  }
}

// Delete users row
async function deleteUsersRow(userId) {

  const podshopId = Number(document.querySelector(".filterpodshopId").value)

  // Check if users row exist
  const rowNumberUsers = objUsers.arrayUsers.findIndex(user => user.userId === userId);
  if (rowNumberUsers !== -1) {

    // delete users row
    await objUsers.deleteUsersTable(userId, objUsers.user);
    await objUsers.getHighestUserId(podshopId);

    // Check for empty array
    userId = 0;
    if (objUsers.arrayUsers.length > 0) userId = objUsers.arrayUsers[0].userId;
  }

  await objUsers.loadUsersTable(podshopId);

  // Show filter
  showFilter(podshopId, userId);

  // Show user
  showUser(userId);
}

function resetValues() {

  // user Id
  document.querySelector('.filterUserId').value = 0;

  // reset e-mail
  document.querySelector('.email').value = '';

  // reset appartment Id
  document.querySelector('.appartmentId').value = 0;

  // reset first name
  document.querySelector('.firstName').value = '';

  // reset last name
  document.querySelector('.lastName').value = '';

  // reset phone number
  document.querySelector('.phone').value = '';

  // securityLevel
  document.querySelector('.securityLevel').value = 1;

  // password
  document.querySelector('.password').value = "";

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}

// load all tables 
async function loadAllTables(podshopId) {

  await objUsers.loadUsersTable(podshopId);
  await objPodshops.loadpodshopsTable(podshopId);
};
