// PodShop
// Items 

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objItems = new Items('items');

const enableChanges = (objItems.securityLevel > 5);
const applicationName = "showitems";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objItems.condominiumId === 0) || (objItems.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objItems.showMenu(objItems.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      // Load users and items tables
      const resident = 'Y';
      await objUsers.loadUsersTable(objItems.condominiumId, resident, objItems.nineNine);
      await objItems.loadItemsTable(objItems.condominiumId, objItems.nineNine);

      let itemId = 0;
      if (objItems.arrayItems.length > 0) itemId = objItems.arrayItems.at(-1)?.itemId ?? 0;

      // Show items
      showItems();

      // Events
      events();
    }
  } else {

        showMessage('Server er ikke startet.'); 
  }
}

// Events for items
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterItemsId')) {
    };
  });

  // Log out
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('logOut')) {

      let url = (objItems.serverStatus === 1)
        ? 'http://ingegilje.no/'
        : 'http://localhost:8080/';
      url = `${url}login.html`;
      window.location.href = url;
    };
  });
}

// Show items
function showItems() {

  let html = `
  <div 
    class="items-container"
  >
    <div
      class="items-card"
    >
  `;

  if (objItems.arrayItems.length > 0) {
    for (const items of objItems.arrayItems) {

      let date = items.date;
      date = formatNumberToNorDate(date);

      // user name
      const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.userId === items.userId);
      /*
      const userName = (rowNumberUser !== -1)
        ? `${objUsers.arrayUsers[rowNumberUser].firstName} ${objUsers.arrayUsers[rowNumberUser].lastName}`
        : 'Ukjent';
      */
     const userName = objUsers.arrayUsers[rowNumberUser]?.userName ?? 'Ukjent';

      html += `
      <div 
        class="items-content"
      >
        <h1
          class="items-title"
        >
          ${items.title}
        </h1>
        <div
          class="items-meta"
        >
          ${date} • av ${userName}
        </div>
        <p 
          class="items-text"
        >
          ${items.content}
        </p>
      </div>`;

    }
    html += `
        </div>
      </div>`;

    document.querySelector('.showItems').innerHTML = html;
  }
}