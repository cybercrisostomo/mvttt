(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const header = $('.header');
  const navLinks = $$('.header nav a');
  const navToggle = $('.nav-toggle');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const theme = $('.mode');
  let darkroom = false;
  try { darkroom = localStorage.getItem('after-explosion-theme') === 'dark'; } catch { /* Optional preference. */ }
  document.body.classList.toggle('darkroom', darkroom);
  theme.setAttribute('aria-pressed', String(darkroom));
  theme.addEventListener('click', () => {
    const on = document.body.classList.toggle('darkroom');
    theme.setAttribute('aria-pressed', String(on));
    try { localStorage.setItem('after-explosion-theme', on ? 'dark' : 'light'); } catch { /* Optional preference. */ }
  });

  const setMenu = open => {
    header.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.textContent = open ? 'Close' : 'Index';
  };
  navToggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });

  const records = $$('.record');
  records.forEach(record => record.addEventListener('toggle', () => {
    if (record.open) records.forEach(other => { if (other !== record) other.open = false; });
  }));
  const filters = $$('.archive-filter button');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    records.forEach(record => {
      const show = button.dataset.filter === 'all' || record.dataset.category === button.dataset.filter;
      record.hidden = !show;
      if (!show) record.open = false;
    });
  }));

  const sectionIds = ['method', 'archive', 'fieldnote', 'contact'];
  const sections = sectionIds.map(id => document.getElementById(id));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }), { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach(section => spy.observe(section));
  }
  const progress = $('.progress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', updateProgress, { passive: true }); updateProgress();
  $('.back-top').addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  const audio = $('.music');
  const audioButton = $('.audio-toggle');
  audioButton.addEventListener('click', async () => {
    if (audio.paused) {
      try { await audio.play(); audioButton.setAttribute('aria-pressed', 'true'); audioButton.querySelector('span').textContent = 'Pause music'; }
      catch { audioButton.querySelector('span').textContent = 'Music unavailable'; }
    } else { audio.pause(); audioButton.setAttribute('aria-pressed', 'false'); audioButton.querySelector('span').textContent = 'Play music'; }
  });

  // Setup value: replace this with the public recipient to enable mailto delivery.
  const CONTACT_EMAIL = 'you@domain.com';
  $('.note-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const note = $('.form-note');
    if (CONTACT_EMAIL === 'you@domain.com') { note.textContent = 'Email setup is still needed. Use one of the social links for now.'; return; }
    const data = new FormData(form);
    const subject = `Hello mvtt — ${data.get('name')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your mail app should open with the note ready.';
  });
})();
