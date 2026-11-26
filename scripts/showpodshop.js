// PodShop
// Items 

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objPodShop = new PodShop('podshop');

const enableChanges = (objPodShop.securityLevel > 5);
const applicationName = "showitems";

// Exit application if no activity for 1 hour
exitIfNoActivity();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  if (await objUsers.checkServer()) {

    // Validate LogIn
    if ((objPodShop.condominiumId === 0) || (objPodShop.user === null)) {

      // LogIn is not valid
      const URL = (objUsers.serverStatus === 1)
        ? 'http://ingegilje.no/login.html'
        : 'http://localhost:8080/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objPodShop.showMenu(objPodShop.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      // Load users and items tables
      const resident = 'Y';
      await objUsers.loadUsersTable(objPodShop.condominiumId, resident, objPodShop.nineNine);
      await objPodShop.loadItemsTable(objPodShop.condominiumId, objPodShop.nineNine);

      let itemId = 0;
      if (objPodShop.arrayItems.length > 0) itemId = objPodShop.arrayItems.at(-1)?.itemId ?? 0;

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

      let url = (objPodShop.serverStatus === 1)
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

  if (objPodShop.arrayItems.length > 0) {
    for (const items of objPodShop.arrayItems) {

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