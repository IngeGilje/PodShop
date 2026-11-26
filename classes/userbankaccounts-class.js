// class for user Bank Accounts
class UserBankAccounts extends PodShop {

  // user bank account information
  arrayUserBankAccounts = [];

  // get user bank accounts
  async loadUserBankAccountsTable(condominiumId, userId, accountId) {

    const URL = (this.serverStatus === 1)
      ? '/api/userbankaccounts'
      : 'http://localhost:3001/userbankaccounts';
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
          userId: userId,
          accountId: accountId
        })
      });
      if (!response.ok) throw new Error("Network error (user bank accounts)");
      this.arrayUserBankAccounts = await response.json();
    } catch (error) {
      console.log("Error loading user bank account:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestBankAccountId(condominiumId) {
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
          action: 'highestBankAccountId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (bank accounts)");
      this.arrayAccounts = await response.json();
    } catch (error) {
      console.log("Error selecting bank accounts:", error);
    }
  }

  // update user bank account row
  async updateUserBankAccountsTable(userBankAccountId, condominiumId, user, userId, accountId, bankAccount) {

    const URL = (this.serverStatus === 1)
      ? '/api/userbankaccounts'
      : 'http://localhost:3001/userbankaccounts';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          userBankAccountId: userBankAccountId,
          condominiumId: condominiumId,
          user: user,
          userId: userId,
          accountId: accountId,
          bankAccount: bankAccount
        })
      });
      if (!response.ok) throw new Error("Network error (user bank accounts)");
      this.arrayUserBankAccounts = await response.json();
    } catch (error) {
      console.log("Error updating user bank accounts:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestuserBankAccountId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/userbankaccounts'
      : 'http://localhost:3001/userbankaccounts';
    try {

       const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestuserBankAccountId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (user bank accounts)");
      this.arrayUserBankAccounts = await response.json();
    } catch (error) {
      console.log("Error selecting user bank accounts:", error);
    }
  }

  // insert user bank account row
  async insertUserBankAccountsTable(condominiumId, user, userId, accountId, bankAccount) {

    const URL = (this.serverStatus === 1) ? '/api/userbankaccounts' : 'http://localhost:3001/userbankaccounts';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          condominiumId: condominiumId,
          user: user,
          userId: userId,
          accountId: accountId,
          name: name,
          bankAccount: bankAccount
        })
      });
      if (!response.ok) throw new Error("Network error (user bank accounts)");
      this.arrayUserBankAccounts = await response.json();
    } catch (error) {
      console.log("Error inserting user bank accounts:", error);
    }
  }

  // delete user bank account row
  async deleteUserBankAccountsTable(userBankAccountId, user) {

    const URL = (this.serverStatus === 1)
      ? '/api/userbankaccounts'
      : 'http://localhost:3001/userbankaccounts';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          userBankAccountId: userBankAccountId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (user bank accounts)");
      this.arrayUserBankAccounts = await response.json();
    } catch (error) {
      console.log("Error deleting user bank accounts:", error);
    }
  }

  // Show userbankaccounts
  showSelectedUserBankAccountsNew(className,label,  userBankAccountId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedUserBankAccountsNew -->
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

    // Check if userbankaccounts array is empty
    if (this.arrayUserBankAccounts.length > 0) {
      this.arrayUserBankAccounts.forEach((userBankAccount) => {

        const userName = objUsers.getUserNameById(userBankAccount.userId);
        const accountName = objAccounts.getAccountNameById(userBankAccount.accountId);
        html += `
        <option 
          class="left"
          value=${userBankAccount.userBankAccountId}
          ${(userBankAccount.userBankAccountId === userBankAccountId) ? 'selected' : ''}
        >
          ${userName.trim()} - ${accountName.trim()}
        </option>`;

        if (userBankAccount.userBankAccountId === userBankAccountId) selectedValue = true;
      });
    } else {

      // No userbankaccounts
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Brukerkonti
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayUserBankAccounts.length > 0)) {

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
    if (selectNone && (this.arrayUserBankAccounts.length > 0)) {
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
    <!-- end showSelectedUserBankAccountsNew -->
    `;

    return html;
  }
}