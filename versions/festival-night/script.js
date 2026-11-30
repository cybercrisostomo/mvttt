(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const nav = $('.masthead');
  const menu = $('.menu');
  const links = $$('.masthead nav a');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open navigation'); menu.textContent = '☰'; };
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.textContent = open ? '×' : '☰';
  });
  links.forEach(link => link.addEventListener('click', closeMenu));
  addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  const sections = ['signal', 'work', 'about', 'contact'].map(id => document.getElementById(id));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) links.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }), { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => spy.observe(section));
  }
  const progress = $('.progress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const clock = $('.clock');
  const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + ' PHT'; };
  tick(); setInterval(tick, 30000);

  const filterButtons = $$('.filters button');
  const cards = $$('.project[data-category]');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
  }));

  const pin = $('.pull');
  pin.addEventListener('click', event => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.classList.add('pulled');
    if (!reduceMotion) for (let i = 0; i < 30; i++) {
      const spark = document.createElement('i');
      const angle = Math.PI * 2 * i / 30;
      spark.className = 'spark';
      spark.style.left = `${rect.left + rect.width / 2}px`;
      spark.style.top = `${rect.top + rect.height / 2}px`;
      spark.style.setProperty('--x', `${Math.cos(angle) * (35 + Math.random() * 65)}px`);
      spark.style.setProperty('--y', `${Math.sin(angle) * (35 + Math.random() * 65)}px`);
      document.body.append(spark);
      spark.addEventListener('animationend', () => spark.remove(), { once: true });
    }
    setTimeout(() => pin.classList.remove('pulled'), 800);
  });

  const film = $('.film');
  const filmFrame = $('.film-frame');
  $('.play-film').addEventListener('click', async () => {
    const limited = matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData;
    if (limited) { $('.video-note').textContent = 'Footage is paused on small screens or when data saver is on.'; return; }
    if (!film.src) film.src = '../../background-optimized.mp4';
    try { await film.play(); filmFrame.classList.add('playing'); }
    catch { $('.video-note').textContent = 'This browser could not play the footage.'; }
  });
  film.addEventListener('pause', () => filmFrame.classList.remove('playing'));
  film.addEventListener('ended', () => filmFrame.classList.remove('playing'));

  const audio = $('.music');
  const sound = $('.sound');
  sound.addEventListener('click', async () => {
    if (audio.paused) {
      try { await audio.play(); sound.setAttribute('aria-pressed', 'true'); sound.querySelector('span').textContent = 'Pause music'; }
      catch { sound.querySelector('span').textContent = 'Music unavailable'; }
    } else { audio.pause(); sound.setAttribute('aria-pressed', 'false'); sound.querySelector('span').textContent = 'Play music'; }
  });

  // Setup value: replace this with a real recipient before enabling mailto delivery.
  const CONTACT_EMAIL = 'you@domain.com';
  $('.mail').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const note = $('.form-note');
    if (CONTACT_EMAIL === 'you@domain.com') { note.textContent = 'The email recipient still needs setup. Please use one of the social links.'; return; }
    const data = new FormData(form);
    const subject = `Hello mvtt — ${data.get('name')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your mail app should open with the message ready.';
  });
})();
