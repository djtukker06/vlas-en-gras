/* vlas en gras: de krans in de hero
   De foto's in de ring wisselen vanzelf. Bij elke foto groeit een getekende krans van
   droogbloemen (SVG) om de ring, in kleuren die bij die foto passen.
   Zonder JavaScript blijven de eerste foto, de ring en de tekst gewoon staan. */

(() => {
  const hero = document.querySelector('[data-krans-hero]');
  if (!hero) return;

  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const takkenEl = hero.querySelector('[data-takken]');
  const kransEl = hero.querySelector('.krans');
  const pauzeKnop = hero.querySelector('[data-pauze]');
  const fotos = [...hero.querySelectorAll('[data-foto]')];

  /* licht = [donker, midden, licht] per bloemkleur */
  const POEDER = ['#c9a98a', '#ead7bd', '#fbf1e1'];
  const STRO = ['#a98245', '#d3ab66', '#eccf95'];
  const BLAD = ['#6f8268', '#93a58a', '#b9c6ae'];
  const SOORTEN = {
    paars: {
      zaad: 11,
      kleuren: [['#6b4a86', '#9470b3', '#c3a6d8'], ['#b46f8c', '#dc9db3', '#f3cbd6'], ['#a8482a', '#d4714d', '#efa184']],
      mix: ['pluim', 'staart', 'gips', 'pluim', 'lavendel', 'gips', 'graan', 'staart', 'blad'],
    },
    bont: {
      zaad: 23,
      kleuren: [['#b8860f', '#efb92f', '#fbdc7a'], ['#a81f4a', '#e2487a', '#f891b0'], ['#1f6f7a', '#3aa3ab', '#8fd3d4'], ['#5d3b8c', '#8a63bd', '#bfa0e0']],
      mix: ['gips', 'staart', 'gips', 'pluim', 'staart', 'gips', 'blad', 'gips'],
    },
    naturel: {
      zaad: 37,
      kleuren: [POEDER, STRO, ['#a9826a', '#cfab91', '#ecd3bf']],
      mix: ['pluim', 'graan', 'pluim', 'staart', 'pluim', 'graan', 'blad'],
    },
    warm: {
      zaad: 53,
      kleuren: [['#a8431f', '#dd7038', '#f6a56d'], ['#b07a16', '#e0a838', '#f5d07e'], ['#8d2f2a', '#c2524a', '#e88f82']],
      mix: ['staart', 'pluim', 'graan', 'staart', 'gips', 'pluim', 'staart', 'graan', 'blad'],
    },
  };

  /* vaste reeks, zodat de krans er bij elk bezoek hetzelfde uitziet */
  let zaad = 1;
  const kans = () => {
    zaad = (zaad + 0x6d2b79f5) | 0;
    let t = Math.imul(zaad ^ (zaad >>> 15), 1 | zaad);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const tussen = (a, b) => a + (b - a) * kans();
  const n = (v) => v.toFixed(1);
  const lijn = (d, kleur, dikte) => `<path d="${d}" stroke="${kleur}" stroke-width="${dikte}" fill="none" stroke-linecap="round"/>`;

  /* Elke bloem groeit vanuit (0,0) recht omhoog, met lengte L en een lichte buiging. */
  const punt = (L, bocht, t) => [bocht * t * t, -L * t];
  const steel = (L, bocht, tot, kleur, dikte = 2.4) => {
    const [x, y] = punt(L, bocht, tot);
    return lijn(`M0 0Q0 ${n(y / 2)} ${n(x)} ${n(y)}`, kleur, dikte);
  };

  const TEKEN = {
    /* pampaspluim: honderden losse haartjes in drie tinten */
    pluim(L, k) {
      const bocht = tussen(-.2, .2) * L;
      const lagen = ['', '', ''];
      const breed = L * .17;
      for (let i = 0; i < 150; i++) {
        const t = .3 + .7 * (i / 150);
        const [x, y] = punt(L, bocht, t);
        const s = (t - .3) / .7;
        const w = breed * Math.sin(Math.PI * Math.min(1, s * .82 + .14)) * tussen(.45, 1.1);
        const kant = i % 2 ? 1 : -1;
        const h = L * tussen(.1, .19);
        const laag = kans() < .3 ? 0 : kans() < .6 ? 1 : 2;
        lagen[laag] += `M${n(x)} ${n(y)}q${n(kant * w * .25)} ${n(-h * .7)} ${n(kant * w)} ${n(-h)}`;
      }
      return steel(L, bocht, .95, k[0]) + lagen.map((d, i) => lijn(d, k[i], 2.3 - i * .3)).join('');
    },
    /* hazenstaartje: zacht ovaal bolletje op een steel */
    staart(L, k) {
      const bocht = tussen(-.18, .18) * L;
      const [x, y] = punt(L, bocht, .8);
      const hoek = Math.atan2(2 * bocht * .8, L) * 180 / Math.PI;
      const h = tussen(38, 50);
      const b = h * .36;
      const lagen = ['', '', ''];
      for (let i = 0; i < 90; i++) {
        const v = 1 - 2 * (i / 90);
        const rand = b * Math.sqrt(1 - v * v);
        const u = tussen(-1, 1);
        const laag = u > .25 ? 2 : u < -.45 ? 0 : 1;
        lagen[laag] += `M${n(u * rand)} ${n(v * h)}l${n(u * 7)} ${n(-tussen(10, 17))}`;
      }
      return steel(L, bocht, .8, STRO[0], 2.2)
        + `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(hoek)})"><ellipse rx="${n(b)}" ry="${n(h)}" fill="${k[1]}"/>`
        + lagen.map((d, i) => lijn(d, k[i], 2)).join('') + '</g>';
    },
    /* gipskruid: fijne takjes vol bolletjes */
    gips(L, k) {
      const bocht = tussen(-.2, .2) * L;
      let takjes = '';
      const bollen = ['', '', ''];
      for (let i = 0; i < 17; i++) {
        const [x, y] = punt(L, bocht, .38 + .5 * (i / 17));
        const r = tussen(-1, 1);
        const ex = x + r * L * .24;
        const ey = y - L * tussen(.08, .26);
        takjes += `M${n(x)} ${n(y)}Q${n(x + r * 6)} ${n((y + ey) / 2)} ${n(ex)} ${n(ey)}`;
        for (let j = 0; j < 5; j++) {
          bollen[Math.floor(kans() * 3)] += `<circle cx="${n(ex + tussen(-13, 13))}" cy="${n(ey + tussen(-13, 13))}" r="${n(tussen(3.2, 6.6))}"/>`;
        }
      }
      return steel(L, bocht, .9, BLAD[0], 2) + lijn(takjes, BLAD[0], 1.2)
        + bollen.map((b, i) => `<g fill="${k[i]}">${b}</g>`).join('');
    },
    /* lavendel: kransjes kleine knopjes langs de steel */
    lavendel(L, k) {
      const bocht = tussen(-.18, .18) * L;
      let uit = steel(L, bocht, 1, BLAD[0], 2);
      for (let i = 0; i < 13; i++) {
        const [x, y] = punt(L, bocht, .5 + .5 * (i / 12));
        const m = 1 - i / 22;
        [-1, 1, 0].forEach((kant, j) => {
          uit += `<ellipse cx="${n(x + kant * 7.5 * m)}" cy="${n(y)}" rx="${n(5 * m)}" ry="${n(9.5 * m)}" fill="${k[(i + j) % 3]}" transform="rotate(${kant * 30} ${n(x)} ${n(y)})"/>`;
        });
      }
      return uit;
    },
    /* graan: korrels in paren met lange naalden */
    graan(L) {
      const bocht = tussen(-.22, .22) * L;
      let naalden = '';
      let korrels = '';
      for (let i = 0; i < 11; i++) {
        const [x, y] = punt(L, bocht, .56 + .42 * (i / 10));
        [-1, 1].forEach((kant) => {
          naalden += `M${n(x)} ${n(y - 6)}l${n(kant * 15)} ${n(-46)}`;
          korrels += `<path d="M${n(x)} ${n(y)}q${kant * 12} -5 ${kant * 8} -21q${-kant * 10} 6 ${-kant * 8} 21" fill="${kant > 0 ? STRO[1] : STRO[2]}"/>`;
        });
      }
      return steel(L, bocht, .97, STRO[0], 2.2) + lijn(naalden, STRO[1], 1) + korrels;
    },
    /* eucalyptus: ronde blaadjes die kleiner worden */
    blad(L) {
      const bocht = tussen(-.25, .25) * L;
      let uit = steel(L, bocht, 1, BLAD[0], 2.2);
      for (let i = 0; i < 9; i++) {
        const [x, y] = punt(L, bocht, .28 + .72 * (i / 8));
        const m = 21 - i * 1.4;
        [-1, 1].forEach((kant) => {
          uit += `<path d="M0 0C${n(m * .2)} ${n(-m)} ${n(m * 1.2)} ${n(-m)} ${n(m * 1.55)} ${n(-m * .35)}C${n(m * 1.3)} ${n(m * .4)} ${n(m * .5)} ${n(m * .4)} 0 0" fill="${BLAD[(i + (kant > 0 ? 1 : 0)) % 3]}" transform="translate(${n(x)} ${n(y)}) scale(${kant} 1) rotate(-24)"/>`;
        });
      }
      return uit;
    },
  };

  /* strobloem: het hart van de krans, op het punt waar alles samenkomt */
  const strobloem = (r, k) => {
    let uit = '';
    [[1, 15, 0], [.8, 13, 1], [.58, 11, 2], [.37, 8, 1]].forEach(([deel, aantal, tint]) => {
      const start = tussen(0, 40);
      for (let i = 0; i < aantal; i++) {
        const l = r * deel * tussen(.92, 1.05);
        const b = l * .3;
        uit += `<path d="M0 0C${n(b)} ${n(-l * .4)} ${n(b)} ${n(-l * .85)} 0 ${n(-l)}C${n(-b)} ${n(-l * .85)} ${n(-b)} ${n(-l * .4)} 0 0" fill="${k[tint]}" stroke="${k[0]}" stroke-opacity=".35" stroke-width=".8" transform="rotate(${n(start + i * 360 / aantal)})"/>`;
      }
    });
    uit += `<circle r="${n(r * .17)}" fill="${STRO[0]}"/>`;
    for (let i = 0; i < 14; i++) {
      const h = i * 2.4;
      const a = r * .045 * Math.sqrt(i);
      uit += `<circle cx="${n(Math.cos(h) * a)}" cy="${n(Math.sin(h) * a)}" r="${n(r * .026)}" fill="${STRO[2]}"/>`;
    }
    return uit;
  };

  /* De krans: twee waaiers vanuit één bindpunt rechtsonder, een lange omhoog en een korte
     naar links. De uiteinden eerst, zodat elke volgende tak over de vorige valt. */
  const R = 400;
  const BIND = 42;
  const opRing = (graden, straal = R) => {
    const a = graden * Math.PI / 180;
    return [500 + Math.cos(a) * straal, 500 + Math.sin(a) * straal];
  };

  const bouwKrans = (naam) => {
    const soort = SOORTEN[naam];
    zaad = soort.zaad;
    let teller = 0;
    let uit = '';
    const tak = (binnen, graden, draai, straal, afstand) => {
      const [x, y] = opRing(graden, straal);
      uit += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(draai)})"><g class="tak" style="--d:${Math.round(afstand * 900)}ms">${binnen}</g></g>`;
    };
    const waaier = (eind, aantal, richting) => {
      for (let i = 0; i < aantal; i++) {
        const deel = 1 - i / aantal;
        const graden = BIND + (eind - BIND) * deel + tussen(-3, 3);
        const vorm = soort.mix[teller % soort.mix.length];
        const kleur = vorm === 'pluim' && kans() < .75 ? POEDER : soort.kleuren[teller % soort.kleuren.length];
        teller++;
        const L = tussen(150, 215) * (vorm === 'pluim' ? 1.12 : 1) * (1 - .22 * deel);
        const uitwaaier = tussen(-40, 27) - 6;
        const draai = richting < 0 ? graden + uitwaaier : graden + 180 - uitwaaier;
        tak(TEKEN[vorm](L, kleur), graden, draai, R + tussen(-9, 12), deel);
      }
    };
    waaier(150, 19, 1);
    waaier(-60, 32, -1);
    const hart = soort.kleuren;
    [[18, 40, 1], [66, 38, 2], [30, 50, 0], [54, 47, 1], [42, 62, 0]].forEach(([graden, r, i]) => {
      const k = naam === 'naturel' && i === 0 ? POEDER : hart[i % hart.length];
      tak(strobloem(r, k), graden, tussen(0, 60), R + tussen(-16, 14), 0);
    });
    return uit;
  };

  const cache = {};
  const plaats = (naam) => {
    takkenEl.innerHTML = cache[naam] || (cache[naam] = bouwKrans(naam));
  };

  let huidig = 0;
  const toon = (index) => {
    const vorige = huidig;
    huidig = index % fotos.length;
    fotos.forEach((f, i) => {
      f.classList.toggle('is-vorig', i === vorige);
      f.classList.toggle('is-aan', i === huidig);
      f.setAttribute('aria-hidden', String(i !== huidig));
    });
    const naam = fotos[huidig].dataset.foto;
    if (rustig) { plaats(naam); return; }
    kransEl.classList.add('is-leeg');
    setTimeout(() => {
      plaats(naam);
      kransEl.classList.remove('is-leeg');
    }, 380);
  };

  /* elke zes seconden de volgende foto; wie weinig beweging wil, begint op pauze */
  const DUUR = 6000;
  let loopt = !rustig;
  let inBeeld = true;
  let timer;
  const plan = () => {
    clearTimeout(timer);
    if (!loopt || !inBeeld || document.hidden) return;
    timer = setTimeout(async () => {
      const volgende = (huidig + 1) % fotos.length;
      await fotos[volgende].decode().catch(() => {});
      if (!loopt || !inBeeld) return;
      toon(volgende);
      plan();
    }, DUUR);
  };
  const zetKnop = () => {
    pauzeKnop.classList.toggle('is-stil', !loopt);
    pauzeKnop.setAttribute('aria-label', loopt ? 'Fotowissel pauzeren' : 'Fotowissel afspelen');
  };
  pauzeKnop.addEventListener('click', () => { loopt = !loopt; zetKnop(); plan(); });
  document.addEventListener('visibilitychange', plan);
  new IntersectionObserver(([e]) => { inBeeld = e.isIntersecting; plan(); }).observe(hero);
  zetKnop();

  /* de krans draait een stukje mee als je naar beneden scrolt */
  if (!rustig) {
    let gepland = false;
    addEventListener('scroll', () => {
      if (gepland || !inBeeld) return;
      gepland = true;
      requestAnimationFrame(() => {
        gepland = false;
        kransEl.style.setProperty('--draai', `${Math.min(scrollY / hero.offsetHeight, 1) * 28}deg`);
      });
    }, { passive: true });
  }

  plaats(fotos[0].dataset.foto);
})();
