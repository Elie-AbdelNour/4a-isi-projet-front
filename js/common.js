function formatPrice(cents) {
  return (cents / 100).toFixed(2) + " €";
}

function cloneTemplate(id) {
  return document.getElementById(id).content.firstElementChild.cloneNode(true);
}
