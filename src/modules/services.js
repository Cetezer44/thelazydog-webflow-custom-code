// Services : la bande sombre glisse vers le service survolé (ou touché), le nom passe
// en grand italique, la description change ligne par ligne. Entrée : bande qui se
// déroule depuis la gauche, filets tracés, image révélée par un masque.
import { gsap, SplitText, $, $$, reduce, fine, EASE } from '../core.js';

export function services() {
  const sec = $('[data-lz-services]');
  if (!sec) return;
  const rows = $$('[data-lz-service]', sec);
  const band = $('[data-lz-band]', sec);
  const media = $('[data-lz-svc-media]', sec);
  const desc = $('[data-lz-svc-desc]', sec);
  const names = rows.map((r) => $('.lz-service__name', r));
  const lines = rows.map((r) => $('.lz-service__line', r));
  if (!rows.length || !band) return;

  let active = -1;
  let descSplit = null;

  function inactiveHeight(skip) {
    const r = rows.find((row, k) => skip.indexOf(k) < 0) || rows[0];
    return parseFloat(getComputedStyle(r).height) || r.offsetHeight;
  }

  function swapDesc(text, instant) {
    if (!desc || desc.textContent.trim() === text) return;
    if (instant || reduce) { desc.textContent = text; return; }
    const old = descSplit ? descSplit.lines : [desc];
    gsap.to(old, {
      yPercent: -105,
      duration: 0.3,
      ease: 'power2.in',
      stagger: 0.03,
      overwrite: true,
      onComplete() {
        if (descSplit) descSplit.revert();
        desc.textContent = text;
        descSplit = SplitText.create(desc, { type: 'lines', mask: 'lines' });
        gsap.from(descSplit.lines, { yPercent: 105, duration: 0.7, stagger: 0.06, ease: EASE.out });
      },
    });
  }

  function swapImage(src, instant) {
    if (!media) return;
    const cur = $('img', media);
    if (src && cur && cur.getAttribute('src') !== src) {
      const next = cur.cloneNode(false);
      next.removeAttribute('srcset');
      next.removeAttribute('sizes');
      next.src = src;
      media.appendChild(next);
      if (instant || reduce) { cur.remove(); return; }
      gsap.fromTo(next, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.2 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1, ease: EASE.io, onComplete: () => cur.remove() });
    } else if (cur && !instant && !reduce) {
      // Même visuel pour tous les services : simple respiration pour accuser le changement.
      gsap.fromTo(cur, { scale: 1.08 }, { scale: 1, duration: 1.2, ease: EASE.out, overwrite: true });
    }
  }

  function setActive(i, instant) {
    if (i === active) return;
    const prev = active;
    active = i;
    rows.forEach((r, k) => {
      r.classList.toggle('is-active', k === i);
      r.classList.toggle('is-after', k === i + 1);
      r.setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
    const h = inactiveHeight([prev, i]);
    gsap.to(band, { y: i * h, duration: instant || reduce ? 0 : 0.75, ease: EASE.out, overwrite: 'auto' });
    swapDesc(rows[i].getAttribute('data-desc') || '', instant);
    swapImage(rows[i].getAttribute('data-img'), instant);
  }

  rows[0].classList.add('is-first');
  setActive(0, true);

  rows.forEach((r, i) => {
    if (fine) r.addEventListener('pointerenter', () => setActive(i));
    r.addEventListener('focus', () => setActive(i));
    r.addEventListener('click', (e) => { e.preventDefault(); setActive(i); });
    r.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActive(i); }
    });
  });

  window.addEventListener('resize', () => {
    gsap.set(band, { y: active * inactiveHeight([active]) });
  });

  if (reduce) return;

  // Entrée de section.
  const tl = gsap.timeline({ scrollTrigger: { trigger: $('.lz-services__list', sec), start: 'top 80%', once: true } });
  tl.fromTo(band, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 1.2, ease: EASE.io }, 0)
    .fromTo(names, { yPercent: 60, opacity: 0 }, {
      yPercent: 0,
      opacity: (k) => (k === active ? 1 : 0.7),
      duration: 0.9,
      stagger: 0.07,
      ease: EASE.out,
      clearProps: 'transform,opacity', // rend la main au CSS (état actif en grand italique)
    }, 0.25)
    .from(lines, { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1, stagger: 0.07, ease: EASE.io }, 0.2);

  if (media) {
    const img = $('img', media);
    gsap.timeline({ scrollTrigger: { trigger: media, start: 'top 85%', once: true } })
      .fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: EASE.io }, 0)
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.6, ease: EASE.out }, 0);
  }

  if (desc) {
    descSplit = SplitText.create(desc, { type: 'lines', mask: 'lines' });
    gsap.from(descSplit.lines, {
      yPercent: 105, duration: 1, stagger: 0.08, ease: EASE.out,
      scrollTrigger: { trigger: desc, start: 'top 92%', once: true },
    });
  }
}
