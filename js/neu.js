/* PlavoCAD v2 – Auftauchen beim Scrollen, Höhenkoten, Maßkette im Ablauf, Preis zählt beim Umschalten, Bestell-Leiste am Handy. Speichert nichts. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const nextFrame = fn => requestAnimationFrame(() => requestAnimationFrame(fn));

  /* ---------- Abschnitte blenden ein, Maßkette zeichnet sich ---------- */
  const els = Array.from(document.querySelectorAll('.auf'));
  const kette = document.querySelector('.kette');
  if (reduce || !hasIO) {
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

  /* ---------- Höhenkote setzt sich: nur Koten unterhalb des ersten Bildschirms ---------- */
  if (hasIO) {
    const vh = innerHeight;
    const koten = Array.from(document.querySelectorAll('.kote')).filter(k => k.getBoundingClientRect().top > vh * 0.9);
    koten.forEach(k => k.classList.add('warte'));
    const ko = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const k = e.target;
      ko.unobserve(k);
      k.classList.add('setzt');
      nextFrame(() => k.classList.remove('warte'));
    }), { rootMargin: '0px 0px -12% 0px' });
    koten.forEach(k => ko.observe(k));
  }

  /* ---------- Preis zählt beim Umschalten der Reiter ---------- */
  const zahl = p => p && p.querySelector('.betrag > span:not(.eur)');
  const wert = el => (/^\d+$/.test(el.textContent.trim()) ? +el.textContent.trim() : null);
  const panels = Array.from(document.querySelectorAll('.tafel[role="tabpanel"]'));
  let zuletzt = (() => { const p = panels.find(x => !x.hidden), z = zahl(p); return z ? wert(z) : null; })();
  if (panels.length && 'MutationObserver' in window) {
    const mo = new MutationObserver(ms => ms.forEach(m => {
      const p = m.target;
      if (p.hidden) return;
      const z = zahl(p); if (!z) return;
      const ziel = wert(z);
      if (ziel === null) return;
      const von = zuletzt; zuletzt = ziel;
      if (reduce || von === null || von === ziel) return;
      const t0 = performance.now(), dauer = 280, text = z.textContent;
      const schritt = t => {
        const k = Math.min((t - t0) / dauer, 1), e = 1 - Math.pow(1 - k, 3);
        z.textContent = k < 1 ? String(Math.round(von + (ziel - von) * e)) : text;
        if (k < 1) requestAnimationFrame(schritt);
      };
      requestAnimationFrame(schritt);
    }));
    panels.forEach(p => mo.observe(p, { attributes: true, attributeFilter: ['hidden'] }));
  }

  /* ---------- Bestell-Leiste am Handy, sobald der Hero vorbei ist ---------- */
  const leiste = document.querySelector('.mob-cta'), hero = document.querySelector('.hero') || document.querySelector('main > section');
  if (leiste && hero && hasIO) {
    new IntersectionObserver(([e]) => leiste.classList.toggle('an', !e.isIntersecting)).observe(hero);
  }
})();
