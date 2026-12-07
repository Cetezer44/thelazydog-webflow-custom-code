// Footer : bandeau clients qui défile sans fin (accélère avec le scroll, se tire à la
// main avec élan au relâchement, le client au centre s'allume) et logotype géant qui
// monte lettre par lettre puis glisse pour se lire en entier en bas de page.
import { gsap, $, $$, reduce, EASE, clamp } from '../core.js';

function marquee() {
  const box = $('[data-lz-marquee]');
  const track = box && $('[data-lz-track]', box);
  if (!track) return;
  const items = $$('.lz-client', track);
  if (!items.length) return;

  if (reduce) {
    items[1 % items.length].classList.add('is-on');
    return;
  }

  // Deux copies supplémentaires pour une boucle sans couture.
  for (let n = 0; n < 2; n++) {
    items.forEach((it) => {
      const c = it.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
  }
  const all = $$('.lz-client', track);

  let loop = 0;      // largeur d'une série
  let centers = [];  // centre de chaque élément dans la piste
  function measure() {
    loop = all[items.length].offsetLeft - all[0].offsetLeft;
    centers = all.map((el) => el.offsetLeft + el.offsetWidth / 2);
  }
  measure();
  window.addEventListener('resize', measure);

  const BASE = -55; // px/s, vers la gauche
  let x = 0;
  let vel = BASE;
  let dragging = false;
  let visible = true;
  let lastOn = null;
  const setX = gsap.quickSetter(track, 'x', 'px');

  // Le scroll donne un coup d'accélérateur.
  let boost = 0;
  if (window.lzLenis) window.lzLenis.on('scroll', (l) => { boost = clamp(-Math.abs(l.velocity) * 18, -900, 0); });

  gsap.ticker.add((time, dt) => {
    if (!visible || !loop) return;
    const s = dt / 1000;
    if (!dragging) {
      vel += (BASE - vel) * Math.min(1, s * 2.2); // retour progressif à la vitesse de croisière
      x += (vel + boost) * s;
      boost *= 0.9;
    }
    x = ((x % loop) - loop) % loop; // garde x dans ]-loop, 0]
    setX(x);

    // Le client le plus proche du centre s'allume.
    const mid = box.clientWidth / 2 - x;
    let best = null; let bd = Infinity;
    for (let i = 0; i < all.length; i++) {
      const d = Math.abs(centers[i] - mid);
      if (d < bd) { bd = d; best = all[i]; }
    }
    if (best !== lastOn) {
      if (lastOn) lastOn.classList.remove('is-on');
      best.classList.add('is-on');
      lastOn = best;
    }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(box);
  }

  // Glisser : suit le doigt 1:1, garde l'élan au relâchement.
  let startX = 0; let startPos = 0; let lastT = 0; let lastPX = 0; let v = 0; let pid = null;
  box.addEventListener('pointerdown', (e) => {
    if (dragging) return; // un seul doigt
    dragging = true; pid = e.pointerId;
    box.setPointerCapture(e.pointerId);
    startX = e.clientX; startPos = x; lastPX = e.clientX; lastT = performance.now(); v = 0;
    box.classList.add('is-drag');
  });
  box.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    const now = performance.now();
    const dtm = Math.max(1, now - lastT);
    v = 0.8 * ((e.clientX - lastPX) / dtm) * 1000 + 0.2 * v;
    lastPX = e.clientX; lastT = now;
    x = startPos + (e.clientX - startX);
  });
  const end = (e) => {
    if (!dragging || e.pointerId !== pid) return;
    dragging = false; pid = null;
    vel = clamp(v, -3000, 3000);
    box.classList.remove('is-drag');
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
}

function bigword() {
  const wrap = $('[data-lz-bigword]');
  const foot = $('[data-lz-footer]');
  if (!wrap || !foot || reduce) return;
  const paths = $$('svg path', wrap);

  gsap.fromTo(paths, { yPercent: 105 }, {
    yPercent: 0, duration: 1.2, stagger: 0.05, ease: EASE.out,
    scrollTrigger: { trigger: wrap, start: 'top 95%', once: true },
  });

  // Glisse vers la gauche jusqu'à ce que le « G » soit lisible avec la même marge qu'à gauche.
  gsap.to(wrap, {
    x: () => {
      const r = wrap.getBoundingClientRect();
      const ml = parseFloat(getComputedStyle(wrap).marginLeft) || 0;
      return -Math.max(0, r.width + ml * 2 - document.documentElement.clientWidth);
    },
    ease: 'none',
    scrollTrigger: { trigger: foot, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
  });
}

export function footer() {
  marquee();
  bigword();
  $$('input[data-placeholder]').forEach((i) => { if (!i.placeholder) i.placeholder = i.getAttribute('data-placeholder'); });
}
