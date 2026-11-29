const orderForm = document.getElementById("order-form");
let closedDays = [];

function renderCart() {
  const cart = getCart();
  const tbody = document.getElementById("cart-lines");
  tbody.innerHTML = "";

  document
    .getElementById("cart-empty")
    .classList.toggle("hidden", cart.length > 0);
  document
    .getElementById("cart-content")
    .classList.toggle("hidden", !cart.length);

  let total = 0;
  cart.forEach((line, index) => {
    const row = cloneTemplate("line-template");
    row.querySelector(".name").textContent =
      line.name + (line.type == "menu" ? " (menu)" : "");
    row.querySelector(".unit-price").textContent = formatPrice(
      line.price_cents,
    );
    row.querySelector(".subtotal").textContent = formatPrice(
      line.price_cents * line.quantity,
    );

    const quantity = row.querySelector(".quantity");
    quantity.value = line.quantity;
    quantity.addEventListener("change", () => {
      cart[index].quantity = Math.max(1, parseInt(quantity.value) || 1);
      saveCart(cart);
      renderCart();
    });

    row.querySelector(".remove").addEventListener("click", () => {
      cart.splice(index, 1);
      saveCart(cart);
      renderCart();
    });

    total += line.price_cents * line.quantity;
    tbody.appendChild(row);
  });

  document.getElementById("cart-total").textContent = formatPrice(total);
}

orderForm.pickup_date.addEventListener("change", () => {
  const closed = closedDays.includes(orderForm.pickup_date.value);
  document.getElementById("closed-warning").classList.toggle("hidden", !closed);
});

orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = document.getElementById("order-message");
  hideMessage(message);

  const lines = getCart().map((line) => {
    if (line.type == "menu") {
      return { menu_id: line.id, quantity: line.quantity };
    }
    return { product_id: line.id, quantity: line.quantity };
  });

  try {
    const order = await api("POST", "/orders", {
      pickup_date: orderForm.pickup_date.value,
      lines,
    });
    saveCart([]);
    renderCart();
    showMessage(
      message,
      "Order #" +
        order.id +
        " placed for " +
        formatDate(order.pickup_date) +
        ". You can follow it in Manage account > My orders.",
      false,
    );
  } catch (err) {
    showMessage(message, err.message, true);
  }
});

async function init() {
  const user = await requireUser();
  if (!user) {
    return;
  }

  orderForm.pickup_date.min = todayString();
  orderForm.pickup_date.value = todayString();
  renderCart();

  const closures = await api("GET", "/closures");
  closedDays = closures.map((c) => c.day);
}

init();
