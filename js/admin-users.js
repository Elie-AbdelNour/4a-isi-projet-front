const message = document.getElementById("message");

let noShows = {};

function renderUser(user) {
  const row = cloneTemplate("user-template");
  row.querySelector(".id").textContent = user.id;
  row.querySelector(".username-cell").textContent = user.username;
  row.querySelector(".role").textContent = user.role;
  row.querySelector(".no-shows").textContent = noShows[user.id] || 0;

  const blocked = row.querySelector(".blocked");
  blocked.textContent = user.is_blocked ? "Blocked" : "Active";
  if (user.is_blocked) {
    blocked.classList.add("error-text");
  }

  if (user.role != "admin") {
    const button = row.querySelector(".toggle");
    button.classList.remove("hidden");
    button.textContent = user.is_blocked ? "Unblock" : "Block";
    button.classList.add(user.is_blocked ? "secondary" : "danger");
    button.addEventListener("click", () => setBlocked(user, !user.is_blocked));
  }

  document.getElementById("users").appendChild(row);
}

async function loadUsers() {
  const users = await api("GET", "/users");
  document.getElementById("users").innerHTML = "";
  users.forEach(renderUser);
}

async function loadNoShows() {
  const orders = await api("GET", "/orders");
  noShows = {};
  for (const order of orders) {
    if (order.status == "no_show") {
      noShows[order.user_id] = (noShows[order.user_id] || 0) + 1;
    }
  }
}

async function setBlocked(user, isBlocked) {
  try {
    await api("PATCH", "/users/" + user.id, { is_blocked: isBlocked });
    showMessage(
      message,
      user.username + (isBlocked ? " is blocked." : " is unblocked."),
      false,
    );
    loadUsers();
  } catch (err) {
    showMessage(message, err.message, true);
  }
}

async function init() {
  const user = await requireAdmin();
  if (!user) {
    return;
  }
  await loadNoShows();
  loadUsers();
}

init();
