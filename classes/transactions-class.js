class Transactions extends PodShop {

  constructor(className) {
    super(className);
  }

  // Transactions information
  arrayTransactions = Array;
  //#arrayTransactions = Array;

  // Show transactions
  showSelectedTransactionsNew(className, transactionId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedTransactionsNew -->
    <select 
      class="${className}"
      ${(enableChanges) ? '' : 'readonly'}
    >`;

    // Check if transactions array is empty
    if (this.arrayTransactions.length > 0) {
      this.arrayTransactions.forEach((transaction) => {

        if (transaction.deleted === "N") {
          html += `
        <option 
          value=${transaction.transactionId}
          ${(transaction.transactionId === transactionId) ? 'selected' : ''}
        >
          ${transaction.transactionId}
        </option>`;
          if (transaction.transactionId === transactionId) selectedValue = true;
        }
      });
    } else {

      // No transactions
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Transaksjoner
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayTransactions.length > 0)) {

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
    if (selectNone && (this.arrayTransactions.length > 0)) {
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
    <!-- end showSelectedTransactionsNew -->
    `;

    return html;
  }

  /*
  // get transactions
  async loadTransactionsTable(orderBy, condominiumId, deleted, appartmentId, accountId, projectId, amount, fromDate, toDate, alternativeArray = false) {

    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';

    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          orderBy: orderBy,
          condominiumId: condominiumId,
          deleted: deleted,
          appartmentId: appartmentId,
          accountId: accountId,
          projectId: projectId,
          amount: amount,
          fromDate: fromDate,
          toDate: toDate
        })
      });
      if (!response.ok) throw new Error("Network error (transactions)");
      (alternativeArray)
        ? this.#arrayTransactions = await response.json()
        : this.arrayTransactions = await response.json();

    } catch (error) {
      console.log("Error loading Transactions:", error);
    }
  }
  */

  // load transactions from transactions table
  async loadTransactionsTable(condominiumId) {

    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';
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

      if (!response.ok) throw new Error("Network error (transactions)");

      this.arrayTransactions = await response.json();
    } catch (error) {
      console.log("Error loading transactions:", error);
    }
  }

  // get last row in transactions table
  async loadLastRowTransactionsTable(condominiumId) {

    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';

    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'selectLastRow',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (Transactions)");
      this.arrayTransactions = await response.json();
    } catch (error) {
      console.log("Error loading Transactions:", error);
    }
  }


  // update transactions row
  async updateTransactionsTable(transactionId, condominiumId, user, appartmentId, accountId, projectId, income, payment, kilowattHour, date, text) {

    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';
    try {
      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          transactionId: transactionId,
          condominiumId: condominiumId,
          user: user,
          appartmentId: appartmentId,
          accountId: accountId,
          projectId: projectId,
          income: income,
          payment: payment,
          kilowattHour: kilowattHour,
          date: date,
          text: text
        })
      });
      if (!response.ok) throw new Error("Network error (Transactions)");
      this.arrayTransactions = await response.json();
    } catch (error) {
      console.log("Error updating Transactions:", error);
    }
  }

  // update Voucher FileName
  async updateVoucherFileName(user, transactionId, voucherFileName) {

    const URL = (this.serverStatus === 1)
      ? '/api/updateVoucherFileName'
      : 'http://localhost:3001/updateVoucherFileName';
    try {
      //const response = await fetch(`${URL}:3000/updateVoucherFileName?user=${user}&transactionId=${transactionId}&voucherFileName=${voucherFileName}`, {
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user: user,
          transactionId: transactionId,
          voucherFileName: voucherFileName
        })
      });

      return (response.statusText === 'OK') ? true : false;
    } catch (error) {
      console.log("Error updateVoucherFileName:", error);
    }
  }

  // insert Transactions row
  async insertTransactionsTable(condominiumId, user, appartmentId, accountId, projectId, income, payment, kilowattHour, date, text, imported = 'Y') {

    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';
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
          appartmentId: appartmentId,
          accountId: accountId,
          projectId: projectId,
          income: income,
          payment: payment,
          kilowattHour: kilowattHour,
          date: date,
          text: text,
          imported: imported
        })
      });
      if (!response.ok) throw new Error("Network error (transactions)");
      this.arrayTransactions = await response.json();
    } catch (error) {
      console.log("Error inserting Transactions:", error);
    }
  }

  // delete Transactions row
  async deleteTransactionsTable(transactionId, user) {

    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          transactionId: transactionId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (transactions)");
      this.arrayTransactions = await response.json();
    } catch (error) {
      console.log("Error deleting Transactions:", error);
    }
  }

  // Get fixed cost for period
  getFixedCostPeriod(fromDate, toDate) {

    let amountPeriod = 0;

    this.arrayTransactions.forEach((transaction) => {
      if ((transaction.deleted === "N")
        && (transaction.date >= fromDate)
        && (transaction.date <= toDate)) {

        // check for fixed cost
        const rowNumberAccount = objAccounts.arrayAccounts.findIndex((account) => account.accountId === transaction.accountId);
        if (rowNumberAccount !== -1) {

          const fixedCost = objAccounts.arrayAccounts[rowNumberAccount].fixedCost;
          if (fixedCost === 'Y') {

            amountPeriod += transaction.income;
            amountPeriod += transaction.payment;
          }
        }
      }
    });
    return amountPeriod;
  }

  /*
  // get Transactions from start (20200101) to toDate
  async getOpeningBalance(appartmentId, toDate) {

    let openingBalance = 0;

    //const orderBy = 'date ASC';
    //await this.loadTransactionsTable(orderBy, condominiumId, 'N', appartmentId, this.nineNine, this.nineNine, 0, 20200101, toDate, true);
    this.arrayTransactions.forEach((transaction) => {

      if ((transaction.deleted === "N")
        && (transaction.appartmentId === appartmentId)
        && (transaction.date >= 20200101 && transaction.date <= toDate)) {

        openingBalance += transaction.income;
        openingBalance += transaction.payment;
      }
    });

    return openingBalance;
  }
  */

  // Get the highest ID in the table
  async getHighestTransactionId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/transactions'
      : 'http://localhost:3001/transactions';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestTransactionId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (accounts)");
      this.arrayTransactions = await response.json();
    } catch (error) {
      console.log("Error selecting accounts:", error);
    }
  }

  // What was the bank balance on last day of each month this year
  // date of format yyyyymmdd
  getBankBalance(toDate) {

    // get opening balance
    let bankBalance = 0;
    const rowNumberBankAccount = objBankAccounts.arrayBankAccounts.findIndex(bankAccount => bankAccount.condominiumId === objTransactions.condominiumId);
    if (rowNumberBankAccount !== -1) bankBalance += Number(objBankAccounts.arrayBankAccounts[rowNumberBankAccount].openingBalance);

    // get opening date
    const fromDate = Number(objBankAccounts.arrayBankAccounts[rowNumberBankAccount].openingBalanceDate);

    // Get all Bank transactions from 01.01.2020 to selected date
    this.arrayTransactions.forEach(transaction => {

      // Accoumulate all transactions up to the selected date
      if ((transaction.deleted === "N")
        && (transaction.date >= fromDate)
        && (transaction.date <= toDate)) {

        // Add payment and income to bank balance
        bankBalance += transaction.income + transaction.payment;
      }
    });

    //if (bankBalance !== 0) bankBalance = bankBalance / 100;

    return bankBalance;
  }
}
