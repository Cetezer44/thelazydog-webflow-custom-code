// Neutralise l'ancien code encore présent dans les réglages Webflow (site / page) tant qu'il
// n'a pas été supprimé : second Lenis (window.tldLenis), curseur étoile, curseur « h4 ».
export function legacy() {
  const root = document.documentElement;
  function clean() {
    if (window.tldLenis && window.tldLenis !== window.lzLenis) {
      try { window.tldLenis.destroy(); } catch (e) { /* déjà détruit */ }
      window.tldLenis = null;
    }
    document.querySelectorAll('.tld-cursor, .h4-cur').forEach((el) => el.remove());
    root.classList.remove('tld-cur', 'h4', 'h4-pre', 'h4-navhide', 'h4-voir');
  }
  clean();
  window.addEventListener('load', clean);
  new MutationObserver(() => {
    if (root.classList.contains('tld-cur') || root.classList.contains('h4-voir')) clean();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
}
