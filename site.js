// Enhance the navigation while keeping links available if JavaScript is disabled.
document.querySelectorAll('.site-header .nav').forEach((nav) => {
  const header = nav.closest('.header-inner');
  const button = document.createElement('button');
  const mobile = window.matchMedia('(max-width: 860px), (hover: none) and (pointer: coarse)');
  nav.id = 'main-navigation';
  button.type = 'button';
  button.className = 'nav-toggle';
  button.setAttribute('aria-controls', nav.id);
  button.innerHTML = "<span class=\"nav-toggle-icon\" aria-hidden=\"true\"></span><span class=\"nav-toggle-label\">Menu</span>";

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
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
