document.querySelectorAll("[data-copyright-year]").forEach(function (element) {
  element.textContent = new Date().getFullYear();
});
