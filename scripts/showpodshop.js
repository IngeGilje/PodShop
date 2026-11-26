// PodShop
// News 

// Activate classes
const today = new Date();
const objUsers = new Users('users');
const objPodShop = new PodShop('podshop');

const enableChanges = (objPodShop.securityLevel > 5);
const applicationName = "shownews";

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
        : 'http://localhost/login.html';
      window.location.href = URL;
    } else {

      // Show vertical menu
      const html = objPodShop.showMenu(objPodShop.securityLevel);
      document.querySelector('.menuVertical').innerHTML = html;

      // Load users and news tables
      const resident = 'Y';
      await objUsers.loadUsersTable(objPodShop.condominiumId, resident, objPodShop.nineNine);
      await objPodShop.loadNewsTable(objPodShop.condominiumId, objPodShop.nineNine);

      let newsId = 0;
      if (objPodShop.arrayNews.length > 0) newsId = objPodShop.arrayNews.at(-1)?.newsId ?? 0;

      // Show news
      showNews();

      // Events
      events();
    }
  } else {

        showMessage('Server er ikke startet.'); 
  }
}

// Events for news
async function events() {

  // Filter
  document.addEventListener('change', async (event) => {
    if (event.target.classList.contains('filterNewsId')) {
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

// Show news
function showNews() {

  let html = `
  <div 
    class="news-container"
  >
    <div
      class="news-card"
    >
  `;

  if (objPodShop.arrayNews.length > 0) {
    for (const news of objPodShop.arrayNews) {

      let date = news.date;
      date = formatNumberToNorDate(date);

      // user name
      const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.userId === news.userId);
      /*
      const userName = (rowNumberUser !== -1)
        ? `${objUsers.arrayUsers[rowNumberUser].firstName} ${objUsers.arrayUsers[rowNumberUser].lastName}`
        : 'Ukjent';
      */
     const userName = objUsers.arrayUsers[rowNumberUser]?.userName ?? 'Ukjent';

      html += `
      <div 
        class="news-content"
      >
        <h1
          class="news-title"
        >
          ${news.title}
        </h1>
        <div
          class="news-meta"
        >
          ${date} • av ${userName}
        </div>
        <p 
          class="news-text"
        >
          ${news.content}
        </p>
      </div>`;

    }
    html += `
        </div>
      </div>`;

    document.querySelector('.showNews').innerHTML = html;
  }
}