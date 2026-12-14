// PodShop
class Orders extends PodShop {

  // Orders
  arrayOrders = [];

  // Find selected orderId
  getSelectedorderId(className) {

    let orderId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      orderId = Number(document.querySelector(`.${className}`).value);
      orderId = (orderId === 0)
        ? this.arrayOrders.at(-1)?.orderId ?? 0
        : orderId;
    } else {

      // Get last id in last object in arrayOrders
      orderId = (this.arrayOrders.length > 0)
        ? this.arrayOrders.at(-1)?.orderId ?? 0
        : 0;
    }

    return orderId;
  }

  // Select orderId
  selectOrderId(orderId, className) {

    // Check if orderId exist
    const rowNumberOrders = this.arrayOrders.findIndex(Orders => orders.orderId === orderId);
    if (rowNumberOrders !== -1) {

      document.querySelector(`.select-${className}`).value =
        orderId;
      return true;
    } else {

      return false;
    }
  }

  // Show orders
  showSelectedOrdersNew(className, label, orderId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedOrdersNew -->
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

    // Check if orders array is empty
    if (this.arrayOrders.length > 0) {
      this.arrayOrders.forEach((order) => {

        html += `
        <option 
          value=${order.orderId}
          ${(order.orderId === orderId) ? 'selected' : ''}
        >
          ${order.header.trim()}
        </option>`;
        if (order.orderId === orderId) selectedValue = true;
      });
    } else {

      // No orders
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
    if (selectAll && (this.arrayOrders.length > 0)) {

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
    if (selectNone && (this.arrayOrders.length > 0)) {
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
    <!-- end showSelectedOrdersNew -->
    `;

    return html;
  }


  // get Orders
  async loadOrdersTable(podshopId, orderId) {

    // Get Orders
    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {
      // POST request
      const response = await fetch(`${serverURL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          podshopId: podshopId,
          orderId: orderId
        })
      });
      if (!response.ok) throw new Error("Network error (orders)");
      this.arrayOrders = await response.json();
    } catch (error) {
      console.log("Error loading orders:", error);
    }
  }

  // Get the highest ID in the table
  async getHighesOrderId(podshopId) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

            const response = await fetch(`${serverURL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestOrderId',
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

            const response = await fetch(`${serverURL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestOrderId',
          podshopId: podshopId
        })
      });
      if (!response.ok) throw new Error("Network error (orders)");
      this.arrayOrders = await response.json();
    } catch (error) {
      console.log("Error selecting orders:", error);
    }
  }

  // update order row in orders table
  async updateOrdersTable(orderId, user, userId, header, description, image, price) {

 const serverURL = this.serverStatus === 1
    ? "/podshop/api"
    : "http://localhost:3001";

    try {

      // POST request
            const response = await fetch(`${serverURL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          orderId: orderId,
          user: user,
          userId: userId,
          price: price,
          header: header,
          description: description,
          image: image
        })
      });
      if (!response.ok) throw new Error("Network error (orders)");
      this.arrayOrders = await response.json();
    } catch (error) {
      console.log("Error updating orders:", error);
    }
  }

  // insert order row in orders table
  async insertOrdersTable(podshopId, user, userId, header, description, image, price) {
    
 const serverURL = this.serverStatus === 1
    ? "/podshop/api"
    : "http://localhost:3001";

    try {
      // POST request
            const response = await fetch(`${serverURL}/orders`, {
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
          image: image
        })
      });
      if (!response.ok) throw new Error("Network error (orders)");
      this.arrayOrders = await response.json();
    } catch (error) {
      console.log("Error inserting orders:", error);
    }
  }

  // delete order row
  async deleteOrdersTable(orderId, user) {

 const serverURL = this.serverStatus === 1
    ? "/podshop/api"
    : "http://localhost:3001";

    try {
      // POST request
            const response = await fetch(`${serverURL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          orderId: orderId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (orders)");
      this.arrayOrders = await response.json();
    } catch (error) {
      console.log("Error deleting orders:", error);
    }
  }
}