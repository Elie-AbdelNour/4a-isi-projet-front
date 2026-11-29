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

  document.getElementById("products").appendChild(card);
}

async function init() {
  const products = await api("GET", "/products");
  products.forEach(renderProduct);
  document
    .getElementById("products-empty")
    .classList.toggle("hidden", products.length > 0);
}

init();
