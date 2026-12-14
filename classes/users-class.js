// class for user
class Users extends Podshop {

  // users information
  arrayUsers = Array;

  // Show all users
  showAllUsers(classValue, userId) {

    if (userId === undefined) userId = 0;

    let html = `
    <label class="label-${classValue}"
      id="user"
      for="user">
        Velg bruker
    </label>
    <select class="select-${classValue}" 
      id="user"
      name="user"
    >`;

    // Select last user if userId is 0
    if (userId === 0) userId = this.arrayUsers.at(-1)?.userId ?? 0;
    // Check if user array is empty
    if (this.arrayUsers.length > 0) {
      this.arrayUsers.forEach((user) => {
        if (user.userId === userId) {

          html +=
            `
              <option 
                value="${user.userId}"
                selected
              >
                ${user.userId} - ${user.firstName}
              </option>
            `;
        } else {

          html +=
            `
              <option 
                value="${user.userId}">
                ${user.userId} - ${user.firstName}
              </option>
            `;
        }
      });

    } else {

      html +=
        `
          <option
            value="0" 
            selected
          >
            Ingen brukere
          </option>
        `;
    }

    html +=
      `
          </select>
      `;

    document.querySelector(`.div-${classValue}`).innerHTML = html;
  }

  // Find selected user id
  getSelectedUserId(classValue) {

    let userId = 0;

    // Check if HTML class exist
    if (isClassDefined(classValue)) {

      userId = Number(document.querySelector(`.${classValue}`).value);
      userId = (userId === 0)
        ? this.arrayUsers.at(-1)?.userId ?? 0
        : userId;
    } else {

      // Get last id in last object in user array
      userId = (this.arrayUsers.length > 0)
        ? this.arrayUsers.at(-1)?.userId ?? 0
        : 0;
    }
    return userId;
  }

  // get users
  async loadUsersTable(podshopId) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      // Get users
      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          podshopId: podshopId
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();
    } catch (error) {
      console.log("Error loading users on web server:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestUserId(podshopId) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestUserId',
          podshopId: podshopId
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();
    } catch (error) {
      console.log("Error selecting users:", error);
    }
  }

  // get all users even they are deleted
  async loadAllUsersTable() {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      // Get users
      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'selectAll'
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();

    } catch (error) {
      console.log("Error loading users:", error);
    }
  }

  // update user row in users table
  async updateUsersTable(podshopId, user, email, userId, firstName, lastName, phone) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      // POST request
      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          user: user,
          podshopId: podshopId,
          email: email,
          userId: userId,
          firstName: firstName,
          lastName: lastName,
          phone: phone
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();
    } catch (error) {
      console.log("Error updating users:", error);
    }
  }

  // update user row in users table
  async updateUserPassword(user, userId, securityLevel, password) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      // POST request
      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'updateUserPassword',
          user: user,
          userId: userId,
          securityLevel: securityLevel,
          password: password
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();
    } catch (error) {
      console.log("Error updating password:", error);
    }
  }

  // insert user row in users table
  async insertUsersTable(podshopId, user, email, firstName, lastName, phone, securityLevel, password) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          podshopId: podshopId,
          user: user,
          email: email,
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          securityLevel: securityLevel,
          password: password
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();
    } catch (error) {
      console.log("Error inserting users:", error);
    }
  }

  // delete user row
  async deleteUsersTable(userId, user) {

    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    try {

      const response = await fetch(`${serverURL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          userId: userId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (users)");
      this.arrayUsers = await response.json();
    } catch (error) {
      console.log("Error deleting users:", error);
    }
  }

  // validate User
  async validateUser(userId, password) {

    console.log('validateUser', userId, password);
    const serverURL = this.serverStatus === 1
      ? "/podshop/api"
      : "http://localhost:3001";

    const response = await fetch(`${serverURL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userId: userId,
        password: password
      })
    });
    console.log('validateUser - response', response.ok);
    return response.ok;
  }

  // Show all selected users
  showSelectedUsers(className, style, userId, selectNone, selectAll, enableChanges) {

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

    // Check if users array is empty
    if (this.arrayUsers.length > 0) {
      this.arrayUsers.forEach((user) => {

        html += `
        <option 
          value=${user.userId}
          ${(user.userId === userId) ? 'selected' : ''}
        >
          ${user.firstName.slice(0, 15)}
        </option>`;
        if (user.userId === userId) selectedValue = true;
      });
    } else {

      html += `
      <option value="0" 
        selected
      >
        Ingen brukere
      </option>`;
      selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayUsers.length > 0)) {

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
    if (selectNone && (this.arrayUsers.length > 0)) {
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

  // Show Users
  showSelectedUsersNew(className, label, userId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedUsersNew -->
    <div 
      class="field"
    >
      <label for="apartment">
        ${label}
      </label>
      <select 
        id="apartment"
        class="${className}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    `;

    // Check if Users array is empty
    if (this.arrayUsers.length > 0) {
      this.arrayUsers.forEach((user) => {

        html += `
        <option 
          value=${user.userId}
          ${(user.userId === userId) ? 'selected' : ''}
        >
          ${user.firstName.trim()}
        </option>`;
        if (user.userId === userId) selectedValue = true;
      });
    } else {

      // No Users
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Brukere
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayUsers.length > 0)) {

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
    if (selectNone && (this.arrayUsers.length > 0)) {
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
    <!-- end showSelectedUsersNew -->
    `;

    return html;
  }

  // Check for unique email
  checkUiqueEmail(email, message) {

    // Check if email exist in users table
    const rowNumberUser = this.arrayUsers.findIndex(user => user.email.toLowerCase() === email.toLowerCase());
    if (rowNumberUser !== -1) {

      // not unique email
      showMessage(message);

      return false;
    } else {

      // unique email
      return true;
    }
  }

  // Get user name
  getUserNameById(userId) {

    userId = Number(userId);
    let userName = '';
    const rowNumberUser = this.arrayUsers.findIndex(user => user.userId === userId);
    userName = (rowNumberUser !== -1)
      ? this.arrayUsers[rowNumberUser].firstName
      : 'Ugyldig Bruker';
    return userName;
  }
}
