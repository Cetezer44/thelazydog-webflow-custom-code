// Curseur « + VOIR » (pastille 100 px de la maquette) au survol des éléments [data-lz-cursor].
// Souris uniquement : sur écran tactile, rien n'est créé.
import { gsap, fine } from '../core.js';

const PLUS = '<svg viewBox="0 0 6.80469 6.62695" width="7" height="7" fill="currentColor" aria-hidden="true"><path d="M0 2.78662H6.80469V3.80225H0V2.78662ZM3.97363 0V6.62695H2.83105V0H3.97363Z"/></svg>';

export function cursor() {
  if (!fine) return;
  const el = document.createElement('div');
  el.className = 'lz-cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="lz-cursor__in">' + PLUS + '<span class="lz-cursor__label">Voir</span></div>';
  document.body.appendChild(el);
  const label = el.querySelector('.lz-cursor__label');

  const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
  let first = true;
  let current = null;
  let px = -200;
  let py = -200;

  function update(target) {
    const t = target && target.closest ? target.closest('[data-lz-cursor]') : null;
    if (t === current) return;
    current = t;
    if (t) label.textContent = t.getAttribute('data-lz-cursor') || 'Voir';
    el.classList.toggle('is-on', !!t);
    document.documentElement.classList.toggle('lz-cursor-on', !!t);
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (first) { gsap.set(el, { x: px, y: py }); first = false; }
    xTo(px); yTo(py);
    update(e.target);
  }, { passive: true });

  // Au scroll, l'élément sous le curseur change sans que la souris bouge.
  let raf = 0;
  window.addEventListener('scroll', () => {
    if (first || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; update(document.elementFromPoint(px, py)); });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => update(null));
}
