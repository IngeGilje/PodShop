// PodShop
// Maintenance of order

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objArticles = new Articles('articles');
const objOrderlines = new Orderlines('orderlines');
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
    await objUsers.loadUsersTable(objOrders.podshopId);
    if ((objOrders.podshopId === 0) || (objOrders.user === null)) {

      // get userId
      const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.eMail.toLowerCase() === "guest@guest.guest");
      if (rowNumberUser !== -1) {

        objOrders.podshopId = objUsers.arrayUsers[rowNumberUser].podshopId;
        objOrders.user = objUsers.arrayUsers[rowNumberUser].eMail;
        objOrders.securityLevel = objUsers.arrayUsers[rowNumberUser].securityLevel;
      }
    }

    // Show vertical menu
    if (objOrders.securityLevel > 5) {
      const html = objOrders.showMenu(objOrders.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;
    }

    await objArticles.loadArticlesTable(objOrders.podshopId);
    await objOrders.loadOrdersTable(objOrders.podshopId);
    await objOrderlines.loadOrderlinesTable(objOrders.podshopId);

    let orderId = 0;
    if (objOrders.arrayOrders.length > 0) orderId = objOrders.arrayOrders[0].orderId;

    // Show filter
    showFilter(orderId);

    // Show order
    showOrder(orderId);

    // Show orderlines
    showOrderlines(orderId);

    // Events
    events();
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
      showOrder(orderId);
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
        ? 'http://ingegilje.no/podshop/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show filter
function showFilter(orderId) {

  if (objOrders.securityLevel > 5) {
    
    // Start filter
    let html = startBoxFilter("Artikler");

    // Show orders
    const className = "filterorderId";
    html += objOrders.showSelectedOrders(className, '', orderId, 'Velg Ordre', '', enableChanges);

    // End filter
    html += endBoxFilter();
    document.querySelector(".showFilter").innerHTML = html;
  }
}

// Show orders
function showOrder(orderId) {

  // row number orders array
  const rowNumberOrders = objOrders.arrayOrders.findIndex(orders => orders.orderId === orderId);

  let html = startGrid('Artikler');

  // firstName
  const firstName = objOrders.arrayOrders[rowNumberOrders]?.firstName ?? "";
  html += inputText('firstName', "First Name", firstName, 45, true);

  // lastName
  const lastName = objOrders.arrayOrders[rowNumberOrders]?.lastName ?? "";
  html += inputText('lastName', "Last Name", lastName, 45, true);

  // address
  let address = objOrders.arrayOrders[rowNumberOrders]?.address ?? "";
  html += inputText('address', 'Street', address, 45, true)

  // address2
  const address2 = objOrders.arrayOrders[rowNumberOrders]?.address2 ?? '';
  html += inputText('address2', "Address", address2, 45, true);

  // postCode
  const postCode = objOrders.arrayOrders[rowNumberOrders]?.postCode ?? '';
  html += inputText('postCode', "Post Code", postCode, 45, true);

  // city
  const city = objOrders.arrayOrders[rowNumberOrders]?.city ?? '';
  html += inputText('city', "City", city, 45, true);

  // phone
  const phone = objOrders.arrayOrders[rowNumberOrders]?.phone ?? '';
  html += inputText('phone', "Phone", phone, 45, true);

  // eMail
  const eMail = objOrders.arrayOrders[rowNumberOrders]?.eMail ?? '';
  html += inputText('eMail', "eMail", eMail, 45, true);

  html += endGrid();

  // Buttons

  // Start buttons
  html += startButtons();

  html += inputButton("update secondary", "Update", "submit");

  if (objOrders.securityLevel > 5) {

    html += inputButton("insert secondary", "New", "button");
    html += inputButton("delete danger", "Delete", "button");
  }

  // End buttons
  html += endButtons();

  document.querySelector('.showOrder').innerHTML = html;
}

// Update a orders row
async function updateOrdersRow(orderId) {

  if (orderId === '') orderId = -1
  orderId = Number(orderId);
  const validOrderId = validateInterval('orderId', 'Ugyldig artikkel', orderId, 0, objOrders.nineNine);

  // validate firstName  
  const firstName = document.querySelector('.firstName').value;
  const validFirstName = validateText('firstName', 'Invalid First Name', firstName, 3, 45);

  // validate lastName
  const lastName = document.querySelector('.lastName').value;
  const validLastName = validateText('lastName', 'Invalid Last Name', lastName, 3, 45);

  // validate address
  const address = document.querySelector('.address').value;
  const validAddress = validateText('address', 'Invalid Street', address, 3, 45);

  // validate address2
  const address2 = document.querySelector('.address2').value.trim();
  const validAddress2 = validateText('address2', 'Invalid Address', address2, 0, 45);

  // postCode
  const postCode = document.querySelector('.postCode').value.trim();
  const validPostCode = validateText('postCode', 'Invalid Post Code', postCode, 3, 512);

  // validate city
  const city = document.querySelector('.city').value.trim();
  const validCity = validateText('city', 'Invalid City', city, 3, 45);

  // validate phone
  const phone = document.querySelector('.phone').value.trim();
  const validPhone = validateText('phone', 'Invalid phone', phone, 3, 45);

  // validate eMail
  const eMail = document.querySelector('.eMail').value.trim();
  const valideMail = validateEmail('eMail', eMail, 'Invalid eMail');

  if (validLastName && validFirstName && validLastName && validAddress && validAddress2
    && validPostCode && validCity && valideMail && validPhone) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the orders row exist
    const rowNumberOrders = objOrders.arrayOrders.findIndex(order => order.orderId === orderId);
    if (rowNumberOrders !== -1) {

      // update the orders row
      await objOrders.updateOrdersTable(orderId, objOrders.user, firstName, lastName, address, address2, postCode, city, phone, eMail, 'V');
    } else {

      // Insert a orders row
      await objOrders.insertOrdersTable(objOrders.podshopId, objOrders.user, firstName, lastName, address, address2, postCode, city, phone, eMail, 'V');
      await objOrders.getHighestOrderId(objOrders.podshopId);
      orderId = await objOrders.arrayOrders.at(-1)?.orderId ?? 0;
    }
    await objOrders.loadOrdersTable(objOrders.podshopId);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(orderId);

    // Show orders
    showOrder(orderId);
  }
}

// Reset all values for orders
function resetValues() {

  // Filter
  document.querySelector('.filterorderId').value = '';

  // firstName
  document.querySelector('.firstName').value = '';

  // lastName
  document.querySelector('.lastName').value = '';

  // address
  document.querySelector('.address').value = '';

  // address2
  document.querySelector('.address2').value = '';

  //  postCode
  document.querySelector('.postCode').value = '';

  //  city
  document.querySelector('.city').value = '';

  //  phone
  document.querySelector('.phone').value = '';

  //  eMail
  document.querySelector('.eMail').value = '';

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
    await objOrders.getHighestItemsId(objOrders.podshopId);

    // Check for empty array
    orderId = 0;
    if (objOrders.arrayOrders.length > 0) orderId = objOrders.arrayOrders[0].orderId;
  }

  await objOrders.loadOrdersTable(objOrders.podshopId);

  // Show filter
  showFilter(orderId);

  // Show orders
  showOrder(orderId);
}


// check user and password
async function checkLogin() {

  // validate eMail
  const eMail = document.querySelector('.eMail').value;

  // validate password
  const password = document.querySelector('.password').value;

  // Check if array is empty
  if (objUsers.arrayUsers.length > 0) {

    // get firstName
    const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.eMail.toLowerCase() === eMail.toLowerCase());
    if (rowNumberUser !== -1) {

      // Check user and password 
      if (await objUsers.validateUser(Number(objUsers.arrayUsers[rowNumberUser].firstName), password)) {

        // The sessionStorage object stores data for only one session
        window.sessionStorage.setItem("podshopId", objUsers.arrayUsers[rowNumberUser].podshopId);
        //window.sessionStorage.setItem(objUsers.arrayUsers[rowNumberUser].podshopId);
        window.sessionStorage.setItem("user", objUsers.arrayUsers[rowNumberUser].user);
        window.sessionStorage.setItem("securityLevel", objUsers.arrayUsers[rowNumberUser].securityLevel);
        window.sessionStorage.setItem("firstName", objUsers.arrayUsers[rowNumberUser].firstName);

        // Start to show articles
        const URL = (objUsers.serverStatus === 1)
          ? 'http://ingegilje.no/podshop/article.html'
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

// Show orderlines
function showOrderlines(orderId) {

  // Start table
  let html = startTable("Order Lines", "");
  html += tableHeader('Article', 'Quantity', 'Price', 'Amount');

  let totalAmount = 0;

  objOrderlines.arrayOrderlines.forEach((orderline) => {

    if (orderline.orderId === orderId) {

      html += objOrderlines.insertTableRow('');

      // article name
      const rowNumberArticles = objArticles.arrayArticles.findIndex(article => article.articleId === orderline.articleId);
      const articleName = objArticles.arrayArticles[rowNumberArticles]?.description ?? '';
      let className = `name${orderline.articleId}`;
      html += showTableText(className, articleName);

      // quantity
      className = `quantity${orderline.articleId}`;
      html += showTableText(className, orderline.quantity);

      // price
      const price = formatNumberToNorAmount(orderline.price);
      className = `price${orderline.articleId}`;
      html += showTableText(className, price);

      // amount
      const amount = formatNumberToNorAmount(orderline.quantity * orderline.price);
      className = `quantity${orderline.articleId}`;
      html += showTableText(className, amount);

      // accumulate
      totalAmount += formatNorAmountToNumber(amount);

      // Show button for maintnance
      //className = `edit${orderline.orderlineId}`;
      //html += showTableButton(className, 'Rediger');

      html += "</tr>";
    }
  });

  totalAmount = formatNumberToNorAmount(totalAmount);
  html += objOrderlines.insertTableRow('', 'Sum', '', '', totalAmount);
  html += "</tr>";

  // The end of the table
  html += endTable();
  document.querySelector(".showOrderlines").innerHTML = html;
}