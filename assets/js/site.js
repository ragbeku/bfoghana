(() => {
  "use strict";

  const body = document.body;
  body.classList.add("js-enabled");
  const openButton = document.querySelector("[data-menu-open]");
  const closeButton = document.querySelector("[data-menu-close]");
  const backdrop = document.querySelector("[data-drawer-close]");
  const drawer = document.querySelector("#mobile-drawer");
  let lastFocusedElement = null;

  const focusableSelector =
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openDrawer() {
    if (!drawer || !openButton) return;
    lastFocusedElement = document.activeElement;
    body.classList.add("drawer-open");
    drawer.removeAttribute("inert");
    drawer.setAttribute("aria-hidden", "false");
    openButton.setAttribute("aria-expanded", "true");
    window.setTimeout(() => closeButton?.focus(), 50);
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    if (!drawer || !openButton) return;
    body.classList.remove("drawer-open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");
    openButton.setAttribute("aria-expanded", "false");
    if (restoreFocus) lastFocusedElement?.focus();
  }

  openButton?.addEventListener("click", openDrawer);
  closeButton?.addEventListener("click", () => closeDrawer());
  backdrop?.addEventListener("click", () => closeDrawer());
  drawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeDrawer({ restoreFocus: false }));
  });

  document.addEventListener("keydown", (event) => {
    if (!body.classList.contains("drawer-open") || !drawer) return;

    if (event.key === "Escape") {
      closeDrawer();
      return;
    }

    if (event.key === "Tab") {
      const focusable = [...drawer.querySelectorAll(focusableSelector)];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  });

  const revealItems = document.querySelectorAll("[data-reveal]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const backToTop = document.querySelector("[data-back-to-top]");
  const updateBackToTop = () => {
    backToTop?.classList.toggle("is-visible", window.scrollY > 560);
  };
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();


  // One-time welcome and support message. Dismissal is remembered in this browser.
  const supportDialogKey = "bfo-support-dialog-dismissed-v1";
  let supportDialogDismissed = false;
  try {
    supportDialogDismissed = window.localStorage.getItem(supportDialogKey) === "yes";
  } catch (_) {
    supportDialogDismissed = false;
  }

  if (!supportDialogDismissed && document.body.classList.contains("bfo-site")) {
    const isHomepage = document.body.classList.contains("homepage");
    const involvedUrl = isHomepage ? "./get-involved/" : "../get-involved/";
    const dialog = document.createElement("dialog");
    dialog.className = "support-dialog";
    dialog.setAttribute("aria-labelledby", "support-dialog-title");
    dialog.innerHTML = `
      <div class="support-dialog-inner">
        <button class="support-dialog-close" type="button" aria-label="Close message">×</button>
        <div class="support-dialog-heading">
          <img src="${isHomepage ? "assets/images/bfo-flower-mark.png" : "../assets/images/bfo-flower-mark.png"}" alt="" width="76" height="76" />
          <h2 id="support-dialog-title">Help Us Take This Work Further</h2>
        </div>
        <div class="support-dialog-message">
          <p>Behind every meaningful effort is a commitment to people and the communities they call home. At Bearing Fruit Organization, our work is centred on creating opportunities, addressing real needs and helping people move towards a better future.</p>
          <p>There is still much to be done, and we cannot do it all alone. We welcome individuals and organizations who share our commitment and are willing to contribute in ways that make this work possible.</p>
          <p>Your support will help us reach more people, respond to more needs and continue the work where it matters most.</p>
          <p class="support-dialog-emphasis">If you would like to be part of this effort, we invite you to join us.</p>
        </div>
        <a class="support-dialog-cta" href="${involvedUrl}">Support Our Work</a>
      </div>`;
    document.body.append(dialog);

    const closeSupportDialog = () => {
      try { window.localStorage.setItem(supportDialogKey, "yes"); } catch (_) { /* Storage may be disabled. */ }
      dialog.close();
      dialog.remove();
    };
    dialog.querySelector(".support-dialog-close").addEventListener("click", closeSupportDialog);
    dialog.querySelector(".support-dialog-cta").addEventListener("click", () => {
      try { window.localStorage.setItem(supportDialogKey, "yes"); } catch (_) { /* Storage may be disabled. */ }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeSupportDialog();
    });
    window.setTimeout(() => {
      if (dialog.isConnected && typeof dialog.showModal === "function") dialog.showModal();
    }, 650);
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
