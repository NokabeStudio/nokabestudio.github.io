import { initNavigation } from './navigation.js';

initNavigation();

const mobile = window.matchMedia('(max-width: 47.99rem)');

document.querySelectorAll('.service').forEach((service) => {
  const toggle = service.querySelector('.service-toggle');

  function updateLayout() {
    toggle.hidden = !mobile.matches;
    service.tabIndex = mobile.matches ? -1 : 0;
    toggle.setAttribute('aria-expanded', 'false');
  }

  service.querySelector('.service-intro').addEventListener('click', () => {
    if (!mobile.matches) return;
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
  });

  mobile.addEventListener('change', updateLayout);
  updateLayout();
});
