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

const STATUS_LABELS = {
  pending: "Pending",
  picked_up: "Picked up",
  cancelled: "Cancelled",
  no_show: "No show",
};

function orderTotal(order) {
  return order.lines.reduce(
    (sum, line) => sum + line.unit_price_cents * line.quantity,
    0,
  );
}

function fillOrderLines(list, order) {
  for (const line of order.lines) {
    const li = document.createElement("li");
    const item = line.menu ? line.menu.name + " (menu)" : line.product.name;
    li.textContent = line.quantity + " × " + item;
    list.appendChild(li);
  }
}

function fillStatus(element, status) {
  element.textContent = STATUS_LABELS[status];
  element.classList.add(status);
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderNav();
}

function addToCart(type, item) {
  const cart = getCart();
  const line = cart.find((l) => l.type == type && l.id == item.id);
  if (line) {
    line.quantity++;
  } else {
    cart.push({
      type,
      id: item.id,
      name: item.name,
      price_cents: item.price_cents,
      quantity: 1,
    });
  }
  saveCart(cart);
}

function cartCount() {
  let count = 0;
  for (const line of getCart()) {
    count += line.quantity;
  }
  return count;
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
    addNavLink(nav, "Cart (" + cartCount() + ")", "cart.html");
    addNavLink(nav, "Manage account", "account.html");
    if (currentUser.role == "admin") {
      addNavLink(nav, "Admin", "admin-products.html");
    }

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
  localStorage.removeItem("cart");
  location.href = "index.html";
}

async function requireUser() {
  const user = await loadUser();
  if (!user) {
    location.href = "login.html";
  }
  return user;
}

async function requireAdmin() {
  const user = await loadUser();
  if (!user || user.role != "admin") {
    location.href = "index.html";
    return null;
  }
  return user;
}
