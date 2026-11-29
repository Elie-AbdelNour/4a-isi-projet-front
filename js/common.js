let currentUser = null;

function formatPrice(cents) {
  return (cents / 100).toFixed(2) + " €";
}

function formatDate(isoDate) {
  return new Date(isoDate + "T00:00").toLocaleDateString("en-GB");
}

function toDateString(d) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function todayString() {
  return toDateString(new Date());
}

function cloneTemplate(id) {
  return document.getElementById(id).content.firstElementChild.cloneNode(true);
}

function showMessage(element, text, isError) {
  element.textContent = text;
  element.className = isError ? "message error" : "message success";
}

function hideMessage(element) {
  element.textContent = "";
  element.className = "message";
}

async function loadUser() {
  try {
    currentUser = await api("GET", "/me");
  } catch (e) {
    currentUser = null;
  }
  renderNav();
  return currentUser;
}

function addNavLink(nav, text, href) {
  const link = document.createElement("a");
  link.textContent = text;
  link.href = href;
  if (location.pathname.endsWith("/" + href)) {
    link.className = "active";
  }
  nav.appendChild(link);
  return link;
}

function renderNav() {
  const nav = document.getElementById("nav");
  nav.innerHTML = "";

  addNavLink(nav, "Menu", "index.html");

  if (currentUser) {

    const logoutLink = addNavLink(nav, "Log out", "#");
    logoutLink.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  } else {
    addNavLink(nav, "Log in", "login.html");
  }
}

async function logout() {
  await api("POST", "/logout");
  location.href = "index.html";
}
