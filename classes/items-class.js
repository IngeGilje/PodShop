// PodShop
class Items extends PodShop {

  // Items
  arrayItems;

  // Find selected itemId
  getSelectedorderId(className) {

    let itemId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      itemId = Number(document.querySelector(`.${className}`).value);
      itemId = (itemId === 0) 
      ? this.arrayItems.at(-1)?.itemId ?? 0 
      : itemId;
    } else {

      // Get last id in last object in arrayItems
      itemId = (this.arrayItems.length > 0)
        ? this.arrayItems.at(-1)?.itemId ?? 0
        : 0;
    }

    return itemId;
  }

  // Select itemId
  selectItemId(itemId, className) {

    // Check if itemId exist
    const rowNumberItems = this.arrayItems.findIndex(Items=> items.itemId === itemId);
    if (rowNumberItems !== -1) {

      document.querySelector(`.select-${className}`).value =
        itemId;
      return true;
    } else {

      return false;
    }
  }

  // Show selected items
  showSelectedItems(className, style, itemId, selectNone, selectAll, enableChanges) {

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


    // Check if arrayItems is empty
    if (this.arrayItems.length > 0) {
      this.arrayItems.forEach((items) => {

        html += `
        <option 
          value=${items.itemId}
          ${(items.itemId === itemId) ? 'selected' : ''}
        >
          ${items.heading.slice(0,15)}
        </option>`;
        if (items.itemId === itemId) selectedValue = true;
      });
    } else {

      html += `
      <option value="0" 
        selected
      >
        Ingen varer
      </option>`;
      selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayItems.length > 0)) {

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
    if (selectNone && (this.arrayItems.length > 0)) {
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

  // Show items
  showSelectedItemsNew(className, itemId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedItemsNew -->
    <select 
      class="${className}"
      ${(enableChanges) ? '' : 'readonly'}
    >`;

    // Check if arrayItems is empty
    if (this.arrayItems.length > 0) {
      this.arrayItems.forEach((items) => {

        html += `
        <option 
          value=${items.itemId}
          ${(items.itemId === itemId) ? 'selected' : ''}
        >
          ${items.heading.trim()}
        </option>`;
        if (items.itemId === itemId) selectedValue = true;
      });
    } else {

      // No items
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Varer
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayItems.length > 0)) {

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
    if (selectNone && (this.arrayItems.length > 0)) {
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
    <!-- end showSelectedItemsNew -->
    `;

    return html;
  }
  
  // get Items
  async loadItemsTable(condominiumId, itemId) {

    // Get Items
    const URL = (this.serverStatus === 1)
      ? '/api/items'
      : 'http://localhost:3001/items';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          condominiumId: condominiumId,
          itemId: itemId
        })
      });
      if (!response.ok) throw new Error("Network error (items)");
      this.arrayItems = await response.json();
    } catch (error) {
      console.log("Error loading items:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestorderId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/items'
      : 'http://localhost:3001/items';
    try {

       const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestItemId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (emptycalendars)");
      this.arrayEmptyCalendars = await response.json();
    } catch (error) {
      console.log("Error selecting empty calendars:", error);
    }
  }
  
  // Get the highest ID in the table
  async getHighestorderId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/items'
      : 'http://localhost:3001/items';
    try {

       const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestItemId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (items)");
      this.arrayItems = await response.json();
    } catch (error) {
      console.log("Error selecting items:", error);
    }
  }

  // update item row in items table
  async updateItemsTable(itemId, user, date, userId, heading, description, imageFile) {

    const URL = (this.serverStatus === 1)
      ? '/api/items'
      : 'http://localhost:3001/items';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          itemId: itemId,
          user: user,
          date: date,
          userId: userId,
          heading: heading,
          description: description,
          imageFile: imageFile
        })
      });
      if (!response.ok) throw new Error("Network error (items)");
      this.arrayItems = await response.json();
    } catch (error) {
      console.log("Error updating items:", error);
    }
  }

  // insert item row in items table
  async insertItemsTable(condominiumId, user, date, userId, heading, description, imageFile) {
    const URL = (this.serverStatus === 1)
      ? '/api/items'
      : 'http://localhost:3001/items';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          condominiumId: condominiumId,
          user: user,
          date: date,
          userId: userId,
          heading: heading,
          description: description,
          imageFile: imageFile
        })
      });
      if (!response.ok) throw new Error("Network error (items)");
      this.arrayItems = await response.json();
    } catch (error) {
      console.log("Error inserting items:", error);
    }
  }

  // delete item row
  async deleteItemsTable(itemId, user) {

    const URL = (this.serverStatus === 1) 
    ? '/api/items' 
    : 'http://localhost:3001/items';
    try {
      // POST request
       const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          itemId: itemId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (items)");
      this.arrayItems = await response.json();
    } catch (error) {
      console.log("Error deleting items:", error);
    }
  }
}