const filterForm = document.getElementById("filter-form");
const message = document.getElementById("message");

let usernames = {};

function renderOrder(order) {
  const row = cloneTemplate("order-template");
  row.querySelector(".id").textContent = order.id;
  row.querySelector(".customer").textContent =
    usernames[order.user_id] || "#" + order.user_id;
  row.querySelector(".date").textContent = formatDate(order.pickup_date);
  row.querySelector(".total").textContent = formatPrice(orderTotal(order));
  fillOrderLines(row.querySelector(".lines"), order);
  fillStatus(row.querySelector(".status"), order.status);

  if (order.status == "pending") {
    row.querySelector(".actions").classList.remove("hidden");
    row
      .querySelector(".picked-up")
      .addEventListener("click", () => setStatus(order, "picked_up"));
    row
      .querySelector(".no-show")
      .addEventListener("click", () => setStatus(order, "no_show"));
    row
      .querySelector(".cancel")
      .addEventListener("click", () => setStatus(order, "cancelled"));
  }

  document.getElementById("orders").appendChild(row);
}

async function loadOrders() {
  const date = filterForm.pickup_date.value;
  const orders = await api(
    "GET",
    "/orders" + (date ? "?pickup_date=" + date : ""),
  );
  document.getElementById("orders").innerHTML = "";
  orders.forEach(renderOrder);
  document
    .getElementById("orders-empty")
    .classList.toggle("hidden", orders.length > 0);
  document
    .getElementById("orders-table")
    .classList.toggle("hidden", !orders.length);
}

async function setStatus(order, status) {
  if (status == "cancelled" && !confirm("Cancel order #" + order.id + "?")) {
    return;
  }
  try {
    await api("PATCH", "/orders/" + order.id, { status });
    showMessage(
      message,
      "Order #" +
        order.id +
        " is now " +
        STATUS_LABELS[status].toLowerCase() +
        ".",
      false,
    );
    loadOrders();
  } catch (err) {
    showMessage(message, err.message, true);
  }
}

filterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loadOrders();
});

document.getElementById("today").addEventListener("click", () => {
  filterForm.pickup_date.value = todayString();
  loadOrders();
});

document.getElementById("all").addEventListener("click", () => {
  filterForm.pickup_date.value = "";
  loadOrders();
});

async function init() {
  const user = await requireAdmin();
  if (!user) {
    return;
  }
  const users = await api("GET", "/users");
  for (const u of users) {
    usernames[u.id] = u.username;
  }
  loadOrders();
}

init();
