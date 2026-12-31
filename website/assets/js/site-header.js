(function () {
  const header = document.querySelector('[data-site-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  if (!header || !toggle || !nav) return;
  const mobile = window.matchMedia('(max-width: 860px)');
  const backdrop = document.createElement('div');
  backdrop.className = 'site-header__backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  header.appendChild(backdrop);
  if (!nav.id) nav.id = 'sa-mobile-navigation';
  toggle.setAttribute('aria-controls', nav.id);
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  function setMenu(open, restoreFocus = false) {
    open = open && mobile.matches;
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-menu-open', open);
    document.documentElement.classList.toggle('sa-nav-locked', open);
    toggle.setAttribute('aria-expanded', String(open));
    nav.inert = mobile.matches && !open;
    const label = toggle.querySelector('.sr-only');
    if (label) label.textContent = open ? 'Close navigation' : 'Open navigation';
    else toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (open || (restoreFocus && mobile.matches)) toggle.focus();
  }
  toggle.addEventListener('click', () => setMenu(!isOpen()));
  backdrop.addEventListener('click', () => setMenu(false, true));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false, true);
  });
  document.addEventListener('keydown', event => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === 'Tab') {
      const controls = [toggle, ...nav.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(el => el.getClientRects().length);
      const index = controls.indexOf(document.activeElement);
      event.preventDefault();
      controls[(index < 0 ? 0 : (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length)].focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  setMenu(false);
})();
