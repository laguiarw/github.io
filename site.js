// Enhance the navigation while keeping links available if JavaScript is disabled.
document.querySelectorAll('.site-header .nav').forEach((nav) => {
  const header = nav.closest('.header-inner');
  const button = document.createElement('button');
  const mobile = window.matchMedia('(max-width: 900px)');
  nav.id = 'main-navigation';
  button.type = 'button';
  button.className = 'nav-toggle';
  button.setAttribute('aria-controls', nav.id);
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>';

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    button.querySelector('path').setAttribute('d', open ? 'M6 6l12 12M6 18L18 6' : 'M3 6h18M3 12h18M3 18h18');
  };

  setOpen(false);
  nav.before(button);
  header.classList.add('nav-ready');
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  mobile.addEventListener('change', () => {
    if (mobile.matches && nav.contains(document.activeElement)) button.focus();
    setOpen(false);
  });
});
