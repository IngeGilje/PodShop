// PodShop
// Maintenance of article

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objArticles = new Articles('articles');

const enableChanges = (objArticles.securityLevel > 5);
const applicationName = "article";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objArticles.podshopId === 0) || (objArticles.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objArticles.showMenu(objArticles.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      await objUsers.loadUsersTable(objArticles.podshopId);
      await objArticles.loadArticlesTable(objArticles.podshopId);

      let articleId = 0;
      if (objArticles.arrayArticles.length > 0) articleId = objArticles.arrayArticles[0].articleId;

      // Show filter
      showFilter(articleId);

      // Show articles
      showArticle(articleId);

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
      showArticle(articleId);
    };
  });

  // update/insert a articles row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('update')) {

      // Update a articles row
      const articleId = document.querySelector('.filterArticleId').value;
      updateArticlesRow(articleId);
    };
  });

  // Show delete dialog
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('delete')) {

      inputDialog("dialog", "Vil du slette nyhet?");
    };
  });

  // OK to delete a articles row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('okButton')) {

      let articleId = Number(document.querySelector('.filterArticleId').value);
      await deleteItemRow(articleId);
      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // Not OK to delete a articles row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('cancelButton')) {

      //document.querySelector('.showDialog').style.display = "none";
      const dialog = document.querySelector('.dialog');
      dialog.close();
    };
  });

  // insert a new articles row
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('insert')) {

      // Insert new articles row
      resetValues();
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

// Show a article
function showArticle(articleId) {

  // row number articles array
  const rowNumberArticles = objArticles.arrayArticles.findIndex(articles => articles.articleId === articleId);

  let html = startGrid('Artikler');

  // userId
  const userId = objArticles.arrayArticles[rowNumberArticles]?.userId ?? 0;
  html += objUsers.showSelectedUsersNew('userId', 'Bruker', userId, 'Velg Bruker', '', enableChanges);
  html += "<div></div>";

  // image01
  const image01 = objArticles.arrayArticles[rowNumberArticles]?.image01 ?? "";
  html += inputText('image01', "Bilde 1", image01, 255, enableChanges);

   // image02
  const image02 = objArticles.arrayArticles[rowNumberArticles]?.image02 ?? "";
  html += inputText('image02', "Bilde 2", image02, 255, enableChanges);

   // image03
  const image03 = objArticles.arrayArticles[rowNumberArticles]?.image03 ?? "";
  html += inputText('image03', "Bilde 3", image03, 255, enableChanges);

   // image04
  const image04 = objArticles.arrayArticles[rowNumberArticles]?.image04 ?? "";
  html += inputText('image04', "Bilde 4", image04, 255, enableChanges);

 // image05
  const image05 = objArticles.arrayArticles[rowNumberArticles]?.image05 ?? "";
  html += inputText('image05', "Bilde 5", image05, 255, enableChanges);
  html += "<div></div>";

  // price
  let price = objArticles.arrayArticles[rowNumberArticles]?.price ?? 0;
  price = formatNumberToNorAmount(price);
  html += inputText('price', 'Pris', price, 11, enableChanges)
  html += "<div></div>";

  // header
  const header = objArticles.arrayArticles[rowNumberArticles]?.header ?? '';
  html += inputGridWideText('header', "Overskrift", header, 255, 1);

  // description
  const description = objArticles.arrayArticles[rowNumberArticles]?.description ?? '';
  html += inputGridWideText('description', "Innhold", description, 5120, 10);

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

  document.querySelector('.showArticle').innerHTML = html;
}

// Update a articles row
async function updateArticlesRow(articleId) {

  if (articleId === '') articleId = -1
  articleId = Number(articleId);
  const validArticleId = validateIntervalNew('articleId', 'Ugyldig artikkel', articleId, 0, objArticles.nineNine);

  // validate userId  
  const userId = Number(document.querySelector('.userId').value);
  const validUserId = validateIntervalNew('userId', 'Ugyldig Bruker', userId, 1, objArticles.nineNine);

  // validate price
  const price = formatNorAmountToNumber(document.querySelector('.price').value);
  const validPrice = validateIntervalNew('userId', 'Ugyldig Bruker', userId, 0, objArticles.nineNine);

  // validate image01
  let image01 = document.querySelector('.image01').value;
  const validImage01 = validateText('image01', 'Ugyldig Bilde', image01, 0, 45);

   // validate image02
  let image02 = document.querySelector('.image02').value;
  const validImage02 = validateText('image02', 'Ugyldig Bilde', image02, 0, 45);

   // validate image03
  let image03 = document.querySelector('.image03').value;
  const validImage03 = validateText('image03', 'Ugyldig Bilde', image03, 0, 45);

   // validate image04
  let image04 = document.querySelector('.image04').value;
  const validImage04 = validateText('image04', 'Ugyldig Bilde', image04, 0, 45);

   // validate image05
  let image05 = document.querySelector('.image05').value;
  const validImage05 = validateText('image05', 'Ugyldig Bilde', image05, 0, 45);

  // description
  let description = document.querySelector('.description').value.trim();
  const validContent = validateText('description', 'Ugyldig innhold', description, 3, 512);

  // validate header
  const header = document.querySelector('.header').value.trim();
  const validHeader = validateText('header', 'Ugyldig Overskrift', header, 3, 45);

  if (validHeader && validUserId && validContent && validPrice
    && validImage01 && validImage02 && validImage03 && validImage04 && validImage05 ) {

    document.querySelector('.showMessage').style.display = "none";

    // Check if the articles row exist
    const rowNumberArticles = objArticles.arrayArticles.findIndex(articles => articles.articleId === articleId);
    if (rowNumberArticles !== -1) {

      // update the articles row
      await objArticles.updateArticlesTable(articleId, objArticles.user, userId, header, description, image01, image02,image03,image04,image05, price);
    } else {

      // Insert a articles row
      await objArticles.insertArticlesTable(objArticles.podshopId, objArticles.user, userId, header, description, image01, image02,image03,image04,image05, price);
      await objArticles.getHighestArticleId(objArticles.podshopId);
      articleId = objArticles.arrayArticles.at(-1)?.articleId ?? 0;
    }

    await objArticles.loadArticlesTable(objArticles.podshopId);

    removeMessage();

    if (enableChanges) {
      disableButton('delete', false);
    }

    // Show filter
    showFilter(articleId);

    // Show articles
    showArticle(articleId);
  }
}

// Reset all values for articles
function resetValues() {

  // Filter
  document.querySelector('.filterArticleId').value = '';

  // userId
  document.querySelector('.userId').value = '';

  // image01
  document.querySelector('.image01').value = '';

    // image02
  document.querySelector('.image02').value = '';

    // image03
  document.querySelector('.image03').value = '';

    // image04
  document.querySelector('.image04').value = '';

    // image05
  document.querySelector('.image05').value = '';

  // price
  document.querySelector('.price').value = '';

  // header
  document.querySelector('.header').value = '';

  //  description
  document.querySelector('.description').value = '';

  document.querySelector('.filterArticleId').disabled = true;

  // Buttons
  if (enableChanges) {

    disableButton('delete', true);
  }
}

// Delete a articles row
async function deleteItemRow(articleId) {

  // Check if articles row exist
  rowNumberArticles = objArticles.arrayArticles.findIndex(articles => articles.articleId === articleId);
  if (rowNumberArticles !== -1) {

    // delete articles row
    await objArticles.deleteArticlesTable(articleId, objArticles.user);
    await objArticles.getHighestItemsId(objArticles.podshopId);

    // Check for empty array
    articleId = 0;
    if (objArticles.arrayArticles.length > 0) articleId = objArticles.arrayArticles[0].articleId;
  }

  await objArticles.loadArticlesTable(objArticles.podshopId);

  // Show filter
  showFilter(articleId);

  // Show articles
  showArticle(articleId);
}
