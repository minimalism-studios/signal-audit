/* Homepage functionality. The approved visual stylesheet is unchanged. */
(function () {
  "use strict";
  // P6.02 — Shared mobile navigation drawer
  const nav = document.querySelector("[data-site-nav]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const header = document.querySelector("[data-site-header]");

  if (nav && toggle && header) {
    const mobile = window.matchMedia("(max-width: 980px)");
    const backdrop = document.createElement("div");

    backdrop.className = "site-header__backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    header.appendChild(backdrop);

    if (!nav.id) nav.id = "sa-mobile-navigation";
    toggle.setAttribute("aria-controls", nav.id);

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    function setNav(open, restoreFocus = false) {
      open = open && mobile.matches;

      nav.classList.toggle("is-open", open);
      header.classList.toggle("is-menu-open", open);
      document.documentElement.classList.toggle(
        "sa-nav-locked", open
      );

      toggle.setAttribute("aria-expanded", String(open));
      nav.inert = mobile.matches && !open;

      const label = toggle.querySelector(".sr-only");
      const text = open
        ? "Close navigation"
        : "Open navigation";

      if (label) label.textContent = text;
      else toggle.setAttribute("aria-label", text);

      if (open || (restoreFocus && mobile.matches)) {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      setNav(!isOpen());
    });

    backdrop.addEventListener("click", function () {
      setNav(false, true);
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false, true);
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;

      if (e.key === "Escape") {
        e.preventDefault();
        setNav(false, true);
      }

      if (e.key === "Tab") {
        const controls = [
          toggle,
          ...nav.querySelectorAll(
            'a[href], button:not([disabled]), ' +
            '[tabindex]:not([tabindex="-1"])'
          )
        ].filter(el => el.getClientRects().length);

        const index = controls.indexOf(document.activeElement);
        const next = index < 0 ? 0 :
          (index + (e.shiftKey ? -1 : 1) +
          controls.length) % controls.length;

        e.preventDefault();
        controls[next].focus();
      }
    });

    mobile.addEventListener("change", function () {
      setNav(false);
    });

    setNav(false);
  }

  const dialog = document.getElementById("signal-interpreter-modal");
  if (dialog && typeof dialog.showModal === "function") {
    const frame = dialog.querySelector("iframe");
    let previousFocus = null;
    document.addEventListener("click", function (e) {
      const opener = e.target.closest("[data-si-modal-open]");
      if (!opener || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      previousFocus = opener;
      if (!frame.hasAttribute("src")) frame.src = frame.dataset.src;
      if (!dialog.open) dialog.showModal();
      dialog.querySelector("[data-si-modal-close]").focus();
    });
    dialog.querySelector("[data-si-modal-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () {
      try {
        const active = frame.contentDocument?.activeElement;
        if (active && typeof active.blur === "function") {
          active.blur();
        }
      } catch (_) {}
      if (previousFocus) {
        previousFocus.focus({ preventScroll: true });
      }
    });
  }
  const thumbnail = document.querySelector("[data-sa7-video-play]");
  const player = document.getElementById("signal-audit-demo-player");
  if (thumbnail && player) {
    thumbnail.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const url = new URL(player.src);
      url.searchParams.set("autoplay", "1");
      player.src = url.toString();
      player.hidden = false;
      thumbnail.hidden = true;
      player.focus();
    });
  }
})();
