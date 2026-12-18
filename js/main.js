/* vlas en gras
   - mobiel menu
   - onderdelen die in beeld komen
   - slingers: alles wat aan een koord hangt beweegt een klein beetje
   - het wisselende woord
   - het appje bij reserveren
   - de meelopende knop */

(() => {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const klem = (v, min, max) => Math.min(max, Math.max(min, v));

  /* ---------- mobiel menu ---------- */
  const toggle = document.querySelector('.nav__toggle');
  const links = document.getElementById('nav-links');
  if (toggle && links) {
    const zetOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      links.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', () => zetOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) zetOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') zetOpen(false); });
  }

  /* ---------- onderdelen komen rustig in beeld ---------- */
  const toonKijker = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add('is-zichtbaar');
      toonKijker.unobserve(item.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.toon').forEach((el) => toonKijker.observe(el));

  /* ---------- slingers ----------
     Elke slinger is een gedempte slinger met een eigen slingertijd (data-slinger, in seconden).
     Scrollen geeft een heel klein duwtje; daarna komt hij snel tot rust.
     Het blijft bewust subtiel: hooguit een paar graden. */
  const slingers = [...document.querySelectorAll('[data-slinger]')].map((el, i) => ({
    el,
    hoek: 0,
    snelheid: 0,
    inBeeld: false,
    omega: (2 * Math.PI) / (parseFloat(el.dataset.slinger) || 3),
    kracht: parseFloat(el.dataset.kracht) || 1,
    // 'stil': krijgt alleen een duwtje als hij in beeld komt en hangt daarna stil
    stil: el.hasAttribute('data-stil'),
    fase: i * 1.9,
  }));

  if (!rustig && slingers.length) {
    const MAX = 0.035;     // grootste uitslag, in radialen (2 graden)
    const DEMPING = 0.18;
    let bezig = false;
    let vorige = 0;

    const tik = (nu) => {
      const dt = Math.min((nu - vorige) / 1000, 0.05);
      vorige = nu;
      let iets = false;
      for (const s of slingers) {
        if (!s.inBeeld) continue;
        if (s.stil && Math.abs(s.hoek) < 0.0004 && Math.abs(s.snelheid) < 0.002) {
          if (s.hoek !== 0) { s.hoek = 0; s.snelheid = 0; s.el.style.transform = ''; }
          continue;
        }
        iets = true;
        const versnelling = -s.omega * s.omega * s.hoek - 2 * (s.stil ? 0.3 : DEMPING) * s.omega * s.snelheid;
        s.snelheid += versnelling * dt;
        s.hoek += s.snelheid * dt;
        if (Math.abs(s.hoek) > MAX) { s.hoek = Math.sign(s.hoek) * MAX; s.snelheid *= -0.25; }
        const zucht = s.stil ? 0 : Math.sin((nu / 1000) * s.omega * 0.7 + s.fase) * 0.005;
        s.el.style.transform = `rotate(${(s.hoek + zucht).toFixed(4)}rad)`;
      }
      if (iets) requestAnimationFrame(tik); else bezig = false;
    };
    const start = () => {
      if (bezig) return;
      bezig = true;
      vorige = performance.now();
      requestAnimationFrame(tik);
    };

    const slingerKijker = new IntersectionObserver((items) => {
      items.forEach((item) => {
        const s = slingers.find((x) => x.el === item.target);
        if (s) s.inBeeld = item.isIntersecting;
      });
      start();
    }, { rootMargin: '10% 0px' });
    slingers.forEach((s) => slingerKijker.observe(s.el));

    // de kaartjes aan de waslijn: één duwtje op het moment dat ze goed in beeld komen
    const duwKijker = new IntersectionObserver((items) => {
      items.forEach((item) => {
        if (!item.isIntersecting) return;
        const s = slingers.find((x) => x.el === item.target);
        if (!s) return;
        const i = slingers.indexOf(s);
        s.snelheid = (i % 2 ? -1 : 1) * 0.085;
        if (s.hoek === 0) s.hoek = 0.0005;
        start();
      });
    }, { threshold: 0.35 });
    slingers.filter((s) => s.stil).forEach((s) => duwKijker.observe(s.el));

    let laatsteY = window.scrollY;
    window.addEventListener('scroll', () => {
      const dy = klem(window.scrollY - laatsteY, -70, 70);
      laatsteY = window.scrollY;
      slingers.forEach((s, i) => {
        if (s.inBeeld && !s.stil) s.snelheid = klem(s.snelheid + dy * 0.00012 * s.kracht * (0.75 + (i % 3) * 0.2), -0.12, 0.12);
      });
    }, { passive: true });
  }

  /* ---------- het wisselende woord ---------- */
  const woorden = [...document.querySelectorAll('.wissel > span')];
  if (woorden.length > 1 && !rustig) {
    let nu = 0;
    setInterval(() => {
      if (document.hidden) return;
      const weg = woorden[nu];
      nu = (nu + 1) % woorden.length;
      woorden.forEach((w) => w.classList.remove('is-weg'));
      weg.classList.remove('is-nu');
      weg.classList.add('is-weg');
      woorden[nu].classList.add('is-nu');
    }, 2300);
  }

  /* ---------- de meelopende knop: zichtbaar tussen de hero en het reserveren ---------- */
  const zweef = document.querySelector('.zweef');
  const hero = document.querySelector('.hero');
  const eind = document.getElementById('reserveren');
  if (zweef && hero && eind) {
    let heroInBeeld = true;
    let eindInBeeld = false;
    const zet = () => {
      const aan = !heroInBeeld && !eindInBeeld;
      zweef.classList.toggle('is-aan', aan);
      zweef.tabIndex = aan ? 0 : -1;
    };
    new IntersectionObserver(([item]) => { heroInBeeld = item.isIntersecting; zet(); }).observe(hero);
    new IntersectionObserver(([item]) => {
      // ook uit beeld laten zodra je voorbij het reserveren bent, bij de voet
      eindInBeeld = item.isIntersecting || item.boundingClientRect.top < 0;
      zet();
    }).observe(eind);
    zet();
  }
})();
