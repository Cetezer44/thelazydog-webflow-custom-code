// The Lazy Dog — page d'accueil (v5, maquette Figma « Homepage » 107:248).
import { root, ScrollTrigger, initSmoothScroll, whenFontsReady, reduce } from './core.js';
import { intro } from './modules/intro.js';
import { header } from './modules/header.js';
import { cursor } from './modules/cursor.js';
import { projects } from './modules/projects.js';
import { services } from './modules/services.js';
import { reveals } from './modules/reveals.js';
import { footer } from './modules/footer.js';
import { gestures } from './modules/gestures.js';
import { legacy } from './modules/legacy.js';

window.LZ = true; // signale au filet de sécurité du <head> que le script est bien chargé
if (reduce) root.classList.add('lz-reduce');

function safe(fn) {
  try { fn(); } catch (err) { if (window.console) console.error('[lz]', err); }
}

function start() {
  safe(legacy);
  initSmoothScroll();
  if (window.lzLenis) safe(legacy); // re-passe une fois notre Lenis créé
  safe(header);
  safe(cursor);
  safe(gestures);
  whenFontsReady(() => {
    [intro, projects, services, reveals, footer].forEach(safe);
    root.classList.add('lz-ready');
    ScrollTrigger.refresh();
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
