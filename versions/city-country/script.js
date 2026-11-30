(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const rail = $('.rail');
  const menu = $('.rail-menu');
  const navLinks = $$('.rail nav a');
  const modeButtons = $$('[data-mode-choice]');
  const modeCaption = $('.mode-caption');
  const modes = {
    city: 'Neon in the distance. A page still open.',
    country: 'A quieter horizon. A page still open.'
  };
  const modePreference = (() => { try { return localStorage.getItem('city-country-mode'); } catch { return null; } })();
  function setMode(mode) {
    document.documentElement.dataset.mode = mode;
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modeChoice === mode)));
    modeCaption.textContent = modes[mode];
    try { localStorage.setItem('city-country-mode', mode); } catch { /* Optional preference. */ }
  }
  modeButtons.forEach(button => button.addEventListener('click', () => {
    setMode(button.dataset.modeChoice);
    const panel = $('.cover-panel');
    panel.classList.remove('panel-hit');
    requestAnimationFrame(() => panel.classList.add('panel-hit'));
  }));
  if (modePreference === 'country') setMode('country');

  menu.addEventListener('click', () => {
    const open = rail.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Chapters';
  });
  navLinks.forEach(link => link.addEventListener('click', () => {
    rail.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Chapters';
  }));
  addEventListener('keydown', event => { if (event.key === 'Escape') { rail.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Chapters'; } });

  const filters = $$('.filter-strip button');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    $$('[data-category]').forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
  }));

  const sections = ['cover', 'practice', 'work', 'story', 'contact'].map(id => document.getElementById(id));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }), { rootMargin: '-42% 0px -50% 0px' });
    sections.forEach(section => observer.observe(section));
  }
  const bar = $('.readline');
  const updateReading = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', updateReading, { passive: true }); updateReading();
  $('.up').addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

  // Setup value: replace this with a public recipient to enable the email form.
  const CONTACT_EMAIL = 'you@domain.com';
  $('.contact-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const note = $('.form-note');
    if (CONTACT_EMAIL === 'you@domain.com') { note.textContent = 'Email setup is needed first. Use one of the social links for now.'; return; }
    const data = new FormData(form);
    const subject = `Hello mvtt — ${data.get('name')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your mail app should open with the message ready.';
  });
})();
