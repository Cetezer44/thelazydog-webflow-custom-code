// Entrée de page : logotype lettre par lettre en masque, accroche ligne par ligne,
// navigation, infos et vignette showreel. Puis léger parallax du logotype au scroll.
import { gsap, SplitText, $, $$, reduce, EASE } from '../core.js';

export function intro() {
  const hero = $('[data-lz-hero]');
  if (!hero) return;
  const logo = $('[data-lz-logo]', hero);
  const paths = $$('.lz-logo-svg path', hero);
  const lead = $('.lz-hero__lead', hero);
  const fades = $$('[data-lz-fade]', hero);
  const reel = $('[data-lz-reel]', hero);
  const reelImg = reel && $('img', reel);
  const navItems = $$('.lz-nav > *');
  const arrow = $('.lz-hero__arrow svg', hero);

  gsap.set([logo, lead], { visibility: 'visible' });
  if (reduce) {
    gsap.set(fades, { opacity: 1 });
    return;
  }

  const tl = gsap.timeline({ delay: 0.1 });

  tl.fromTo(paths, { yPercent: 118 }, { yPercent: 0, duration: 1.3, stagger: 0.05, ease: EASE.out }, 0);

  if (lead) {
    const split = SplitText.create(lead, { type: 'lines', mask: 'lines' });
    tl.from(split.lines, { yPercent: 105, duration: 1.1, stagger: 0.09, ease: EASE.out }, 0.45);
  }

  tl.from(navItems, { y: -14, opacity: 0, duration: 0.9, stagger: 0.06, ease: EASE.soft }, 0.35);

  tl.fromTo(fades, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: EASE.soft }, 0.7);

  if (reel) {
    tl.fromTo(reel,
      { clipPath: 'inset(100% 0% 0% 0% round 5px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 5px)', duration: 1.2, ease: EASE.io }, 0.6);
    if (reelImg) tl.fromTo(reelImg, { scale: 1.35 }, { scale: 1, duration: 1.6, ease: EASE.out }, 0.6);
  }

  if (arrow) {
    tl.fromTo(arrow, { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 0.8, ease: EASE.io }, 1.05);
  }

  // Au scroll, le logotype remonte moins vite que la page : profondeur douce.
  gsap.to('.lz-hero__title', {
    yPercent: 60,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
}
