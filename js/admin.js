/* Rejtett szervezői oldal.
   Belépés: 5 koppintás (vagy hosszú nyomás) a bal felső "Puglia" feliratra,
   billentyűzeten az "admin" szó begépelése, vagy a #admin cím.
   A tartalom titkosítva van (data/admin.enc.js); a módosítások ezen az eszközön maradnak. */
window.ADMIN = (() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ft = n => new Intl.NumberFormat('hu-HU').format(Math.round(n || 0)) + ' Ft';
  const store = {
    get(k, s = localStorage) { try { return s.getItem(k); } catch { return null; } },
    set(k, v, s = localStorage) { try { s.setItem(k, v); } catch { /* */ } },
    del(k, s = localStorage) { try { s.removeItem(k); } catch { /* */ } }
  };
  const GIFT_URL = 'https://erdelyidani.github.io/puglia/?ajandek';
  const SKEY = 'puglia.admin.session';
  const LKEY = 'puglia.admin.state.v1';

  let D = null;          // visszafejtett alapadat
  let S = null;          // helyi módosítások
  let tab = 'overview';

  /* ---------- Titkosítás ---------- */
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function decrypt(pass) {
    const o = window.ADMIN_ENC;
    if (!o || !crypto.subtle) throw new Error('nincs');
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb64(o.salt), iterations: o.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  /* ---------- Állapot ---------- */
  // A szerkesztett alapadat (rev) felülírja az eszközön mentett régebbi sort, az újakat hozzáadja
  function mergeContrib(saved) {
    if (!saved) return D.contributors.map(c => ({ ...c }));
    const out = saved.map(c => ({ ...c }));
    D.contributors.forEach(c => {
      const i = out.findIndex(x => x.id === c.id);
      if (i < 0) out.push({ ...c });
      else if ((out[i].rev || 0) < (c.rev || 0)) out[i] = { ...c };
    });
    return out;
  }
  function loadState() {
    let s = {};
    try { s = JSON.parse(store.get(LKEY) || '{}'); } catch { s = {}; }
    S = {
      checks: s.checks || {},
      actual: s.actual || {},
      contrib: mergeContrib(Array.isArray(s.contrib) ? s.contrib : null),
      dates: s.dates || { ...D.plannedDates },
      notes: s.notes || ''
    };
  }
  const save = () => store.set(LKEY, JSON.stringify(S));
  const isDone = c => (c.id in S.checks) ? S.checks[c.id] : !!c.done;

  /* ---------- Belépés ---------- */
  const dlg = $('#lock');
  function ask() {
    if (D) { location.hash = '#admin'; return; }
    $('#lockErr').textContent = '';
    $('#lockPass').value = '';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => $('#lockPass').focus(), 50);
  }
  function close() { if (dlg.open) dlg.close(); else dlg.removeAttribute('open'); }
  $('#lockCancel').addEventListener('click', close);
  $('#lockForm').addEventListener('submit', async e => {
    e.preventDefault();
    const go = $('#lockGo');
    go.disabled = true; go.textContent = 'Ellenőrzés…';
    try {
      D = await decrypt($('#lockPass').value);
      store.set(SKEY, JSON.stringify(D), sessionStorage);
      loadState();
      close();
      location.hash = '#admin';
    } catch {
      $('#lockErr').textContent = 'Hibás jelszó. Próbáld újra.';
    } finally { go.disabled = false; go.textContent = 'Belépés'; }
  });
  function logout() {
    D = null; S = null;
    store.del(SKEY, sessionStorage);
    location.hash = '#home';
  }
  // Ugyanebben a munkamenetben újratöltés után ne kérje újra
  try { const cached = store.get(SKEY, sessionStorage); if (cached) { D = JSON.parse(cached); loadState(); } } catch { D = null; }

  // Rejtett belépési módok
  const brand = $('#brand');
  let taps = [], pressT = null;
  brand.addEventListener('click', () => {
    const now = Date.now();
    taps = taps.filter(t => now - t < 2500).concat(now);
    if (taps.length >= 5) { taps = []; ask(); }
  });
  brand.addEventListener('pointerdown', () => { pressT = setTimeout(() => { taps = []; ask(); }, 1100); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => brand.addEventListener(ev, () => clearTimeout(pressT)));
  brand.addEventListener('contextmenu', e => e.preventDefault());
  let typed = '';
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select')) return;
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') { e.preventDefault(); ask(); return; }
    if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-5); if (typed === 'admin') { typed = ''; ask(); } }
  });

  /* ---------- Linkek a dátumokkal ---------- */
  const yymmdd = d => d.slice(2).replace(/-/g, '');
  function flightLinks(dep, ret) {
    return [
      ['Wizz Air', `https://wizzair.com/hu-hu#/booking/select-flight/BUD/BRI/${dep}/${ret}/2/0/0/null`],
      ['Ryanair', `https://www.ryanair.com/hu/hu/trip/flights/select?adults=2&teens=0&children=0&infants=0&dateOut=${dep}&dateIn=${ret}&isConnectedFlight=false&discount=0&isReturn=true&promoCode=&originIata=BUD&destinationIata=BRI`],
      ['Google Flights', `https://www.google.com/travel/flights?hl=hu&q=${encodeURIComponent(`Flights from BUD to BRI on ${dep} through ${ret} for 2 adults`)}`],
      ['Skyscanner', `https://www.skyscanner.hu/transport/repulojegyek/bud/bri/${yymmdd(dep)}/${yymmdd(ret)}/?adultsv2=2`],
      ['Kayak', `https://www.kayak.com/flights/BUD-BRI/${dep}/${ret}/2adults?sort=price_a`]
    ];
  }
  const stayLinks = (city, dep, ret) => [
    ['Booking', `https://www.booking.com/searchresults.hu.html?ss=${encodeURIComponent(city)}&checkin=${dep}&checkout=${ret}&group_adults=2&no_rooms=1`],
    ['Airbnb', `https://www.airbnb.com/s/${encodeURIComponent(city + ', Italy')}/homes?checkin=${dep}&checkout=${ret}&adults=2`]
  ];
  const linkBtns = arr => `<div class="ad-links">${arr.map(([t, u]) =>
    `<a class="ad-link" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<svg aria-hidden="true"><use href="#i-ext"/></svg></a>`).join('')}</div>`;
  const nights = () => {
    const a = new Date(S.dates.dep + 'T12:00:00'), b = new Date(S.dates.ret + 'T12:00:00');
    const n = Math.round((b - a) / 864e5);
    return Number.isFinite(n) ? n : 0;
  };
  const fmtDate = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', weekday: 'short' }); } catch { return d; } };

  /* ---------- Nézetek ---------- */
  const TABS = [['overview', 'Áttekintés'], ['todo', 'Teendők'], ['money', 'Költségek'], ['flights', 'Járatok'], ['stay', 'Szállás'], ['programs', 'Programok']];

  function totals() {
    const planned = D.budget.reduce((a, b) => a + b.planned, 0);
    const actual = D.budget.reduce((a, b) => a + (Number(S.actual[b.id]) || 0), 0);
    const pledged = S.contrib.reduce((a, c) => a + (Number(c.amount) || 0), 0);
    const paid = S.contrib.reduce((a, c) => a + (c.paid ? Number(c.amount) || 0 : 0), 0);
    return { planned, actual, pledged, paid };
  }
  const bar = (v, max, cls = '') => `<span class="ad-bar ${cls}"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0)).toFixed(1)}%"></i></span>`;

  function vOverview() {
    const done = D.checklist.filter(isDone).length, all = D.checklist.length;
    const t = totals();
    const next = D.checklist.filter(c => !isDone(c)).slice(0, 4);
    const qr = (() => { try { const q = qrcode(0, 'M'); q.addData(GIFT_URL); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch { return ''; } })();
    return `
      <div class="ad-kpis">
        <div class="ad-kpi"><span class="ad-k">${done}<small>/${all}</small></span><span class="ad-l">teendő kész</span>${bar(done, all)}</div>
        <div class="ad-kpi"><span class="ad-k">${ft(t.planned)}</span><span class="ad-l">tervezett költség, a keret ${ft(D.budgetTotal)}</span>${bar(t.planned, D.budgetTotal, t.planned > D.budgetTotal ? 'over' : '')}</div>
        <div class="ad-kpi"><span class="ad-k">${ft(t.paid)}</span><span class="ad-l">befizetve, vállalva ${ft(t.pledged)}</span>${bar(t.paid, D.budgetTotal, 'olive')}</div>
      </div>

      <h3 class="ad-h">Tervezett időpont</h3>
      <div class="ad-dates">
        <label class="field"><span>Indulás</span><input type="date" id="adDep" value="${esc(S.dates.dep)}"></label>
        <label class="field"><span>Hazaérkezés</span><input type="date" id="adRet" value="${esc(S.dates.ret)}"></label>
      </div>
      <p class="note">${esc(fmtDate(S.dates.dep))} – ${esc(fmtDate(S.dates.ret))}, ${nights()} éjszaka. ${esc(D.datesNote)} A járat- és szálláslinkek ezekkel a dátumokkal keresnek.</p>

      <h3 class="ad-h">Következő lépések</h3>
      <ul class="ad-next">${next.map(c => `<li><span class="ad-phase">${esc(c.phase)}</span>${esc(c.text)}</li>`).join('') || '<li>Minden kész. Jó utat nekik!</li>'}</ul>

      <h3 class="ad-h">QR-kód az átadáshoz</h3>
      <div class="ad-qr">
        <div class="ad-qr-img">${qr}</div>
        <div>
          <p>Nyomtasd ki egy kártyára a képeslap mellé. Beolvasva a képeslappal indul az app.</p>
          <p class="note ad-url">${esc(GIFT_URL)}</p>
          <button class="btn btn-ghost ad-small" type="button" data-copy="${esc(GIFT_URL)}">Link másolása</button>
        </div>
      </div>`;
  }

  function vTodo() {
    const phases = [...new Set(D.checklist.map(c => c.phase))];
    return phases.map(p => `
      <h3 class="ad-h">${esc(p)}</h3>
      <ul class="ad-checks">${D.checklist.filter(c => c.phase === p).map(c => `
        <li><label class="ad-check ${isDone(c) ? 'is-done' : ''}">
          <input type="checkbox" data-check="${esc(c.id)}" ${isDone(c) ? 'checked' : ''}>
          <span class="ad-box"><svg aria-hidden="true"><use href="#i-check"/></svg></span>
          <span>${esc(c.text)}</span>
        </label></li>`).join('')}</ul>`).join('') +
      `<h3 class="ad-h">Jegyzet</h3>
       <textarea class="ad-notes" id="adNotes" rows="4" placeholder="Bármi, amit nem akarsz elfelejteni…">${esc(S.notes)}</textarea>`;
  }

  function vMoney() {
    const t = totals();
    const rows = D.budget.map(b => `
      <div class="ad-row">
        <div><strong>${esc(b.label)}</strong>${b.note ? `<span class="note">${esc(b.note)}</span>` : ''}</div>
        <div class="ad-num">${ft(b.planned)}</div>
        <label class="ad-act"><span class="sr">Tényleges</span><input inputmode="numeric" data-actual="${esc(b.id)}" value="${S.actual[b.id] ?? ''}" placeholder="tényleges"></label>
      </div>`).join('');
    const ppl = S.contrib.map((c, i) => `
      <div class="ad-person">
        <input class="ad-name" data-cname="${i}" value="${esc(c.name)}" aria-label="Név">
        <input class="ad-amt" inputmode="numeric" data-camt="${i}" value="${c.amount || ''}" placeholder="Ft" aria-label="Összeg">
        <label class="ad-paid"><input type="checkbox" data-cpaid="${i}" ${c.paid ? 'checked' : ''}> fizetve</label>
        <button class="ad-x" type="button" data-cdel="${i}" aria-label="Törlés">×</button>
      </div>`).join('');
    const left = D.budgetTotal - t.planned;
    return `
      <p class="lede small">A keret ${ft(D.budgetTotal)}. A „tényleges” mezőbe a kifizetett összeg kerül, ha megvan.</p>
      <div class="ad-table">
        <div class="ad-row ad-head"><div>Tétel</div><div class="ad-num">Terv</div><div>Tényleges</div></div>
        ${rows}
        <div class="ad-row ad-sum"><div>Összesen</div><div class="ad-num">${ft(t.planned)}</div><div class="ad-num">${t.actual ? ft(t.actual) : '–'}</div></div>
      </div>
      <p class="note">${left >= 0 ? `A tervből ${ft(left)} marad tartaléknak.` : `A terv ${ft(-left)}-tal túllépi a keretet.`}</p>

      <h3 class="ad-h">Ki mennyit dob be</h3>
      <div class="ad-people">${ppl}</div>
      <button class="btn btn-ghost ad-small" type="button" id="adAddP">Új név hozzáadása</button>
      <div class="ad-kpis one">
        <div class="ad-kpi"><span class="ad-k">${ft(t.paid)}</span><span class="ad-l">befizetve a ${ft(D.budgetTotal)}-os keretből, vállalva ${ft(t.pledged)}</span>${bar(t.paid, D.budgetTotal, 'olive')}</div>
      </div>`;
  }

  function vFlights() {
    const F = D.flights;
    return `
      <p class="lede small">${esc(F.intro)}</p>
      <h3 class="ad-h">Keresés a tervezett dátumokkal</h3>
      <p class="note">${esc(fmtDate(S.dates.dep))} – ${esc(fmtDate(S.dates.ret))}, 2 felnőtt, Budapest ⇄ Bari</p>
      ${linkBtns(flightLinks(S.dates.dep, S.dates.ret))}
      <p class="note">${esc(F.estimate)}</p>

      <h3 class="ad-h">Összehasonlítás</h3>
      <div class="ad-compare">${F.options.map(o => `
        <article class="ad-opt">
          <h4>${esc(o.airline)}</h4>
          <p class="ad-meta">${esc(o.frequency)}. ${esc(o.times)}</p>
          <p class="ad-sub">Csomag</p><ul>${o.bags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="ad-sub plus">Előny</p><ul>${o.pros.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="ad-sub minus">Hátrány</p><ul>${o.cons.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        </article>`).join('')}</div>
      <div class="ad-tip"><strong>Tipp a csomagokhoz.</strong> ${esc(F.advice)}</div>
      ${sources(F.sources)}`;
  }

  function vStay() {
    const X = D.stays;
    return `
      <p class="lede small">${esc(X.intro)}</p>
      <div class="ad-compare">${X.options.map(o => `
        <article class="ad-opt">
          <h4>${esc(o.name)}</h4>
          <p class="ad-sub plus">Előny</p><ul>${o.pros.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="ad-sub minus">Hátrány</p><ul>${o.cons.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          ${linkBtns(stayLinks(o.name, S.dates.dep, S.dates.ret))}
        </article>`).join('')}</div>
      <div class="ad-tip"><strong>Javaslat.</strong> ${esc(X.advice)}</div>`;
  }

  function vPrograms() {
    return `<ul class="ad-progs">${D.programs.map(p => `
      <li>
        <h4>${esc(p.name)}</h4>
        <p class="ad-price">${esc(p.price)}</p>
        <p>${esc(p.note)}</p>
        ${p.url ? linkBtns([['Megnyitás', p.url]]) : ''}
      </li>`).join('')}</ul>`;
  }

  const sources = list => list && list.length ? `
    <details class="ad-src"><summary>Források</summary><ul>${list.map(s =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul></details>` : '';

  const VIEWS = { overview: vOverview, todo: vTodo, money: vMoney, flights: vFlights, stay: vStay, programs: vPrograms };

  function render() {
    const root = $('#view-admin');
    if (!D) { root.innerHTML = ''; return; }
    root.innerHTML = `
      <div class="ad-top">
        <div class="wrap">
          <div class="ad-title-row">
            <h2 class="h1 ad-title">Szervezés</h2>
            <button class="btn btn-ghost ad-small ad-out" type="button" id="adOut"><svg aria-hidden="true"><use href="#i-lock"/></svg>Kilépés</button>
          </div>
          <p class="note">Csak szervezőknek. A pipák és összegek ezen az eszközön mentődnek. Utoljára frissítve: ${esc(D.updated)}.</p>
        </div>
        <nav class="ad-tabs" aria-label="Szervezés részei">${TABS.map(([k, l]) =>
          `<button type="button" class="ad-tab" data-tab="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}</nav>
      </div>
      <div class="wrap ad-body">${VIEWS[tab]()}
        <div class="ad-foot">
          <button class="btn btn-ghost ad-small" type="button" id="adExport">Módosítások másolása Claude-nak</button>
          <p class="note" id="adExportNote">Ha bemásolod nekem a chatbe, beépítem az alapadatokba, és minden eszközön látszani fog.</p>
        </div>
      </div>`;
    document.querySelectorAll('.tn, .dk').forEach(t => t.removeAttribute('aria-current'));
  }

  /* ---------- Események (delegálva) ---------- */
  const root = $('#view-admin');
  root.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]');
    if (t) { tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if (e.target.closest('#adOut')) { logout(); return; }
    if (e.target.closest('#adAddP')) { S.contrib.push({ id: 'p' + Date.now(), name: '', amount: 0, paid: false }); save(); render(); return; }
    const del = e.target.closest('[data-cdel]');
    if (del) { S.contrib.splice(+del.dataset.cdel, 1); save(); render(); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); cp.textContent = 'Másolva'; } catch { cp.textContent = 'Nem sikerült másolni'; } return; }
    if (e.target.closest('#adExport')) {
      const txt = 'Puglia app – szervezői módosítások:\n' + JSON.stringify(S, null, 2);
      try { await navigator.clipboard.writeText(txt); $('#adExportNote').textContent = 'Kimásolva. Illeszd be a chatbe, és beépítem.'; }
      catch { $('#adExportNote').textContent = 'A másolás itt nem működik. Próbáld a telefon böngészőjében.'; }
    }
  });
  root.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.check) { S.checks[el.dataset.check] = el.checked; save(); el.closest('.ad-check').classList.toggle('is-done', el.checked); return; }
    if (el.id === 'adDep' || el.id === 'adRet') {
      if (el.value) S.dates[el.id === 'adDep' ? 'dep' : 'ret'] = el.value;
      save(); render(); return;
    }
    if ('cpaid' in el.dataset) { S.contrib[+el.dataset.cpaid].paid = el.checked; save(); render(); return; }
  });
  root.addEventListener('input', e => {
    const el = e.target;
    const num = v => Number(String(v).replace(/[^\d]/g, '')) || 0;
    if (el.dataset.actual) { const v = String(el.value).trim(); if (v) S.actual[el.dataset.actual] = num(v); else delete S.actual[el.dataset.actual]; save(); return; }
    if ('cname' in el.dataset) { S.contrib[+el.dataset.cname].name = el.value; save(); return; }
    if ('camt' in el.dataset) { S.contrib[+el.dataset.camt].amount = num(el.value); save(); return; }
    if (el.id === 'adNotes') { S.notes = el.value; save(); }
  });
  // Összegek frissítése, ha elhagyja a mezőt
  root.addEventListener('focusout', e => {
    if (e.target.dataset.actual !== undefined || e.target.dataset.camt !== undefined) render();
  });

  return { ask, render, isOpen: () => !!D };
})();
