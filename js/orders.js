const ordersMessage = document.getElementById("orders-message");

function renderOrder(order) {
  const row = cloneTemplate("order-template");
  row.querySelector(".id").textContent = order.id;
  row.querySelector(".date").textContent = formatDate(order.pickup_date);
  row.querySelector(".total").textContent = formatPrice(orderTotal(order));
  fillOrderLines(row.querySelector(".lines"), order);
  fillStatus(row.querySelector(".status"), order.status);

  if (order.status == "pending" && order.pickup_date >= todayString()) {
    const button = row.querySelector(".cancel");
    button.classList.remove("hidden");
    button.addEventListener("click", () => cancelOrder(order));
  }

  document.getElementById("orders").appendChild(row);
}

async function loadOrders() {
  const orders = await api("GET", "/me/orders");
  document.getElementById("orders").innerHTML = "";
  orders.forEach(renderOrder);
  document
    .getElementById("orders-empty")
    .classList.toggle("hidden", orders.length > 0);
  document
    .getElementById("orders-table")
    .classList.toggle("hidden", !orders.length);
}

async function cancelOrder(order) {
  if (!confirm("Cancel order #" + order.id + "?")) {
    return;
  }
  try {
    await api("POST", "/orders/" + order.id + "/cancel");
    showMessage(ordersMessage, "Order #" + order.id + " cancelled.", false);
    loadOrders();
  } catch (err) {
    showMessage(ordersMessage, err.message, true);
  }
}

async function init() {
  const user = await requireUser();
  if (user) {
    loadOrders();
  }
}

init();
