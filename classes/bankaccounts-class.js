// class for bankaccount
class BankAccounts extends PodShop {

  // bankaccount information
  arrayBankAccounts = [];

  // Show selected bankaccounts
  showSeletedBankaccounts(className, bankAccountId) {

    let html = `
      <form 
        id="bankAccountId"
        action="/submit" 
        method="POST"
      >
        <label 
          class="label-${className}"
          for="bankAccountId"
          id="bankAccountId"
        >
          Velg bankkonto
        </label>
        <select 
          class="select-${className}" 
          name="bankAccountId"
          id="bankAccountId"
        >
    `;

    // Check if bankaccount array is empty
    if (this.arrayBankAccounts.length > 0) {
      this.arrayBankAccounts.forEach((bankaccount) => {
        if (bankaccount.bankAccountId >= 0) {
          if (bankaccount.bankAccountId === bankAccountId) {

            html +=
              `
                <option 
                  value="${bankaccount.bankAccountId}"
                  selected
                >
                  ${bankaccount.bankAccountId} - ${bankaccount.name}
                </option>
              `;
          } else {
            html += `
            <option 
              value="${bankaccount.bankAccountId}">
              ${bankaccount.bankAccountId} - ${bankaccount.name}
            </option>
          `;
          }
        }
      });

    } else {

      html +=
        `
          <option value="0" 
            selected
          >
            Ingen bankkonti
          </option>
        `;
    }

    html +=
      `
          </select >
        </form>
      `;

    document.querySelector(`.div-${className}`).innerHTML = html;
  }

  // Show bankaccounts
  showSelectedBankAccountsNew(className, label, bankAccountId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedBankAccountsNew -->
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

    // Check if bankaccounts array is empty
    if (this.arrayBankAccounts.length > 0) {
      this.arrayBankAccounts.forEach((bankAccount) => {

        html += `
        <option 
          value=${bankAccount.bankAccountId}
          ${(bankAccount.bankAccountId === bankAccountId) ? 'selected' : ''}
        >
          ${bankAccount.name.trim()}
        </option>`;
        if (bankAccount.bankAccountId === bankAccountId) selectedValue = true;
      });
    } else {

      // No bankaccounts
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen bankkonti
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayBankAccounts.length > 0)) {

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
    if (selectNone && (this.arrayBankAccounts.length > 0)) {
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
    <!-- end showSelectedBankAccountsNew -->
    `;

    return html;
  }

  // Find selected bankaccount id
  getSelectedBankAccountId(className) {

    let bankAccountId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      bankAccountId = Number(document.querySelector(`.${className}`).value);
      bankAccountId = (bankAccountId === 0)
        ? this.arrayBankAccounts.at(-1)?.bankAccountId ?? 0
        : bankAccountId;
    } else {

      // Get last id in last object in bankaccount array
      bankAccountId = (this.arrayBankAccounts.length > 0)
        ? this.arrayBankAccounts.at(-1)?.bankAccountId ?? 0
        : 0;
    }

    return bankAccountId;
  }

  // Show all selected bankaccounts
  showSelectedBankAccounts(className, style, bankAccountId, selectNone, selectAll, enableChanges = false) {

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

    // Check if bankaccounts array is empty
    if (this.arrayBankAccounts.length > 0) {
      this.arrayBankAccounts.forEach((bankAccount) => {
        if (bankAccount.bankAccountId === bankAccountId) {

          html +=
            `
              <option 
                value=${bankAccount.bankAccountId}
                selected
              >
                ${bankAccount.name}
              </option>
            `;
          selectedValue = true;
        } else {

          html +=
            `
              <option 
                value="${bankAccount.bankAccountId}">
                ${bankAccount.name}
              </option>
            `;
        }
      });
    } else {

      html +=
        `
          <option value="0" 
            selected
          >
            Ingen bankkonti
          </option>
        `;
      selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayBankAccounts.length > 0)) {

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
    if (selectNone && (this.arrayBankAccounts.length > 1)) {
      if (selectedValue) {
        html += `
        <option 
          value=0
          ${(!selectedValue) ? 'selected' : ''}
        >
          ${selectNone}
        </option>`;
        if (!selectedValue) selectedValue = true;
      } else {

        html += `
        <option 
          value=0
          ${(!selectedValue) ? 'selected' : ''}
        >
          ${selectNone}
        </option>`;
        if (!selectedValue) selectedValue = true;
      }
    }

    html +=
      `
          </select >
        </td>
      `;

    return html;
  }

  // Show bank accounts with alternative select options
  //async loadBankAccountsTable(condominiumId, bankAccountId) {
   async loadBankAccountsTable(condominiumId) {

    const URL = (this.serverStatus === 1) ? '/api/bankaccounts' : 'http://localhost:3001/bankaccounts';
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
      if (!response.ok) throw new Error("Network error (bank accounts)");
      this.arrayBankAccounts = await response.json();
    } catch (error) {
      console.log("Error loading bank accounts:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestBankAccountId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/bankaccounts'
      : 'http://localhost:3001/bankaccounts';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestBankAccountId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (bank accounts)");
      this.arrayBankAccounts = await response.json();
    } catch (error) {
      console.log("Error selecting bank accounts:", error);
    }
  }

  // update bank accounts row
  async updateBankAccountsTable(bankAccountId, user, bankAccount, name, openingBalance, openingBalanceDate, closingBalance, closingBalanceDate) {

    const URL = (this.serverStatus === 1)
      ? '/api/bankaccounts'
      : 'http://localhost:3001/bankaccounts';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          bankAccountId: bankAccountId,
          user: user,
          bankAccount: bankAccount,
          name: name,
          openingBalanceDate: openingBalanceDate,
          openingBalance: openingBalance,
          closingBalanceDate: closingBalanceDate,
          closingBalance: closingBalance
        })
      });
      if (!response.ok) throw new Error("Network error (bank account)");
      this.arrayBankAccounts = await response.json();
    } catch (error) {
      console.log("Error updating bank account:", error);
    }
  }

  // insert bank accounts row
  async insertBankAccountsTable(condominiumId, user, bankAccount, name, openingBalanceDate, openingBalance, closingBalanceDate, closingBalance) {

    const URL = (this.serverStatus === 1) ? '/api/bankaccounts' : 'http://localhost:3001/bankaccounts';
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
          bankAccount: bankAccount,
          name: name,
          openingBalanceDate: openingBalanceDate,
          openingBalance: openingBalance,
          closingBalanceDate: closingBalanceDate,
          closingBalance: closingBalance,
          closingBalanceDate: closingBalanceDate
        })
      });
      if (!response.ok) throw new Error("Network error (bankaccounts)");
      this.arrayBankAccounts = await response.json();
    } catch (error) {
      console.log("Error updating a bankaccounts row:", error);
    }
  }

  // delete bankaccounts row
  async deleteBankAccountsTable(bankAccountId, user) {

    const URL = (this.serverStatus === 1) ? '/api/bankaccounts' : 'http://localhost:3001/bankaccounts';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          bankAccountId: bankAccountId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (bankaccounts)");
      this.arrayBankAccounts = await response.json();
    } catch (error) {
      console.log("Error deleting a bankaccounts row:", error);
    }
  }
}
