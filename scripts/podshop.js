// Maintenance of podshop

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objPodshops = new Podshops('podshops');

const enableChanges = (objPodshops.securityLevel > 5);
const applicationName = "podshop";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objPodshops.podShopId === 0) || (objPodshops.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show menu
      const html = objPodshops.showMenu(objPodshops.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      await objPodshops.loadPodshopsTable();
      const resident = 'Y';
      await objUsers.loadUsersTable(objPodshops.podShopId, resident, objPodshops.nineNine);
      //const fixedCost = 'A';
      await objAccounts.loadAccountsTable(objPodshops.podShopId);
      await objBankAccounts.loadBankAccountsTable(objPodshops.podShopId);

      // Show filter
      showFilter(objPodshops.podShopId);

      // Show podshop
      showPodshop(objPodshops.podShopId);

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for podshop
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterpodShopId')) {

      // Show podshop
      const podShopId = Number(document.querySelector('.filterpodShopId').value);
      await objAccounts.loadAccountsTable(podShopId);
      showPodshop(podShopId);
    };
  });

  // update/insert a podshops row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      // Update a podshops row
      const podShopId = Number(document.querySelector('.filterpodShopId').value);
      updatePodshopRow(podShopId);
    };
  });

  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette sameiet?");
    };
  });

  // OK to delete a podshops row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      const podShopId = Number(document.querySelector('.filterpodShopId').value);
      await deletePodshopsRow(podShopId);
      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a podshops row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Insert a podshops row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      resetValues();
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objPodshops.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show filter
function showFilter(podShopId) {

  // Start filter
  let html = startBoxFilter("Sameie");

  // Show podshops
  html += objPodshops.showSelectedPodshopsNew('filterpodShopId', 'Sameie', podShopId, '', '', true);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show podshop
function showPodshop(podShopId) {

  // row number podshop
  const rowNumberPodshop = objPodshops.arrayPodshops.findIndex(podshop => podshop.podShopId === podShopId);

  let html = startGrid('Sameie');

  let name = objPodshops.arrayPodshops[rowNumberPodshop]?.name.trim() ?? '';
  html += inputText("name", "Navn", name, 45, enableChanges);
  html += "<div></div>";

  // street
  const street = objPodshops.arrayPodshops[rowNumberPodshop]?.street ?? 0;
  html += inputText("street", "Gatenavn", street, 45, enableChanges);

  // address2
  const address2 = objPodshops.arrayPodshops[rowNumberPodshop]?.address2.trim() ?? '';
  html += inputText("address2", "Adresse2", address2, 45, enableChanges);

  // postalCode
   const postalCode = objPodshops.arrayPodshops[rowNumberPodshop]?.postalCode ?? "";
  //if (postalCode === '0') postalCode = "";
  html += inputText("postalCode", "Postnummer", postalCode, 4, enableChanges);

  // city
  const city = objPodshops.arrayPodshops[rowNumberPodshop]?.city.trim() ?? '';
  html += inputText("city", "Poststed", city, 45, enableChanges);

  // phone
  const phone = objPodshops.arrayPodshops[rowNumberPodshop]?.phone.trim() ?? '';
  html += inputText("phone", "Telefonnummer", phone, 20, enableChanges);

  // email
  const email = objPodshops.arrayPodshops[rowNumberPodshop]?.email.trim() ?? '';
  html += inputText("email", "E-mail", email, 45, enableChanges);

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
  document.querySelector('.showPodshop').innerHTML = html;
}

// Update a podshops row
async function updatePodshopRow(podShopId) {

  if (podShopId === '') podShopId = -1
  podShopId = Number(podShopId);

  // validate name
  const name = document.querySelector('.name').value;
  const validName = validateText('name', 'Ugyldig Navn', name, 3, 45);

  // validate street
  const street = document.querySelector('.street').value;
  const validStreet = validateText('street', 'Ugyldig Addresse', street, 3, 45);

  // validate address2
  const address2 = document.querySelector('.address2').value;
  const validAddress2 = validateText('address2', 'Ugyldig addresse', address2, 0, 45);

  // validate postalCode
  const postalCode = document.querySelector('.postalCode').value;
  const validPostalCode = validateIntervalNew('postalCode', 'Ugyldig postnummer', Number(postalCode), 1, objPodshops.nineNine);

  // validate city
  const city = document.querySelector('.city').value;
  const validCity = validateText('city', 'Ugyldig Poststed', city, 0, 45);

  // validate phone
  const phone = document.querySelector('.phone').value;
  const validPhone = validatePhoneNew('phone', phone, "Ugyldig Telefonnummer");

  // validate email
  const email = document.querySelector('.email').value;
  //const validEmail = objPodshops.validateEmail('email', email, objPodshop, '', 'Ugyldig mail');
  const validEmail = validateEmail('email', email, 'Ugyldig mail')

  // Valid from month
  const fromMonth = document.querySelector('.fromMonth').value;
  const validFromMonth = validateIntervalNew('fromMonth', 'Ugyldig måned', fromMonth, 1, 12);

  // Valid to month
  const toMonth = document.querySelector('.toMonth').value;
  const validToMonth = validateIntervalNew('toMonth', 'Ugyldig måned', toMonth, 1, 12);

  if (validName && validStreet && validAddress2 && validPostalCode && validCity && validPhone && validEmail) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the podshop row exist
    const rowNumberPodshop = objPodshops.arrayPodshops.findIndex(podshop => podshop.podShopId === podShopId);
    if (rowNumberPodshop !== -1) {

      // update a podshops row
      await objPodshops.updatePodshopsTable(objPodshops.user, podShopId, name, street, address2, postalCode, city, phone, email);
    } else {

      // Insert a podshops row
      await objPodshops.insertPodshopsTable(objPodshops.user, name, street, address2, postalCode, city, phone, email);
      await objPodshops.getHighestpodShopId(objPodshops.podShopId);
      podShopId = objPodshops.arrayPodshops[0].podShopId;
    }

    await objPodshops.loadPodshopsTable();

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(podShopId);

    // Show podshop
    showPodshop(podShopId);
  }
}

/*
// Delete podshop row
async function deletePodshopRow() {

  // podShopId
  const podShopId = Number(document.querySelector('.filterpodShopId').value);

  // Check if podShopId exist
  const rowNumberPodshop = objPodshops.arrayPodshops.findIndex(podshop => podshop.podShopId === podShopId);
  if (rowNumberPodshop !== -1) {

    // delete podshop row
    await objPodshops.deletePodshopsTable(podShopId, objPodshops.user);
  }
}
*/

// Delete podshops row
async function deletePodshopsRow(podShopId) {

  // Check if podshops row exist
  const rowNumberPodshops = objPodshops.arrayPodshops.findIndex(podshop => podshop.podShopId === podShopId);
  if (rowNumberPodshops !== -1) {

    // delete podshops row
    await objPodshops.deletePodshopsTable(podShopId, objPodshops.user);
    await objPodshops.getHighestpodShopId(objPodshops.podShopId);

    //podShopId = objPodshops.arrayPodshops[0].podShopId;
    // Check for empty array
    podShopId = 0;
    if (objPodshops.arrayPodshops.length > 0) podShopId = objPodshops.arrayPodshops[0].podShopId;
  }

  await objPodshops.loadPodshopsTable(objPodshops.podShopId);

  // Show filter
  showFilter(podShopId);

  // Show podshop
  showPodshop(podShopId);
}


// Reset all values for podshop
function resetValues() {

  document.querySelector('.filterpodShopId').value = '';

  document.querySelector('.name').value = '';

  // street
  document.querySelector('.street').value = '';

  //  address 2
  document.querySelector('.address2').value = '';

  // postal code
  document.querySelector('.postalCode').value = '';

  // city
  document.querySelector('.city').value = '';

  // phone number
  document.querySelector('.phone').value = '';

  // email
  document.querySelector('.email').value = '';

  // Filter
  //document.querySelector('.filterpodShopId').disabled = true;

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}