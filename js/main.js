(() => {
  'use strict';

  /* ---------- Palette ---------- */
  const INK = [11, 10, 9];
  const PAPER = [238, 231, 218];
  const RED = [178, 30, 40];
  const TEAL = [46, 92, 90];

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ].map(row => row.map(v => (v + 0.5) / 16));

  function hash(x, y, seed) {
    const v = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
    return v - Math.floor(v);
  }

  /* Renders a dithered scene into a canvas at low internal resolution,
     then lets CSS image-rendering:pixelated do the crisp upscale. */
  function ditherRender(canvas, w, h, lumFn, accentFn, accentColor, time) {
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h;
        const threshold = BAYER[y & 3][x & 3];
        let color;
        if (accentFn && accentFn(u, v, time) > threshold) {
          color = accentColor || RED;
        } else {
          const l = lumFn(u, v, time);
          color = l > threshold ? PAPER : INK;
        }
        const idx = (y * w + x) * 4;
        img.data[idx] = color[0];
        img.data[idx + 1] = color[1];
        img.data[idx + 2] = color[2];
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function dist(x1, y1, x2, y2) { return Math.hypot(x1 - x2, y1 - y2); }
  function clamp01(n) { return Math.max(0, Math.min(1, n)); }
  function pool(u, v, cx, cy, r, power, strength) {
    const core = clamp01(1 - dist(u, v, cx, cy) / r);
    return Math.pow(core, power) * strength;
  }
  function sparkle(u, v, w, h, t, rarity, strength) {
    return hash(Math.floor(u * w), Math.floor(v * h), t) > rarity ? strength : 0;
  }

  /* ---------- Scene definitions — mostly dark, one controlled light pool ---------- */
  const SCENES = {
    hero(u, v, t) {
      const glow = pool(u, v, 0.5, 1.08, 0.62, 2.4, 0.55);
      return clamp01(glow + sparkle(u, v, 180, 110, t, 0.978, 0.85));
    },
    about(u, v) {
      const glow = pool(u, v, 0.28, 0.22, 0.55, 2.2, 0.55);
      const floor = v > 0.86 ? 0.08 : 0;
      return clamp01(glow + floor);
    },
    bar(u, v) {
      const glow = pool(u, v, 0.5, 1.05, 0.65, 2.2, 0.5);
      const bottles = (v > 0.32 && v < 0.6 && Math.abs(((u * 7) % 1) - 0.5) < 0.06) ? 0.35 : 0;
      return clamp01(glow + bottles);
    },
    floor(u, v) {
      const ball = pool(u, v, 0.5, 0.14, 0.3, 2.4, 0.7);
      const spill = pool(u, v, 0.5, 0.14, 0.75, 2, 0.15);
      return clamp01(ball + spill);
    },
    dj(u, v) {
      const beamA = pool(u, v, 0.32, -0.1, 0.55 + v * 0.25, 2.6, 0.4);
      const beamB = pool(u, v, 0.68, -0.1, 0.55 + v * 0.25, 2.6, 0.4);
      return clamp01(Math.max(beamA, beamB) * (1 - v * 0.4));
    },
    vip(u, v) {
      return pool(u, v, 0.6, 0.5, 0.45, 2.6, 0.4);
    },
    corridor(u, v) {
      return pool(u, v, 0.5, 0.5, 0.12 + v * 0.35, 2, 0.55);
    },
    rooftop(u, v, t) {
      const skyGlow = v < 0.55 ? pool(u, v, 0.5, 0.05, 0.75, 1.6, 0.22) : 0;
      const star = v < 0.5 ? sparkle(u, v, 200, 120, 11, 0.985, 0.9) : 0;
      return clamp01(skyGlow + star);
    },
    map(u, v) {
      const lineX = Math.abs((u * 6) % 1 - 0.5) < 0.015 ? 0.12 : 0;
      const lineY = Math.abs((v * 6) % 1 - 0.5) < 0.015 ? 0.12 : 0;
      const pin = pool(u, v, 0.5, 0.4, 0.16, 2, 0.4);
      return clamp01(lineX + lineY + pin);
    },
    swatch(u, v) {
      return pool(u, v, 0.5, 0.5, 0.55, 2.2, 0.55);
    }
  };

  const ACCENTS = {
    hero(u, v) { return pool(u, v, 0.5, 1.15, 0.5, 2.6, 0.4); },
    about(u, v) { return pool(u, v, 0.28, 0.22, 0.3, 2.6, 0.45); },
    bar(u, v) { return v > 0.82 ? pool(u, 1, 0.5, 1, 0.55, 2, 0.3) : 0; },
    floor(u, v) { return pool(u, v, 0.5, 0.14, 0.2, 2.6, 0.55); },
    dj() { return 0; },
    vip(u, v) { return pool(u, v, 0.6, 0.5, 0.3, 2.6, 0.5); },
    corridor(u, v) { return (Math.floor(v * 8) % 3 === 0) ? pool(u, v, 0.5, v, 0.04, 1, 0.6) : 0; },
    rooftop(u, v) { return v > 0.72 && hash(Math.floor(u * 24), 1, 5) > 0.75 ? 0.4 : 0; },
    map(u, v) { return pool(u, v, 0.5, 0.4, 0.08, 2, 0.9); },
    swatch(u, v) { return pool(u, v, 0.5, 0.5, 0.32, 2.4, 0.55); }
  };

  function mount(canvas, key, opts) {
    opts = opts || {};
    const w = opts.w || 72, h = opts.h || 54;
    const accentColor = opts.mood === 'red' ? RED : opts.mood === 'teal' ? TEAL : opts.mood === 'paper' ? PAPER : RED;
    ditherRender(canvas, w, h, SCENES[key], ACCENTS[key], accentColor, 0);
  }

  document.querySelectorAll('canvas[data-dither]').forEach(cv => {
    const key = cv.dataset.dither;
    if (!SCENES[key]) return;
    mount(cv, key, { mood: cv.dataset.mood, w: key === 'swatch' ? 40 : 96, h: key === 'swatch' ? 40 : 72 });
  });

  /* ---------- Animated hero grain ---------- */
  const heroCanvas = document.getElementById('hero-dither');
  if (heroCanvas) {
    let t = 0;
    const step = () => {
      t += 1;
      ditherRender(heroCanvas, 180, 110, SCENES.hero, ACCENTS.hero, RED, t);
      setTimeout(() => requestAnimationFrame(step), 140);
    };
    step();
  }

  /* ---------- Wordmark pixel-ghost ---------- */
  const ghostWrap = document.getElementById('wordmark-ghost');
  if (ghostWrap) {
    const ghostCanvas = ghostWrap.querySelector('canvas');
    const drawGhost = () => {
      const w = 96, h = 34;
      ghostCanvas.width = w;
      ghostCanvas.height = h;
      const ctx = ghostCanvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgb(178,30,40)';
      ctx.font = '900 30px Archivo Black, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText('AQUA', w / 2, h / 2 + 2);
    };
    drawGhost();
    const wordmark = document.getElementById('wordmark');
    setInterval(() => {
      wordmark.classList.remove('glitching');
      void wordmark.offsetWidth;
      wordmark.classList.add('glitching');
    }, 5200);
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
  const heroLine = 'Пиксель-дизерная эстетика. Живой бар. Один акцентный цвет.';
  setTimeout(() => typeInto(heroSub, heroLine, 40), 700);

  const aboutLede = document.getElementById('about-lede');
  const aboutText = 'AQUA — коктейльный бар с фирменным цифровым почерком: дизерная графика вместо неона, продуманный звук и авторская барная карта.';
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
