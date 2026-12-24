// Shop

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objArticles = new Articles('articles');
const objOrders = new Orders('orders');
const objOrderlines = new Orderlines('orderlines');
const objShop = new Shop('shop');

const enableChanges = (objShop.securityLevel > 5);
const applicationName = "article";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    await objUsers.loadUsersTable(objShop.podshopId);

    // Check for valid user
    if ((objShop.podshopId === 0) || (objShop.user === null)) {

      // get userId
      const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.eMail.toLowerCase() === "guest@guest.guest");
      if (rowNumberUser !== -1) {

        objShop.podshopId = objUsers.arrayUsers[rowNumberUser].podshopId;
        objShop.user = objUsers.arrayUsers[rowNumberUser].eMail;
        objShop.securityLevel = objUsers.arrayUsers[rowNumberUser].securityLevel;
      }
    }

    /*
    // Validate LogIn
    if ((objArticles.podshopId === 0) || (objArticles.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/podshop/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {
    */

    await objArticles.loadArticlesTable(objShop.podshopId);

    let articleId = 0;
    if (objArticles.arrayArticles.length > 0) articleId = objArticles.arrayArticles[0].articleId;

    // Show filter
    showFilter(articleId);

    // Show shop
    showArticles();

    // Events
    events();

    //}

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
      showArticles();
    };
  });

  // show next image
  document.addEventListener('click', async (event) => {

    const button = event.target.closest('.gallery-next');
    if (!button) return;

    // Find the class containing the articleId
    const className = [...button.classList].find(
      cls => /^gallery-next\d+$/.test(cls)
    );
    if (!className) return;

    // Extract articleId
    const articleId = Number(
      className.replace('gallery-next', '')
    );

    // get image
    const rowNumberArticles = objArticles.arrayArticles.findIndex(article => article.articleId === articleId);
    if (rowNumberArticles !== -1) {

      let imageNumber = Number(document.querySelector(`.imageNumber${articleId}`).textContent.trim());
      let image = "";
      imageNumber++;
      if (imageNumber > 5) imageNumber = 1;
      if (imageNumber === 1) image = objArticles.arrayArticles[rowNumberArticles].image01;
      if (imageNumber === 2) image = objArticles.arrayArticles[rowNumberArticles].image02;
      if (imageNumber === 3) image = objArticles.arrayArticles[rowNumberArticles].image03;
      if (imageNumber === 4) image = objArticles.arrayArticles[rowNumberArticles].image04;
      if (imageNumber === 5) image = objArticles.arrayArticles[rowNumberArticles].image05;

      if (image === "") {
        image = objArticles.arrayArticles[rowNumberArticles].image01;
        imageNumber = 1;
      }
      document.querySelector(`.imageNumber${articleId}`).textContent = String(imageNumber);

      let imageUrl = (objArticles.serverStatus === 1)
        ? 'http://ingegilje.no/podshop/'
        : 'http://localhost:8080/';
      imageUrl = `${imageUrl}images/${image}`;
      document.querySelector(`.gallery-image${articleId}`).src = imageUrl;
    }
  });

  // show previous image
  document.addEventListener('click', async (event) => {

    const button = event.target.closest('.gallery-prev');
    if (!button) return;

    // Find the class containing the articleId
    const className = [...button.classList].find(
      cls => /^gallery-prev\d+$/.test(cls)
    );
    if (!className) return;

    // Extract articleId
    const articleId = Number(
      className.replace('gallery-prev', '')
    );

    // get image
    const rowNumberArticles = objArticles.arrayArticles.findIndex(article => article.articleId === articleId);
    if (rowNumberArticles !== -1) {

      let imageNumber = Number(document.querySelector(`.imageNumber${articleId}`).textContent.trim());
      let image = "";
      imageNumber--;
      if (imageNumber < 0) imageNumber = 1;
      if (imageNumber === 1) image = objArticles.arrayArticles[rowNumberArticles].image01;
      if (imageNumber === 2) image = objArticles.arrayArticles[rowNumberArticles].image02;
      if (imageNumber === 3) image = objArticles.arrayArticles[rowNumberArticles].image03;
      if (imageNumber === 4) image = objArticles.arrayArticles[rowNumberArticles].image04;
      if (imageNumber === 5) image = objArticles.arrayArticles[rowNumberArticles].image05;

      if (image === "") {
        image = objArticles.arrayArticles[rowNumberArticles].image01;
        imageNumber = 1;
      }
      document.querySelector(`.imageNumber${articleId}`).textContent = String(imageNumber);

      let imageUrl = (objArticles.serverStatus === 1)
        ? 'http://ingegilje.no/podshop/'
        : 'http://localhost:8080/';
      imageUrl = `${imageUrl}images/${image}`;
      document.querySelector(`.gallery-image${articleId}`).src = imageUrl;
    }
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

      // number articles selected
      let selectedArticles = Number(document.querySelector('.selectedArticles').textContent.trim());
      selectedArticles++;
      document.querySelector('.selectedArticles').textContent = String(selectedArticles);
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

        // number articles selected
        let selectedArticles = Number(document.querySelector('.selectedArticles').textContent.trim());
        selectedArticles--;
        if (selectedArticles < 0) selectedArticles = 0;
        document.querySelector('.selectedArticles').textContent = String(selectedArticles);
      }
    };
  });

  // start order
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('shoppingCart')
      || event.target.classList.contains('bi-bag')) {

      // number articles selected
      const selectedArticles = Number(document.querySelector('.selectedArticles').textContent.trim());
      if (selectedArticles > 0) {

        // Create order
        await createOrder();

        // maintain order
        let url = (objArticles.serverStatus === 1)
          ? 'http://ingegilje.no/podshop/'
          : 'http://localhost:8080/';
        url = `${url}order.html`;
        window.location.href = url;
      }
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objArticles.serverStatus === 1)
        ? 'http://ingegilje.no/podshop/'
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
  html += objArticles.showSelectedArticles(className, '', articleId, 'Velg Artikkel', '', enableChanges);

  // End filter
  html += endBoxFilter();
  document.querySelector(".showFilter").innerHTML = html;
}

// Show shop
function showArticles() {

  html = objShop.showHeader();

  // articles array
  objArticles.arrayArticles.forEach((article) => {

    const numberOfAricles = objShop.getNumberOfArticles(article.articleId);

    const price = formatNumberToNorAmount(article.price);
    html += objShop.showProduct(article.articleId, article.image01, article.header, article.description, price, numberOfAricles);

  });

  html += objShop.showSelection();

  html += objShop.showFooter();
  document.querySelector('.showArticles').innerHTML = html;
}

// Create order
async function createOrder() {

  // Insert a orders row
  await objOrders.insertOrdersTable(objShop.podshopId, objShop.user, "", "", "", "", "", "", "", "",'N');
  await objOrders.getHighestOrderId(objShop.podshopId);
  const orderId = objOrders.arrayOrders.at(-1)?.orderId ?? 0;
  await objOrders.loadOrdersTable(objShop.podshopId);

  // Insert article lines
  objArticles.arrayArticles.forEach(async (article) => {

    // quantity
    const quantity = Number(document.querySelector(`.quantity${article.articleId}`).value);
    if (quantity > 0) {

      // Insert a orderlines row
      let price = document.querySelector(`.price${article.articleId}`).textContent.trim();
      price = formatNorAmountToNumber(price);
      await objOrderlines.insertOrderlinesTable(objShop.podshopId, objShop.user, orderId, article.articleId, quantity, price);
    }
  });
}
