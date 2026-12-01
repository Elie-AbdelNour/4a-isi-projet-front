const form = document.getElementById("closure-form");
const message = document.getElementById("message");

function renderClosure(closure) {
  const row = cloneTemplate("closure-template");
  row.querySelector(".day").textContent = formatDate(closure.day);
  row.querySelector(".reason").textContent = closure.reason || "";
  if (closure.day < todayString()) {
    row.classList.add("muted");
  }
  row
    .querySelector(".delete")
    .addEventListener("click", () => deleteClosure(closure));
  document.getElementById("closures").appendChild(row);
}

async function loadClosures() {
  const closures = await api("GET", "/closures");
  document.getElementById("closures").innerHTML = "";
  closures.forEach(renderClosure);
  document
    .getElementById("closures-empty")
    .classList.toggle("hidden", closures.length > 0);
  document
    .getElementById("closures-table")
    .classList.toggle("hidden", !closures.length);
}

async function deleteClosure(closure) {
  try {
    await api("DELETE", "/closures/" + closure.day);
    showMessage(message, formatDate(closure.day) + " removed.", false);
    loadClosures();
  } catch (err) {
    showMessage(message, err.message, true);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage(message);
  try {
    await api("POST", "/closures", {
      day: form.day.value,
      reason: form.reason.value.trim() || null,
    });
    showMessage(message, formatDate(form.day.value) + " added.", false);
    form.reset();
    loadClosures();
  } catch (err) {
    showMessage(message, err.message, true);
  }
});

async function init() {
  const user = await requireAdmin();
  if (user) {
    form.day.min = todayString();
    loadClosures();
  }
}

init();
