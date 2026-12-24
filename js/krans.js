/* vlas en gras: de getekende bloemen in de hero, secties 2 t/m 6 en de voet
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

  const VOL = { lang: [-60, 32], kort: [150, 19], hart: 5 };
  const bouwKrans = (naam, maat = VOL) => {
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
    waaier(...maat.kort, 1);
    waaier(...maat.lang, -1);
    const hart = soort.kleuren;
    [[18, 40, 1], [66, 38, 2], [30, 50, 0], [54, 47, 1], [42, 62, 0]].slice(-maat.hart).forEach(([graden, r, i]) => {
      const k = naam === 'naturel' && i === 0 ? POEDER : hart[i % hart.length];
      tak(strobloem(r, k), graden, tussen(0, 60), R + tussen(-16, 14), 0);
    });
    return uit;
  };

  /* sectie 2: dezelfde krans, stap voor stap voller. De bloemen groeien als de draad langskomt. */
  const GROEI = [
    null,
    { lang: [6, 7], kort: [74, 4], hart: 1 },
    { lang: [-24, 18], kort: [108, 10], hart: 3 },
    VOL,
  ];
  const groeiPlekken = [...document.querySelectorAll('[data-groei]')];
  const groeiKijker = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (!item.isIntersecting) return;
      groeiKijker.unobserve(item.target);
      const baan = item.target.closest('[data-proces]');
      baan.classList.add('is-begonnen');
      const plek = item.target.querySelector('[data-groei]');
      const maat = GROEI[Number(plek.dataset.groei)];
      const naastElkaar = getComputedStyle(baan.querySelector('.proces__draad')).display !== 'none';
      const wacht = rustig ? 0 : naastElkaar ? Number(plek.dataset.groei) * 650 : 150;
      if (maat) setTimeout(() => { plek.innerHTML = bouwKrans('warm', maat); }, wacht);
    });
  }, { threshold: .35 });
  groeiPlekken.forEach((plek) => groeiKijker.observe(plek.closest('.stap__ring')));

  /* secties 3 t/m 6: een versiering per foto; bij de fotobogen is het tekenvlak 1000 x 1250 */
  const GEEL = ['#a8970f', '#d9cc2c', '#f3ea7c'];
  const zet = (x, y, draai, schaal, wacht, binnen) =>
    `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(draai)}) scale(${schaal})"><g class="tak" style="--d:${Math.round(wacht)}ms">${binnen}</g></g>`;

  /* een waaier van takken uit één punt, de langste achteraan, met strobloemen als hart */
  const boeket = (start, x, y, midden, mix, kleuren) => {
    zaad = start;
    let uit = '';
    const aantal = 22;
    for (let i = 0; i < aantal; i++) {
      const vorm = mix[i % mix.length];
      const kleur = vorm === 'pluim' ? POEDER : kleuren[i % kleuren.length];
      const spreiding = ((i * 7) % aantal) / (aantal - 1) - .5;
      const L = 275 - 125 * (i / aantal) + tussen(-15, 15);
      uit += zet(x, y, midden + spreiding * 145, 1.3, i * 35, TEKEN[vorm](L, kleur));
    }
    [[-68, 12, 46, 1], [64, 20, 42, 2], [0, 0, 66, 0]].forEach(([dx, dy, r, i]) => {
      uit += zet(x + dx, y + dy, tussen(0, 60), 1, 800, strobloem(r, kleuren[i % kleuren.length]));
    });
    return uit;
  };

  const TEKENINGEN = {
    /* sectie 6: de volle krans; de tekening is gedraaid, zodat het hart onderaan zit */
    slot: () => bouwKrans('warm', { lang: [-52, 30], kort: [136, 30], hart: 5 }),
    /* sectie 5: een licht boeket tussen de foto's (tekenvlak 1000 x 1700) */
    samen: () => `<g transform="translate(-20 1500) scale(1.55)">${boeket(83, 0, 0, 0, ['pluim', 'gips', 'graan', 'pluim', 'staart', 'blad', 'gips'], [STRO, SOORTEN.paars.kleuren[1], POEDER])}</g>`,
    /* sectie 4: driekwart krans, zodat de gouden ring zichtbaar blijft */
    krans: () => bouwKrans('warm', { lang: [-22, 20], kort: [112, 11], hart: 3 }),
    bos: () => boeket(71, 95, 1180, 16, ['pluim', 'staart', 'gips', 'graan', 'staart', 'blad', 'gips'], [SOORTEN.warm.kleuren[0], SOORTEN.bont.kleuren[1], SOORTEN.bont.kleuren[2]]),
    stuk: () => boeket(29, 925, 1180, -4, ['pluim', 'blad', 'staart', 'pluim', 'gips', 'blad', 'graan'], [GEEL, POEDER, STRO]),
    /* feestelijke toef boven op de boog: twee waaiers vanuit het midden, langs de ronding omlaag */
    toef: () => {
      zaad = 47;
      const kleuren = [SOORTEN.bont.kleuren[1], SOORTEN.bont.kleuren[0], SOORTEN.warm.kleuren[0], SOORTEN.bont.kleuren[2]];
      const mix = ['staart', 'gips', 'pluim', 'staart', 'blad', 'gips', 'graan'];
      const opBoog = (graden, straal) => {
        const h = graden * Math.PI / 180;
        return [500 + Math.sin(h) * straal, 500 - Math.cos(h) * straal];
      };
      let uit = '';
      const aantal = 28;
      for (let i = 0; i < aantal; i++) {
        const kant = i % 2 ? 1 : -1;
        const deel = 1 - i / aantal;
        const graden = kant * 40 * deel;
        const vorm = mix[i % mix.length];
        const kleur = vorm === 'pluim' ? POEDER : kleuren[i % kleuren.length];
        const [x, y] = opBoog(graden, 498 + tussen(-8, 8));
        const draai = graden + kant * (90 - tussen(-22, 38) - 30 * (1 - deel));
        uit += zet(x, y, draai, 1.15, deel * 900, TEKEN[vorm](tussen(140, 195) * (1 - .2 * deel), kleur));
      }
      [[-11, 42, 1], [11, 44, 2], [0, 62, 0]].forEach(([graden, r, i]) => {
        const [x, y] = opBoog(graden, 496);
        uit += zet(x, y, tussen(0, 60), 1, 0, strobloem(r, kleuren[i]));
      });
      return uit;
    },
  };
  const tekenKijker = new IntersectionObserver((items) => {
    items.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      tekenKijker.unobserve(target);
      const plek = target.matches('[data-tekening]') ? target : target.querySelector('[data-tekening]');
      plek.innerHTML = TEKENINGEN[plek.dataset.tekening]();
    });
  }, { threshold: .3 });
  /* let op de hele svg: een lege <g> heeft geen afmeting en komt dus nooit betrouwbaar in beeld */
  document.querySelectorAll('[data-tekening]').forEach((plek) => tekenKijker.observe(plek.closest('svg')));

  /* Voet: een veld van droogbloemen en grassen dat wuift als je er met de muis doorheen gaat.
     Elke spriet is een veer: hij buigt mee met de beweging van de hand, wijkt een beetje opzij en
     zwiept daarna uit tot hij stilstaat. Getekend op een canvas, zodat het vloeiend blijft: de
     bloemen worden één keer als plaatje gemaakt en daarna alleen nog gebogen. Maten in tekeneenheden:
     het veld is 320 hoog en 4200 breed, wat buiten het scherm valt wordt niet getekend. */
  const maakVeld = async (doek) => {
    const HOOG = 320;
    const BREED = 4200;
    const BEREIK = 230;
    const PER_LAAG = 14;
    const ctx = doek.getContext('2d');
    zaad = 91;
    const kleuren = [...SOORTEN.warm.kleuren, POEDER, STRO];
    const lagen = [
      [62, 235, 300, ['pluim', 'graan', 'pluim', 'staart', 'graan', 'lavendel', 'blad']],
      [66, 165, 225, ['staart', 'graan', 'pluim', 'lavendel', 'gips', 'staart', 'graan']],
      [70, 95, 150, ['staart', 'graan', 'lavendel', 'staart', 'graan']],
    ];
    const plaatjes = [];
    const sprieten = [];
    lagen.forEach(([aantal, laag, hoog, mix]) => {
      const eerste = plaatjes.length;
      for (let i = 0; i < PER_LAAG; i++) {
        const vorm = mix[i % mix.length];
        const kleur = vorm === 'pluim' && i % 3 ? POEDER : kleuren[Math.floor(kans() * kleuren.length)];
        const L = tussen(laag, hoog);
        const half = L * .5 + 20;
        const top = L * 1.22 + 25;
        plaatjes.push({ L, half, top, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-half)} ${n(-top)} ${n(half * 2)} ${n(top)}" fill="none">${TEKEN[vorm](L, kleur)}</svg>` });
      }
      let vorig = -1;
      for (let i = 0; i < aantal; i++) {
        let keuze = Math.floor(kans() * PER_LAAG);
        if (keuze === vorig) keuze = (keuze + 1) % PER_LAAG;
        vorig = keuze;
        const p = plaatjes[eerste + keuze];
        sprieten.push({
          p, x: (i + tussen(.1, .9)) * BREED / aantal, spiegel: kans() < .5 ? -1 : 1, maat: tussen(.9, 1.06),
          stand: tussen(-9, 9), hoek: 0, getekend: 0, snelheid: 0, veer: (8.6 - p.L / 85) * tussen(.88, 1.12), slap: .6 + p.L / 400,
        });
      }
    });
    await Promise.all(plaatjes.map((p) => {
      p.bron = new Image();
      p.bron.src = `data:image/svg+xml,${encodeURIComponent(p.svg)}`;
      return p.bron.decode();
    }));

    let schaal = 1;
    let puur = 1;
    let breedte = 0;
    let zichtbaar = [];
    /* elke spriet in stukjes, strak om de tekening gesneden: lege pixels tekenen kost de meeste tijd */
    const STUKJES = 9;
    const snij = (p, beeldpunten) => {
      const { vel, L, half, top } = p;
      const px = vel.height / top;
      const stuk = L * .6 / STUKJES;
      return Array.from({ length: STUKJES + 1 }, (_, i) => {
        const lengte = i === STUKJES ? top - stuk * i : stuk + 2.5;
        const y0 = Math.max(0, Math.floor((top - stuk * i - lengte) * px));
        const y1 = Math.min(vel.height, Math.ceil((top - stuk * i) * px));
        let [links, rechts, boven] = [vel.width, 0, y1];
        for (let y = y0; y < y1; y++) {
          for (let x = 0; x < vel.width; x++) {
            if (!beeldpunten[(y * vel.width + x) * 4 + 3]) continue;
            if (x < links) links = x;
            if (x > rechts) rechts = x;
            if (y < boven) boven = y;
          }
        }
        if (rechts < links) return null;
        links = Math.max(0, links - 1);
        const b = Math.min(vel.width, rechts + 2) - links;
        const h = y1 - boven;
        return [links, boven, b, h, links / px - half, boven / px - (top - stuk * i), b / px, h / px];
      });
    };
    const passend = () => {
      const { width, height } = doek.parentElement.getBoundingClientRect();
      breedte = width;
      schaal = Math.max(height / HOOG, width / BREED);
      /* scherp op elk scherm, maar nooit breder dan 4400 pixels: dat houdt het vloeiend */
      puur = schaal * Math.min(devicePixelRatio || 1, 2, 4400 / width);
      const rand = doek.getBoundingClientRect();
      doek.width = Math.round(rand.width * puur / schaal);
      doek.height = Math.round(rand.height * puur / schaal);
      plaatjes.forEach((p) => {
        const vel = p.vel || (p.vel = document.createElement('canvas'));
        vel.width = Math.ceil(p.half * 2 * puur);
        vel.height = Math.ceil(p.top * puur);
        const pen = vel.getContext('2d', { willReadFrequently: true });
        pen.drawImage(p.bron, 0, 0, vel.width, vel.height);
        p.stukken = snij(p, pen.getImageData(0, 0, vel.width, vel.height).data);
      });
      const helft = width / schaal / 2 + 160;
      zichtbaar = sprieten.filter((s) => Math.abs(s.x - BREED / 2) < helft);
    };

    /* de steel buigt in stukjes, steeds iets verder; de bloem bovenaan blijft heel */
    const teken = (s, groei) => {
      const { vel, L, stukken } = s.p;
      const m = s.maat * groei;
      const basis = (s.stand + (1 - groei) * -20) * Math.PI / 180;
      const bocht = s.hoek * Math.PI / 180;
      const k = puur * m;
      let x = (s.x - BREED / 2) * puur + doek.width / 2;
      let y = doek.height + 4 * puur;
      const stuk = L * .6 / STUKJES;
      for (let i = 0; i <= STUKJES; i++) {
        const h = basis + bocht * 1.25 * (i / STUKJES);
        const c = Math.cos(h);
        const z = Math.sin(h);
        if (stukken[i]) {
          ctx.setTransform(c * k * s.spiegel, z * k * s.spiegel, -z * k, c * k, x, y);
          ctx.drawImage(vel, ...stukken[i]);
        }
        x += z * stuk * k;
        y -= c * stuk * k;
      }
    };

    const muis = { x: 0, y: 0 };
    const hand = { x: 0, y: 0, vaart: 0 };
    let binnen = false;
    let kracht = 0;
    let vorige = 0;
    let bezig = false;
    const begin = performance.now();
    const groeiVan = (s, nu) => {
      if (rustig) return 1;
      const t = (nu - begin - Math.abs(s.x - BREED / 2) * .55) / 1000;
      if (t <= 0) return 0;
      return t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
    };

    /* alleen het deel van het veld dat beweegt wordt opnieuw getekend */
    const REIK = 270;
    let volgroeid = false;
    const beeld = (nu, alles = !volgroeid) => {
      let van = -Infinity;
      let tot = Infinity;
      if (!alles) {
        const wuift = zichtbaar.filter((s) => Math.abs(s.hoek - s.getekend) > .02).map((s) => s.x);
        if (!wuift.length) return;
        van = Math.min(...wuift) - REIK;
        tot = Math.max(...wuift) + REIK;
      }
      const naarPx = (x) => Math.round((x - BREED / 2) * puur + doek.width / 2);
      const x0 = alles ? 0 : Math.max(0, naarPx(van));
      const x1 = alles ? doek.width : Math.min(doek.width, naarPx(tot));
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath();
      ctx.rect(x0, 0, x1 - x0, doek.height);
      ctx.clip();
      ctx.clearRect(x0, 0, x1 - x0, doek.height);
      let klaar = true;
      zichtbaar.forEach((s) => {
        if (s.x < van - REIK || s.x > tot + REIK) return;
        const g = volgroeid ? 1 : groeiVan(s, nu);
        if (g !== 1) klaar = false;
        if (s.x >= van && s.x <= tot) s.getekend = s.hoek;
        if (g > .01) teken(s, g);
      });
      ctx.restore();
      if (alles) volgroeid = klaar;
    };

    const reken = (dt) => {
      /* de hand loopt soepel achter de muis aan, zodat ook een schokkerige muis vloeiend voelt */
      const volg = 1 - Math.exp(-dt * 14);
      const oud = hand.x;
      hand.x += (muis.x - hand.x) * volg;
      hand.y += (muis.y - hand.y) * volg;
      hand.vaart += ((hand.x - oud) / dt - hand.vaart) * (1 - Math.exp(-dt * 12));
      kracht += ((binnen ? 1 : 0) - kracht) * (1 - Math.exp(-dt * 8));
      const mee = Math.tanh(hand.vaart / 1300) * 32;
      let stil = kracht < .01 || Math.abs(hand.vaart) < 2;
      zichtbaar.forEach((s) => {
        const afstand = (s.x - hand.x) / BEREIK;
        let doel = 0;
        if (Math.abs(afstand) < 1) {
          const nabij = (1 - afstand * afstand) ** 2;
          /* boven de toppen voel je niets, tussen de sprieten het meest */
          const diepte = Math.min(1, Math.max(0, (s.p.L + 70 - hand.y) / 110));
          doel = kracht * diepte * nabij * s.slap * (mee + afstand * 36);
        }
        s.snelheid += ((doel - s.hoek) * s.veer * s.veer - s.snelheid * s.veer * .5) * dt;
        s.hoek += s.snelheid * dt;
        if (Math.abs(s.snelheid) > .15 || Math.abs(doel - s.hoek) > .05) stil = false;
      });
      return stil;
    };

    const stap = (nu) => {
      const dt = Math.min(Math.max(nu - vorige, 1) / 1000, .05);
      vorige = nu;
      const delen = Math.ceil(dt * 120);
      let stil = true;
      for (let i = 0; i < delen; i++) stil = reken(dt / delen);
      beeld(nu);
      bezig = !(stil && volgroeid);
      if (bezig) requestAnimationFrame(stap);
    };
    const start = () => {
      if (bezig) return;
      bezig = true;
      vorige = performance.now();
      requestAnimationFrame(stap);
    };

    passend();
    start();
    new ResizeObserver(() => {
      if (doek.parentElement.clientWidth === Math.round(breedte)) return;
      passend();
      beeld(performance.now(), true);
    }).observe(doek.parentElement);
    if (rustig) return;

    const voet = doek.closest('footer');
    voet.addEventListener('pointermove', (e) => {
      const rand = doek.getBoundingClientRect();
      muis.x = (e.clientX - rand.left - rand.width / 2) / schaal + BREED / 2;
      muis.y = (rand.bottom - e.clientY) / schaal;
      if (!binnen) {
        binnen = true;
        if (kracht < .05) { hand.x = muis.x; hand.y = muis.y; hand.vaart = 0; }
      }
      if (muis.y < HOOG + 120) start();
    }, { passive: true });
    ['pointerleave', 'pointercancel'].forEach((soort) => voet.addEventListener(soort, () => { binnen = false; }));
  };
  const veldDoek = document.querySelector('[data-veld]');
  if (veldDoek) {
    const veldKijker = new IntersectionObserver(([item]) => {
      if (!item.isIntersecting) return;
      veldKijker.disconnect();
      maakVeld(veldDoek);
    }, { threshold: .3 });
    veldKijker.observe(veldDoek.parentElement);
  }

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
