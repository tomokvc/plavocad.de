/* PlavoCAD v2 – Auftauchen beim Scrollen, Maßkette im Ablauf, Bestell-Leiste am Handy. Speichert nichts. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = Array.from(document.querySelectorAll('.auf'));
  const kette = document.querySelector('.kette');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(e => e.classList.add('da'));
  } else {
    if (kette) kette.style.setProperty('--k', 0);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('da');
      if (e.target === kette) kette.style.setProperty('--k', 1);
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach(e => io.observe(e));
    if (kette) io.observe(kette);
  }
  const leiste = document.querySelector('.mob-cta'), hero = document.querySelector('.hero');
  if (leiste && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => leiste.classList.toggle('an', !e.isIntersecting)).observe(hero);
  }
})();
