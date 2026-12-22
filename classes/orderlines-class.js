// PodShop
class Orderlines extends Podshop {

  // Orderlines
  arrayOrderlines = [];

  // Find selected orderlineId
  getSelectedOrderlineId(className) {

    let orderlineId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      orderlineId = Number(document.querySelector(`.${className}`).value);
      orderlineId = (orderlineId === 0)
        ? this.arrayOrderlines.at(-1)?.orderlineId ?? 0
        : orderlineId;
    } else {

      // Get last id in last object in arrayOrderlines
      orderlineId = (this.arrayOrderlines.length > 0)
        ? this.arrayOrderlines.at(-1)?.orderlineId ?? 0
        : 0;
    }

    return orderlineId;
  }

  // Select orderlineId
  selectOrderlineId(orderlineId, className) {

    // Check if orderlineId exist
    const rowNumberOrderlines = this.arrayOrderlines.findIndex(Orderlines => orderlines.orderlineId === orderlineId);
    if (rowNumberOrderlines !== -1) {

      document.querySelector(`.select-${className}`).value =
        orderlineId;
      return true;
    } else {

      return false;
    }
  }

  // Show orderlines
  showSelectedOrderlines(className, label, orderlineId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedOrderlines -->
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

    // Check if orderlines array is empty
    if (this.arrayOrderlines.length > 0) {
      this.arrayOrderlines.forEach((orderline) => {

        html += `
        <option 
          value=${orderline.orderlineId}
          ${(orderline.orderlineId === orderlineId) ? 'selected' : ''}
        >
          ${orderline.quantity.trim()}
        </option>`;
        if (orderline.orderlineId === orderlineId) selectedValue = true;
      });
    } else {

      // No orderlines
      html += `
      <option 
        value=0 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Ordre
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayOrderlines.length > 0)) {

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
    if (selectNone && (this.arrayOrderlines.length > 0)) {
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
    <!-- end showSelectedOrderlines -->
    `;

    return html;
  }


  // get Orderlines
  async loadOrderlinesTable(podshopId, orderlineId) {

    // Get Orderlines
    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/orderlines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          podshopId: podshopId,
          orderlineId: orderlineId
        })
      });
      if (!response.ok) throw new Error("Network error (orderlines)");
      this.arrayOrderlines = await response.json();
    } catch (error) {
      console.log("Error loading orderlines:", error);
    }
  }

  // Get the highest ID in the table
  async getHighesOrderlineId(podshopId) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/orderlines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestOrderlineId',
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
  async getHighestOrderlineId(podshopId) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/orderlines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestOrderId',
          podshopId: podshopId
        })
      });
      if (!response.ok) throw new Error("Network error (orderlines)");
      this.arrayOrderlines = await response.json();
    } catch (error) {
      console.log("Error selecting orderlines:", error);
    }
  }

  // update orderlines row in orderlines table
  async updateOrderlinesTable(orderlineId, user, orderId, articleId, quantity, price, postCode, city, phone, eMail) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      // POST request
      const response = await fetch(`${serverURL}/orderlines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          orderlineId: orderlineId,
          user: user,
          orderId: orderId,
          articleId: articleId,
          quantity: quantity,
          price: price
        })
      });
      if (!response.ok) throw new Error("Network error (orderlines)");
      this.arrayOrderlines = await response.json();
    } catch (error) {
      console.log("Error updating orderlines:", error);
    }
  }

  // insert orderlines row in orderlines table
  async insertOrderlinesTable(podshopId, user, orderId, articleId, quantity, price) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/orderlines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          podshopId: podshopId,
          user: user,
          orderId: orderId,
          articleId: articleId,
          quantity: quantity,
          price: price
        })
      });
      if (!response.ok) throw new Error("Network error (orderlines)");
      this.arrayOrderlines = await response.json();
    } catch (error) {
      console.log("Error inserting orderlines:", error);
    }
  }

  // delete orderlines row
  async deleteOrderlinesTable(orderlineId, user) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/orderlines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          orderlineId: orderlineId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (orderlines)");
      this.arrayOrderlines = await response.json();
    } catch (error) {
      console.log("Error deleting orderlines:", error);
    }
  }
}