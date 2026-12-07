// Projets façon iverson.inc : le titre reste collé (sticky, CSS) pendant que l'image
// monte, grandit (0,82 -> 1) et passe par-dessus. Lettres du titre en masque à l'entrée,
// parallax de l'image dans son cadre, léger zoom au survol.
import { gsap, SplitText, $, $$, reduce, fine, EASE } from '../core.js';

export function projects() {
  $$('[data-lz-project]').forEach((p) => {
    const title = $('.lz-project__title', p);
    const media = $('.lz-project__media', p);
    const img = media && $('img', media);
    if (!title || !media) return;

    gsap.set(title, { visibility: 'visible' });
    if (reduce) return;

    // Titre : lettres qui montent dans leur masque.
    SplitText.create(title, {
      type: 'words,chars',
      mask: 'chars',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.chars, {
          yPercent: 115,
          duration: 1.1,
          stagger: 0.022,
          ease: EASE.out,
          scrollTrigger: { trigger: p, start: 'top 85%', once: true },
        });
      },
    });

    // L'image grandit en montant, puis recouvre le titre.
    gsap.fromTo(media,
      { scale: 0.82 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: media, start: 'top bottom', end: 'top 35%', scrub: true },
      });

    // Le titre recule doucement au moment où l'image passe dessus.
    gsap.fromTo(title,
      { scale: 1, opacity: 1 },
      {
        scale: 0.92,
        opacity: 0.4,
        ease: 'none',
        // Démarre quand l'image arrive juste sous le titre collé (top 22vh), finit quand elle le recouvre.
        scrollTrigger: {
          trigger: media,
          start: () => 'top ' + (window.innerHeight * 0.22 + title.offsetHeight + 140) + 'px',
          end: () => 'top ' + (window.innerHeight * 0.22 - 10) + 'px',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

    if (!img) return;

    // Parallax de l'image dans son cadre (l'image est agrandie pour ne pas laisser de vide).
    gsap.set(img, { scale: 1.16 });
    gsap.fromTo(img,
      { yPercent: -7 },
      {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true },
      });

    // Survol : zoom léger (souris uniquement).
    if (fine) {
      media.addEventListener('pointerenter', () => gsap.to(img, { scale: 1.22, duration: 0.9, ease: EASE.soft, overwrite: 'auto' }));
      media.addEventListener('pointerleave', () => gsap.to(img, { scale: 1.16, duration: 0.9, ease: EASE.soft, overwrite: 'auto' }));
    }
  });
}
