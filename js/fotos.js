/* vlas en gras: foto's groot bekijken op de pagina "Kijk binnen"
   Elke foto is een gewone link naar het grote bestand, dus zonder JavaScript werkt het ook. */

(() => {
  const links = [...document.querySelectorAll('[data-foto-groot]')];
  if (!links.length || !window.HTMLDialogElement) return;

  const pijl = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const kijker = document.createElement('dialog');
  kijker.className = 'kijker';
  kijker.setAttribute('aria-label', "Foto's groot bekijken");
  kijker.innerHTML = `
    <div class="kijker__beeld"><img alt=""></div>
    <div class="kijker__voet" aria-live="polite"><span></span><p></p></div>
    <button class="kijker__terug" type="button" aria-label="Vorige foto">${pijl('M15 5l-7 7 7 7')}</button>
    <button class="kijker__verder" type="button" aria-label="Volgende foto">${pijl('M9 5l7 7-7 7')}</button>
    <button class="kijker__sluit" type="button" aria-label="Sluiten">${pijl('M6 6l12 12M18 6L6 18')}</button>`;
  document.body.append(kijker);

  const beeld = kijker.querySelector('img');
  const vlak = kijker.querySelector('.kijker__beeld');
  const teller = kijker.querySelector('span');
  const bijschrift = kijker.querySelector('p');
  let nu = 0;

  const toon = (i) => {
    nu = (i + links.length) % links.length;
    const klein = links[nu].querySelector('img');
    /* eerst de foto die er al is, daarna de grote zodra die binnen is */
    const groot = new Image();
    const plek = nu;
    beeld.width = klein.getAttribute('width');
    beeld.height = klein.getAttribute('height');
    beeld.src = klein.currentSrc || klein.src;
    beeld.alt = klein.alt;
    groot.onload = () => { if (plek === nu) beeld.src = groot.src; };
    groot.src = links[nu].href;
    teller.textContent = `${nu + 1} / ${links.length}`;
    bijschrift.textContent = klein.alt;
    new Image().src = links[(nu + 1) % links.length].href;
  };

  links.forEach((link, i) => link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    toon(i);
    kijker.showModal();
    document.documentElement.style.overflow = 'hidden';
  }));
  kijker.querySelector('.kijker__terug').addEventListener('click', () => toon(nu - 1));
  kijker.querySelector('.kijker__verder').addEventListener('click', () => toon(nu + 1));
  kijker.querySelector('.kijker__sluit').addEventListener('click', () => kijker.close());
  vlak.addEventListener('click', (e) => { if (e.target === vlak) kijker.close(); });
  kijker.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    links[nu].focus({ preventScroll: true });
    links[nu].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  kijker.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') toon(nu - 1);
    if (e.key === 'ArrowRight') toon(nu + 1);
  });

  /* vegen op telefoon en tablet */
  let start = null;
  vlak.addEventListener('pointerdown', (e) => { start = e.pointerType === 'touch' && e.isPrimary ? e.clientX : null; });
  vlak.addEventListener('pointerup', (e) => {
    if (start === null) return;
    const weg = e.clientX - start;
    start = null;
    if (Math.abs(weg) > 45) toon(nu + (weg < 0 ? 1 : -1));
  });
})();
