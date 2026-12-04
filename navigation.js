const header = document.querySelector('.top');
if (header) {
  let ticking = false;
  const syncHeader = () => {
    ticking = false;
    header.dataset.scrolled = window.scrollY > 16 ? 'true' : 'false';
  };
  syncHeader();
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(syncHeader);
  }, { passive: true });
}

// Gliding iOS Glass Nav Pill
const desktopMenu = document.querySelector('.desktop-menu');
const navPill = desktopMenu?.querySelector('.nav-pill');
if (desktopMenu && navPill) {
  const navItems = [...desktopMenu.querySelectorAll(':scope > a:not(.button)')];
  const showPill = link => {
    navPill.style.width = `${link.offsetWidth}px`;
    navPill.style.transform = `translate3d(${link.offsetLeft}px, -50%, 0)`;
    navPill.dataset.visible = 'true';
  };
  const hidePill = () => {
    navPill.dataset.visible = 'false';
  };
  for (const link of navItems) {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') showPill(link);
    });
    link.addEventListener('focusin', () => showPill(link));
  }
  desktopMenu.addEventListener('pointerleave', hidePill);
  desktopMenu.addEventListener('focusout', event => {
    if (!desktopMenu.contains(event.relatedTarget)) hidePill();
  });
}

const menu = document.querySelector('.mobile-menu');
if (menu) {
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    menu.open = false;

    const destination = new URL(link.href);
    const { origin, pathname, search } = window.location;
    if (!destination.hash || destination.origin !== origin ||
        destination.pathname !== pathname || destination.search !== search) return;

    const section = document.getElementById(destination.hash.slice(1));
    if (!section) return;
    if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  });

  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary').focus();
  });

  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });

  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
}
