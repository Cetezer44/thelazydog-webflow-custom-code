// Apparitions génériques pilotées par attributs (hors hero, géré par intro.js) :
// [data-lz-lines]   texte ligne par ligne dans un masque
// [data-lz-words]   texte qui s'allume mot à mot au fil du scroll
// [data-lz-fade]    fondu + léger glissement
// [data-lz-stagger] enfants en cascade
// [data-lz-reveal]  photo révélée par un masque bas -> haut, image qui se pose
// [data-lz-rule]    filet tracé depuis le centre
// [data-lz-pop]     pastille qui apparaît une fois le filet tracé
import { gsap, SplitText, $, $$, reduce, EASE } from '../core.js';

const inHero = (el) => !!el.closest('[data-lz-hero]');

export function reveals() {
  const lines = $$('[data-lz-lines]').filter((el) => !inHero(el));
  const words = $$('[data-lz-words]');
  gsap.set(lines.concat(words), { visibility: 'visible' });

  if (reduce) {
    gsap.set($$('[data-lz-fade]').filter((el) => !inHero(el)).concat($$('[data-lz-pop]')), { opacity: 1 });
    return;
  }

  lines.forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 105, duration: 1.1, stagger: 0.08, ease: EASE.out,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      },
    });
  });

  words.forEach((el) => {
    SplitText.create(el, {
      type: 'words',
      autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(self.words, { opacity: 0.14 }, {
          opacity: 1, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true },
        });
      },
    });
  });

  $$('[data-lz-fade]').filter((el) => !inHero(el)).forEach((el) => {
    gsap.fromTo(el, { y: 18, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, ease: EASE.soft,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  $$('[data-lz-stagger]').forEach((el) => {
    gsap.from(el.children, {
      y: 24, opacity: 0, duration: 1, stagger: 0.08, ease: EASE.soft,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  $$('[data-lz-reveal]').forEach((el) => {
    const img = $('img', el);
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: EASE.io }, 0);
    if (img) tl.fromTo(img, { scale: 1.4 }, { scale: 1.1, duration: 1.8, ease: EASE.out }, 0);
    // Puis parallax doux dans le cadre.
    if (img) {
      gsap.fromTo(img, { yPercent: -4 }, {
        yPercent: 4, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  });

  $$('[data-lz-rule]').forEach((rule) => {
    const pop = rule.parentElement && $('[data-lz-pop]', rule.parentElement);
    const tl = gsap.timeline({ scrollTrigger: { trigger: rule, start: 'top 85%', once: true } });
    tl.fromTo(rule, { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 1.4, ease: EASE.io }, 0);
    if (pop) tl.fromTo(pop, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'back.out(1.6)' }, 0.65);
  });
}
