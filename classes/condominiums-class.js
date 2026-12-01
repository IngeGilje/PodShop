
class Condominiums extends PodShop {

  // Condominiums informations
  arrayCondominiums = Array;

  // Find selected condominium id
  getSelectedpodShopId(columnName) {

    let podShopId = 0;

    // Check if HTML class exist
    const className = `select-${this.applicationName}-${columnName}`;
    if (isClassDefined(className)) {

      podShopId = Number(document.querySelector(`.${className}`).value);
      podShopId = (podShopId === 0)
        ? this.arrayCondominiums.at(-1)?.podShopId ?? 0
        : podShopId;
    } else {

      // Get last id in last object in condominium array
      podShopId = this.arrayCondominiums.at(-1)?.podShopId ?? 0;
    }

    return podShopId;
  }

  // Show condominiums table with alternative select options
  async loadCondominiumsTable() {

    const URL = (this.serverStatus === 1)
      ? '/api/condominiums'
      : 'http://localhost:3001/condominiums';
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
      if (!response.ok) throw new Error("Network error (condominiums)");
      this.arrayCondominiums = await response.json();
    } catch (error) {
      console.log("Error loading condominiums:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestpodShopId(podShopId) {
    const URL = (this.serverStatus === 1)
      ? '/api/condominiums'
      : 'http://localhost:3001/condominiums';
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
      if (!response.ok) throw new Error("Network error (condominiums)");
      this.arrayCondominiums = await response.json();
    } catch (error) {
      console.log("Error selecting condominiums:", error);
    }
  }

  // update condominium row in condominiums table
  async updateCondominiumsTable(user, podShopId, name, street, address2,
    postalCode, city, phone, email, incomeRemoteHeatingAccountId,
    paymentRemoteHeatingAccountId, commonCostAccountId,
    organizationNumber, importPath, fromMonth, toMonth) {

    const URL = (this.serverStatus === 1)
      ? '/api/condominiums'
      : 'http://localhost:3001/condominiums';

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
          email: email,
          incomeRemoteHeatingAccountId: incomeRemoteHeatingAccountId,
          paymentRemoteHeatingAccountId: paymentRemoteHeatingAccountId,
          commonCostAccountId: commonCostAccountId,
          organizationNumber: organizationNumber,
          importPath: importPath,
          fromMonth: fromMonth,
          toMonth: toMonth
        })
      });
      if (!response.ok) throw new Error("Network error (condominiums)");
      this.arrayCondominiums = await response.json();
    } catch (error) {
      console.log("Error updating condominiums:", error);
    }
  }

  // insert condominium row in users table
  async insertCondominiumsTable(user, name, street, address2, postalCode, city, phone, email, incomeRemoteHeatingAccountId, paymentRemoteHeatingAccountId,
    commonCostAccountId, organizationNumber, importPath,
    fromMonth, toMonth) {

    const URL = (this.serverStatus === 1) ? '/api/condominiums' : 'http://localhost:3001/condominiums';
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
          email: email,
          incomeRemoteHeatingAccountId: incomeRemoteHeatingAccountId,
          paymentRemoteHeatingAccountId: paymentRemoteHeatingAccountId,
          commonCostAccountId: commonCostAccountId,
          organizationNumber: organizationNumber,
          importPath: importPath,
          fromMonth: toMonth,
          toMonth: toMonth
        })
      });
      if (!response.ok) throw new Error("Network error (condominiums)");
      this.arrayCondominiums = await response.json();
    } catch (error) {
      console.log("Error inserting condominiums:", error);
    }
  }
  // delete condominium row
  async deleteCondominiumsTable(podShopId, user) {

    const URL = (this.serverStatus === 1) ? '/api/condominiums' : 'http://localhost:3001/condominiums';
    try {

      // POST request
      //const response = await fetch(`${URL}:3000/condominiums?action=delete&podShopId=${podShopId}&user=${user}`);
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
      if (!response.ok) throw new Error("Network error (condominiums)");
      this.arrayCondominiums = await response.json();
    } catch (error) {
      console.log("Error deleteing condominiums:", error);
    }
  }

  // Show all selected condominiums
  showSelectedCondominiums(className, style, podShopId, selectNone, selectAll, enableChanges) {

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

    // Check if condominium array is empty
    if (Number(this.arrayCondominiums.length) > 0) {
      this.arrayCondominiums.forEach((condominium) => {

        html += `
        <option 
          value=${condominium.podShopId}
          ${(condominium.podShopId === podShopId) ? 'selected' : ''}
        >
          ${condominium.name}
        </option>`;
        if (condominium.podShopId === podShopId) selectedValue = true;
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
    if (selectAll && (this.arrayCondominiums.length > 0)) {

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
    if (selectNone && (this.arrayCondominiums.length > 1)) {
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

  // Show condominiums
  showSelectedCondominiumsNew(className, label, podShopId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedCondominiumsNew -->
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

    // Check if condominiums array is empty
    if (this.arrayCondominiums.length > 0) {
      this.arrayCondominiums.forEach((condominium) => {

        html += `
        <option 
          value=${condominium.podShopId}
          ${(condominium.podShopId === podShopId) ? 'selected' : ''}
        >
          ${condominium.name.trim()}
        </option>`;
        if (condominium.podShopId === podShopId) selectedValue = true;
      });
    } else {

      // No condominiums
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
    if (selectAll && (this.arrayCondominiums.length > 0)) {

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
    if (selectNone && (this.arrayCondominiums.length > 0)) {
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
    <!-- end showSelectedCondominiumsNew -->
    `;

    return html;
  }
}

