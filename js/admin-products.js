const form = document.getElementById("product-form");
const formMessage = document.getElementById("form-message");

let editingId = null;

function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById("form-title").textContent = "New product";
  document.getElementById("cancel-edit").classList.add("hidden");
}

function startEdit(product) {
  editingId = product.id;
  form.elements.name.value = product.name;
  form.description.value = product.description || "";
  form.price.value = (product.price_cents / 100).toFixed(2);
  form.stock.value = product.stock;
  form.is_available.checked = product.is_available;

  document.getElementById("form-title").textContent = "Edit " + product.name;
  document.getElementById("cancel-edit").classList.remove("hidden");
  hideMessage(formMessage);
  form.scrollIntoView({ behavior: "smooth" });
}

function renderProduct(product) {
  const row = cloneTemplate("product-template");
  row.querySelector(".name").textContent = product.name;
  row.querySelector(".description").textContent = product.description || "";
  row.querySelector(".price-cell").textContent = formatPrice(
    product.price_cents,
  );
  row.querySelector(".stock").textContent = product.stock;
  row.querySelector(".available").textContent = product.is_available
    ? "Yes"
    : "No";

  row
    .querySelector(".edit")
    .addEventListener("click", () => startEdit(product));
  row
    .querySelector(".delete")
    .addEventListener("click", () => deleteProduct(product));

  document.getElementById("products").appendChild(row);
}

async function loadProducts() {
  const products = await api("GET", "/products");
  document.getElementById("products").innerHTML = "";
  products.forEach(renderProduct);
  document
    .getElementById("products-empty")
    .classList.toggle("hidden", products.length > 0);
  document
    .getElementById("products-table")
    .classList.toggle("hidden", !products.length);
}

async function deleteProduct(product) {
  if (!confirm("Delete " + product.name + "?")) {
    return;
  }
  try {
    await api("DELETE", "/products/" + product.id);
    if (editingId == product.id) {
      resetForm();
    }
    showMessage(formMessage, product.name + " deleted.", false);
    loadProducts();
  } catch (err) {
    showMessage(formMessage, err.message, true);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage(formMessage);

  const data = {
    name: form.elements.name.value.trim(),
    description: form.description.value.trim() || null,
    price_cents: Math.round(parseFloat(form.price.value) * 100),
    stock: parseInt(form.stock.value),
    is_available: form.is_available.checked,
  };

  try {
    if (editingId) {
      await api("PATCH", "/products/" + editingId, data);
      showMessage(formMessage, data.name + " updated.", false);
    } else {
      await api("POST", "/products", data);
      showMessage(formMessage, data.name + " created.", false);
    }
    resetForm();
    loadProducts();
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
  if (user) {
    loadProducts();
  }
}

init();
