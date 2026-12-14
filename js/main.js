(() => {
  // Marquee: clone items once so the loop is seamless
  const track = document.querySelector('.marquee-track');
  if (track) {
    [...track.children].forEach(el => {
      const c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.tabIndex = -1;
      track.appendChild(c);
    });
  }

  // Reveal on scroll
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12 });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));

  // Back to top + year
  document.querySelector('.to-top')?.addEventListener('click', e => {
    e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  // Sticky header: add background once scrolled
  const nav = document.querySelector('.site-nav');
  const onScroll = () => nav?.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const burger = document.querySelector('.burger');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('.burger-label').textContent = open ? 'Close' : 'Menu';
  };
  burger?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
  matchMedia('(min-width:768px)').addEventListener('change', e => e.matches && setMenu(false));
})();

// Before / after sliders
document.querySelectorAll('.ba input').forEach(r =>
  r.addEventListener('input', () => r.closest('.ba').style.setProperty('--p', r.value + '%')));

// Sticky jump nav (case study): appears after the process list scrolls away, tracks the current section
(() => {
  const jump = document.querySelector('.jump'), hdr = document.querySelector('.site-nav'), steps = document.querySelector('.steps');
  if (!jump || !hdr || !steps) return;
  const links = [...jump.querySelectorAll('a')], list = jump.firstElementChild;
  links.forEach(l => l.setAttribute('data-text', l.textContent.trim())); // reserves the bold width so the active link doesn't nudge its neighbours
  const setNavH = () => document.documentElement.style.setProperty('--nav-h', hdr.offsetHeight + 'px');
  new ResizeObserver(setNavH).observe(hdr, { box: 'border-box' }); setNavH();
  const update = () => {
    setNavH();
    const past = steps.getBoundingClientRect().bottom < hdr.offsetHeight;
    jump.classList.toggle('show', past);
    if (!past) links.forEach(l => l.classList.remove('active'));
    const max = document.documentElement.scrollHeight - innerHeight;
    jump.style.setProperty('--prog', (max > 0 ? scrollY / max * 100 : 0) + '%');
  };
  addEventListener('scroll', update, { passive: true }); update();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || !jump.classList.contains('show')) return;
    links.forEach(l => l.classList.toggle('active', l.hash === '#' + e.target.id));
    const a = jump.querySelector('a.active');
    if (a) list.scrollTo({ left: a.offsetLeft - list.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
  }), { rootMargin: '-30% 0px -60% 0px' });
  links.forEach(l => { const s = document.querySelector(l.hash); if (s) io.observe(s); });
})();

// Theme toggle: dark by default, remembers the visitor's choice
(() => {
  const root = document.documentElement, btn = document.querySelector('.theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]') || Object.assign(document.head.appendChild(document.createElement('meta')), { name: 'theme-color' });
  const read = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
  const apply = t => {
    root.setAttribute('data-bs-theme', t);
    meta.content = t === 'light' ? '#f5f4ef' : '#1e1e1e';
    if (btn) {
      btn.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      btn.title = t === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    }
  };
  apply(root.getAttribute('data-bs-theme') === 'light' ? 'light' : 'dark');
  btn?.addEventListener('click', () => {
    const next = root.getAttribute('data-bs-theme') === 'light' ? 'dark' : 'light';
    root.classList.add('theme-anim'); apply(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    setTimeout(() => root.classList.remove('theme-anim'), 400);
  });
  // keep other open tabs in sync
  addEventListener('storage', e => { if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue); });
})();
