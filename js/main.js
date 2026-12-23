/* vlas en gras
   - mobiel menu
   - hero boutique-galerij (zachte gordijnovergang + subtiele scrolldiepte)
   - sectie 2: groeiende messing kransdraad
   - sectie 4: ringkleur-voorvertoning (goud, zilver, zwart)
   - onderdelen die in beeld komen
   - het wisselende woord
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

  /* ---------- hero boutique-galerij ---------- */
  const galerij = document.querySelector('[data-galerij]');
  if (galerij) {
    const scènes = [
      { titel: 'De krans', tekst: 'Warm kaarslicht op de houten werkbank.' },
      { titel: 'De bloemenwand', tekst: 'Kies uit tientallen kleuren pluimen en grassen.' },
      { titel: 'Het handwerk', tekst: 'Bos voor bos — helemaal in jouw stijl.' },
    ];
    const hoofdLagen = [...galerij.querySelectorAll('[data-hoofd]')];
    const zijLagen = [...galerij.querySelectorAll('[data-zij]')];
    const copyEl = galerij.querySelector('[data-copy]');
    const titelEl = galerij.querySelector('[data-titel]');
    const tekstEl = galerij.querySelector('[data-tekst]');
    const tellerEl = galerij.querySelector('[data-teller]');
    const voortgangEl = galerij.querySelector('[data-voortgang]');
    const volgendeKnoppen = [...galerij.querySelectorAll('[data-volgende]')];
    const vorigeKnoppen = [...galerij.querySelectorAll('[data-vorige]')];

    let huidig = 0;
    let timer = null;
    let inBeeld = true;
    let gepauzeerd = false;
    const DUUR = 7500;

    const herstartLijn = () => {
      if (!voortgangEl) return;
      voortgangEl.classList.remove('is-loopt');
      void voortgangEl.offsetWidth;
      if (!rustig && inBeeld) voortgangEl.classList.add('is-loopt');
    };

    const herstartTimer = () => {
      clearTimeout(timer);
      if (rustig || !inBeeld || gepauzeerd || scènes.length < 2) return;
      timer = setTimeout(() => gaNaar(huidig + 1), DUUR);
    };

    const wisselLagen = (lagen, oud, nieuw) => {
      lagen.forEach((l, i) => {
        l.classList.remove('is-vorig', 'is-actief', 'is-nieuw');
        l.setAttribute('aria-hidden', String(i !== nieuw));
      });
      if (lagen[oud]) lagen[oud].classList.add('is-vorig');
      if (lagen[nieuw]) {
        void lagen[nieuw].offsetWidth;
        lagen[nieuw].classList.add('is-actief');
        if (!rustig) lagen[nieuw].classList.add('is-nieuw');
      }
    };

    const gaNaar = (index) => {
      const nieuw = (index + scènes.length) % scènes.length;
      if (nieuw === huidig) return;
      const oud = huidig;
      huidig = nieuw;

      wisselLagen(hoofdLagen, oud, nieuw);
      wisselLagen(zijLagen, oud, nieuw);

      const s = scènes[nieuw];
      if (tellerEl) tellerEl.textContent = `0${nieuw + 1} / 0${scènes.length}`;
      if (copyEl && !rustig) {
        copyEl.classList.add('is-wissel');
        setTimeout(() => {
          if (titelEl) titelEl.textContent = s.titel;
          if (tekstEl) tekstEl.textContent = s.tekst;
          copyEl.classList.remove('is-wissel');
        }, 200);
      } else {
        if (titelEl) titelEl.textContent = s.titel;
        if (tekstEl) tekstEl.textContent = s.tekst;
      }

      herstartLijn();
      herstartTimer();
    };

    volgendeKnoppen.forEach((btn) => btn.addEventListener('click', () => gaNaar(huidig + 1)));
    vorigeKnoppen.forEach((btn) => btn.addEventListener('click', () => gaNaar(huidig - 1)));

    const zetPauze = (aan) => {
      gepauzeerd = aan;
      galerij.classList.toggle('is-gepauzeerd', aan);
      if (aan) clearTimeout(timer);
      else herstartTimer();
    };
    galerij.addEventListener('pointerenter', () => zetPauze(true));
    galerij.addEventListener('pointerleave', () => zetPauze(false));
    galerij.addEventListener('focusin', () => zetPauze(true));
    galerij.addEventListener('focusout', (e) => {
      if (!galerij.contains(e.relatedTarget)) zetPauze(false);
    });

    new IntersectionObserver(([entry]) => {
      inBeeld = entry.isIntersecting;
      if (inBeeld) {
        herstartLijn();
        herstartTimer();
      } else {
        clearTimeout(timer);
      }
    }).observe(galerij);

    herstartLijn();
    herstartTimer();

    /* subtiele scrolldiepte tussen hoofdfoto en zijkolom op brede schermen */
    const heroSectie = document.querySelector('.hero');
    const diepteLagen = [...galerij.querySelectorAll('[data-parallax]')];
    if (heroSectie && diepteLagen.length && !rustig) {
      let gepland = false;
      const werkBij = () => {
        gepland = false;
        const breed = window.innerWidth > 1040 && window.innerWidth / window.innerHeight > 1.05;
        if (!breed) {
          diepteLagen.forEach((el) => { el.style.transform = ''; });
          return;
        }
        const p = klem(window.scrollY / Math.max(heroSectie.offsetHeight, 1), 0, 1);
        diepteLagen.forEach((el) => {
          const sterkte = parseFloat(el.dataset.parallax) || 0;
          el.style.transform = p > 0 ? `translate3d(0, ${(p * sterkte).toFixed(1)}px, 0)` : '';
        });
      };
      window.addEventListener('scroll', () => {
        if (!gepland) {
          gepland = true;
          requestAnimationFrame(werkBij);
        }
      }, { passive: true });
      window.addEventListener('resize', werkBij, { passive: true });
    }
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
