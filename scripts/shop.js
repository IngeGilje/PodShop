// Shop

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objArticles = new Articles('articles');
const objShop = new Shop('shop');

const enableChanges = (objArticles.securityLevel > 5);
const applicationName = "article";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    await objUsers.loadUsersTable(objArticles.podshopId);

    // Check for valid user
    if ((objArticles.podshopId === 0) || (objArticles.user === null)) {

      // get userId
      const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.email.toLowerCase() === "guest@guest.guest");
      if (rowNumberUser !== -1) {

        objArticles.podshopId = objUsers.arrayUsers[rowNumberUser].podshopId;
        objArticles.user = objUsers.arrayUsers[rowNumberUser].email;
      }
    }

    // Validate LogIn
    if ((objArticles.podshopId === 0) || (objArticles.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      /*
      // Show vertical menu
      const html = objArticles.showMenu(objArticles.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;
      */

      //await objUsers.loadUsersTable(objArticles.podshopId);
      await objArticles.loadArticlesTable(objArticles.podshopId);

      let articleId = 0;
      if (objArticles.arrayArticles.length > 0) articleId = objArticles.arrayArticles[0].articleId;

      // Show filter
      showFilter(articleId);

      // Show articles
      podShop();

      // Events
      events();
    }

  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for articles
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterArticleId')) {

      const articleId = Number(document.querySelector('.filterArticleId').value);
      podShop();
    };
  });

  // add quantity
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('plus'))) {

      const arrayPrefixes = ['plus'];

      // Find the first matching class
      const className = arrayPrefixes
        .map(prefix => getClassByPrefix(event.target, prefix))
        .find(Boolean); // find the first non-null/undefined one

      // Extract the number in the class name
      let articleId = 0;
      let prefix = "";
      if (className) {
        prefix = arrayPrefixes.find(p => className.startsWith(p));
        articleId = Number(className.slice(prefix.length));
      }

      // quantity
      let quantity = Number(document.querySelector(`.quantity${articleId}`).value);
      quantity++;
      document.querySelector(`.quantity${articleId}`).value = String(quantity);

      // Price
      let price = document.querySelector(`.price${articleId}`).textContent.trim();
      price = formatNorAmountToNumber(price) / 100;

      // Sum
      let sum = quantity * price;
      document.querySelector(".orderTotal").textContent = String(sum).trim();
    };
  });

  // subtract quantity
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('minus'))) {

      const arrayPrefixes = ['minus'];

      // Find the first matching class
      const className = arrayPrefixes
        .map(prefix => getClassByPrefix(event.target, prefix))
        .find(Boolean); // find the first non-null/undefined one

      // Extract the number in the class name
      let articleId = 0;
      let prefix = "";
      if (className) {
        prefix = arrayPrefixes.find(p => className.startsWith(p));
        articleId = Number(className.slice(prefix.length));
      }

      // quantity
      let quantity = Number(document.querySelector(`.quantity${articleId}`).value);
      if (quantity > 0) {
        
        quantity--;
        document.querySelector(`.quantity${articleId}`).value = String(quantity);

        // Price
        let price = document.querySelector(`.price${articleId}`).textContent.trim();
        price = formatNorAmountToNumber(price) / 100;

        // Sum
        let sum = quantity * price;
        document.querySelector(".orderTotal").textContent = String(sum).trim();
      }
    };
  });

  // shopping cart
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('shoppingcart')) {

      // shopping cart
      let url = (objArticles.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}order.html`;
      window.location.href = url;
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objArticles.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show filter
function showFilter(articleId) {

  return;

  // Start filter
  let html = startBoxFilter("Articles");

  // Show articles
  const className = "filterArticleId";
  html += objArticles.showSelectedArticlesNew(className, '', articleId, 'Velg Artikkel', '', enableChanges);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show articles
function podShop() {

  html = objShop.showHeader();

  // articles array
  objArticles.arrayArticles.forEach((article) => {

    const price = formatNumberToNorAmount(article.price);
    html += objShop.showProduct(article.articleId, article.image, article.header, article.description, price);
  });

  html += objShop.showSelection();

  html += objShop.showFooter();
  document.querySelector('.showArticles').innerHTML = html;
}