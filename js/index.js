function upcomingAvailabilities(menu) {
  const today = todayString();
  return menu.availabilities.filter((a) => a.end_date >= today);
}

function availabilityText(menu) {
  const upcoming = upcomingAvailabilities(menu);
  if (!upcoming.length) {
    return "Not available at the moment";
  }
  const ranges = upcoming.map((a) => {
    if (a.start_date == a.end_date) {
      return formatDate(a.start_date);
    }
    return formatDate(a.start_date) + " to " + formatDate(a.end_date);
  });
  return "Available: " + ranges.join(", ");
}

function setupAddButton(card, type, item, canOrder) {
  if (!currentUser) {
    return;
  }
  const button = card.querySelector(".add");
  button.classList.remove("hidden");
  button.disabled = !canOrder;
  button.addEventListener("click", () => {
    addToCart(type, item);
    button.textContent = "Added!";
    setTimeout(() => (button.textContent = "Add to cart"), 1000);
  });
}

function renderMenu(menu) {
  const card = cloneTemplate("menu-template");
  card.querySelector(".name").textContent = menu.name;
  card.querySelector(".price").textContent = formatPrice(menu.price_cents);
  card.querySelector(".description").textContent = menu.description || "";

  const list = card.querySelector(".items");
  for (const item of menu.items) {
    const li = document.createElement("li");
    li.textContent = item.quantity + " × " + item.product.name;
    list.appendChild(li);
  }

  card.querySelector(".availability").textContent = availabilityText(menu);
  setupAddButton(card, "menu", menu, upcomingAvailabilities(menu).length > 0);
  document.getElementById("menus").appendChild(card);
}

function renderProduct(product) {
  const card = cloneTemplate("product-template");
  card.querySelector(".name").textContent = product.name;
  card.querySelector(".price").textContent = formatPrice(product.price_cents);
  card.querySelector(".description").textContent = product.description || "";

  const available = product.is_available && product.stock > 0;
  const stock = card.querySelector(".stock");
  if (available) {
    stock.textContent = product.stock + " left";
  } else {
    stock.textContent = "Unavailable";
    stock.classList.add("error-text");
  }

  setupAddButton(card, "product", product, available);
  document.getElementById("products").appendChild(card);
}

async function loadClosures() {
  const closures = await api("GET", "/closures");
  const upcoming = closures.filter((c) => c.day >= todayString());
  if (!upcoming.length) {
    return;
  }
  const days = upcoming.map(
    (c) => formatDate(c.day) + (c.reason ? " (" + c.reason + ")" : ""),
  );
  const element = document.getElementById("closures");
  element.textContent = "Closed on: " + days.join(", ");
  element.classList.remove("hidden");
}

async function init() {
  loadClosures();

  await loadUser();
  document
    .getElementById("guest-notice")
    .classList.toggle("hidden", currentUser != null);

  const menus = await api("GET", "/menus");
  menus.forEach(renderMenu);
  document
    .getElementById("menus-empty")
    .classList.toggle("hidden", menus.length > 0);

  const products = await api("GET", "/products");
  products.forEach(renderProduct);
  document
    .getElementById("products-empty")
    .classList.toggle("hidden", products.length > 0);
}

init();
