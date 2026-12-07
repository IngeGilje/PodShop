
class podShops extends PodShop {

  // podShops informations
  arrayPodshops = Array;

  // Find selected podShop id
  getSelectedPodShopId(columnName) {

    let podShopId = 0;

    // Check if HTML class exist
    const className = `select-${this.applicationName}-${columnName}`;
    if (isClassDefined(className)) {

      podShopId = Number(document.querySelector(`.${className}`).value);
      podShopId = (podShopId === 0)
        ? this.arrayPodshops.at(-1)?.podShopId ?? 0
        : podShopId;
    } else {

      // Get last id in last object in podShop array
      podShopId = this.arrayPodshops.at(-1)?.podShopId ?? 0;
    }

    return podShopId;
  }

  // Show podshops table with alternative select options
  async loadPodshopsTable() {

    const URL = (this.serverStatus === 1)
      ? '/api/podshops'
      : 'http://localhost:3001/podshops';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select'
        })
      });
      if (!response.ok) throw new Error("Network error (podshops)");
      this.arrayPodshops = await response.json();
    } catch (error) {
      console.log("Error loading podshops:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestpodShopId(podShopId) {
    const URL = (this.serverStatus === 1)
      ? '/api/podshops'
      : 'http://localhost:3001/podshops';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestpodShopId',
          podShopId: podShopId
        })
      });
      if (!response.ok) throw new Error("Network error (podshops)");
      this.arrayPodshops = await response.json();
    } catch (error) {
      console.log("Error selecting podshops:", error);
    }
  }

  // update podshops row in podshops table
  async updatePodshopsTable(user, podShopId, name, street, address2,
    postalCode, city, phone, email) {

    const URL = (this.serverStatus === 1)
      ? '/api/podshops'
      : 'http://localhost:3001/podshops';

    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          user: user,
          podShopId: podShopId,
          name: name,
          street: street,
          address2: address2,
          postalCode: postalCode,
          city: city,
          phone: phone,
          email: email
        })
      });
      if (!response.ok) throw new Error("Network error (podshops)");
      this.arrayPodshops = await response.json();
    } catch (error) {
      console.log("Error updating podshops:", error);
    }
  }

  // insert podshops row in users table
  async insertPodshopsTable(user, name, street, address2, postalCode, city, phone, email) {

    const URL = (this.serverStatus === 1) ? '/api/podshops' : 'http://localhost:3001/podshops';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          user: user,
          name: name,
          street: street,
          address2: address2,
          postalCode: postalCode,
          city: city,
          phone: phone,
          email: email
        })
      });
      if (!response.ok) throw new Error("Network error (podshops)");
      this.arrayPodshops = await response.json();
    } catch (error) {
      console.log("Error inserting podshops:", error);
    }
  }
  // delete podshops row
  async deletePodshopsTable(podShopId, user) {

    const URL = (this.serverStatus === 1) ? '/api/podshops' : 'http://localhost:3001/podshops';
    try {

      // POST request
      //const response = await fetch(`${URL}:3000/podshops?action=delete&podShopId=${podShopId}&user=${user}`);
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          podShopId: podShopId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (podshops)");
      this.arrayPodshops = await response.json();
    } catch (error) {
      console.log("Error deleteing podshops:", error);
    }
  }

  // Show all selected podshops rows
  showSelectedPodshops(className, style, podShopId, selectNone, selectAll, enableChanges) {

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

    // Check if podShop array is empty
    if (Number(this.arrayPodshops.length) > 0) {
      this.arrayPodshops.forEach((podShop) => {

        html += `
        <option 
          value=${podShop.podShopId}
          ${(podShop.podShopId === podShopId) ? 'selected' : ''}
        >
          ${podShop.name}
        </option>`;
        if (podShop.podShopId === podShopId) selectedValue = true;
      });
    } else {

      html += `
      <option value="0" 
        selected
      >
        Ingen sameier
      </option>`;
      selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayPodshops.length > 0)) {

      html += `
      <option 
        value=${this.nineNine}
        ${(selectAll) ? '' : 'selected'}
      >
        ${selectAll}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayPodshops.length > 1)) {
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

  // Show podshops
  showSelectedPodshopsNew(className, label, podShopId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedPodshopsNew -->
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

    // Check if podshops array is empty
    if (this.arrayPodshops.length > 0) {
      this.arrayPodshops.forEach((podShop) => {

        html += `
        <option 
          value=${podShop.podShopId}
          ${(podShop.podShopId === podShopId) ? 'selected' : ''}
        >
          ${podShop.name.trim()}
        </option>`;
        if (podShop.podShopId === podShopId) selectedValue = true;
      });
    } else {

      // No podshops
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Sameier
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayPodshops.length > 0)) {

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
    if (selectNone && (this.arrayPodshops.length > 0)) {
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
    <!-- end showSelectedPodshopsNew -->
    `;

    return html;
  }
}

