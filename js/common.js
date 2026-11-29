function formatPrice(cents) {
  return (cents / 100).toFixed(2) + " €";
}

function formatDate(isoDate) {
  return new Date(isoDate + "T00:00").toLocaleDateString("en-GB");
}

function toDateString(d) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function todayString() {
  return toDateString(new Date());
}

function cloneTemplate(id) {
  return document.getElementById(id).content.firstElementChild.cloneNode(true);
}
