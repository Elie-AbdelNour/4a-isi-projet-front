const passwordForm = document.getElementById("password-form");

passwordForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = document.getElementById("password-message");
  hideMessage(message);

  if (passwordForm.new_password.value != passwordForm.confirm.value) {
    showMessage(message, "The two new passwords are different", true);
    return;
  }

  try {
    await api("PATCH", "/me/password", {
      old_password: passwordForm.old_password.value,
      new_password: passwordForm.new_password.value,
    });
    passwordForm.reset();
    showMessage(message, "Password changed.", false);
  } catch (err) {
    showMessage(message, err.message, true);
  }
});

requireUser();
