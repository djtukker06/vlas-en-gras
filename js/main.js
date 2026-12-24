/* vlas en gras
   - mobiel menu
   (de getekende bloemen in de hero en secties 2 t/m 6 staan in krans.js)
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
  const hero = document.querySelector('.hero, .binnen');
  const eind = document.getElementById('reserveren');
  if (zweef && hero && eind) {
    const zet = () => {
      const aan = hero.getBoundingClientRect().bottom < 0 && eind.getBoundingClientRect().top > innerHeight;
      zweef.classList.toggle('is-aan', aan);
      zweef.tabIndex = aan ? 0 : -1;
    };
    addEventListener('scroll', zet, { passive: true });
    addEventListener('resize', zet);
    zet();
  }
})();
