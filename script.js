{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* Menú móvil */
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  /* Cabecera al hacer scroll */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Aparición al hacer scroll */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.setProperty('--delay', (i % 4) * 0.12 + 's');
    revealObserver.observe(el);
  });

  /* Pétalos */
  const petalColors = ['#f3dfd8', '#ead0c6', '#f8ece6', '#e2c4b6', '#ffffff'];
  const layer = document.querySelector('.petals');
  function spawnPetal(x, y, opts = {}) {
    const p = document.createElement('span');
    p.className = 'petal' + (opts.heart ? ' heart' : '');
    const size = opts.size || 8 + Math.random() * 10;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    p.style.width = size + 'px';
    p.style.height = size * (opts.heart ? 1 : 0.75) + 'px';
    if (!opts.heart) p.style.background = petalColors[Math.floor(Math.random() * petalColors.length)];
    p.style.setProperty('--dx', (opts.dx ?? (Math.random() - 0.5) * 120) + 'px');
    p.style.setProperty('--dy', (opts.dy ?? 80 + Math.random() * 120) + 'px');
    p.style.setProperty('--rot', (Math.random() * 540 - 270) + 'deg');
    p.style.animationDuration = (opts.duration || 1.4 + Math.random()) + 's';
    layer.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }

  if (!reduce) {
    /* Lluvia suave de pétalos en la portada */
    const hero = document.querySelector('.hero');
    setInterval(() => {
      if (document.hidden || window.scrollY > hero.offsetHeight) return;
      spawnPetal(Math.random() * window.innerWidth, -20, {
        dx: (Math.random() - 0.3) * 200,
        dy: window.innerHeight * (0.6 + Math.random() * 0.4),
        duration: 6 + Math.random() * 4,
        size: 8 + Math.random() * 8
      });
    }, 650);

    /* Estallido de pétalos y corazones al hacer clic */
    document.addEventListener('click', e => {
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const r = 50 + Math.random() * 70;
        spawnPetal(e.clientX, e.clientY, {
          dx: Math.cos(a) * r,
          dy: Math.sin(a) * r + 40,
          duration: 0.9 + Math.random() * 0.6,
          heart: i % 4 === 0,
          size: i % 4 === 0 ? 12 : 7 + Math.random() * 6
        });
      }
    });
  }

  if (finePointer && !reduce) {
    document.body.classList.add('has-cursor');
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    const ringLabel = ring.querySelector('span');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    let lastTrail = 0;

    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      const now = performance.now();
      if (now - lastTrail > 70) {
        lastTrail = now;
        spawnPetal(mx, my, { size: 5 + Math.random() * 5, dx: (Math.random() - 0.5) * 40, dy: 30 + Math.random() * 40, duration: 1 });
      }
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();

    /* El anillo crece sobre enlaces, botones y tarjetas */
    document.querySelectorAll('a, button, input, textarea, .card, .bride, .steps li').forEach(el => {
      el.addEventListener('mouseenter', () => {
        ring.classList.add('hover');
        if (el.matches('.card')) { ring.classList.add('label'); ringLabel.textContent = 'Ver'; }
        if (el.matches('.bride')) { ring.classList.add('label'); ringLabel.textContent = '♡'; }
      });
      el.addEventListener('mouseleave', () => ring.classList.remove('hover', 'label'));
    });
    document.addEventListener('mousedown', () => ring.classList.add('down'));
    document.addEventListener('mouseup', () => ring.classList.remove('down'));
    document.addEventListener('mouseleave', () => document.body.classList.add('cursor-out'));
    document.addEventListener('mouseenter', () => document.body.classList.remove('cursor-out'));

    /* Inclinación 3D de las tarjetas */
    document.querySelectorAll('.card, .bride').forEach(card => {
      const media = card.querySelector('.card-media, .bride-media');
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        media.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) scale(1.03)`;
        media.style.setProperty('--sx', (px + 0.5) * 100 + '%');
        media.style.setProperty('--sy', (py + 0.5) * 100 + '%');
      });
      card.addEventListener('mouseleave', () => { media.style.transform = ''; });
    });

    /* Botones magnéticos */
    document.querySelectorAll('.btn, .nav-cta').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

    /* Ramas de la portada que siguen al ratón */
    const decos = document.querySelectorAll('[data-depth]');
    window.addEventListener('mousemove', e => {
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      decos.forEach(d => {
        const depth = parseFloat(d.dataset.depth);
        d.style.translate = `${x * depth}px ${y * depth}px`;
      });
    });
  }

  /* Formulario */
  const form = document.querySelector('.appointment-form');
  form.addEventListener('submit', () => {
    if (reduce) return;
    const r = form.querySelector('button').getBoundingClientRect();
    for (let i = 0; i < 24; i++) {
      spawnPetal(r.left + r.width / 2, r.top, {
        dx: (Math.random() - 0.5) * 300,
        dy: -60 - Math.random() * 160,
        heart: i % 3 === 0,
        duration: 1.4
      });
    }
  });
}
