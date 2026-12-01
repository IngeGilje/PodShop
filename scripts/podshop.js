// Podshop

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objArticles = new Articles('articles');

const enableChanges = (objArticles.securityLevel > 5);
const applicationName = "podshop";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Load articles table
    await objArticles.loadArticlesTable(2, objArticles.nineNine);

    // Show first article
    if (objArticles.arrayArticles.length > 0) {
      let articleId = objArticles.arrayArticles[0].articleId;
      showPodshop(articleId);
    }

    // Events
    events();
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for articles
async function events() {

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objArticles.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show podshop
function showPodshop(articleId) {

  let html = `
    <body 
      class="shop-page"
    >`;

  html += `
    <header>
      <div 
        class="top"
      >
        <span class="brand">
          PodShop.
        </span>
        <span 
          class="cart">Shopping bag (
          <span
            id="cartCount">
            0
          </span>
          )
        </span>
      </div>
    </header>
  `;

  // show article
  html += `
    <article 
      class="product"
    >
  `;

  // Photo
  let rowNumberArticles = objArticles.arrayArticles.findIndex(article => article.articleId === articleId);
  const image = objArticles.arrayArticles[rowNumberArticles]?.image ?? "";
  html += `
    <div 
      class="photo"
    >
      <img 
        src="http://localhost:8080/images/${image}?auto=format&amp;fit=crop&amp;w=1200&amp;q=85"
        alt="Over-ear headphones"
        onerror="this.hidden=true;this.parentElement.textContent='Bildet er ikke tilgjengelig';"
      >
    </div>
  `;

  const header = objArticles.arrayArticles[rowNumberArticles]?.header ?? "";
  const description = objArticles.arrayArticles[rowNumberArticles]?.description ?? "";
  let price = objArticles.arrayArticles[rowNumberArticles]?.price ?? "";
  price = formatNumberToNorAmount(price);
  html += `
      <section 
        class="details"
      >
        <span
          class="eyebrow"
        >
        </span>
        <h1>
          ${header}
        </h1>
        <p 
          class="description"
        >
          ${description}
        </p>
        <div 
          class="price" 
          id="price"
        >
        </div>
        <div 
          class="tax"
        >
          Inkludert Moms · ${price}
        </div>
        <div 
          class="quantity"
        >
          <span>
            Quantity
          </span>
          <div 
            class="stepper"
          >
            <button
              id="minus"
              type="button"
              aria-label="Decrease quantity"
            >
              -
            </button>

            <output
              id="qty"
            >
              1
            </output>
            <button
              id="plus"
              type="button"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          </div>
          <p 
            class="total"
          >
            Total: 
            <strong
              id="total"
            >
            </strong>
          </p>
        <div 
          class="actions"
        >
          <button
            class="primary"
            id="add"
            type="button"
          >
            Legg i handlekurv
          </button>
          <a
            class="secondary"
            href="#productInfo"
            >
              Product details
          </a>
          <a 
            class="secondary"
            href="#delivery"
          >
            Delivery&amp; returns
          </a>
        </div>
        <p
          class="status"
          id="status"
          role="status"
        >
        </p>
      </section>
  `;

  html += `
    </article>
  `;

  html += `
    </body>
  `;
  document.querySelector('.podshop').innerHTML = html;
}