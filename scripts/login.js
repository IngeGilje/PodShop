// Login

// Activate classes
console.log('login.js');
const objUsers = new Users('users');

sessionStorage.clear();

// Call main when script loads
main();
async function main() {

  // Check if server is running
  console.log('checkServer');
  if (await objUsers.checkServer()) {

    const podshopId = objUsers.nineNine;
    await objUsers.loadUsersTable(podshopId);
    await objUsers.loadUsersTable(objUsers.nineNine);

    // Show login
    showLogin();

    // Events
    events();
  } else {

    showMessage('Server er ikke startet.');
  }
}

// Events for users
async function events() {

  // check password
  document.addEventListener('click', async (event) => {
    if (event.target.classList.contains('LogIn')) {
      console.log('LogIn');
      checkLogin();
    };
  });
}

// Show login
function showLogin() {
console.log('showLogin');
  document.querySelector('.showLogIn').innerHTML = `
  <h2>Logg inn</h2>
  <div 
    class="field"
  >
    <label
      class="center" 
      style="padding-left:0px;"
    >
      Brukernavn
    </label>
    <input 
      type="text" 
      class="email one-line center"
      autocomplete="off"
    >
  </div>

  <p>&nbsp</p>

  <div 
    class="field"
  >
    <label
      class="center"  
    >
      Passord
    </label>
    <input
      type="password"
      class="password one-line center">
  </div>

   <p>&nbsp</p>

  <button 
    class="login-btn LogIn"
  >
    Logg inn
  </button>`;
}

// reset values
function resetValues() {

  // user
  document.querySelector('.email').value = '';

  // password
  document.querySelector('.password').value = '';

  sessionStorage.clear();
}

// check user and password
async function checkLogin() {

  console.log('checkLogin');
  // validate email
  const email = document.querySelector('.email').value;

  // validate password
  const password = document.querySelector('.password').value;

  // Check if array is empty
  if (objUsers.arrayUsers.length > 0) {

    // get userId
    const rowNumberUser = objUsers.arrayUsers.findIndex(user => user.email.toLowerCase() === email.toLowerCase());
    console.log('rowNumberUser', rowNumberUser);
    if (rowNumberUser !== -1) {

      // Check user and password 
      if (await objUsers.validateUser(Number(objUsers.arrayUsers[rowNumberUser].userId), password)) {

        // The sessionStorage object stores data for only one session
        window.sessionStorage.setItem("podshopId", objUsers.arrayUsers[rowNumberUser].podshopId);
        window.sessionStorage.setItem("user", objUsers.arrayUsers[rowNumberUser].user);
        window.sessionStorage.setItem("securityLevel", objUsers.arrayUsers[rowNumberUser].securityLevel);
        window.sessionStorage.setItem("userId", objUsers.arrayUsers[rowNumberUser].userId);

        // Start to show articles
        console.log('checkLogin - valid user');
        const URL = (objUsers.serverStatus === 1)
          ? 'http://ingegilje.no/podshop/article.html'
          : 'http://localhost:8080/article.html';
        window.location.href = URL;
        return true;
      }

    } else {
      // password/ user is not OK
      showMessage('Ugyldig brukernavn/passord');

      resetValues();
      return false;
    }

  } else {
    // table users is empty
    showMessage('Ingen brukere er definert');

    resetValues();
    return false;
  }
}