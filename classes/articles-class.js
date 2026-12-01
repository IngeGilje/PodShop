// PodShop
class Articles extends PodShop {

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
    const rowNumberArticles = this.arrayArticles.findIndex(Articles=> articles.articleId === articleId);
    if (rowNumberArticles !== -1) {

      document.querySelector(`.select-${className}`).value =
        articleId;
      return true;
    } else {

      return false;
    }
  }

  // Show selected articles
  showSelectedArticles(className, style, articleId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <td
      class="one-line left"
    >
      <select 
        class="${className} center"
        ${(style) ? `style="${style}"` : ""}
        ${(enableChanges) ? '' : 'disabled'}
      >`;

    // Check if arrayArticles is empty
    if (this.arrayArticles.length > 0) {
      this.arrayArticles.forEach((articles) => {

        html += `
        <option 
          value=${articles.articleId}
          ${(articles.articleId === articleId) ? 'selected' : ''}
        >
          ${articles.header.slice(0,15)}
        </option>`;
        if (articles.articleId === articleId) selectedValue = true;
      });
    } else {

      html += `
      <option value="0" 
        selected
      >
        Ingen artikler
      </option>`;
      selectedValue = true;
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
    </td>`;

    return html;
  }

  // Show articles
  showSelectedArticlesNew(className, articleId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedArticlesNew -->
    <select 
      class="${className}"
      ${(enableChanges) ? '' : 'readonly'}
    >`;

    // Check if arrayArticles is empty
    if (this.arrayArticles.length > 0) {
      this.arrayArticles.forEach((articles) => {

        html += `
        <option 
          value=${articles.articleId}
          ${(articles.articleId === articleId) ? 'selected' : ''}
        >
          ${articles.header.trim()}
        </option>`;
        if (articles.articleId === articleId) selectedValue = true;
      });
    } else {

      // No articles
      html += `
      <option 
        value="0" 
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
    </select>
    <!-- end showSelectedArticlesNew -->
    `;

    return html;
  }
  
  // get Articles
  async loadArticlesTable(podShopId, articleId) {

    // Get Articles
    const URL = (this.serverStatus === 1)
      ? '/api/articles'
      : 'http://localhost:3001/articles';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          podShopId: podShopId,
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
  async getHighestorderId(podShopId) {
    const URL = (this.serverStatus === 1)
      ? '/api/articles'
      : 'http://localhost:3001/articles';
    try {

       const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestArticleId',
          podShopId: podShopId
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error selecting empty calendars:", error);
    }
  }
  
  // Get the highest ID in the table
  async getHighestorderId(podShopId) {
    const URL = (this.serverStatus === 1)
      ? '/api/articles'
      : 'http://localhost:3001/articles';
    try {

       const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestArticleId',
          podShopId: podShopId
        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error selecting articles:", error);
    }
  }

  // update article row in articles table
  async updateArticlesTable(articleId, user, userId, header, description, image) {

    const URL = (this.serverStatus === 1)
      ? '/api/articles'
      : 'http://localhost:3001/articles';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          articleId: articleId,
          user: user,
          userId: userId,
          header: header,
          description: description,
          image: image
        })
      });
      if (!response.ok) throw new Error("Network error (articles)");
      this.arrayArticles = await response.json();
    } catch (error) {
      console.log("Error updating articles:", error);
    }
  }

  // insert article row in articles table
  async insertArticlesTable(podShopId, user, userId, header, description, image) {
    const URL = (this.serverStatus === 1)
      ? '/api/articles'
      : 'http://localhost:3001/articles';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          podShopId: podShopId,
          user: user,
          date: date,
          userId: userId,
          header: header,
          description: description,
          image: image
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

    const URL = (this.serverStatus === 1) 
    ? '/api/articles' 
    : 'http://localhost:3001/articles';
    try {
      // POST request
       const response = await fetch(URL, {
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