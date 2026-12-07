// Shop

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objArticles = new Articles('articles');

const enableChanges = (objArticles.securityLevel > 5);
const applicationName = "article";
const podShopId = 2;

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objArticles.podShopId === 0) || (objArticles.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objArticles.showMenu(objArticles.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      const resident = 'Y';
      await objUsers.loadUsersTable(podShopId, resident, objArticles.nineNine);
      await objArticles.loadArticlesTable(podShopId);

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

  // update sum
  document.addEventListener('click', async (event) => {
    if ([...event.target.classList].some(cls => cls.startsWith('quantity'))) {

      const arrayPrefixes = ['quantity'];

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
      const quantity = Number(document.querySelector(`.quantity${articleId}`).value);

      // Price
      let price = document.querySelector(`.price${articleId}`).textContent.trim();
      price = formatNorAmountToNumber(price) / 100;

      // Sum
      let sum = quantity * price;
      document.querySelector(`.sum${articleId}`).textContent = String(sum).trim();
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

  // Start filter
  let html = startBoxFilter("Artikler");

  // Show articles
  const className = "filterArticleId";
  html += objArticles.showSelectedArticlesNew(className, '', articleId, 'Velg Artikkel', '', enableChanges);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show articles
function podShop() {

  let html = startGrid('Artikler');

  // row number articles array
  objArticles.arrayArticles.forEach((article) => {

    html += startGridArticles();
    const header = article?.header ?? '';
    html += showHeader(header);

    const image = article?.image ?? '';
    html += showImage(image);

    const description = article?.description ?? '';
    html += showDescription(description);

    let price = article?.price ?? '';
    price = formatNumberToNorAmount(price);
    className = `price${article.articleId}`;
    html += showPrice(className, price);

    className = `quantity${article.articleId}`;
    html += inputQuantity(className);

    // Sum
    className = `sum${article.articleId}`;
    html += showSum(className, 0);

    html += endGridArticles();
    html += "<div></div>";
  });

  // Start buttons
  html += startButtons();

  html += inputButton("shoppingcart secondary", "Legg i Handlekurv", "submit");

  // End buttons
  html += endButtons();

  html += endGrid();

  document.querySelector('.showArticles').innerHTML = html;
}