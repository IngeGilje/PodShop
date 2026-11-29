// PodShop
// maintain item

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objItems = new Items('items');

const enableChanges = (objItems.securityLevel > 5);
const applicationName = "item";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objItems.condominiumId === 0) || (objItems.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objItems.showMenu(objItems.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objItems.condominiumId, resident, objItems.nineNine);
      await objItems.loadItemsTable(objItems.condominiumId, objItems.nineNine);

      let itemId = 0;
      if (objItems.arrayItems.length > 0) itemId = objItems.arrayItems[0].itemId;

      // Show filter
      showFilter(itemId);

      // Show items
      showItems(itemId);

      // Events
      events();
    }
  } else {

        showMessage('Server er ikke startet.'); 
  }
}

// Events for items
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterItemId')) {

      const itemId = Number(document.querySelector('.filterItemId').value);
      showItems(itemId);
    };
  });

  // update/insert a items row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      // Update a items row
      const itemId = document.querySelector('.filterItemId').value;
      updateItemsRow(itemId);
    };
  });

// Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette nyhet?");
    };
  });

  // OK to delete a items row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

       let itemId = Number(document.querySelector('.filterItemId').value);
      await deleteItemRow(itemId);
      //document.querySelector('.showDialog').style.display = "none";
       const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a items row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
       const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // insert a new items row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      // Insert new items row
      resetValues();
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objItems.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show filter
function showFilter(itemId) {

  // Start filter
  let html = startBoxFilter("Varer");

  // Show items
  html += objItems.showSelectedItemsNew('filterItemId', itemId, '', '', enableChanges);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show items
function showItems(itemId) {

  // row number items array
  const rowNumberItems = objItems.arrayItems.findIndex(items => items.itemId === itemId);

  let html = startGrid('Varer');

  // items date
  let itemsdate = objItems.arrayItems[rowNumberItems]?.date ?? 0;
  itemsdate = formatNumberToISODate(itemsdate);
  html += inputDate('itemsdate', 'Dato', itemsdate, enableChanges);
  html += "<div></div>";

  // userId
  const userId = objItems.arrayItems[rowNumberItems]?.userId ?? 0;
  html += objUsers.showSelectedUsersNew('userId', 'Forfatter', userId, 'Velg Forfatter', '', true);
  html += "<div></div>";

  // heading
  const heading = objItems.arrayItems[rowNumberItems]?.heading ?? '';
  html += inputGridWideText('heading', "Overskrift", heading, 45, 1);

  // description
  const description = objItems.arrayItems[rowNumberItems]?.description ?? '';
  html += inputGridWideText('description', "Innhold", description, 250, 10);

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

  document.querySelector('.showItem').innerHTML = html;
}

// Update a items row
async function updateItemsRow(itemId) {

  if (itemId === '') itemId = -1
  itemId = Number(itemId);
  const validItemId = validateIntervalNew('itemId', 'Ugyldig Leilighet', itemId, 0, objItems.nineNine);

  // validate heading
  const heading = document.querySelector('.heading').value.trim();
  const validHeading = validateText('heading', 'Ugyldig Overskrift', heading, 3, 45);

  // validate date
  let date = document.querySelector('.itemsdate').value;
  date = Number(objItems.formatDateToNumber(date));
  const validDate = validateIntervalNew('date', 'Ugyldig Dato', date, 20200101, 20291231);

  // validate userId  
  const userId = Number(document.querySelector('.userId').value);
  const validUserId = validateIntervalNew('userId', 'Ugyldig Bruker', userId, 1, objItems.nineNine);

  // clean description
  let description = document.querySelector('.description').value.trim();
  //description = description.replace(/<[^>]*>?/gm, "");
  const validContent = validateText('description', 'Ugyldig innhold', description, 3, 512);

  if (validHeading && validDate && validUserId && validContent) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the items row exist
    const rowNumberItems = objItems.arrayItems.findIndex(items => items.itemId === itemId);
    if (rowNumberItems !== -1) {

      // update the items row
      await objItems.updateItemsTable(itemId, objItems.user, date, userId, heading, description, '');
    } else {

      // Insert a items row
      await objItems.insertItemsTable(objItems.condominiumId, objItems.user, date, userId, heading, description, '');
      await objItems.getHighestItemsId(objItems.condominiumId);
      itemId = objItems.arrayItems.at(-1)?.itemId ?? 0;
    }

    await objItems.loadItemsTable(objItems.condominiumId, objItems.nineNine);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(itemId);

    // Show items
    showItems(itemId);
  }
}

// Reset all values for items
function resetValues() {

  document.querySelector('.filterItemId').value = '';

  // items date
  const itemsdate = getCurrentISODate();
  document.querySelector('.itemsdate').value = itemsdate;

  // heading
  document.querySelector('.heading').value = '';

  //  description
  document.querySelector('.description').value = '';

  // userId
  document.querySelector('.userId').value = '';

  document.querySelector('.filterItemId').disabled = true;

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}

// Delete a items row
async function deleteItemRow(itemId) {

  // Check if items row exist
  rowNumberItems = objItems.arrayItems.findIndex(items => items.itemId === itemId);
  if (rowNumberItems !== -1) {

    // delete items row
    await objItems.deleteItemsTable(itemId, objItems.user);
    await objItems.getHighestItemsId(objItems.condominiumId);

    // Check for empty array
    itemId = 0;
    if (objItems.arrayItems.length > 0) itemId = objItems.arrayItems[0].itemId;
  }

  await objItems.loadItemsTable(objItems.condominiumId);

  // Show filter
  showFilter(itemId);

  // Show items
  showItems(itemId);
}
