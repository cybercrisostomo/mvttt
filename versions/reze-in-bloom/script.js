(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const header = $('.topbar');
  const menu = $('.menu');
  const links = $$('.topbar nav a');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  menu.addEventListener('click', () => {
    const open = header.classList.toggle('open');
    menu.textContent = open ? 'Close' : 'Index';
    menu.setAttribute('aria-expanded', String(open));
  });
  links.forEach(link => link.addEventListener('click', () => {
    header.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Index';
  }));
  addEventListener('keydown', event => { if (event.key === 'Escape') { header.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Index'; } });

  const items = $$('.archive-item[data-category]');
  const filters = $$('.archive-controls button');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    items.forEach(item => { item.hidden = button.dataset.filter !== 'all' && item.dataset.category !== button.dataset.filter; });
  }));

  const gardenButton = $('.garden');
  gardenButton.addEventListener('click', () => {
    const active = gardenButton.getAttribute('aria-pressed') !== 'true';
    gardenButton.setAttribute('aria-pressed', String(active));
    if (!active || reduced) return;
    for (let index = 0; index < 24; index++) {
      const petal = document.createElement('span');
      petal.className = 'petal-drop';
      petal.textContent = index % 3 === 0 ? '✿' : '❀';
      petal.style.left = `${Math.random() * innerWidth}px`;
      petal.style.animationDelay = `${Math.random() * 1.5}s`;
      petal.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
      document.body.append(petal);
      petal.addEventListener('animationend', () => petal.remove(), { once: true });
    }
    setTimeout(() => gardenButton.setAttribute('aria-pressed', 'false'), 1800);
  });

  const reveal = $('.reveal-note');
  reveal.addEventListener('click', () => {
    const open = reveal.getAttribute('aria-expanded') !== 'true';
    reveal.setAttribute('aria-expanded', String(open));
    $('#memory').hidden = !open;
  });

  const inkButton = $('.ink-toggle');
  try { document.body.classList.toggle('ink-mode', localStorage.getItem('bloom-ink') === 'on'); } catch { /* Optional preference. */ }
  inkButton.setAttribute('aria-pressed', String(document.body.classList.contains('ink-mode')));
  inkButton.addEventListener('click', () => {
    const on = document.body.classList.toggle('ink-mode');
    inkButton.setAttribute('aria-pressed', String(on));
    try { localStorage.setItem('bloom-ink', on ? 'on' : 'off'); } catch { /* Optional preference. */ }
  });

  const pageLinks = [...document.querySelectorAll('.topbar nav a')];
  const pageSections = ['practice', 'work', 'notes', 'write'].map(id => document.getElementById(id));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) pageLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }), { rootMargin: '-40% 0px -50% 0px' });
    pageSections.forEach(section => observer.observe(section));
  }
  const bar = $('.progress');
  const update = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
  addEventListener('scroll', update, { passive: true }); update();
  $('.top').addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // Setup value: replace this with the public email recipient to enable mailto delivery.
  const CONTACT_EMAIL = 'you@domain.com';
  $('.letter-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const note = $('.form-note');
    if (CONTACT_EMAIL === 'you@domain.com') { note.textContent = 'The recipient still needs setup. Please use one of the social links.'; return; }
    const data = new FormData(form);
    const subject = `A note from ${data.get('name')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email app should open with the note ready.';
  });
})();
