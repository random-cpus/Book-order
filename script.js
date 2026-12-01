// Feature-detect native Popover support and load polyfill only when missing.
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

const header = document.getElementById("site-header");
const headerInner = header?.querySelector(".header-inner");
const menuButton = header?.querySelector(".menu-button");
const siteMenu = document.getElementById("site-menu");

if (header && headerInner && menuButton && siteMenu) {
  let wasWide = false;

  const syncNavLayout = () => {
    const wasOpen = siteMenu.matches(":popover-open");
    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    siteMenu.removeAttribute("popover");

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

    if (fitsInline) {
      menuButton.setAttribute("aria-expanded", "false");
    } else {
      header.classList.remove("is-wide");
      siteMenu.setAttribute("popover", "auto");
      if (wasOpen && !wasWide) {
        try {
          siteMenu.showPopover();
        } catch {
          // Ignore if polyfill is still initializing.
        }
      }
      menuButton.setAttribute("aria-expanded", String(siteMenu.matches(":popover-open")));
    }

    wasWide = fitsInline;
    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  };

  siteMenu.addEventListener("toggle", (event) => {
    if (!header.classList.contains("is-wide")) {
      menuButton.setAttribute("aria-expanded", String(event.newState === "open"));
    }
  });

  // Close mobile popover menu when selecting an in-page section link.
  siteMenu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link && !header.classList.contains("is-wide") && siteMenu.matches(":popover-open")) {
      siteMenu.hidePopover();
    }
  });

  const observer = new ResizeObserver(() => {
    syncNavLayout();
  });
  observer.observe(header);
  observer.observe(siteMenu);
  syncNavLayout();
}

// Keep blank CTA links (href="") from triggering an unintentional page reload before links are configured.
document.addEventListener("click", (event) => {
  const anchor = event.target.closest("a");
  if (!anchor) return;
  if (anchor.getAttribute("href") === "") {
    event.preventDefault();
  }
});
