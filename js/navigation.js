export function initNavigation() {
  const button = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  const desktop = window.matchMedia('(min-width: 48rem)');

  function setExpanded(expanded) {
    button.setAttribute('aria-expanded', String(expanded));
    nav.hidden = !desktop.matches && !expanded;
  }

  function updateLayout() {
    const focusInMenu = nav.contains(document.activeElement);
    const focusOnButton = document.activeElement === button;
    button.hidden = desktop.matches;
    setExpanded(!desktop.matches && focusInMenu);
    if (desktop.matches && focusOnButton) nav.querySelector('a').focus();
  }

  button.addEventListener('click', () => {
    setExpanded(button.getAttribute('aria-expanded') === 'false');
  });

  nav.addEventListener('click', (event) => {
    const target = event.target.closest('a');
    if (!target || desktop.matches) return;
    const section = document.querySelector(target.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    setExpanded(false);
  });

  button.closest('header').addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      button.focus();
    }
  });

  desktop.addEventListener('change', updateLayout);
  updateLayout();
}
