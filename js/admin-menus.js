const form = document.getElementById("menu-form");
const formMessage = document.getElementById("form-message");
const pageMessage = document.getElementById("page-message");

let editingId = null;

function addDays(isoDate, days) {
  const d = new Date(isoDate + "T00:00");
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

function renderChoices(products) {
  const container = document.getElementById("product-choices");
  container.innerHTML = "";
  for (const product of products) {
    const choice = cloneTemplate("choice-template");
    choice.dataset.productId = product.id;
    choice.querySelector(".name").textContent = product.name;
    container.appendChild(choice);
  }
}

function getSelectedItems() {
  const items = [];
  for (const choice of document.querySelectorAll(".choice")) {
    if (choice.querySelector(".selected").checked) {
      items.push({
        product_id: parseInt(choice.dataset.productId),
        quantity: parseInt(choice.querySelector(".quantity").value) || 1,
      });
    }
  }
  return items;
}

function setSelectedItems(items) {
  for (const choice of document.querySelectorAll(".choice")) {
    const item = items.find(
      (i) => i.product.id == parseInt(choice.dataset.productId),
    );
    choice.querySelector(".selected").checked = Boolean(item);
    choice.querySelector(".quantity").value = item ? item.quantity : 1;
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById("form-title").textContent = "New menu";
  document.getElementById("cancel-edit").classList.add("hidden");
}

function startEdit(menu) {
  editingId = menu.id;
  form.elements.name.value = menu.name;
  form.description.value = menu.description || "";
  form.price.value = (menu.price_cents / 100).toFixed(2);
  setSelectedItems(menu.items);

  document.getElementById("form-title").textContent = "Edit " + menu.name;
  document.getElementById("cancel-edit").classList.remove("hidden");
  hideMessage(formMessage);
  form.scrollIntoView({ behavior: "smooth" });
}

function renderAvailabilities(panel, menu) {
  const list = panel.querySelector(".availabilities");
  panel
    .querySelector(".no-availability")
    .classList.toggle("hidden", menu.availabilities.length > 0);

  for (const availability of menu.availabilities) {
    const li = document.createElement("li");
    li.textContent =
      formatDate(availability.start_date) +
      " to " +
      formatDate(availability.end_date) +
      " ";

    const button = document.createElement("button");
    button.className = "danger small";
    button.textContent = "Remove";
    button.addEventListener("click", () =>
      deleteAvailability(menu, availability),
    );
    li.appendChild(button);

    list.appendChild(li);
  }
}

function setupAvailabilityForm(panel, menu) {
  const availabilityForm = panel.querySelector(".availability-form");
  const start = availabilityForm.start_date;
  const end = availabilityForm.end_date;
  start.value = todayString();

  panel.querySelector(".one-day").addEventListener("click", () => {
    end.value = start.value;
  });
  panel.querySelector(".one-week").addEventListener("click", () => {
    end.value = addDays(start.value, 6);
  });

  availabilityForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("POST", "/menus/" + menu.id + "/availabilities", {
        start_date: start.value,
        end_date: end.value,
      });
      showMessage(
        pageMessage,
        "Availability added to " + menu.name + ".",
        false,
      );
      loadMenus();
    } catch (err) {
      showMessage(pageMessage, err.message, true);
    }
  });
}

function renderMenu(menu) {
  const panel = cloneTemplate("menu-template");
  panel.querySelector(".name").textContent = menu.name;
  panel.querySelector(".description").textContent = menu.description || "";
  panel.querySelector(".price").textContent = formatPrice(menu.price_cents);

  const items = panel.querySelector(".items");
  for (const item of menu.items) {
    const li = document.createElement("li");
    li.textContent = item.quantity + " × " + item.product.name;
    items.appendChild(li);
  }

  renderAvailabilities(panel, menu);
  setupAvailabilityForm(panel, menu);

  panel.querySelector(".edit").addEventListener("click", () => startEdit(menu));
  panel
    .querySelector(".delete")
    .addEventListener("click", () => deleteMenu(menu));

  document.getElementById("menus").appendChild(panel);
}

async function loadMenus() {
  const menus = await api("GET", "/menus");
  document.getElementById("menus").innerHTML = "";
  menus.forEach(renderMenu);
  document
    .getElementById("menus-empty")
    .classList.toggle("hidden", menus.length > 0);
}

async function deleteMenu(menu) {
  if (!confirm("Delete " + menu.name + "?")) {
    return;
  }
  try {
    await api("DELETE", "/menus/" + menu.id);
    if (editingId == menu.id) {
      resetForm();
    }
    showMessage(pageMessage, menu.name + " deleted.", false);
    loadMenus();
  } catch (err) {
    showMessage(pageMessage, err.message, true);
  }
}

async function deleteAvailability(menu, availability) {
  try {
    await api(
      "DELETE",
      "/menus/" + menu.id + "/availabilities/" + availability.id,
    );
    showMessage(
      pageMessage,
      "Availability removed from " + menu.name + ".",
      false,
    );
    loadMenus();
  } catch (err) {
    showMessage(pageMessage, err.message, true);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage(formMessage);

  const items = getSelectedItems();
  if (!items.length) {
    showMessage(formMessage, "Pick at least one product", true);
    return;
  }

  const data = {
    name: form.elements.name.value.trim(),
    description: form.description.value.trim() || null,
    price_cents: Math.round(parseFloat(form.price.value) * 100),
    items,
  };

  try {
    if (editingId) {
      await api("PATCH", "/menus/" + editingId, data);
      showMessage(formMessage, data.name + " updated.", false);
    } else {
      await api("POST", "/menus", data);
      showMessage(formMessage, data.name + " created.", false);
    }
    resetForm();
    loadMenus();
  } catch (err) {
    showMessage(formMessage, err.message, true);
  }
});

document.getElementById("cancel-edit").addEventListener("click", () => {
  resetForm();
  hideMessage(formMessage);
});

async function init() {
  const user = await requireAdmin();
  if (!user) {
    return;
  }
  const products = await api("GET", "/products");
  renderChoices(products);
  loadMenus();
}

init();
