// Gestes :
// - sticker du coin haut droit : se décolle et se lance (suit le doigt 1:1, élan au
//   relâchement, s'incline selon la vitesse, rebond contre les bords) ;
// - [data-lz-magnet] : le bouton est attiré par la souris, revient en ressort.
import { gsap, $, $$, reduce, fine, clamp } from '../core.js';

const BASE_ROT = 18.86;

// Élastique au-delà d'un bord : plus on tire, moins ça avance.
const rubber = (over, dim) => (1 - 1 / (over * 0.55 / dim + 1)) * dim;

function sticker() {
  const el = $('[data-lz-sticker]');
  if (!el) return;
  gsap.set(el, { rotation: BASE_ROT });
  if (!reduce) {
    gsap.from(el, { scale: 0.4, rotation: BASE_ROT - 60, opacity: 0, duration: 1.1, delay: 1, ease: 'back.out(1.6)' });
  }

  const page = document.querySelector('[data-lz-hero]') || el.closest('.lz-page') || document.body;
  const setX = gsap.quickSetter(el, 'x', 'px');
  const setY = gsap.quickSetter(el, 'y', 'px');
  const rotTo = gsap.quickTo(el, 'rotation', { duration: 0.5, ease: 'power3.out' });

  let x = 0; let y = 0;          // position courante (décalage depuis la place d'origine)
  let vx = 0; let vy = 0;        // vitesse en px/s
  let pid = null; let ox = 0; let oy = 0; let lastT = 0; let lastX = 0; let lastY = 0;
  let gliding = false;
  let box = null;                // limites autorisées pour x / y

  function bounds() {
    const p = page.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const left0 = r.left - x; const top0 = r.top - y; // place d'origine à l'écran
    box = {
      minX: p.left - left0, maxX: p.right - left0 - r.width,
      minY: p.top - top0, maxY: p.bottom - top0 - r.height,
      w: r.width, h: r.height,
    };
  }
  function soft(v, min, max, dim) {
    if (v < min) return min - rubber(min - v, dim);
    if (v > max) return max + rubber(v - max, dim);
    return v;
  }

  el.addEventListener('pointerdown', (e) => {
    if (pid !== null) return; // un seul doigt à la fois
    pid = e.pointerId;
    el.setPointerCapture(pid);
    gliding = false;
    bounds();
    ox = e.clientX - x; oy = e.clientY - y;
    lastX = e.clientX; lastY = e.clientY; lastT = performance.now(); vx = vy = 0;
    el.classList.add('is-grab');
    gsap.to(el, { scale: 1.08, duration: 0.2, ease: 'power3.out', overwrite: 'auto' });
    e.preventDefault();
  });

  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    const now = performance.now();
    const dt = Math.max(1, now - lastT) / 1000;
    vx = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * vx;
    vy = 0.8 * ((e.clientY - lastY) / dt) + 0.2 * vy;
    lastX = e.clientX; lastY = e.clientY; lastT = now;
    // Suit le doigt 1:1, avec résistance au-delà des bords de la page.
    x = soft(e.clientX - ox, box.minX, box.maxX, box.w);
    y = soft(e.clientY - oy, box.minY, box.maxY, box.h);
    setX(x); setY(y);
    rotTo(BASE_ROT + clamp(vx / 60, -28, 28));
  });

  function release(e) {
    if (e.pointerId !== pid) return;
    pid = null;
    el.classList.remove('is-grab');
    gsap.to(el, { scale: 1, duration: 0.5, ease: 'back.out(2)', overwrite: 'auto' });
    if (reduce) { vx = vy = 0; }
    gliding = true;
  }
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);

  // Après le lâcher : glisse avec l'élan, freine, revient en ressort dans les limites.
  gsap.ticker.add((t, dtMs) => {
    if (!gliding) return;
    const dt = Math.min(0.05, dtMs / 1000);
    const k = 180; const damp = 22; // ressort vers les bords
    let ax = -vx * 2.6; let ay = -vy * 2.6; // frottement
    if (x < box.minX) ax += (box.minX - x) * k - vx * damp * 0.5;
    if (x > box.maxX) ax += (box.maxX - x) * k - vx * damp * 0.5;
    if (y < box.minY) ay += (box.minY - y) * k - vy * damp * 0.5;
    if (y > box.maxY) ay += (box.maxY - y) * k - vy * damp * 0.5;
    vx += ax * dt; vy += ay * dt;
    x += vx * dt; y += vy * dt;
    setX(x); setY(y);
    rotTo(BASE_ROT + clamp(vx / 60, -28, 28));
    const inside = x >= box.minX - 0.5 && x <= box.maxX + 0.5 && y >= box.minY - 0.5 && y <= box.maxY + 0.5;
    if (Math.abs(vx) < 6 && Math.abs(vy) < 6 && inside) { gliding = false; rotTo(BASE_ROT); }
  });
}

function magnets() {
  if (!fine || reduce) return;
  $$('[data-lz-magnet]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    });
  });
}

export function gestures() {
  sticker();
  magnets();
}
