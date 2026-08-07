(() => {
  'use strict';

  /* ---------- Boot screen ---------- */
  const boot = document.getElementById('boot-screen');
  let booted = false;
  const dismissBoot = () => {
    if (booted) return;
    booted = true;
    boot.classList.add('boot-hidden');
  };
  boot.addEventListener('click', dismissBoot);
  window.addEventListener('keydown', dismissBoot, { once: true });
  setTimeout(dismissBoot, 3200);

  /* ---------- Header scroll state + mobile nav ---------- */
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  navToggle.addEventListener('click', () => siteNav.classList.toggle('nav-open'));
  siteNav.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => siteNav.classList.remove('nav-open'))
  );

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Typewriter effects ---------- */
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
  const heroLine = 'Пиксельный бар. Аркадные ночи. Ретро-коктейли.';
  setTimeout(() => typeInto(heroSub, heroLine, 45), 900);

  const aboutP = document.querySelector('.typewriter-p');
  const aboutObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        typeInto(aboutP, aboutP.dataset.full, 18);
        aboutObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  if (aboutP) aboutObserver.observe(aboutP);

  /* ---------- Hit-flash on CTA buttons ---------- */
  const flashOverlay = document.getElementById('flash-overlay');
  document.querySelectorAll('.pixel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      flashOverlay.classList.remove('flash-on');
      void flashOverlay.offsetWidth;
      flashOverlay.classList.add('flash-on');
    });
  });

  /* ---------- Day select (character-select style) ---------- */
  const dayCards = document.querySelectorAll('.day-card');
  const detailBox = document.getElementById('day-detail');
  const detailTitle = document.getElementById('day-detail-title');
  const detailDesc = document.getElementById('day-detail-desc');

  dayCards.forEach(card => {
    card.addEventListener('click', () => {
      dayCards.forEach(c => c.classList.remove('day-active'));
      card.classList.add('day-active');
      detailTitle.textContent = card.dataset.title;
      detailDesc.textContent = card.dataset.desc;
      detailBox.classList.remove('flicker');
      void detailBox.offsetWidth;
      detailBox.classList.add('flicker');
      flashOverlay.classList.remove('flash-on');
      void flashOverlay.offsetWidth;
      flashOverlay.classList.add('flash-on');
    });
  });

  /* ---------- Ambient pixel-bubble background canvas ---------- */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles;
  const PIXEL = 3;
  const COLORS = ['#00fff2', '#ff2079', '#b026ff', '#ffd400'];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticles() {
    const count = Math.min(70, Math.floor((W * H) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      size: PIXEL * (1 + Math.floor(Math.random() * 3)),
      speed: 0.15 + Math.random() * 0.5,
      drift: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 0.15 + Math.random() * 0.35
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      const px = Math.floor(p.x / PIXEL) * PIXEL;
      const py = Math.floor(p.y / PIXEL) * PIXEL;
      ctx.fillRect(px, py, p.size, p.size);
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    resize();
    makeParticles();
  });

  resize();
  makeParticles();
  requestAnimationFrame(tick);
})();
