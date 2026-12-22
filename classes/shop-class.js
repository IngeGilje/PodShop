class Shop extends Podshop {

  showHeader() {

    return `
  <!-- start showHeader -->
  <header 
    class="shop-header"
  >
    <div 
      class="shop-nav"
    >
      <span 
        class="shop-logo"
      >
        PodShop.
      </span>
      <span 
        class="shop-count"
      >
        <button
          class="shoppingCart"
        >
          <i
            class="bi bi-bag"
            aria-hidden="true"
          >
          </i>
        </button>
          <output
            id="itemCount"
            class="selectedArticles"
          >
            0
          </output>
          selected
        </span>
    </div>
  </header>
  <main class="page">
    <section 
      class="intro" 
      aria-labelledby="heading"
    >
      <span 
        class="eyebrow"
      >
        Podbike FRIKAR
      </span>
      <h1 
        id="heading"
      >
        Explore our products.
      </h1>
      <p>
        Select your products and choose the quantity.
      </p>
    </section>
    <form id="productForm">
      <div class="grid grid-form">
    <!-- end showHeader -->
  `;
  }

  showProduct(articleId, image, header, description, price, numberOfImages) {

    let imageUrl = (objArticles.serverStatus === 1)
      ? 'http://ingegilje.no/podshop/'
      : 'http://localhost:8080/';
    imageUrl = `${imageUrl}images/${image}`;

    return `
        <!-- start showProduct -->
        <div 
          class="field"
        >
          <article
            class="product${articleId} product"
          >

            <div 
              class="photo image-gallery"
            >
              <img
                class="gallery-image${articleId} gallery-image"
                src="${imageUrl}"
                alt="Product image"
              >

              <button
                type="button"
                class="gallery-prev${articleId} gallery-prev"
                aria-label="Previous image"
              >
                <i 
                  class="bi bi-chevron-left"
                >
                </i>
              </button>

              <button
                type="button"
                class="gallery-next${articleId} gallery-next"
                aria-label="Next image"
              >
                <i 
                  class="bi bi-chevron-right"
                >
                </i>
              </button>

            <div
              class="gallery-counter${articleId} gallery-counter"
              aria-live="polite"
            >
              <span>
                <output 
                  class="imageNumber${articleId}"
                >
                  ${(numberOfImages === 0) ? 0 : 1} 
                </output>
                <output>
                  of ${numberOfImages} 
                </output>
              </span>
          </div>
        </div>

        <div class="details">
          <h2>
            ${header}
          </h2>
          <p 
            class="description"
          >
            ${description}
          </p>
            <div class="purchase">
              <div>
                <span 
                  class="price-label"
                >
                  Price
                </span>
                <strong 
                  class="price"
                >
                  <output 
                    class="price${articleId}"
                  >
                    ${price}
                  </output>
                </strong>
              </div>
              <div 
                class="quantity-control"
              >
                <label
                  for="quantity${articleId}"
                >
                  Quantity
                </label>
              <div class="stepper">
                <button
                  class="minus${articleId}"
                  type="button"
                  data-step="-1"
                  aria-label="Decrease quantity: Customer Service"
                >
                  −
                </button>
                <input 
                  class="quantity${articleId} number"
                  id="quantity${articleId}"
                  type="number"
                  min="0"
                  max="25"
                  step="1"
                  value="0"
                >
                  <button 
                    class="plus${articleId}"
                    type="button"
                    data-step="1"
                    aria-label="Increase quantity: Customer Service"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
      <!-- end showProduct -->
  `;
  }

  showSelection() {

    return `
      <!-- start showSelection -->
      </div>
      <section 
        class="summary" 
        aria-label="Selection summary"
      >
        <div>
          <strong>
            Your selection
          </strong>
          <p>
            Choose quantities to calculate your total.
          </p>
        </div>
        <div>
          <p>
            Total price</p><strong
          >
          <output 
            class="orderTotal"
            id="orderTotal" 
            aria-live="polite"
          >
            0,00
          </output>
          </strong>
        </div>
      </section>

      <!-- end showSelection -->
  `;
  }

  showFooter() {

    return `
      <!-- start footer -->
     </form>
  </main>
  <footer class="shop-footer">PodShop · Podbike FRIKAR</footer>
    <!-- end footer -->
  `;
  }

  // get number of articles
  getNumberOfArticles(articleId) {

    let numberOfImages = 0;

    const rowNumberArticles = objArticles.arrayArticles.findIndex((article) => (article.articleId === articleId));
    if (rowNumberArticles !== -1) {

      for (let imageNumber = 1; imageNumber < 6; imageNumber++) {

        let image = "";
        if (imageNumber === 1) image = objArticles.arrayArticles[rowNumberArticles].image01;
        if (imageNumber === 2) image = objArticles.arrayArticles[rowNumberArticles].image02;
        if (imageNumber === 3) image = objArticles.arrayArticles[rowNumberArticles].image03;
        if (imageNumber === 4) image = objArticles.arrayArticles[rowNumberArticles].image04;
        if (imageNumber === 5) image = objArticles.arrayArticles[rowNumberArticles].image05;

        if (image !== "" && image !== null ) numberOfImages++;
      }
    }
    return numberOfImages;
  }
}