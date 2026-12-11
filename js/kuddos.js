(() => {
  "use strict";

  const t = (text) =>
    document.documentElement.lang === "pl"
      ? window.KuddosPolish?.[text] || text
      : text;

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
  const motionVideos = [...document.querySelectorAll("[data-motion-video]")];
  const visibleVideos = new Set();
  const syncVideos = () => {
    motionVideos.forEach((video) => {
      const shouldPlay =
        !paused && !document.hidden && visibleVideos.has(video);
      if (shouldPlay) {
        if (!video.getAttribute("src")) video.src = video.dataset.motionVideo;
        video.play().catch(() => {
          /* The poster remains available if autoplay is unavailable. */
        });
      } else {
        video.pause();
      }
    });
  };
  const syncMotion = () => {
    document.documentElement.classList.toggle("motion-paused", paused);
    motionButton.setAttribute("aria-pressed", String(paused));
    motionButton.textContent = paused
      ? t("Play animations ▷")
      : t("Pause animations Ⅱ");
    syncWizard();
    syncVideos();
  };
  motionButton.addEventListener("click", () => {
    paused = !paused;
    syncMotion();
  });
  reducedMotion.addEventListener("change", (event) => {
    paused = event.matches;
    syncMotion();
  });
  document.addEventListener("visibilitychange", () => {
    syncWizard();
    syncVideos();
  });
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
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleVideos.add(entry.target);
          else visibleVideos.delete(entry.target);
        });
        syncVideos();
      },
      { rootMargin: "100px" },
    );
    motionVideos.forEach((video) => {
      videoObserver.observe(video);
      video.addEventListener("error", () => {
        video.hidden = true;
      });
    });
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

  const partnerTabs = [...document.querySelectorAll("[data-partner-tab]")];
  partnerTabs.forEach((button) =>
    button.addEventListener("click", () => {
      partnerTabs.forEach((tab) => {
        const selected = tab === button;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-pressed", String(selected));
        document.getElementById(tab.getAttribute("aria-controls")).hidden =
          !selected;
      });
    }),
  );

  const islandCopy = [
    [
      "Every adventure starts somewhere.",
      "Choose what matters to you and begin your mission with one manageable task.",
    ],
    [
      "One small step, a little more progress.",
      "A daily task gives you a place to begin. Come back and keep your journey moving.",
    ],
    [
      "Something stirs beyond the gate…",
      "A new world is waiting to be unlocked. Download Kuddos and begin your missions to discover what lies beyond.",
    ],
  ];
  const islandDialog = document.querySelector("#island-dialog");
  islandDialog
    .querySelector(".island-dialog-close")
    .addEventListener("click", () => islandDialog.close());
  islandDialog
    .querySelector("[data-island-download]")
    .addEventListener("click", () => islandDialog.close());
  islandDialog.addEventListener("click", (event) => {
    if (event.target !== islandDialog) return;
    const bounds = islandDialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      islandDialog.close();
  });
  islandDialog.addEventListener("close", () =>
    document.body.classList.remove("dialog-open"),
  );
  const islands = [...document.querySelectorAll("[data-island]")];
  islands.forEach((button) =>
    button.addEventListener("click", () => {
      islands.forEach((island) => {
        island.classList.toggle("is-active", island === button);
        island.setAttribute("aria-pressed", String(island === button));
      });
      const [title, body] = islandCopy[Number(button.dataset.island)];
      document.querySelector(".mission-detail strong").textContent = t(title);
      document.querySelector(".mission-detail p").textContent = t(body);
      if (button.dataset.island === "2") {
        islandDialog.showModal();
        document.body.classList.add("dialog-open");
      }
    }),
  );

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
      src: "/images/kuddos/01-support.webp",
      title: "Find your people",
      alt: "Find mental support partners in Kuddos",
    },
    {
      src: "/images/kuddos/02-chat.webp",
      title: "Grow together",
      alt: "Chat, check in and grow together with a fox companion",
    },
    {
      src: "/images/kuddos/03-focus.webp",
      title: "Focus together",
      alt: "A shared focus timer with a support partner",
    },
    {
      src: "/images/kuddos/04-app-blocker.webp",
      title: "Reclaim your attention",
      alt: "The Kuddos app blocker with a gold cage and calming tools",
    },
    {
      src: "/images/kuddos/05-games.webp",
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
    image.alt = t(screenshot.alt);
    document.querySelector("#preview-title").textContent = t(screenshot.title);
    document.querySelector("#preview-count").textContent =
      `${current + 1} ${t("of")} ${screenshots.length}`;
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
})();
