// En-tête : masqué au scroll vers le bas, réaffiché vers le haut ; passe en clair
// au-dessus des sections sombres ([data-lz-dark]) ; l'œil regarde le curseur.
import { gsap, ScrollTrigger, $, $$, fine, reduce, scrollToEl } from '../core.js';

export function header() {
  const head = $('[data-lz-header]');
  if (!head) return;

  // Masquer / afficher selon le sens du scroll.
  let hidden = false;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      const hide = y > 160 && self.direction === 1;
      if (hide !== hidden && !head.contains(document.activeElement)) {
        hidden = hide;
        head.classList.toggle('is-hidden', hide);
      }
      if (y <= 160 && hidden) { hidden = false; head.classList.remove('is-hidden'); }
    },
  });

  // Texte clair au-dessus des sections sombres.
  $$('[data-lz-dark]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 60px',
      end: 'bottom 60px',
      toggleClass: { targets: head, className: 'is-light' },
    });
  });

  // Liens d'ancre : scroll fluide.
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#') { e.preventDefault(); return; }
      const target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      scrollToEl(target);
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  // L'œil suit le curseur de quelques pixels.
  const eye = $('[data-lz-eye] img');
  if (eye && fine && !reduce) {
    const xTo = gsap.quickTo(eye, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(eye, 'y', { duration: 0.6, ease: 'power3.out' });
    window.addEventListener('pointermove', (e) => {
      const r = eye.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 400);
      xTo((dx / d) * 4 * k);
      yTo((dy / d) * 3 * k);
    }, { passive: true });
  }

}
