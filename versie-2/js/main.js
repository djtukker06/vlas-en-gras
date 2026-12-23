/* vlas en gras
   - mobiel menu
   - achtergrond die meekleurt, onderdelen die in beeld komen
   - slingers: alles wat aan een koord hangt zwaait mee
   - de fotostrook bij de kleuren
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

  /* ---------- achtergrond kleurt mee met het deel dat in het midden van het scherm staat ---------- */
  const midden = { rootMargin: '-50% 0px -50% 0px' };
  const kleurKijker = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (item.isIntersecting) document.body.dataset.bg = item.target.dataset.bg;
    });
  }, midden);
  document.querySelectorAll('[data-bg]').forEach((el) => kleurKijker.observe(el));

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
     Scrollen en een muis die erlangs gaat geven een duwtje; daarna komt hij vanzelf tot rust.
     Er blijft altijd een klein beetje beweging over, alsof de deur openstaat. */
  const slingers = [...document.querySelectorAll('[data-slinger]')].map((el, i) => ({
    el,
    hoek: 0,
    snelheid: 0,
    inBeeld: false,
    omega: (2 * Math.PI) / (parseFloat(el.dataset.slinger) || 3),
    kracht: parseFloat(el.dataset.kracht) || 1,
    fase: i * 1.9,
  }));

  if (!rustig && slingers.length) {
    const MAX = 0.13;      // grootste uitslag, in radialen (ruim 7 graden)
    const DEMPING = 0.09;
    let bezig = false;
    let vorige = 0;

    const tik = (nu) => {
      const dt = Math.min((nu - vorige) / 1000, 0.05);
      vorige = nu;
      let iets = false;
      for (const s of slingers) {
        if (!s.inBeeld) continue;
        iets = true;
        const versnelling = -s.omega * s.omega * s.hoek - 2 * DEMPING * s.omega * s.snelheid;
        s.snelheid += versnelling * dt;
        s.hoek += s.snelheid * dt;
        if (Math.abs(s.hoek) > MAX) { s.hoek = Math.sign(s.hoek) * MAX; s.snelheid *= -0.25; }
        const zucht = Math.sin((nu / 1000) * s.omega * 0.7 + s.fase) * 0.011;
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

    let laatsteY = window.scrollY;
    window.addEventListener('scroll', () => {
      const dy = klem(window.scrollY - laatsteY, -70, 70);
      laatsteY = window.scrollY;
      slingers.forEach((s, i) => {
        if (s.inBeeld) s.snelheid = klem(s.snelheid + dy * 0.0006 * s.kracht * (0.75 + (i % 3) * 0.2), -0.7, 0.7);
      });
    }, { passive: true });

    slingers.forEach((s) => {
      s.el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        s.snelheid = klem(s.snelheid + klem(e.movementX, -25, 25) * 0.0011 * s.kracht, -0.6, 0.6);
      });
    });
  }

  /* ---------- fotostrook: schuift opzij terwijl hij door het scherm loopt ---------- */
  const strook = document.querySelector('.strook');
  const baan = strook && strook.querySelector('.strook__baan');
  if (baan && !rustig) {
    let gepland = false;
    const schuif = () => {
      gepland = false;
      const vak = strook.getBoundingClientRect();
      const hoogte = window.innerHeight;
      if (vak.bottom < 0 || vak.top > hoogte) return;
      const voortgang = klem((hoogte - vak.top) / (hoogte + vak.height), 0, 1);
      const ruimte = baan.scrollWidth - strook.clientWidth;
      // past de baan in het scherm, dan schuift hij maar een klein stukje
      const x = ruimte > 0 ? -ruimte * voortgang : (-ruimte / 2) + (0.5 - voortgang) * 60;
      baan.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    };
    const plan = () => { if (!gepland) { gepland = true; requestAnimationFrame(schuif); } };
    window.addEventListener('scroll', plan, { passive: true });
    window.addEventListener('resize', plan);
    window.addEventListener('load', plan);
    plan();
  } else if (strook) {
    // zonder beweging kun je de strook gewoon zelf opzij schuiven
    strook.style.overflowX = 'auto';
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

  /* ---------- reserveren: de zin wordt een appje ---------- */
  const formulier = document.getElementById('bericht');
  if (formulier) {
    const NUMMER = '31616435685';
    const MIN = 2;
    const MAX = 8;
    const uit = document.getElementById('aantal');
    const datum = document.getElementById('datum');
    const voorbeeld = document.getElementById('voorbeeld');
    const knop = document.getElementById('app');
    const [min, plus] = formulier.querySelectorAll('.teller button');
    let aantal = 4;

    const vandaag = new Date();
    datum.min = new Date(vandaag.getTime() - vandaag.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    const plop = (el) => {
      el.classList.remove('is-nieuw');
      void el.offsetWidth;
      el.classList.add('is-nieuw');
    };

    const werkBij = (metPlop) => {
      uit.textContent = aantal;
      min.disabled = aantal <= MIN;
      plus.disabled = aantal >= MAX;

      let tekst = `Hoi! Wij komen graag met ${aantal} personen een droogbloemenkrans maken`;
      if (datum.value) {
        const [j, m, d] = datum.value.split('-').map(Number);
        const dag = new Date(j, m - 1, d).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
        tekst += `, het liefst op ${dag}. Kan dat?`;
      } else {
        tekst += '. Wanneer hebben jullie plek?';
      }
      voorbeeld.textContent = tekst;
      knop.href = `https://wa.me/${NUMMER}?text=${encodeURIComponent(tekst)}`;
      if (metPlop && !rustig) plop(voorbeeld);
    };

    formulier.querySelectorAll('.teller button').forEach((b) => {
      b.addEventListener('click', () => {
        aantal = klem(aantal + Number(b.dataset.stap), MIN, MAX);
        if (!rustig) plop(uit);
        werkBij(true);
      });
    });
    datum.addEventListener('change', () => werkBij(true));
    formulier.addEventListener('submit', (e) => e.preventDefault());
    werkBij(false);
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
