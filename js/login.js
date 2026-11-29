const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

function showPanel(name) {
  document
    .getElementById("login-panel")
    .classList.toggle("hidden", name != "login");
  document
    .getElementById("signup-panel")
    .classList.toggle("hidden", name != "signup");
}

document.getElementById("show-signup").addEventListener("click", (e) => {
  e.preventDefault();
  showPanel("signup");
});

document.getElementById("show-login").addEventListener("click", (e) => {
  e.preventDefault();
  showPanel("login");
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = document.getElementById("login-message");
  hideMessage(message);

  try {
    await api("POST", "/login", {
      username: loginForm.username.value.trim(),
      password: loginForm.password.value,
    });
    location.href = "index.html";
  } catch (err) {
    showMessage(message, err.message, true);
  }
});

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = document.getElementById("signup-message");
  hideMessage(message);

  try {
    const data = await api("POST", "/signup", {
      username: signupForm.username.value.trim(),
    });
    document.getElementById("new-password").textContent = data.password;
    signupForm.classList.add("hidden");
    document.getElementById("signup-switch").classList.add("hidden");
    document.getElementById("signup-done").classList.remove("hidden");
    loadUser();
  } catch (err) {
    showMessage(message, err.message, true);
  }
});

loadUser();
