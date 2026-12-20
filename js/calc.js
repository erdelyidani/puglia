/* =========================================================================
   Euró–forint számológép a Hasznos oldalon. Az árfolyam az Európai Központi
   Bank napi középárfolyama (Frankfurter API, kulcs nélkül), tartaléknak egy
   másik ingyenes forrás. Offline az utoljára letöltött árfolyammal számol.
   ========================================================================= */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const box = $('#calc');
  if (!box) return;
  const KEY = 'puglia.eurhuf.v1';
  const FALLBACK = { rate: 365.7, date: '2026-12-18', src: 'ECB' };   // ha még soha nem volt net
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* privát mód */ } }
  };
  let R = store.get() || FALLBACK;
  let dir = 'eur';           // 'eur': euróból forintba; 'huf': forintból euróba
  let input = '';            // amit beírt, tizedesvesszővel
  const retro = () => document.documentElement.classList.contains('retro');

  const num = () => { const v = parseFloat((input || '0').replace(',', '.')); return isFinite(v) ? v : 0; };
  function render() {
    const v = num();
    const out = dir === 'eur' ? Math.round(v * R.rate) : Math.round(v / R.rate * 100) / 100;
    $('#calcFromCur').textContent = dir === 'eur' ? 'EUR' : 'HUF';
    $('#calcToCur').textContent = dir === 'eur' ? 'HUF' : 'EUR';
    $('#calcDir').textContent = dir === 'eur' ? '€ → Ft' : 'Ft → €';
    const inTxt = input ? (retro() ? input.replace(',', '.') : formatInput(input)) : '0';
    const outTxt = retro() ? (dir === 'eur' ? String(out) : out.toFixed(2)) : (dir === 'eur' ? out.toLocaleString('hu-HU') : out.toLocaleString('hu-HU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    setSeg($('#calcIn'), inTxt);
    setSeg($('#calcOut'), outTxt);
    box.setAttribute('aria-label', `${inTxt} ${dir === 'eur' ? 'euró' : 'forint'} = ${outTxt} ${dir === 'eur' ? 'forint' : 'euró'}`);
  }
  function formatInput(s) {
    const [i, d] = s.split(',');
    const ii = Number(i || '0').toLocaleString('hu-HU');
    return d !== undefined ? `${ii},${d}` : ii;
  }
  // retróban a szegmenses betűhöz igazítja (üres cellák, tizedespont), modernben sima szöveg
  function setSeg(el, txt) {
    if (!retro()) { el.textContent = txt; return; }
    let v = txt.replace(/ /g, '');
    const glen = el.dataset.ghost.length, len = v.replace(/\./g, '').length;
    if (len > glen) v = 'E';
    el.textContent = '!'.repeat(Math.max(0, glen - v.replace(/\./g, '').length)) + v;
  }
  function press(k) {
    if (/^\d$/.test(k)) {
      const [i, d] = input.split(',');
      if (d !== undefined ? d.length >= 2 : (i || '').replace(/^0/, '').length >= 7) return;
      input = (input === '0' ? '' : input) + k;
    } else if (k === ',') { if (!input.includes(',')) input = (input || '0') + ','; }
    else if (k === 'B') input = input.slice(0, -1);
    else if (k === 'C') input = '';
    else if (k === 'S') {
      // irányváltáskor az eredményből lesz a beírt szám
      const v = num(); const out = dir === 'eur' ? Math.round(v * R.rate) : Math.round(v / R.rate * 100) / 100;
      dir = dir === 'eur' ? 'huf' : 'eur';
      input = v ? String(out).replace('.', ',') : '';
    }
    if (navigator.vibrate) navigator.vibrate(6);
    render();
  }
  $('#calcKeys').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
  box.addEventListener('keydown', e => {
    const m = { Backspace: 'B', Escape: 'C', Delete: 'C', '.': ',', ',': ',' };
    const k = /^\d$/.test(e.key) ? e.key : m[e.key];
    if (k) { press(k); e.preventDefault(); }
  });

  function showRate() {
    const d = new Date(R.date + 'T12:00:00');
    const when = isNaN(d) ? R.date : d.toLocaleDateString('hu-HU', { month: 'long', day: 'numeric' });
    $('#calcRate').textContent = `1 € = ${R.rate.toLocaleString('hu-HU', { maximumFractionDigits: 2 })} Ft (${R.src}, ${when}). Kártyás fizetésnél a bank árfolyama ettől pár százalékkal eltérhet.`;
  }
  async function load() {
    if (!navigator.onLine) return;
    if (R.at && Date.now() - R.at < 6 * 3600e3) return;   // 6 órán belül nem kérdezi újra
    const tries = [
      async () => { const j = await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=HUF')).json(); return { rate: j.rates.HUF, date: j.date, src: 'ECB' }; },
      async () => { const j = await (await fetch('https://open.er-api.com/v6/latest/EUR')).json(); return { rate: j.rates.HUF, date: new Date(j.time_last_update_unix * 1000).toISOString().slice(0, 10), src: 'ER-API' }; }
    ];
    for (const t of tries) {
      try { const r = await t(); if (r.rate > 100 && r.rate < 1000) { R = { ...r, at: Date.now() }; store.set(R); showRate(); render(); return; } } catch { /* következő forrás */ }
    }
  }
  // retró be/ki kapcsolásakor újra kell rajzolni (más számformátum)
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  showRate(); render(); load();
  window.addEventListener('online', load);
})();
