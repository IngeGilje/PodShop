// PodShop
class Articles extends Podshop {

  // Articles
  arrayArticles = [];

  // Find selected articleId
  getSelectedorderId(className) {

    let articleId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      articleId = Number(document.querySelector(`.${className}`).value);
      articleId = (articleId === 0)
        ? this.arrayArticles.at(-1)?.articleId ?? 0
        : articleId;
    } else {

      // Get last id in last object in arrayArticles
      articleId = (this.arrayArticles.length > 0)
        ? this.arrayArticles.at(-1)?.articleId ?? 0
        : 0;
    }

    return articleId;
  }

  // Select articleId
  selectArticleId(articleId, className) {

    // Check if articleId exist
    const rowNumberArticles = this.arrayArticles.findIndex(Articles => articles.articleId === articleId);
    if (rowNumberArticles !== -1) {

      document.querySelector(`.select-${className}`).value =
        articleId;
      return true;
    } else {

      return false;
    }
  }

  // Show articles
  showSelectedArticlesNew(className, label, articleId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedArticlesNew -->
    <div 
      class="field"
    >
      <label for="${className}">
        ${label}
      </label>
      <select 
        id="${className}"
        class="${className}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    `;

    // Check if articles array is empty
    if (this.arrayArticles.length > 0) {
      this.arrayArticles.forEach((article) => {

        html += `
        <option 
          value=${article.articleId}
          ${(article.articleId === articleId) ? 'selected' : ''}
        >
          ${article.header.trim()}
        </option>`;
        if (article.articleId === articleId) selectedValue = true;
      });
    } else {

      // No articles
      html += `
      <option 
        value=0 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Artikler
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayArticles.length > 0)) {

      html += `
      <option 
        value=${this.nineNine}
        ${(selectedValue) ? '' : 'selected'} 
      >
        ${selectAll}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayArticles.length > 0)) {
      html += `
      <option 
        value=0
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectNone}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    html += `
      </select >
    </div>
    <!-- end showSelectedArticlesNew -->
    `;

    return html;
  }


  // get Articles
  async loadArticlesTable(podshopId, articleId) {

    // Get Articles
    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          podshopId: podshopId,
          articleId: articleId
        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error loading articles:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestArticleId(podshopId) {
    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestArticleId',
          podshopId: podshopId
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error selecting empty calendars:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestorderId(podshopId) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestArticleId',
          podshopId: podshopId
        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error selecting articles:", error);
    }
  }

  // update article row in articles table
  async updateArticlesTable(articleId, user, userId, header, description, image01, image02, image03, image04, image05, price) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      // POST request
      const response = await fetch(`${serverURL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          articleId: articleId,
          user: user,
          userId: userId,
          price: price,
          header: header,
          description: description,
          image01: image01,
          image02: image02,
          image03: image03,
          image04: image04,
          image05: image05
        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error updating articles:", error);
    }
  }

  // insert article row in articles table
  async insertArticlesTable(podshopId, user, userId, header, description, image01, image02, image03, image04, image05, price) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          podshopId: podshopId,
          user: user,
          price: price,
          userId: userId,
          header: header,
          description: description,
          image01: image01,
          image02: image02,
          image03: image03,
          image04: image04,
          image05: image05

        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error inserting articles:", error);
    }
  }

  // delete article row
  async deleteArticlesTable(articleId, user) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          articleId: articleId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error deleting articles:", error);
    }
  }
}