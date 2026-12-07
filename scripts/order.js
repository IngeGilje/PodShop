// PodShop
// Maintenance of order

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objOrders = new Orders('orders');

const enableChanges = (objOrders.securityLevel > 5);
const applicationName = "order";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objOrders.podShopId === 0) || (objOrders.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objOrders.showMenu(objOrders.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(objOrders.podShopId, resident, objOrders.nineNine);
      await objOrders.loadOrdersTable(objOrders.podShopId);

      let orderId = 0;
      if (objOrders.arrayOrders.length > 0) orderId = objOrders.arrayOrders[0].orderId;

      // Show filter
      showFilter(orderId);

      // Show orders
      podshop(orderId);

      // Events
      events();
    }
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for orders
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterorderId')) {

      const orderId = Number(document.querySelector('.filterorderId').value);
      podshop(orderId);
    };
  });

  // update/insert a orders row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      // Update a orders row
      const orderId = document.querySelector('.filterorderId').value;
      updateOrdersRow(orderId);
    };
  });

  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette nyhet?");
    };
  });

  // OK to delete a orders row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      let orderId = Number(document.querySelector('.filterorderId').value);
      await deleteItemRow(orderId);
      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a orders row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // insert a new orders row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      // Insert new orders row
      resetValues();
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objOrders.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show filter
function showFilter(orderId) {

  // Start filter
  let html = startBoxFilter("Artikler");

  // Show orders
  const className = "filterorderId";
  html += objOrders.showSelectedOrdersNew(className, '', orderId, 'Velg Artikkel', '', enableChanges);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show orders
function podshop(orderId) {

  // row number orders array
  const rowNumberOrders = objOrders.arrayOrders.findIndex(orders => orders.orderId === orderId);

  let html = startGrid('Artikler');

  // userId
  const userId = objOrders.arrayOrders[rowNumberOrders]?.userId ?? 0;
  html += objUsers.showSelectedUsersNew('userId', 'Bruker', userId, 'Velg Bruker', '', enableChanges);
  html += "<div></div>";

  // image
  const image = objOrders.arrayOrders[rowNumberOrders]?.image ?? 0;
  html += inputText('image', "Bilde", image, 255, enableChanges);
  html += "<div></div>";

  // price
  let price = objOrders.arrayOrders[rowNumberOrders]?.price ?? 0;
  price = formatNumberToNorAmount(price);
  html += inputText('price', 'Pris', price, 11, enableChanges)
  html += "<div></div>";

  // header
  const header = objOrders.arrayOrders[rowNumberOrders]?.header ?? '';
  html += inputGridWideText('header', "Overskrift", header, 45, 1);

  // description
  const description = objOrders.arrayOrders[rowNumberOrders]?.description ?? '';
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

  document.querySelector('.showOrder').innerHTML = html;
}

// Update a orders row
async function updateOrdersRow(orderId) {

  if (orderId === '') orderId = -1
  orderId = Number(orderId);
  const validorderId = validateIntervalNew('orderId', 'Ugyldig artikkel', orderId, 0, objOrders.nineNine);

  // validate userId  
  const userId = Number(document.querySelector('.userId').value);
  const validUserId = validateIntervalNew('userId', 'Ugyldig Bruker', userId, 1, objOrders.nineNine);

  // validate price
  const price = formatNorAmountToNumber(document.querySelector('.price').value);
  const validPrice = validateIntervalNew('userId', 'Ugyldig Bruker', userId, 0, objOrders.nineNine);

  // validate image
  let image = document.querySelector('.image').value;
  const validImage = validateText('image', 'Ugyldig Bilde', image, 0, 512);

  // description
  let description = document.querySelector('.description').value.trim();
  const validContent = validateText('description', 'Ugyldig innhold', description, 3, 512);

  // validate header
  const header = document.querySelector('.header').value.trim();
  const validHeader = validateText('header', 'Ugyldig Overskrift', header, 3, 45);

  if (validHeader && validUserId && validContent && validImage && validPrice) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the orders row exist
    const rowNumberOrders = objOrders.arrayOrders.findIndex(orders => orders.orderId === orderId);
    if (rowNumberOrders !== -1) {

      // update the orders row
      await objOrders.updateOrdersTable(orderId, objOrders.user, userId, header, description, image, price);
    } else {

      // Insert a orders row
      await objOrders.insertOrdersTable(objOrders.podShopId, objOrders.user, userId, header, description, image, price);
      await objOrders.getHighestorderId(objOrders.podShopId);
      orderId = objOrders.arrayOrders.at(-1)?.orderId ?? 0;
    }

    await objOrders.loadOrdersTable(objOrders.podShopId);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(orderId);

    // Show orders
    podshop(orderId);
  }
}

// Reset all values for orders
function resetValues() {

  // Filter
  document.querySelector('.filterorderId').value = '';

  // userId
  document.querySelector('.userId').value = '';

  // image
  document.querySelector('.image').value = '';

  // price
  document.querySelector('.price').value = '';

  // header
  document.querySelector('.header').value = '';

  //  description
  document.querySelector('.description').value = '';

  document.querySelector('.filterorderId').disabled = true;

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}

// Delete a orders row
async function deleteItemRow(orderId) {

  // Check if orders row exist
  rowNumberOrders = objOrders.arrayOrders.findIndex(orders => orders.orderId === orderId);
  if (rowNumberOrders !== -1) {

    // delete orders row
    await objOrders.deleteOrdersTable(orderId, objOrders.user);
    await objOrders.getHighestItemsId(objOrders.podShopId);

    // Check for empty array
    orderId = 0;
    if (objOrders.arrayOrders.length > 0) orderId = objOrders.arrayOrders[0].orderId;
  }

  await objOrders.loadOrdersTable(objOrders.podShopId);

  // Show filter
  showFilter(orderId);

  // Show orders
  podshop(orderId);
}


// check user and password
async function checkLogin() {

  // validate email
  const email = document.querySelector('.email').value;

  // validate password
  const password = document.querySelector('.password').value;

  // Check if array is empty
  if (objUsers.arrayUsers.length > 0) {

    // get userId
    const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.email.toLowerCase() === email.toLowerCase());
    if (rowNumberUser !== -1) {

      // Check user and password 
      if (await objUsers.validateUser(Number(objUsers.arrayUsers[rowNumberUser].userId), password)) {

        // The sessionStorage object stores data for only one session
        window.sessionStorage.setItem("podShopId", objUsers.arrayUsers[rowNumberUser].podShopId);
        //window.sessionStorage.setItem(objUsers.arrayUsers[rowNumberUser].podShopId);
        window.sessionStorage.setItem("user", objUsers.arrayUsers[rowNumberUser].user);
        window.sessionStorage.setItem("securityLevel", objUsers.arrayUsers[rowNumberUser].securityLevel);
        window.sessionStorage.setItem("userId", objUsers.arrayUsers[rowNumberUser].userId);

        // Start to show articles
        const URL = (objUsers.serverStatus === 1)
          ? 'http://ingegilje.no/article.html'
          : 'http://localhost:8080/article.html';
        window.location.href = URL;
        return true;
      }

    } else {
      // password/ user is not OK
      showMessage('Ugyldig brukernavn/passord');

      resetValues();
      return false;
    }

  } else {
    // table users is empty
    showMessage('Ingen brukere er definert');

    resetValues();
    return false;
  }
}