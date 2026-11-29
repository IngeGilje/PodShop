// PodShop
// class for all applications for the PodShop system
class PodShop {

  constructor(applicationName) {

    this.applicationName = applicationName;
  }

  // Validate application name
  set applicationName(validatedApplicationName) {

    if (typeof validatedApplicationName === 'string' && validatedApplicationName.length >= 3) {

      this._applicationName = validatedApplicationName;
    } else {

      console.error("Invalid application name.");
    }
  }

  get applicationName() {
    return this._applicationName;
  }

  // const serverStatus = 1; // http://ingegilje.no
  // const serverStatus = 2; // http://localhost
  serverStatus = 2;

  inactivityTimeout = false;

  nineNine = 999999998;
  minusNineNine = -999999998;

  // User info
  condominiumId = Number(sessionStorage.getItem("condominiumId"));
  user = sessionStorage.getItem("user");
  securityLevel = Number(sessionStorage.getItem("securityLevel"));
  userId = Number(sessionStorage.getItem("userId"));

  // array of horizontal items menu
  arrayMenuItems = [
    {
      applicationName: 'showitems.html',
      className: "showItems",
      text: "Vis Varer",
      securityLevel: 1
    },
    {
      applicationName: 'item.html',
      className: "item",
      text: "Rediger Vare",
      securityLevel: 6
    },
    {
      applicationName: 'showitems.html',
      className: "items",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // array of horizontal empty calendar menu
  arrayMenuEmptyCalendar = [
    {
      applicationName: 'showemptycalendars.html',
      className: "showemptycalendars",
      text: "Vis Tømmekalender",
      securityLevel: 1
    },
    {
      applicationName: 'emptycalendar.html',
      className: "emptycalendar",
      text: "Rediger Tømmekalender",
      securityLevel: 6
    },
    {
      applicationName: 'emptycalendar.html',
      className: "emptycalendar",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // menu array for condominium
  arrayMenuCondominium = [
    {
      applicationName: 'condominium.html',
      className: "condominium",
      text: "Rediger Sameie",
      securityLevel: 6
    },
    {
      applicationName: 'bankaccount.html',
      className: "bankaccount",
      text: "Rediger Bankkonto",
      securityLevel: 6
    },
    {
      applicationName: 'showaccounts.html',
      className: "showaccounts",
      text: "Vis Konti",
      securityLevel: 1
    },
    {
      applicationName: 'account.html',
      className: "account",
      text: "Rediger Konto",
      securityLevel: 6
    },
    {
      applicationName: 'condominium.html',
      className: "condominium",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // menu array for user
  arrayMenuUser = [
    {
      applicationName: 'user.html',
      className: "user",
      text: "Rediger Bruker",
      securityLevel: 6
    },
    {
      applicationName: 'password.html',
      className: "password",
      text: "Rediger Passord",
      securityLevel: 6
    },
    {
      applicationName: 'appartment.html',
      className: "appartment",
      text: "Rediger Leilighet",
      securityLevel: 6
    },
    {
      applicationName: 'userbankaccount.html',
      className: "userbankaccount",
      text: "Rediger Bankkonto",
      securityLevel: 6
    },
    {
      applicationName: 'user.html',
      className: "user",
      text: "Menyvalg",
      securityLevel: 6
    },
  ];

  // menu array for accounting
  arrayMenuAccounting = [
    {
      applicationName: 'showtransactions.html',
      className: "showtransactions",
      text: "Vis Transaksjoner",
      securityLevel: 1
    },
    {
      applicationName: 'transaction.html',
      className: "transaction",
      text: "Rediger Transaksjon",
      securityLevel: 6
    },
    {
      applicationName: 'annualaccount.html',
      className: "annualaccount",
      text: "Vis Årsregnskap",
      securityLevel: 1
    },
    {
      applicationName: 'importfile.html',
      className: "importfile",
      text: "Hent transaksjoner",
      securityLevel: 1
    },
    {
      applicationName: 'liquidity.html',
      className: "liquidity",
      text: "Vis Likviditet",
      securityLevel: 1
    },
    {
      applicationName: 'showtransactions.html',
      className: "showtransactions",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // menu array for due
  arrayMenuDue = [
    {
      applicationName: 'showdues.html',
      className: "showdues",
      text: "Vis Forfall",
      securityLevel: 1
    },
    {
      applicationName: 'due.html',
      className: "due",
      text: "Rediger Forfall",
      securityLevel: 6
    },
    {
      applicationName: 'supplier.html',
      className: "supplier",
      text: "Rediger Leverandør",
      securityLevel: 6
    },
    {
      applicationName: 'showcommoncosts.html',
      className: "showcommoncosts",
      text: "Vis Felleskostnader",
      securityLevel: 1
    },
    {
      applicationName: 'commoncost.html',
      className: "commoncost",
      text: "Rediger Felleskostnad",
      securityLevel: 6
    },
    {
      applicationName: 'overview.html',
      className: "overview",
      text: "Vis Betalingsoversikt",
      securityLevel: 1
    },
    {
      applicationName: 'showdues.html',
      className: "showdues",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // menu array for projects
  arrayMenuProject = [
    {
      applicationName: 'showprojects.html',
      className: "showprojects",
      text: "Vis Prosjekt",
      securityLevel: 1
    },
    {
      applicationName: 'project.html',
      className: "project",
      text: "Rediger Prosjekt",
      securityLevel: 6
    },
    {
      applicationName: 'project.html',
      className: "project",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // menu array for budget
  arrayMenuBudget = [
    {
      applicationName: 'showbudgets.html',
      className: "showbudgets",
      text: "Vis Budsjett",
      securityLevel: 1
    },
    {
      applicationName: 'budget.html',
      className: "budget",
      text: "Rediger Budsjett",
      securityLevel: 6
    },
    {
      applicationName: 'budget.html',
      className: "budget",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // menu array for Log out
  arrayLogIn = [
    {
      applicationName: 'login.html',
      className: "login",
      text: "Logg ut",
      securityLevel: 1
    },
    {
      applicationName: 'login.html',
      className: "login",
      text: "Menyvalg",
      securityLevel: 1
    },
  ];

  // Login

  // Show input (<td></td>) with center text
  editTableCellCenter(className, value, maxlength, enableChanges, colspan = 1, rowspan = 1) {

    return `
    <td 
      class="center" 
      colspan="${colspan}" 
      rowspan="${rowspan}"
    >
      <input
        class="${className} center one-line"
        type="text"
        maxlength="${maxlength}"
        value="${(value ?? '').trim()}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    </td>`;
  }

  // Show password input
  inputTableCellPassword(className, value, maxlength) {

    return `
    <td class="center">
      <input
        class="${className} center one-line"
        type="password"
        maxlength="${maxlength}"
        value="${(value ?? '').trim()}"
      >
    </td>`;
  }

  // Show password
  inputTablePassword(className, value, maxlength) {
    return `
    <td class="center">
      <input
        class="${className} center one-line"
        type="password"
        maxlength="${maxlength}"
        value="${(value ?? '').trim()}"
      >
    </td>`;
  }

  /*
  // Show label
  showLabel(className, labelText) {
    return `
        <label
          class="label-${className} one-line">
          ${labelText}
        </label>
      `;
  }
  */

  /*
  // Show button
  showTableButton(className, text) {

    let html = `
    <td class="one-line center"
    >
      <button 
        class="${className} center button"
      >
        ${text}
      </button>
    </td>`;

    return html;
  }
  */

  // Select months
  showSelectedMonths(className, style, selectedMonth, enableChanges) {

    selectedMonth = Number(selectedMonth);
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
    for (let month = 1; month < 13; month++) {

      html += `
      <option 
        value="${month}"
        ${month === selectedMonth ? 'selected' : ''}
      >
        ${findNameOfMonth(month).trim()}
      </option>`;
    };

    html += `
        </select >
      </td>
    `;

    return html;
  }

  // Select choices like Yes, No, Ignore
  showSelectedValues(className, enableChanges, selected, ...choices) {

    let selectedValue = false;

    let html = `
    <td
      class="one-line center"
    >
      <select 
        class="${className} center"
        ${(enableChanges) ? '' : 'disabled'}
      >`;

    choices.forEach((choice) => {

      html += `
      <option 
        value="${(selected ?? '').trim()}"
        ${(choice === selected) ? 'selected' : ''}
      >
        ${choice}
      </option>`;
    });

    html += `
      </select >
    </td>`;

    return html;
  }

  // get text file name
  getFileName(className) {

    const fileInput = document.querySelector(`.input-'${className}`);
    const fileNameDisplay = document.getElementById(`.input-'${className}`);

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        const fileName = fileInput.files[0].name;
        fileNameDisplay.textContent = `Selected file: ${fileName}`;
      } else {
        fileNameDisplay.textContent = 'No file selected';
      }
    });
  }

  // get bank account name
  getBankAccountName(bankAccountNumber) {

    let bankAccountName = '';

    // Bank account name from bank account table 
    const rowNumberBankAccount = objBankAccounts.arrayBankAccounts.findIndex(bankAccount => bankAccount.bankAccount === bankAccountNumber);
    /*
    if (rowNumberBankAccount !== -1) {
  
      bankAccountName = objBankAccounts.arrayBankAccounts[rowNumberBankAccount].name;
    }
    */
    bankAccountName = objBankAccounts.arrayBankAccounts[rowNumberBankAccount]?.name ?? '';
    if (!bankAccountName) {

      // Bank account name from supplier table
      const rowNumberSupplier = objSuppliers.arraySuppliers.findIndex(supplier => supplier.bankAccount === bankAccountNumber);
      if (rowNumberSupplier !== -1) {

        bankAccountName = objSuppliers.arraySuppliers[rowNumberSupplier].name;
      }
    }

    if (!bankAccountName) {

      // Bank account name from user bank account
      const rowNumberBankAccount = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.bankAccount === bankAccountNumber);
      if (rowNumberBankAccount !== -1) {

        bankAccountName = objUserBankAccounts.arrayUserBankAccounts[rowNumberBankAccount].name;
      }
    }

    bankAccountName = (bankAccountName) ? bankAccountName : bankAccountNumber;
    //return (bankAccountName) ? bankAccountName : "-";
    return (bankAccountName);
  }

  // get appartment Id from From Bank Account
  getAppartmentId(fromBankAccount) {

    let appartmentId = 0;

    // Validate Bank Account
    const bankAccountPattern = /^\d{11}$/;
    if ((bankAccountPattern.test(fromBankAccount))) {

      const rowNumberBankAccount = objUserBankAccounts.arrayUserBankAccounts.findIndex(userBankAccount => userBankAccount.bankAccount === fromBankAccount);
      if (rowNumberBankAccount !== -1) {

        const userId = Number(objUserBankAccounts.arrayUserBankAccounts[rowNumberBankAccount].userId);

        if (userId >= 0) {

          const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.userId === userId);
          if (rowNumberUser !== -1) appartmentId = Number(objUsers.arrayUsers[rowNumberUser].appartmentId);
        }
      }
    }
    return appartmentId;
  }

  // Show icon
  showIcon(className, iconName) {

    // Set the PNG file
    const inputElement = document.querySelector(`.${className}`);
    inputElement.style.backgroundRepeat = `no-repeat`;

    inputElement.style.backgroundImage = `url('icons/${iconName}')`;
  }

  getClassByPrefix(element, prefix) {
    return [...element.classList].find(cls => cls.startsWith(prefix));
  }

  /*
  // Show table header including menu (<tr></tr>)
  showTableHeader(...texts) {

    let html = `
    <!-- start showTableHeader -->
      <tr>
    `;

    texts.forEach((text) => {

      html += `
      <td>
       ${text}
      </td>`;
    });

    html += `
      </tr>
    <!-- end showTableHeader -->
    `;
    return html;
  }
  */

  // Validate phone number 
  validatePhone(className, phone) {

    // Validate phone number
    phone = phone.replace(/\s+/g, "");
    const isValid = /^\d{8,15}$/.test(phone);

    // Invalid/ isValid phone number
    if (this.isClassDefined(className)) {

      const inputElement = document.querySelector(`.${className}`);
      if (inputElement) {

        // remove/ add 'input-error' class
        if (inputElement) inputElement.classList.toggle('input-error', !isValid);
      }
    }
    return isValid;
  }

  // Validate filename
  validateFileName(className, fileName) {

    const fileNameRegex = /^(?:[a-zA-Z]:\\)?(?:[^<>:"/\\|?*\x00-\x1F]+\\)*[^<>:"/\\|?*\x00-\x1F]*$/;
    const isValid = fileNameRegex.test(fileName);

    // Invalid/ Valid  filename
    if (this.isClassDefined(className)) {

      const inputElement = document.querySelector(`.${className}`);
      if (inputElement) {

        // remove/ add 'input-error' class
        if (inputElement) inputElement.classList.toggle('input-error', !isValid);
      }
    }
    return isValid;
  }

  // Start of table
  startTable(style) {

    return `
    <table 
      ${(style) ? style = "${style}" : ''}
    >`;
  }

  /*
  // Initializing of a table
  initializeTable(columnWidths) {

    // Calculate total table width
    let tableWidth = 0;
    columnWidths.forEach((columnWidth) => {
      tableWidth += (columnWidth + 10);
    });

    let html = `
    <!-- start initializeTable -->
    <div class="table-container">
      <table 
        class="transaction-table"
      >
    `;

    html += '<colgroup>';

    columnWidths.forEach((columnWidth) => {
      html += `<col style="width: ${columnWidth}px;">`;
    });

    html += `
      </colgroup>
    <!-- end initializeTable -->
    `;
    return html;
  }
  */

  // end table header
  endTableHeader() {

    return `</th></tr></thead>`;
  }

  /*
  // Start body table
  startTableBody() {

    return "<tbody>";
  }
  */

  // insert a table row (<tr></td>)
  insertTableRow(style, ...texts) {

    let html = "<tr>";

    texts.forEach((text) => {

      html += `
      <td 
        class="center no-border"
        ${(style) ? `style="${style};"` : ''}
      >
        ${text}
      </td>`
    });

    return html;
  }

  // end body table
  endTableBody() {

    return "</tbody>";
  }

  // check if server is started
  async checkServer() {

    const URL = (this.serverStatus === 1)
      ? '/api/health'
      : 'http://localhost:3001/health';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({})
      });
      return response.ok;
    } catch (err) {

      return false;
    }
  }

  // check if file exist
  async checkIfFileExist(fileName) {

    const URL = (this.serverStatus === 1)
      ? '/api/checkIfFileExist'
      : 'http://localhost:3001/checkIfFileExist';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fileName: fileName
        })
      });

      return response.ok;
    } catch (err) {

      return false;
    }
  }

  // Check if class is defined
  isClassDefined(className) {

    const element = document.querySelector(`.${className}`);      // Select the element
    if (element !== null) {
      return (element.classList.contains(`${className}`)) ? true : false;
    } else {
      return false;
    }
  }

  // Format date (11.05.1983/1983-05-11) to number (19830511)
  formatDateToNumber(date) {

    if (date) {
      if ((date.includes('.')) || date.includes('-')) {
        if (date.includes('.')) {
          const [day, month, year] = date.split('.');
          return Number(`${year}${month}${day}`);
        }

        if (date.includes('-')) {
          return Number(date.replaceAll('-', ''));
        }
      } else {

        // invalid date format
        return Number('0');
      }
    } else {

      // invalid date format
      return Number('0');
    }
  }

  // mark activated application
  markActivatedApplication(arrayMenu, className) {

    // Mark menuitem in main menu
    // Get first class name in arrayMenu (second menu)
    let firstClassName = "main-" + arrayMenu[0].className;
    this.arrayMainMenu.forEach((array) => {
      if (array.className === firstClassName) {

        const element = document.querySelector(`.${array.className}`);
        element.style.backgroundColor = "#38bdf8";
        element.style.color = "white";
      }
    });

    // Mark menuitem in second menu
    arrayMenu.forEach((array) => {
      if (array.className === className) {

        const element = document.querySelector(`.${className}`);
        element.style.backgroundColor = "#38bdf8";
        element.style.color = "white";
      }
    });
  }

  // Show vertical menu
  showMenu(securityLevel) {

    // Start frame
    let html = `
    <!-- start showMenu -->
    <section 
      class="card"
    >
      <h1 
        class="card-title"
      >
        Meny
      </h1>
      <div 
        class="grid grid-menu"
      >
    `;

    html += this.showVerticalMenu('items', this.arrayMenuItems, "Varer", securityLevel);
    //html += this.showVerticalMenu('emptycalendar', this.arrayMenuEmptyCalendar, "Tømmekalender", securityLevel);
    //html += this.showVerticalMenu('condominium', this.arrayMenuCondominium, "Sameie", securityLevel);
    //html += this.showVerticalMenu('user', this.arrayMenuUser, "Bruker", securityLevel);
    //html += this.showVerticalMenu('transaction', this.arrayMenuAccounting, "Transaksjoner", securityLevel);
    //html += this.showVerticalMenu('due', this.arrayMenuDue, "Forfall", securityLevel);
    //html += this.showVerticalMenu('project', this.arrayMenuProject, "Prosjekt", securityLevel);
    //html += this.showVerticalMenu('project', this.arrayMenuBudget, "Budsjett", securityLevel);
    html += this.showVerticalMenu('logIn', this.arrayLogIn, "Logg Ut", securityLevel);

    html += `
      </div>
    </section>
    <!-- end showMenu -->
    `;

    return html;
  }


  // Show vertical menu
  showVerticalMenu(className, arrayMenu, label, securityLevel) {

    const URL = (this.serverStatus === 1)
      ? 'http://ingegilje.no/'
      : 'http://localhost:8080/';

    let html = `
    <!-- start showVerticalMenu -->
    <div 
      class="field"
    >
      <label 
        for="${className}-${className}"
      >
        ${label}
      </label>
      <select 
        id="${className}-${className}"
        onchange="window.location.href=this.value"
      >`;

    arrayMenu.forEach((menu) => {

      if (securityLevel >= menu.securityLevel) {
        html += `
        <option 
          value="${URL}${menu.applicationName}"
          ${menu.text.includes('Menyvalg')
            ? 'selected'
            : ''}
        >
          ${menu.text.trim()}
        </option>`;
      }
    });

    html += `
        </select>
      </div>
      <!-- end showVerticalMenu -->
    `;

    return html;
  }

}

// input number
function inputNumber(className, label, value, enableChanges) {

  html = `
    <!-- start inputNumber --> 
    <div
     class="field"
    >
      <label
        for="${className}"
      >
        ${label}
      </label>
      <input 
        type="number"
        class="${className}"
        id="${className}"
        value="${value}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    </div>
    <!-- end inputNumber --> 
    `;

  return html
}


// show text
function showText(value) {

  html = `
    <!-- start showText --> 
      <input 
        type="text"
        value="${value}"
      >
    <!-- end showText --> 
    `;

  return html
}

// input text for tbale
function inputTextTabel(className, value, enableChanges) {

  html = `
    <!-- start inputTextTabel --> 

      <input 
        type="text"
        class="${className}"
        value="${value}"
        ${(enableChanges) ? '' : 'readonly'}
      >

    <!-- end inputTextTabel --> 
    `;

  return html
}

/*
// Show text in table
function showTableText(className, value) {

  return `
  <!-- start showTableText -->
  <td>
    <input
      class="${className} center one-line input"
      type="text"
      value="${value}"
      readonly
    >
  </td>
  <!-- end showTableText -->
  `;
}
*/
function showTableText(className, value) {

  return `
    <!-- start showTableText -->
    <td>
      <input
        class="${className} one-line"
        type="text"
        value="${value}"
        readonly
      >
    </td>
    <!-- end showTableText -->
  `;
}

function showTableIcon(className, color) {
  return `
  <!-- start showTableIcon -->
  <td>
    <span
      class="phone-icon phone-icon--food"
      role="img"
      aria-label="Matavfall hentes"
    >
      <i 
        class="${className}"
        style="color: ${color}; font-size: 29px;"
        aria-hidden="true"
      >
      </i>
    </span>
  </td>
  <!-- end showTableIcon -->
  `;
}

function showTableButton(className, text, month, year) {

  const monthName = findNameOfMonth(month);
  return `
    <!-- start showTableButton -->
    <td>
      <button 
        type="button"
        class="${className} center button"
        aria-label="Rediger 1. ${monthName} ${year}">
        <i
          class="bi bi-pencil"
          aria-hidden="true"
        >
      </i>
        ${text}
    </button>
  </td>
  <!-- end showTableButton -->
  `;
}

// Start buttons
function startButtons() {

  return `
  <!-- start startButtons -->
  <div 
    class="actions"
  >
  <!-- end startButtons -->
  `;
}

// primary Button
function primaryButton(text) {

  return `
  <button
    class="primary"
    type="submit"
  >
    ${text}
  </button>
  `;
}

// Button
function inputButton(className, text, buttonType) {

  // Check for valid button type
  if (buttonType !== "submit" && buttonType !== "button") buttonType = "button";

  return `
  <!-- start inputButton -->
  <button
    class="${className}"
    type="${buttonType}"
  >
    ${text}
  </button>
  <!-- end inputButton -->
  `;
}

// End buttons
function endButtons() {

  return `
  <!-- start endButtons -->
    </div>
  <!-- end endButtons -->
  `;
}

// Show all months for a year (1-12) with selected month
function showSelectedMonthsNew(className, label, selectedMonth, enableChanges) {

  let html = `
    <!-- start showSelectedMonthsNew -->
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

  for (let month = 1; month < 13; month++) {

    html += `
      <option 
        value="${month}"
        ${month === selectedMonth ? 'selected' : ''}
      >
        ${findNameOfMonth(month).trim()}
      </option>`;
  };

  html += `
      </select >
    </div>
    <!-- end showSelectedMonthsNew -->
  `;

  return html;
}

/*
// Show input
function editTableCell(className, value, maxlength, enableChanges, colspan = 1, rowspan = 1) {

  return `
    <!-- start editTableCell -->
    <td 
      class="center one-line" 
      colspan="${colspan}" 
      rowspan="${rowspan}"
    >
      <input
        class="${className} center one-line input"
        type="text"
        maxlength="${maxlength}"
        ${(typeof value) ? `value="${value}"` : `value="${value.trim()}"`}
        ${(enableChanges) ? '' : 'readonly'}
      >
    </td>
    <!-- end editTableCell -->
    `;
}
*/

/*
// Show textarea
function showTextArea(label, className, value, maxlength, enableChanges, rows = 1) {

  return `
  <div 
    class="field field-position" 
  >
    <label>
      ${label}
    </label>
    <textarea 
      rows="${rows}"
      class="${className} items-text"
      maxlength="${maxlength}"
      style="border-radius: 20px;"
    >${value}</textarea>
  </div>`;
}
*/

// Remove message
function removeMessage() {

  document.querySelector(".showMessage").style.display = "none";
}

/*
// Show message
function showMessage(message) {

  let html = "<!-- start showMessage -->";

  html += startLineFilter('message');

  // Show message
  html += showText(message);

  // End filter
  html += endLineFilter();
  html += "<!-- end showMessage -->"
  document.querySelector('.showMessage').innerHTML = html;
}
*/

// Show selected numbers (from number - to number)
function showSelectedNumbers(className, label, selectedNumber, fromNumber, toNumber, enableChanges) {

  let html = `
    <!-- start showSelectedNumbers -->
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

  // show interval of numbers
  for (let number = fromNumber; number <= toNumber; number++) {

    html += `
        <option 
          value=${number}
          ${(number === selectedNumber) ? 'selected' : ''}
        >
          ${number}
        </option>`;

    if (number === selectedNumber) selectedValue = true;
  };

  html += `
      </select >
    </div>
    <!-- end showSelectedNumbers -->
    `;

  return html;
}

// Format date from yyyy-mm-dd (ISO format) -> yyyymmdd
function formatISODateToNumber(date) {

  date = String(date);
  (date.includes('-'))
    ? [year, month, day] = date.split('-')
    : [year, month, day] = date.split('.')
  return Number(`${year}${month}${day}`);
}

// Format date from dd.mm.yyyy -> yyyymmdd
function formatNorDateToNumber(date) {

  if (date.includes('-')) [day, month, year] = date.split('-');
  if (date.includes('.')) [day, month, year] = date.split('.');
  return Number(`${year}${month}${day}`);
}

// Format date from yyyymmdd -> yyyy-mm-dd (ISO format)
function formatNumberToISODate(date) {

  date = String(date);
  return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6,)}`;
}

/*
// start line (<div>)
function startLine() {
  return `
  <!-- start startLine -->
    <div 
      class="line"
    >
  <!-- end startLine -->
  `;
}
*/

// empty line
function emptyLine() {

  return `<p>&nbsp;</p>`;
}

/*
// Change frame title
function setFrameTitle(className, label) {

  const frameElement = document.querySelector(`.${className}`);
  frameElement.style.setProperty("--title", `"${label}"`);
}
*/

// Show button
function showButtonNew(className, text) {

  return `
  <button 
    class="${className} filter-btn primary"
    style="width:250px;margin-left: 35px;background-color: #38bdf8"
  >
    ${text}
  </button>`;
}

// Show selected values 
function inputValues(className, label, enableChanges, selectedValue, ...values) {

  let html = `
    <!-- start inputValues -->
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

  values.forEach((value) => {

    html += `
    <option 
      value="${(value ?? '').trim()}"
      ${value === selectedValue ? 'selected' : ''}
    >
      ${value.trim()}
    </option>`;
    if (value === selectedValue) selected = true;
  });

  html += `
      </select >
    </div>
    <!-- end inputValues -->
    `;

  return html;
}

// Check if string includes only digits
function isNumeric(string) {
  return !isNaN(string) && string.trim() !== "";
}

// Remove comma, period and space
function removeComma(amount) {

  amount = amount.replace(/\s+/g, '');
  amount = String(amount).replace(/\./g, "");
  amount = amount.replace(/\,/g, "");
  return (amount === '000')
    ? '00'
    : amount;
}

// Format date from yyyymmdd -> dd.mm.yyyy (Norwegian date format)
function formatNumberToNorDate(date) {

  date = String(date);
  const formatedDate = date.slice(6, 8) + '.' + date.slice(4, 6) + '.' + date.slice(0, 4);
  return (formatedDate.includes('..')) ? '' : formatedDate;
}

/*
// Check if class is defined
function isClassDefined(className) {

  const element = document.querySelector(`.${className} `);      // Select the element
  if (element !== null) {
    return (element.classList.contains(`${className} `)) ? true : false;
  } else {
    return false;
  }
}
*/
// Check if class is defined
function isClassDefined(className) {
  for (let sheet of document.styleSheets) {
    try {
      let rules = sheet.cssRules;
      for (let rule of rules) {
        if (rule instanceof CSSStyleRule && rule.selectorText === `.${className}`) {
          return true;
        }
      }
    } catch (e) {

      // Some stylesheets (e.g., cross-origin) may throw errors
      continue;
    }
  }
  return false;
}


function findNameOfMonth(month) {

  let nameOfMonth = '';

  if (month === 1) nameOfMonth = 'Januar';
  if (month === 2) nameOfMonth = 'Februar';
  if (month === 3) nameOfMonth = 'Mars';
  if (month === 4) nameOfMonth = 'April';
  if (month === 5) nameOfMonth = 'Mai';
  if (month === 6) nameOfMonth = 'Juni';
  if (month === 7) nameOfMonth = 'Juli';
  if (month === 8) nameOfMonth = 'August';
  if (month === 9) nameOfMonth = 'September';
  if (month === 10) nameOfMonth = 'Oktober';
  if (month === 11) nameOfMonth = 'November';
  if (month === 12) nameOfMonth = 'Desember';

  return nameOfMonth;
}

// Get current date in  European date format (dd.mm.yyyy)
function getCurrentDate() {

  const today = new Date();
  const year = String(today.getFullYear());
  let month = today.getMonth() + 1;
  let day = today.getDate();
  month = (month < 10)
    ? '0' + String(month)
    : String(month)

  day = (day < 10)
    ? day = '0' + String(day)
    : String(day)

  return `${day}.${month}.${year}`;  // Output in dd.mm.yyyy format
}

// Get current date in ISO date format (yyyy-mm-dd)
function getCurrentISODate() {

  const today = new Date();
  const year = String(today.getFullYear());
  let month = today.getMonth() + 1;
  let day = today.getDate();
  month = (month < 10)
    ? '0' + String(month)
    : String(month)

  day = (day < 10)
    ? day = '0' + String(day)
    : String(day)

  return `${year}-${month}-${day}`;  // Output in dd.mm.yyyy format
}


// Format number (12345) to norwegian amount (1 2345,00)
function formatStringToNorAmount(amount) {

  amount = (amount.includes(","))
    ? amount.replace(",", ".")
    : amount;
  amount = (amount.includes("."))
    ? amount.replace(".", ",")
    : amount;
  amount = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return amount;
}


// Format number (1234567) to norwegian amount (1 2345,67)
function formatNumberToNorAmount(amount) {

  amount = Number(amount);
  amount = Math.round(amount);
  amount = this.removeComma(String(amount));
  amount = String(Number(amount) / 100);
  amount = Number(amount).toFixed(2);
  return formatStringToNorAmount(amount);
}

/*
// Format number (1234567) to norwegian amount (1 2345,67)
function formatNumberToNorAmount(amount) {
 
  amount = this.removeComma(String(amount));
  amount = String(Number(amount) / 100);
  amount = Number(amount).toFixed(2);
  return formatNumberToNorAmount(amount);
}
*/

// Format norwegian kroner (12 345,67) to number (1234567)
function formatNorAmountToNumber(amount) {

  amount = String(amount);
  amount.replaceAll(' ', '');
  let kroner = '';
  let ore = '';

  // check for decimal number
  amount = amount.replace(/\s+/g, "");
  if (amount.includes('.')) {

    // decimal number
    [kroner, ore] = amount.split('.');
    /*
    ore = (ore.length === 1)
      ? ore + '0'
      : '00';
    */
    if (ore.length === 1) ore = ore + '0';
  } else {
    if (amount.includes(',')) {
      [kroner, ore] = amount.split(',');
      ore = (ore.length === 1) ? ore + '0' : ore.substring(0, 2);
    } else {

      // not decimal number
      kroner = amount;
      ore = "00";
    }
  }

  return Number(kroner + ore);
}

/*
// Format amount
function formatAmount() {
  let value = amountInput.value.replace(/\D/g, '');
 
  if (!value) {
    amountInput.value = '';
    return;
  }
 
  while (value.length < 3) {
    value = '0' + value;
  }
 
  const decimals = value.slice(-2);
  let integerPart = value.slice(0, -2);
 
  integerPart = integerPart.replace(/^0+/, '') || '0';
 
  integerPart = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ' '
  );
 
  amountInput.value = `${integerPart},${decimals}`;
}
*/

/*
// Format norwegian date (11.05.1983) to number (19830511)
function formatDateToNumber(norDate) {
 
  return norDate.substring(6,) + norDate.substring(3, 5) + norDate.substring(0, 2);
}
*/

// Generate password
function generatePassword(passwordLength, includeLowercase, includeUppercase, includeNumbers, includeSymbols) {

  const lowecaseChars = "abcdefghijlmnopqrstuvwxyzæøå";
  const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ";
  const numberChars = "0123456789";
  const symbolChars = "@£$!#¤%&/()=?\^.:;,<>{[]}+";

  let allowedChars = "";
  let password = "";

  allowedChars += (includeLowercase) ? lowecaseChars : "";
  allowedChars += (includeUppercase) ? uppercaseChars : "";
  allowedChars += (includeNumbers) ? numberChars : "";
  allowedChars += (includeSymbols) ? symbolChars : "";


  if (Number(passwordLength) < 1) {

    return "Oppgi lengden på passordet.";
  }

  if (Number(allowedChars.length) < 1) {

    return "Oppgi minimum et sett av karakterer";
  }

  for (let i = 0; i < Number(passwordLength); i++) {

    const randomIndex = Math.floor(Math.random() * Number(allowedChars.length));
    password += allowedChars[randomIndex];
  }
  return password;
}

/*
// Removes the iframe
function removeIframe() {
  const iframe = document.getElementById("div-appartment-login");
  if (iframe) {
    iframe.remove();
  }
}
*/

// Enable/ disable button
function disableButton(className, disabled) {

  document.querySelector(`.${className}`).disabled = disabled;
  const button = document.querySelector(`.${className}`);
  //color = button.style.backgroundColor = (disabled) ? 'lightgrey' : color;
  // Cursor off/default
  if (disabled) button.style.cursor = "none";
  if (disabled) button.style.backgroundColor = '#f8fafc73';

  // Cursor on
  if (!disabled) button.style.cursor = "pointer";
  if (!disabled) button.style.backgroundColor = 'white';
}

// exit application after 1 hour
function exitIfNoActivity() {

  clearTimeout(this.inactivityTimeout);

  inactivityTimeout = setTimeout(() => {

    const URL = (this.serverStatus === 1)
      ? 'http://ingegilje.no/login.html'
      : 'http://localhost:8080/login.html';
    window.location.href = URL;

    //window.location.href =
    //  'login.html'
  }, 1 * 60 * 60 * 1000); // 1 hour
}

// Listen for user activity
['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(event => {
  document.addEventListener(event, exitIfNoActivity);
});

// Edit tables

// Start filter
function startBoxFilter(label) {

  return `
    <!-- start startBoxFilter -->
    <aside 
      class="card filter-card"
    >
    <h1 
      class="card-title"
    >
      Filter
    </h1>
    <div 
      class="grid"
    >
      <div 
        class="field">
        <label>
          ${label}
        </label>
        <!-- end startBoxFilter -->
  `;
}

function endBoxFilter() {

  return `
        <!-- start endBoxFilter -->
        </div>
      </div>
    </aside>
    <!-- end endBoxFilter -->
  `;
}

/*
// Input wide text in a grid
function inputGridWideText(className, label, text, maxLength, rows) {

  return `
    <div class="text-field">
      <label 
        for="${className}"
      >
        ${label}
      </label>

      <textarea
        id="${className}"
        class="${className}"
        name="${className}"
        rows="${rows}"
        maxlength="${maxLength}"
      >${text}</textarea>
  </div>
  `;
}
*/

// Input wide text in a grid
function inputGridWideText(className, label, text, maxLength, rows) {

  return `
    <div class="field">
      <label 
        for="${className}"
      >
        ${label}
      </label>

      <textarea
        id="${className}"
        class="${className}"
        name="${className}"
        rows="${rows}"
        maxlength="${maxLength}"
      >${text}</textarea>
    </div>
  `;
}

function startGrid(text) {

  return `
    <!-- start startGrid -->
    <section 
      class="card"
    >
      <h1 
        class="card-title"
      >
        ${text}
      </h1>
      <form>
        <div 
          class="grid grid-form"
        >
        <!-- end startGrid -->
  `;
}

function endGrid() {

  return `
        <!-- start endGrid -->
        </div>
      </form>
    </section>
    <!-- end endGrid -->
  `;
}


// Table

function tableHeader(...texts) {

  let html = `
    <!-- start tableHeader -->
    <thead>
      <tr>
  `;

  texts.forEach((text) => {

    html += `
      <th>
        ${text}
      </th>
    `;
  });

  html += `
         </tr>
      </thead>
    <!-- end tableHeader -->
  `;

  return html;
}

/*
// start table
function startTable(header, underHeader) {

  const html = `
    <!-- start startTable -->
    <div 
      class="phone-page"
    >
      <section
        class="phone-card"
        aria-labelledby="phone-title"
      >

        <header
          class="phone-heading"
        >
          <h1
            id="phone-title"
          >
            ${header}
          </h1>
          <p>
            ${underHeader}
          </p>
        </header>

        <div
          class="phone-scroll"
          role="region"
          aria-label="${underHeader}"
          tabindex="0"
        >
        <table class="transaction-table">
    <!-- end startTable -->
  `;
  return html;
}
*/

// start table
function startTable(header, underHeader) {

  const html = `
    <!-- start startTable -->
    <div 
      class="phone-page"
    >
      <section
        class="phone-card"
        aria-labelledby="phone-title"
      >
        <header
          class="phone-heading"
        >
          <h1
            class="card-title"
            id="phone-title"
          >
            ${header}
          </h1>
          <p>
            ${underHeader}
          </p>
        </header>

        <div
          class="phone-scroll"
          role="region"
          aria-label="${underHeader}"
          tabindex="0"
        >
        <table class="transaction-table">
    <!-- end startTable -->
  `;
  return html;
}

function endTable() {

  const html = `
    <!-- start endtable -->
          </table>
        </div>
      </section>
    </div>
    <!-- end endtable -->
  `;
  return html;
}

// Table and grid

// input date
function inputDate(className, label, value, enableChanges) {

  const html = `
    <!-- start inputDate -->
    <div
      class="field"
    >
      <label
        for="${className}"
      >
        ${label}
      </label>
      <input 
        type="date"
        class="${className}"
        id="${className}" 
        value="${value}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    </div>
    <!-- end inputDate -->
  `;
  return html;
}

// input date
function inputDateNew(className, label, value, enableChanges) {

  const html = `
    <!-- start inputDateNew -->
    <div
      class="field"
    >
      <label
        for="${className}"
      >
        ${label}
      </label>
      <input 
        type="date"
        class="${className}"
        id="${className}" 
        value="${value}"
        ${(enableChanges) 
          ? '' 
          : 'readonly'
        }
      >
    </div>
    <!-- end inputDateNew -->
  `;
  return html;
}

// input grid date
function inputLineFilterDate(className, label, value, enableChanges) {

  const html = `
    <!-- start inputLineFilterDate -->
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
          <input 
            type="date"
            class="${className}"
            id="${className}" 
            value="${value}"
            ${(enableChanges) ? '' : 'readonly'}
          >
        </div>
      </div>
    </div>
    <!-- end inputLineFilterDate -->
  `;
  return html;
}

// input text for grid and table
function inputText(className, label, value, maxlenght, enableChanges) {

  html = `
    <!-- start inputText --> 
    <div
     class="field"
    >
      <label
        for="${className}"
      >
        ${label}
      </label>
      <input 
        type="text"
         maxlength="${maxlenght}"
        class="${className}"
        id="${className}"
        value="${value}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    </div>
    <!-- end inputText --> 
    `;

  return html;
}

// input text using grid
function inputLineFilterText(className, label, value, maxlenght, enableChanges) {

  html = `
    <!-- start inputLineFilterText --> 
    <div 
      class="filter-field"
    >
      <div class="grid">
        <div class="field">
          <label
            for="${className}"
          >
            ${label}
          </label>
          <input 
            type="text"
            maxlength="${maxlenght}"
            class="${className}"
            id="${className}"
            value="${value}"
            ${(enableChanges) ? '' : 'readonly'}
          >
        </div>
      </div>
    </div>
    <!-- end inputLineFilterText --> 
    `;

  return html;
}

// Validation

// Validate E-mail
function validateEmail(className, emMail, message) {

  let isValid = false;

  // Validate email
  const eMailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (eMailPattern.test(emMail)) isValid = true;

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && message.length > 0) showMessage(message);
  return isValid;
}

// Validate organization number
function validateOrganizationNumberNew(className, organizationNumber, message) {

  let isValid = false;

  // Validate organization number Organization Number
  const organizationNumberPattern = /^\d{9}$/;
  //const isValid = (organizationNumberPattern.test(organizationNumber)) ? true : false;
  if (organizationNumberPattern.test(organizationNumber)) isValid = true;

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && message.length > 0) showMessage(message);
  return isValid;
}

// Validate phone number 
function validatePhoneNew(className, phone, errorMessage) {

  // Validate phone number
  phone = phone.replace(/\s+/g, "");
  const isValid = /^\d{8,15}$/.test(phone);

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && errorMessage.length > 0) showMessage(errorMessage);
  return isValid;
}

// validate bank account
function validateBankAccountNew(className, bankAccount, errorMessage) {

  const bankAccountPattern = /^\d{11}$/;
  const isValid = bankAccountPattern.test(bankAccount);

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && errorMessage.length > 0) showMessage(errorMessage);
  return isValid;
}

// Validate values ('Yes','No','Ignore')
function validateValuesNew(className, errorMessage, selectedValue, ...values) {

  let isValid = false;

  values.forEach((value) => {

    if (value === selectedValue) isValid = true;
  });

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && errorMessage.length > 0) showMessage(errorMessage);
  return isValid;
}

/*
// validate the iso date format yyyy-mm-dd
function validateISODate(className, date, errorMessage) {

  let isValid = true;

  // Check for isValid date String
  if (date === '' || typeof date === 'undefined') isValid = false;
  if (isValid) {

    // Regular expression for valuating the yyyy-mm-dd format
    const regex = /^(\d{4})\-(\d{2})\-(\d{2})$/
    const match = date.match(regex);
    if (!match) isValid = false;

    if (isValid) {

      // Extract day, month, and year
      const [year, month, day] = date.split('-');

      // Check if month is between 1 and 12
      if (day < 1 || day > 31) isValid = false;
      if (month < 1 || month > 12) isValid = false;
      if (year < 1900 || year > 2099) isValid = false;
    }
  }

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && errorMessage.length > 0) showMessage(errorMessage);
  return isValid;
}
*/

// Validate number
function validateIntervalNew(className, errorMessage, number, minNumber, maxNumber) {

  number = Number(number);
  let isValid = (Number(number) >= Number(minNumber) && Number(number) <= Number(maxNumber));

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && errorMessage.length > 0) showMessage(errorMessage);
  return isValid;
}

// validate the norwegian date format dd.mm.yyyy
function validateNorDate(className, date, errorMessage) {

  let isValid = true;

  // Check for isValid date String
  if (date === '' || typeof date === 'undefined') isValid = false;
  if (isValid) {

    // Regular expression for valuating the dd.mm.yyyy format
    const regex = /^(\d{2})\.(\d{2})\.(\d{4})$/
    const match = date.match(regex);

    if (!match) isValid = false;

    if (isValid) {

      // Extract day, month, and year
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10);
      const year = parseInt(match[3], 10);

      // Check if month is between 1 and 12
      if (day < 1 || day > 31) isValid = false;
      if (month < 1 || month > 12) isValid = false;
      if (year < 1900 || year > 2099) isValid = false;
    }
  }

  // Invalid/ isValid phone number
  if (this.isClassDefined(className)) {

    const inputElement = document.querySelector(`.${className}`);
    if (inputElement) {

      inputElement.classList.toggle('message', !isValid);
    }
  }

  if ((!isValid) && (errorMessage.length > 0)) showMessage(errorMessage);
  return isValid;
}

// Validate text
function validateText(className, errorMessage, value, minLength, maxLength) {

  value = value.trim();

  let isValid = true;

  // Check for string
  if (typeof value !== "string") isValid = false;

  // Check length
  if (!(value.length >= minLength) && (value.length <= maxLength)) isValid = false;

  // Check allowed characters (letters, numbers, spaces)
  //const regex = /^[a-zA-ZæøåÆØÅ0-9.,\-+_%!:#"'\\/ ]*$/
  const regex = /^[a-zA-ZæøåÆØÅ0-9.,+()=\-_%!:#"'*/\\\s]*$/;
  if (!regex.test(value)) isValid = false;

  const inputElement = document.querySelector(`.${className}`);
  if (inputElement) {

    (isValid)
      ? inputElement.style.backgroundColor = "white"
      : inputElement.style.backgroundColor = " #ffe5e5";
  }

  if (!isValid && errorMessage.length > 0) showMessage(errorMessage);
  return isValid;
}

// Start line filter 
function startLineFilter() {

  return `
    <!-- start startLineFilter -->
    <section class="card">
    <h1 class="card-title">
      Filter
    </h1>
    <div class="grid grid-menu">
    <!-- end startLineFilter -->
  `;
}

// End line filter 
function endLineFilter() {

  return `
      <!-- start endLineFilter -->
      </div>
    </section>
    <!-- end endLineFilter -->
  `;
}

/*
// Show message
function showMessage(message) {

  let html = `
    <!-- start showMessage -->
    <br>
    <h1 
      class="error-message"
    >
      ${message}
    </h1>
    <!-- end showMessage -->
  `;

  return html;
}
*/

// Show message
function showMessage(message) {

  // Start message
  let html = `
    <!-- start showMessage -->
    <br>
    <div 
      class="grid"
    >
      <div 
        class="field"
      >
     `;

  // Show message
  html += inputText('message', 'Feilmelding', message, 45, false);

  // End message
  html += `
      </div>
    </div>
     <!-- end showMessage -->
  `;

  document.querySelector(".showMessage").innerHTML = html;

  // red back ground
  const inputElement = document.querySelector(".message");
  if (inputElement) {

    inputElement.style.backgroundColor = " #ffe5e5";
  }
}

function inputDialog(className, text) {

  let html = `
    <!-- start inputDialog -->
    <div 
      class="grid"
    >
    <dialog 
      class="${className} card grid centered-dialog"
    >
      <p>
        ${text}
      </p>
  `;
  html += inputButton("okButton secondary", "Ja", "submit");
  html += inputButton("cancelButton secondary", "Nei", "button");

  html += `
      </dialog>
    </div>
    <!-- end inputDialog -->
  `;

  document.querySelector(".showDialog").innerHTML = html;

  const dialog = document.querySelector(`.${className}`);
  dialog.showModal();
 }
