class Shop extends Podshop {

  showHeader() {

    return `
  <!-- start showHeader -->
  <header class="shop-header">
    <div class="shop-nav">
      <span class="shop-logo">PodShop.</span>
      <span class="shop-count"><i class="bi bi-bag" aria-hidden="true"></i> <output id="itemCount">0</output>
        selected</span>
    </div>
  </header>
  <main class="page">
    <section class="intro" aria-labelledby="heading">
      <span class="eyebrow">Podbike FRIKAR</span>
      <h1 id="heading">Explore our products.</h1>
      <p>Select your products and choose the quantity.</p>
    </section>
    <form id="productForm">
      <div class="grid grid-form">
    <!-- end showHeader -->
  `;
  }

  showProduct(article, image, header, description, price) {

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
        class="product"
      >
        <div 
          class="photo"
        >
          <img 
            src="${imageUrl}"
            alt="Podbike FRIKAR" 
            onerror="this.parentElement.textContent='Bilde er ikke tilgjengelig';"
          >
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
                    class="price${article}"
                  >
                    ${price}
                  </output>
                </strong>
              </div>
                <div 
                  class="quantity-control"
                >
                  <label
                    for="quantity${article}"
                  >
                    Quantity
                  </label>
                  <div class="stepper">
                    <button
                      class="minus${article}"
                      type="button"
                      data-step="-1"
                      aria-label="Decrease quantity: Customer Service"
                    >
                      −
                    </button>
                    <input 
                      class="quantity${article} number"
                      id="quantity${article}"
                      type="number"
                      min="0"
                      max="25"
                      step="1"
                      value="0"
                    >
                    <button 
                      class="plus${article}"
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
      <section class="summary" aria-label="Selection summary">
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
}
