// Socle commun : GSAP + plugins, scroll fluide (Lenis), helpers.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const root = document.documentElement;
export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => Array.prototype.slice.call(c.querySelectorAll(s));

// Courbes : sortie franche pour les entrées, in-out pour ce qui bouge déjà à l'écran.
export const EASE = {
  out: 'expo.out',
  soft: 'power3.out',
  io: 'power4.inOut',
};

gsap.defaults({ ease: EASE.out, duration: 1 });
ScrollTrigger.config({ ignoreMobileResize: true });

export let lenis = null;

export function initSmoothScroll() {
  if (reduce) return null;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.lzLenis = lenis;
  return lenis;
}

export function scrollToEl(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}

// Exécute fn quand les polices sont prêtes (les découpes de texte en dépendent), 1,5 s max.
export function whenFontsReady(fn) {
  let done = false;
  const run = () => { if (!done) { done = true; fn(); } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  setTimeout(run, 1500);
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
