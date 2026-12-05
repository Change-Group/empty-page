(() => {
  "use strict";
  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#nav-links");
  const closeMenu = () => {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  };
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
  });
  menu
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
      menuButton.focus();
    }
  });
  window
    .matchMedia("(min-width: 1001px)")
    .addEventListener("change", closeMenu);

  // Routes keep the selected language across navigation. Root URLs always enter Polish.
  const languageLinks = [...document.querySelectorAll("[data-language]")];
  const syncLanguageLinks = () => {
    languageLinks.forEach((link) => {
      const target = new URL(link.href, location.origin);
      target.search = location.search;
      target.hash = location.hash;
      link.href = target.pathname + target.search + target.hash;
    });
  };
  syncLanguageLinks();
  window.addEventListener("hashchange", syncLanguageLinks);

  document.querySelector("#year").textContent = new Date().getFullYear();
})();
