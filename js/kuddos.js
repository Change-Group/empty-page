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
  window.matchMedia("(min-width: 721px)").addEventListener("change", closeMenu);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionButton = document.querySelector(".motion-toggle");
  let paused = reducedMotion.matches;
  let animatedInView = false;
  const wizard = document.querySelector(".wizard");
  const syncWizard = () => {
    const desired =
      !paused && !document.hidden && animatedInView
        ? wizard.dataset.animated
        : wizard.dataset.still;
    if (wizard.getAttribute("src") !== desired) wizard.src = desired;
  };
  const syncMotion = () => {
    document.documentElement.classList.toggle("motion-paused", paused);
    motionButton.setAttribute("aria-pressed", String(paused));
    motionButton.textContent = paused
      ? "Play animations ▷"
      : "Pause animations Ⅱ";
    syncWizard();
  };
  motionButton.addEventListener("click", () => {
    paused = !paused;
    syncMotion();
  });
  reducedMotion.addEventListener("change", (event) => {
    paused = event.matches;
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncWizard);
  syncMotion();
  if ("IntersectionObserver" in window) {
    const wizardObserver = new IntersectionObserver(
      (entries) => {
        animatedInView = entries[0].isIntersecting;
        syncWizard();
      },
      { rootMargin: "100px" },
    );
    wizardObserver.observe(wizard);
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-waiting");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight && !paused) {
        element.classList.add("is-waiting");
        revealObserver.observe(element);
      }
    });
  }

  const filters = document.querySelectorAll("[data-filter]");
  const cards = [...document.querySelectorAll("[data-category]")];
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      filters.forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("is-active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card, index) => {
        card.hidden =
          button.dataset.filter === "all"
            ? index >= 4
            : card.dataset.category !== button.dataset.filter;
      });
    }),
  );

  const screenshots = [
    {
      src: "images/kuddos/01-support.webp",
      title: "Find your people",
      alt: "Find mental support partners in Kuddos",
    },
    {
      src: "images/kuddos/02-chat.webp",
      title: "Grow together",
      alt: "Chat, check in and grow together with a fox companion",
    },
    {
      src: "images/kuddos/03-focus.webp",
      title: "Focus together",
      alt: "A shared focus timer with a support partner",
    },
    {
      src: "images/kuddos/04-app-blocker.webp",
      title: "Reclaim your attention",
      alt: "The Kuddos app blocker with a gold cage and calming tools",
    },
    {
      src: "images/kuddos/05-games.webp",
      title: "Find your kind of calm",
      alt: "Forest Walk, Last Watch, Mystic Chain and Calm Drawing",
    },
  ];
  const dialog = document.querySelector(".preview-dialog");
  let current = 0;
  const updatePreview = () => {
    const screenshot = screenshots[current];
    const image = document.querySelector("#preview-image");
    image.src = screenshot.src;
    image.alt = screenshot.alt;
    document.querySelector("#preview-title").textContent = screenshot.title;
    document.querySelector("#preview-count").textContent =
      `${current + 1} / ${screenshots.length}`;
  };
  const step = (direction) => {
    current = (current + direction + screenshots.length) % screenshots.length;
    updatePreview();
  };
  document.querySelectorAll("[data-preview]").forEach((button) =>
    button.addEventListener("click", () => {
      current = Number(button.dataset.preview);
      updatePreview();
      dialog.showModal();
      document.body.classList.add("dialog-open");
    }),
  );
  document
    .querySelector(".preview-close")
    .addEventListener("click", () => dialog.close());
  document
    .querySelector(".preview-prev")
    .addEventListener("click", () => step(-1));
  document
    .querySelector(".preview-next")
    .addEventListener("click", () => step(1));
  dialog.addEventListener("close", () =>
    document.body.classList.remove("dialog-open"),
  );
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  document.querySelector("#year").textContent = new Date().getFullYear();
})();
