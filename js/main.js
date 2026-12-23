/* vlas en gras
   - mobiel menu
   (de krans in de hero staat in krans.js)
   - sectie 2: groeiende messing kransdraad
   - sectie 4: ringkleur-voorvertoning (goud, zilver, zwart)
   - onderdelen die in beeld komen
   - het wisselende woord
   - de meelopende knop */

(() => {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* ---------- sectie 2: groeiende messing kransdraad ---------- */
  const proces = document.querySelector('[data-proces]');
  if (proces) {
    const stappen = [...proces.querySelectorAll('[data-stap]')];
    const laatste = Math.max(stappen.length - 1, 1);

    const zetStap = (index, actief) => {
      proces.classList.toggle('is-actief', actief);
      proces.style.setProperty('--spoor', actief ? String(index / laatste) : '1');
      stappen.forEach((s, i) => s.classList.toggle('is-bereikt', actief && i <= index));
    };

    stappen.forEach((stap, i) => {
      stap.addEventListener('pointerenter', () => zetStap(i, true));
      stap.addEventListener('focusin', () => zetStap(i, true));
    });
    proces.addEventListener('pointerleave', () => zetStap(laatste, false));
    proces.addEventListener('focusout', (e) => {
      if (!proces.contains(e.relatedTarget)) zetStap(laatste, false);
    });

    if (!rustig) {
      proces.style.setProperty('--spoor', '0');
      const spoorKijker = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        proces.style.setProperty('--spoor', '1');
        spoorKijker.disconnect();
      }, { rootMargin: '0px 0px -15% 0px' });
      spoorKijker.observe(proces);
    }
  }

  /* ---------- sectie 4: ringkleur-voorvertoning ---------- */
  const aanbod = document.querySelector('[data-aanbod]');
  if (aanbod) {
    const knoppen = [...aanbod.querySelectorAll('[data-ring-kies]')];
    const naamEl = aanbod.querySelector('[data-ring-naam]');
    const zetRing = (kleur) => {
      aanbod.dataset.ring = kleur;
      if (naamEl) naamEl.textContent = kleur;
      knoppen.forEach((btn) => {
        const actief = btn.dataset.ringKies === kleur;
        btn.classList.toggle('is-gekozen', actief);
        btn.setAttribute('aria-pressed', String(actief));
      });
    };
    knoppen.forEach((btn) => {
      btn.addEventListener('click', () => zetRing(btn.dataset.ringKies));
    });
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
