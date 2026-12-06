/* PlavoCAD – Beispielwohnung Berlin: Ebenen schalten, Räume antippen, Exposé / Bemaßt / 3D.
   Läuft auf beispiel.html (ganzes Beispiel) und auf der Startseite (Teaser). Speichert nichts.
   Flächen aus dem Revit-Modell, in Anlehnung an die WoFlV. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const de = (n, d = 2) => n.toFixed(d).replace('.', ',');

  const RAEUME = {
    wohnen: { name: 'Wohnen/Schlafen', f: 18.14, k: 1, w: 18.14 },
    kueche: { name: 'Küche', f: 3.99, k: 1, w: 3.99 },
    bad: { name: 'Bad', f: 3.48, k: 1, w: 3.48 },
    flur: { name: 'Flur', f: 3.81, k: 1, w: 3.81 },
    loggia: { name: 'Loggia', f: 3.22, k: 0.25, w: 0.81 }
  };
  const PRESET = {
    expose: { boeden: true, moebel: true, masse: false, namen: true },
    bemasst: { boeden: false, moebel: true, masse: true, namen: true }
  };

  $$('[data-bx]').forEach(bx => {
    const layer = k => $('img[data-layer="' + k + '"]', bx);
    const swBtns = $$('[data-sw]', bx);

    const setLayer = (k, on) => {
      const img = layer(k); if (img) img.classList.toggle('is-off', !on);
      swBtns.filter(b => b.dataset.sw === k).forEach(b => b.setAttribute('aria-pressed', on));
    };
    const setMode = m => {
      bx.dataset.mode = m;
      $$('[data-mode-btn]', bx).forEach(b => b.setAttribute('aria-pressed', b.dataset.modeBtn === m));
      $$('[data-toggle="3d"]', bx).forEach(b => b.setAttribute('aria-pressed', m === '3d'));
      swBtns.forEach(b => { b.disabled = m === '3d'; });
      if (PRESET[m]) Object.entries(PRESET[m]).forEach(([k, on]) => setLayer(k, on));
      const v = $('[data-views]', bx); if (v) v.hidden = m !== '3d';
      const tip = $('[data-tip]', bx); if (tip) tip.hidden = m === '3d';
    };

    swBtns.forEach(b => b.addEventListener('click', () => setLayer(b.dataset.sw, b.getAttribute('aria-pressed') !== 'true')));
    $$('[data-mode-btn]', bx).forEach(b => b.addEventListener('click', () => setMode(b.dataset.modeBtn)));
    $$('[data-toggle="3d"]', bx).forEach(b => b.addEventListener('click', () => setMode(bx.dataset.mode === '3d' ? 'expose' : '3d')));

    /* 3D-Ansicht wählen */
    const big = $('.bx-3d img', bx);
    $$('[data-view]', bx).forEach(b => b.addEventListener('click', () => {
      $$('[data-view]', bx).forEach(x => x.setAttribute('aria-pressed', x === b));
      big.src = b.dataset.view; big.alt = b.dataset.alt;
    }));

    /* Räume antippen */
    const info = $('[data-info]', bx);
    const rows = $$('tr[data-room]', document);
    const polys = $$('.bx-rooms polygon', bx);
    const waehle = id => {
      polys.forEach(p => p.classList.toggle('is-on', p.dataset.room === id));
      rows.forEach(r => r.classList.toggle('is-on', r.dataset.room === id));
      if (!info) return;
      const r = RAEUME[id];
      if (!r) { info.innerHTML = '<span class="text-ink2">Tippen Sie auf einen Raum, um Fläche und Anrechnung zu sehen.</span>'; return; }
      const voll = r.k === 1;
      info.innerHTML = '<b>' + r.name + '</b>' +
        '<span class="font-mono text-[.95rem]">' + de(r.f) + ' m² · ' + (voll ? 'voll angerechnet' : 'zu ' + Math.round(r.k * 100) + ' %') + ' = <span class="text-blue">' + de(r.w) + ' m²</span></span>' +
        '<span class="text-[.86rem] text-ink2">' + (voll
          ? 'Wohnraum zählt mit der vollen Grundfläche zur Wohnfläche.'
          : 'Balkone, Loggien und Terrassen zählen nach § 4 WoFlV in der Regel zu einem Viertel, höchstens zur Hälfte.') + '</span>';
    };
    polys.forEach(p => {
      const r = RAEUME[p.dataset.room];
      p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button');
      p.setAttribute('aria-label', r.name + ', ' + de(r.f) + ' Quadratmeter');
      p.addEventListener('click', () => waehle(p.dataset.room));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waehle(p.dataset.room); } });
    });
    rows.forEach(r => {
      r.addEventListener('click', () => waehle(r.dataset.room));
      r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waehle(r.dataset.room); } });
    });

    setMode(bx.dataset.mode || 'expose');
  });

  /* Preis dieses Beispiels: Wohnung mit Flächen + 3D-Ansicht, aus den aktuellen Preisen */
  const preis = () => {
    if (!window.PC || typeof pcAnzeige !== 'function') return;
    const A = pcAnzeige(PC.C), s = (A.wohnungFlaechen || 0) + (A.d3 || 0);
    $$('[data-bx-sum]').forEach(el => { el.textContent = Number.isInteger(s) ? String(s) : de(s); });
    $$('[data-bx-sum-aktion]').forEach(el => { const v = A.d3 || 0; el.textContent = Number.isInteger(v) ? String(v) : de(v); });
  };
  preis();
  document.addEventListener('pc:konfig', preis);
})();
