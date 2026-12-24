/* ==========================================================================
   Nadesh M Portfolio - Responsive Navigation, Scrollspy & 3D Depth Motion
   ========================================================================== */

(() => {
  "use strict";

  // Conditionally load Popover polyfill only when native support is missing
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    const script = document.createElement("script");
    script.src = "https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js";
    script.defer = true;
    document.head.appendChild(script);
  }

  const header = document.getElementById("site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  const menuButton = header?.querySelector(".menu-button");
  const navLinks = Array.from(document.querySelectorAll("#site-menu a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  // Update footer copyright year dynamically
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ------------------------------------------------------------------------
  // Responsive Navigation: switch between collapsed popover and inline header
  // ------------------------------------------------------------------------
  if (header && inner && menu && menuButton) {
    let lastWidth = 0;

    const syncNavLayout = () => {
      const currentWidth = header.getBoundingClientRect().width;
      const wasWide = header.classList.contains("is-wide");

      // Avoid layout thrashing while collapsed unless header grew wider
      if (!wasWide && currentWidth <= lastWidth && lastWidth !== 0) {
        return;
      }
      lastWidth = currentWidth;

      const wasOpen = !wasWide && menu.matches(":popover-open");

      header.classList.add("is-measuring", "is-wide");
      const fitsInline = inner.scrollWidth <= inner.clientWidth;

      if (fitsInline) {
        menu.removeAttribute("popover");
        menuButton.setAttribute("aria-expanded", "false");
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          menu.showPopover();
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    // Sync aria-expanded with native popover toggle events
    menu.addEventListener("toggle", (event) => {
      const isOpen = event.newState === "open";
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    // Close mobile popover when a navigation link is selected
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (!header.classList.contains("is-wide") && menu.matches(":popover-open")) {
          menu.hidePopover?.();
        }
      });
    });

    const resizeObserver = new ResizeObserver(syncNavLayout);
    resizeObserver.observe(header);
    resizeObserver.observe(menu);
    syncNavLayout();
  }

  // ------------------------------------------------------------------------
  // Scrollspy: native scroll-target-group with IntersectionObserver fallback
  // ------------------------------------------------------------------------
  const setActiveLink = (activeLink) => {
    navLinks.forEach((link) => {
      const isCurrent = link === activeLink;
      link.classList.toggle("target-current", isCurrent);
      link.setAttribute("aria-current", isCurrent ? "true" : "false");
    });
  };

  if (CSS.supports("scroll-target-group: auto")) {
    const syncNativeScrollspy = () => {
      const currentLink = document.querySelector("#site-menu a:target-current");
      if (currentLink) {
        setActiveLink(currentLink);
      }
    };
    syncNativeScrollspy();
    document.addEventListener("scrollend", syncNativeScrollspy);
  } else if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            const matchingLink = navLinks.find((link) => link.getAttribute("href") === `#${id}`);
            if (matchingLink) {
              setActiveLink(matchingLink);
            }
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // ------------------------------------------------------------------------
  // Modern 3D Pointer Tilt, Cursor Spotlight & Progressive Scroll Reveal
  // ------------------------------------------------------------------------
  const allowsMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (allowsMotion && hasFinePointer) {
    const bindTilt = (el, maxTilt, defaultRx = "0deg", defaultRy = "0deg") => {
      let frameId = 0;

      el.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const clientX = event.clientX;
        const clientY = event.clientY;

        if (frameId) cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const x = (clientX - rect.left) / rect.width;
          const y = (clientY - rect.top) / rect.height;
          const rx = ((0.5 - y) * maxTilt * 2).toFixed(2);
          const ry = ((x - 0.5) * maxTilt * 2).toFixed(2);

          el.style.setProperty("--rx", `${rx}deg`);
          el.style.setProperty("--ry", `${ry}deg`);
          el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
          el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        });
      });

      el.addEventListener("pointerleave", () => {
        if (frameId) cancelAnimationFrame(frameId);
        el.style.setProperty("--rx", defaultRx);
        el.style.setProperty("--ry", defaultRy);
      });
    };

    const heroStage = document.querySelector(".hero-stage");
    if (heroStage) {
      bindTilt(heroStage, 7, "3deg", "-6deg");
    }

    document
      .querySelectorAll(".project-card, .cert-tile, .edu-spotlight")
      .forEach((card) => bindTilt(card, 3.5));
  }

  if (allowsMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".timeline-item, .project-card, .cert-tile, .edu-spotlight, .matrix-row"
    );

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    revealTargets.forEach((el) => {
      el.classList.add("reveal-ready");
      revealObserver.observe(el);
    });
  }

  // ------------------------------------------------------------------------
  // Interactive Project Category Filters
  // ------------------------------------------------------------------------
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card[data-category]"));

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.getAttribute("data-filter") || "all";

        filterButtons.forEach((btn) => {
          btn.setAttribute("aria-pressed", String(btn === button));
        });

        projectCards.forEach((card) => {
          const categories = (card.getAttribute("data-category") || "").split(/\s+/);
          const matches = filter === "all" || categories.includes(filter);
          card.hidden = !matches;
        });
      });
    });
  }

  // ------------------------------------------------------------------------
  // Copy Email Button with Live Region Announcement
  // ------------------------------------------------------------------------
  const copyBtn = document.getElementById("copy-email-btn");
  const copyStatus = document.getElementById("copy-status");

  if (copyBtn) {
    let resetTimer = 0;
    const labelSpan = copyBtn.querySelector("span");
    const email = copyBtn.getAttribute("data-email") || "";

    copyBtn.addEventListener("click", async () => {
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = "Copied";
        if (copyStatus) copyStatus.textContent = "Email address copied to clipboard.";
      } catch {
        if (copyStatus) copyStatus.textContent = "Could not copy email automatically.";
      }

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        if (labelSpan) labelSpan.textContent = "Copy";
      }, 2000);
    });
  }

  // ------------------------------------------------------------------------
  // Scroll Progress Fallback (for browsers without animation-timeline)
  // ------------------------------------------------------------------------
  const progressBar = document.getElementById("scroll-progress");
  if (progressBar && !CSS.supports("animation-timeline", "scroll()")) {
    let rafPending = false;
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      progressBar.style.setProperty("--scroll-progress", ratio.toFixed(4));
      rafPending = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }
})();
