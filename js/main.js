(() => {
  'use strict';

  /* ---------- Detailed pixel-art sprites ---------- */
  document.querySelectorAll('canvas[data-sprite]').forEach(cv => {
    const sprite = window.SPRITES[cv.dataset.sprite];
    const scale = cv.dataset.scale === 'fill' ? 0 : (Number(cv.dataset.scale) || 3);
    if (sprite) window.PixelArt.paintSprite(cv, sprite.rows, sprite.key, scale);
  });

  /* ---------- Wordmark pixel-ghost ---------- */
  const wordmark = document.getElementById('wordmark');
  const ghostWrap = document.getElementById('wordmark-ghost');
  if (ghostWrap) {
    const ghostCanvas = ghostWrap.querySelector('canvas');
    const w = 96, h = 34;
    ghostCanvas.width = w;
    ghostCanvas.height = h;
    const ctx = ghostCanvas.getContext('2d');
    ctx.fillStyle = 'rgb(178,30,40)';
    ctx.font = '900 30px Unbounded, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('AQUA', w / 2, h / 2 + 2);
    setInterval(() => {
      wordmark.classList.remove('glitching');
      void wordmark.offsetWidth;
      wordmark.classList.add('glitching');
    }, 5200);
  }

  /* ---------- Hero fireflies ---------- */
  const fireflyCanvas = document.getElementById('hero-fireflies');
  if (fireflyCanvas) {
    const ctx = fireflyCanvas.getContext('2d');
    const hero = document.getElementById('hero');
    let W, H, flies;
    const COLORS = ['#e8a33d', '#eee7da', '#b21e28'];

    function resize() {
      W = fireflyCanvas.width = hero.clientWidth;
      H = fireflyCanvas.height = hero.clientHeight;
    }
    function makeFlies() {
      const count = Math.min(22, Math.floor((W * H) / 45000));
      flies = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: H * 0.45 + Math.random() * H * 0.55,
        r: 1 + Math.random() * 1.5,
        speed: 0.12 + Math.random() * 0.25,
        drift: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    }
    function tick(t) {
      ctx.clearRect(0, 0, W, H);
      flies.forEach(f => {
        f.y -= f.speed;
        f.x += f.drift + Math.sin(t / 1400 + f.phase) * 0.15;
        if (f.y < H * 0.35) { f.y = H; f.x = Math.random() * W; }
        ctx.globalAlpha = 0.45 + Math.sin(t / 600 + f.phase) * 0.35;
        ctx.fillStyle = f.color;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.r, f.r);
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }
    resize();
    makeFlies();
    requestAnimationFrame(tick);
    window.addEventListener('resize', () => { resize(); makeFlies(); });
  }

  /* ---------- Header scroll + mobile nav ---------- */
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  navToggle.addEventListener('click', () => siteNav.classList.toggle('nav-open'));
  siteNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => siteNav.classList.remove('nav-open')));

  /* ---------- Scroll reveal ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---------- Typewriter ---------- */
  function typeInto(el, text, speed) {
    el.textContent = '';
    let i = 0;
    const tick = () => {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(tick, speed);
      }
    };
    tick();
  }

  const heroSub = document.getElementById('typewriter');
  const heroLine = 'Пиксельная графика вместо неона. Живой бар, честный звук.';
  setTimeout(() => typeInto(heroSub, heroLine, 40), 700);

  const aboutLede = document.getElementById('about-lede');
  const aboutText = 'AQUA — коктейльный бар с фирменным цифровым почерком: детальная пиксельная графика вместо неона, продуманный звук и авторская барная карта.';
  const aboutObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        typeInto(aboutLede, aboutText, 16);
        aboutObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  if (aboutLede) aboutObserver.observe(aboutLede);

  /* ---------- Week select ---------- */
  const weekRows = document.querySelectorAll('.week-row');
  const weekTitle = document.getElementById('week-detail-title');
  const weekDesc = document.getElementById('week-detail-desc');
  weekRows.forEach(row => {
    row.addEventListener('click', () => {
      weekRows.forEach(r => r.classList.remove('week-active'));
      row.classList.add('week-active');
      weekTitle.textContent = row.dataset.title;
      weekDesc.textContent = row.dataset.desc;
    });
  });
})();
