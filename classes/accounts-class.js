// class for accounts
class Accounts extends PodShop {

  // accounts information
  arrayAccounts;

  // Get selected account id
  getSelectedAccountId(className) {

    let accountId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      accountId = Number(document.querySelector(`.${className}`).value);
      accountId = (accountId === 0)
        ? this.arrayAccounts.at(-1)?.accountId ?? 0
        : accountId;
    } else {

      // Get last id in last object in account array
      const accountId = (this.arrayAccounts.length > 0)
        ? this.arrayAccounts.at(-1)?.accountId ?? 0
        : 0;
    }

    return accountId;
  }

  // get account id from bank account and suppliers
  getAccountIdFromBankAccount(bankAccountNumber, payment, text) {

    let accountId = 0;

    // Bank Account <> Condominium Bank Account
    let rowNumberBankAccount = objBankAccounts.arrayBankAccounts.findIndex(bankAccount => bankAccount.bankAccount === bankAccountNumber);
    /*
    if (rowNumberBankAccount !== -1) {

      //accountId = objBankAccounts.arrayBankAccounts[rowNumberBankAccount].accountId;
    }
    */

    // Check user bank account
    const rowNumberUserBankAccount = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.bankAccount === bankAccountNumber);
    if (rowNumberUserBankAccount !== -1) {

      accountId = objUserBankAccounts.arrayUserBankAccounts[rowNumberUserBankAccount].accountId;
    }

    let rowNumberSupplier;
    // get Account Id from supplier amount
    rowNumberSupplier = objSuppliers.arraySuppliers.findIndex(supplier => supplier.bankAccount === bankAccountNumber);
    if (rowNumberSupplier !== -1) {

      accountId = objSuppliers.arraySuppliers[rowNumberSupplier].accountId;

      // get Account Id from supplier amount
      const amount = (objSuppliers.arraySuppliers[rowNumberSupplier].amount)
        ? Number(objSuppliers.arraySuppliers[rowNumberSupplier].amount)
        : 0;
      accountId = (amount === Number(payment))
        ? Number(objSuppliers.arraySuppliers[rowNumberSupplier].amountAccountId)
        : accountId;
    }

    // get Account Id from supplier text
    if (accountId === 0) {

      objSuppliers.arraySuppliers.forEach((supplier) => {

        if (supplier.text === text) {

          accountId = supplier.textAccountId;
        }
      });
    }

    return accountId;
  }

  // Get account name
  getAccountNameById(accountId) {

    accountId = Number(accountId);
    let accountName = '';
    const rowNumberAccount = this.arrayAccounts.findIndex(account => account.accountId === accountId);
    if (rowNumberAccount !== -1) {

      accountName = this.arrayAccounts[rowNumberAccount].name;
    }
    return accountName;
  }

  // show selected accounts
  showSelectedAccounts(className, style, accountId, selectNone, selectAll, enableChanges = false) {

    let selectedValue = false;

    let html = `
    <td
      class="one-line center"
    >
      <select 
        class="${className} center select"
        ${(style) ? `style="${style}"` : ""}
        ${(enableChanges) ? '' : 'disabled'}
      >`;

    // Check if accounts array is empty
    if (this.arrayAccounts.length > 0) {
      this.arrayAccounts.forEach((account) => {

        html += `
        <option 
          value=${account.accountId}
          ${(account.accountId === accountId) ? 'selected' : ''}
        >
          ${account.name}
        </option>`;
        if (account.accountId === accountId) selectedValue = true;
      });
    } else {

      html += `
      <option
        value="0" 
        ${(!selectedValue) ? 'selected' : ''}
      >
        Ingen konti
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayAccounts.length > 0)) {

      html += `
      <option 
        value=${this.nineNine}
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectAll}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayAccounts.length > 0)) {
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

  // Show accounts
  showSelectedAccountsNew(className, label, accountId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedAccountsNew -->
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

    // Check if accounts array is empty
    if (this.arrayAccounts.length > 0) {
      this.arrayAccounts.forEach((account) => {

        html += `
        <option 
          value=${account.accountId}
          ${(account.accountId === accountId) ? 'selected' : ''}
        >
          ${account.name.trim()}
        </option>`;
        if (account.accountId === accountId) selectedValue = true;
      });
    } else {

      // No accounts
      html += `
      <option 
        value=0 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen konti
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayAccounts.length > 0)) {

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
    if (selectNone && (this.arrayAccounts.length > 0)) {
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
    <!-- end showSelectedAccountsNew -->
    `;

    return html;
  }

  // Show accounts
  showLineFilterAccounts(className, label, accountId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;
    /*
    let html = `
    <!-- start showLineFilterAccounts -->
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
    */
    let html = `
      <!-- start showLineFilterAccounts -->
      <div 
        class="filter-field"
      >
        <div
          class="grid"
        >
          <div 
            class="field"
          >
            <label 
              for="${className}"
            >
              ${label}
            </label>
            <select 
              id="${className}"
              class="${className}"
              ${(enableChanges) ? '' : 'readonly'}
            >
    `;

    // Check if accounts array is empty
    if (this.arrayAccounts.length > 0) {
      this.arrayAccounts.forEach((account) => {

        html += `
        <option 
          value=${account.accountId}
          ${(account.accountId === accountId) ? 'selected' : ''}
        >
          ${account.name.trim()}
        </option>`;
        if (account.accountId === accountId) selectedValue = true;
      });
    } else {

      // No accounts
      html += `
      <option 
        value=0 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen konti
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayAccounts.length > 0)) {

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
    if (selectNone && (this.arrayAccounts.length > 0)) {
      html += `
      <option 
        value=0
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectNone}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    /*
    html += `
      </select >
    </div>
    <!-- end showLineFilterAccounts -->
    `;
    */
    html += `
            </select >
          </div>
        </div>
      </div>
      <!-- end showLineFilterAccounts -->
    `;

    return html;
  }

  /*
  // get accounts from accounts table
  async loadAccountsTable(condominiumId, fixedCost) {

    const URL = (this.serverStatus === 1)
      ? '/api/accounts'
      : 'http://localhost:3001/accounts';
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
          fixedCost: fixedCost
        })
      });

      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error loading accounts:", error);
    }
  }
  */

  // get accounts from accounts table
  async loadAccountsTable(condominiumId) {

    const URL = (this.serverStatus === 1)
      ? '/api/accounts'
      : 'http://localhost:3001/accounts';
    try {                                                                                                                                                                                                                                   

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          condominiumId: condominiumId
        })
      });

      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error loading accounts:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestAccountId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/accounts'
      : 'http://localhost:3001/accounts';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestAccountId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error selecting accounts:", error);
    }
  }

  // update account row
  async updateAccountsTable(user, accountId, fixedCost, accountName) {

    const URL = (this.serverStatus === 1) ? '/api/accounts' : 'http://localhost:3001/accounts';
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
          accountId: accountId,
          fixedCost: fixedCost,
          accountName: accountName
        })
      });
      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error updating accounts:", error);
    }
  }

  // insert account row
  async insertAccountsTable(condominiumId, user, accountName, fixedCost) {

    const URL = (this.serverStatus === 1) ? '/api/accounts' : 'http://localhost:3001/accounts';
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
          accountName: accountName,
          fixedCost: fixedCost
        })
      });

      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error insert accounts:", error);
    }
  }

  // delete account row
  async deleteAccountsTable(accountId, user) {

    const URL = (this.serverStatus === 1)
      ? '/api/accounts'
      : 'http://localhost:3001/accounts';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          accountId: accountId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error delete accounts:", error);
    }
  }
}