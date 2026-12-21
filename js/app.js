(() => {
  'use strict';
  const T = window.TRIP, PH = window.PHOTOS || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* privát mód */ } }
  };
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const joinNames = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' és ' + a[a.length - 1];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Átmenet két nézet között (ahol a böngésző tudja); ha egy újabb átmenet közbevág, csendben elhagyja
  function vt(fn) {
    if (!document.startViewTransition || reduce) { fn(); return; }
    const t = document.startViewTransition(fn);
    [t.ready, t.finished, t.updateCallbackDone].forEach(p => p && p.catch(() => {}));
  }

  /* ---------- Fotók ---------- */
  const ph = k => PH[k] || PH.hero;
  // reszponzív kép: a böngésző a képernyőhöz illő méretet tölti le
  function img(k, sizes = '100vw', { eager = false, alt = '' } = {}) {
    const p = ph(k);
    if (!p) return '';
    return `<img src="${esc(p.m)}" srcset="${esc(p.s)} 500w, ${esc(p.m)} 960w, ${esc(p.l)} 1920w" sizes="${esc(sizes)}"
      alt="${esc(alt || p.cap)}" crossorigin="anonymous" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  }
  function setImg(el, k, sizes = '100vw') {
    const p = ph(k);
    if (!el || !p) return;
    el.srcset = `${p.s} 500w, ${p.m} 960w, ${p.l} 1920w`;
    el.sizes = sizes;
    el.src = p.m;
    el.alt = p.cap;
  }

  /* ---------- Szövegek ---------- */
  const fill = (sel, val) => $$(sel).forEach(el => { el.textContent = val; });
  fill('[data-honoree]', T.honoree);
  fill('[data-travelers]', joinNames(T.travelers));
  fill('[data-month]', T.monthLabel);
  fill('[data-from]', T.from);
  fill('[data-age]', T.age);
  $('#intro').textContent = T.intro;
  $('#base').textContent = T.base.split(' vagy ')[0];

  /* ---------- Téma ---------- */
  const root = document.documentElement;
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  let theme = store.get('puglia.theme') || (sysDark.matches ? 'dark' : 'light');
  function applyTheme() {
    root.dataset.theme = theme;
    $('#themeBtn use').setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
    $('meta[name="theme-color"]').setAttribute('content', theme === 'dark' ? '#0D1211' : '#E7ECE9');
    if (map) setTiles();
  }
  $('#themeBtn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    store.set('puglia.theme', theme);
    const go = () => applyTheme();
    vt(go);
  });

  /* ---------- Ajándék ---------- */
  const reveal = $('#reveal'), app = $('#app');
  setImg($('#rvImg'), 'hero');
  // Három város álló kártyán, köztük két kerek „tányér”: pizza és cappuccino
  $('#rvCards').innerHTML = [['materaNight', 'c1'], ['alberobello', 'c2'], ['lecce', 'c3'], ['pizza', 'round r1'], ['cappuccino', 'round r2']]
    .map(([k, c]) => `<div class="rv-card ${c}">${img(k, '200px')}</div>`).join('');
  function showReveal() {
    reveal.classList.remove('opened', 'flying', 'landing');
    if (typeof giftSlide !== 'undefined') { giftSlide.reset(); enterSlide.reset(); }
    $$('.fm-city', reveal).forEach(c => c.classList.remove('on'));
    reveal.scrollTop = 0;
    reveal.hidden = false;
    app.hidden = true;
  }
  function enterApp() {
    store.set('puglia.opened', '1');
    const go = () => { reveal.hidden = true; app.hidden = false; route(true); };
    vt(go);
    setTimeout(() => maybeInstallHint(), 2600);      // a bontás után egyszer felajánlja a kezdőképernyőt
  }
  /* Repülés Budapestről Bariba a kinyitás után, utána jön a beszállókártya */
  const E = window.EUROPE;
  let flying = false, flySkip = null;
  function buildFly() {
    const svg = $('#flyMap');
    if (!E || svg.dataset.built) return !!E;
    const [bx, by] = E.bud, [rx, ry] = E.bri;
    const mx = (bx + rx) / 2, my = (by + ry) / 2, dx = rx - bx, dy = ry - by, len = Math.hypot(dx, dy);
    const cx = mx + (-dy / len) * -95, cy = my + (dx / len) * -95;     // ív kelet felé, az Adria fölött
    svg.setAttribute('viewBox', E.vb);
    svg.innerHTML = `
      <defs>
        <mask id="arcMask"><path id="arcReveal" d="M${bx} ${by}Q${cx} ${cy} ${rx} ${ry}" fill="none" stroke="#fff" stroke-width="8"/></mask>
        <filter id="planeSh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".5"/></filter>
      </defs>
      <g id="flyCam">
        <path class="fm-land" d="${E.others}"/>
        <path class="fm-hl" d="${E.it}"/>
        <path class="fm-hl" d="${E.hu}"/>
        <path class="fm-arc" id="flyArc" d="M${bx} ${by}Q${cx} ${cy} ${rx} ${ry}" mask="url(#arcMask)"/>
        <g class="fm-city fm-bud" transform="translate(${bx} ${by})"><circle class="fm-ring" r="7"/><circle class="fm-dot" r="6"/><text x="14" y="5">Budapest</text></g>
        <g class="fm-city fm-bri" transform="translate(${rx} ${ry})"><circle class="fm-ring" r="7"/><circle class="fm-dot" r="6"/><text x="-14" y="5" text-anchor="end">Bari</text></g>
        <g id="flyPlane" filter="url(#planeSh)"><use href="#i-plane" x="-16" y="-16" width="32" height="32"/></g>
      </g>`;
    svg.dataset.built = '1';
    return true;
  }
  function openGift() {
    reveal.classList.add('opened');
    reveal.classList.remove('flying');
    flying = false;
    if (navigator.vibrate) navigator.vibrate([16, 60, 16]);
  }
  function startFlight() {
    if (flying) return;
    if (reduce || !buildFly()) { openGift(); return; }
    flying = true;
    const arc = $('#flyArc'), rev = $('#arcReveal'), plane = $('#flyPlane'), cam = $('#flyCam'), clock = $('#flyClock');
    const L = arc.getTotalLength();
    rev.style.strokeDasharray = `${L} ${L}`;
    rev.style.strokeDashoffset = L;
    const [rx, ry] = E.bri, [bx, by] = E.bud;
    const mx = (bx + rx) / 2, my = (by + ry) / 2;
    const T0 = performance.now(), FLY_A = 900, FLY_B = 3400, ZOOM_A = 3900, END = 4700;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let opened = false, landed = false;
    reveal.classList.add('flying');
    $('.fm-bud', reveal).classList.add('on');
    function frame(now) {
      if (!flying) return;
      const t = now - T0;
      const f = Math.min(1, Math.max(0, (t - FLY_A) / (FLY_B - FLY_A)));
      const e = ease(f);
      const p = arc.getPointAtLength(e * L), q = arc.getPointAtLength(Math.min(L, e * L + 1));
      const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
      const sc = 1 + Math.sin(f * Math.PI) * .35;    // felszálláskor nő, leszálláskor visszakisebbedik
      plane.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(3)})`);
      plane.style.opacity = (t < FLY_A - 200 || landed) ? 0 : 1;
      rev.style.strokeDashoffset = (L * (1 - e)).toFixed(1);
      const mins = Math.round(e * 100);
      clock.textContent = `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
      // kamera: lassú közelítés a két város fölött, a végén rázoom Barira
      const z = Math.min(1, Math.max(0, (t - ZOOM_A) / (END - ZOOM_A)));
      const ez = z * z * (3 - 2 * z);
      const camX = mx + (rx - mx) * ez, camY = my + (ry - my) * ez;
      const s = 1 + f * .12 + ez * 3.2;
      cam.setAttribute('transform', `translate(${mx} ${my}) scale(${s.toFixed(3)}) translate(${(-camX).toFixed(1)} ${(-camY).toFixed(1)})`);
      if (f >= 1 && !landed) { landed = true; $('.fm-bri', reveal).classList.add('on'); if (navigator.vibrate) navigator.vibrate(12); }
      if (t > ZOOM_A + 350 && !opened) { opened = true; openGift(); flying = true; reveal.classList.add('landing'); }
      if (t >= END) { flying = false; reveal.classList.remove('landing'); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    flySkip = () => { if (!opened) { flying = false; reveal.classList.remove('landing'); openGift(); } };
  }
  $('#rvFly').addEventListener('click', () => flySkip && flySkip());
  /* Elhúzós gombok (mint a telefon feloldása): a gombot jobbra kell húzni; billentyűvel Enter/szóköz */
  function slider(el, onDone) {
    const knob = $('.slide-knob', el), fill = $('.slide-fill', el), text = $('.slide-text', el);
    let startX = 0, x = 0, max = 0, dragging = false, moved = false, done = false;
    const pad = () => parseFloat(getComputedStyle(el).paddingLeft) || 6;
    const paint = (anim) => {
      el.classList.toggle('anim', !!anim);
      const p = max ? x / max : 0;
      knob.style.transform = `translateX(${x}px)`;
      fill.style.width = `${knob.offsetWidth + x + pad() * 2}px`;
      text.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(2);
      el.style.setProperty('--p', p.toFixed(3));
    };
    const measure = () => { max = el.clientWidth - knob.offsetWidth - pad() * 2; };
    function finish() {
      if (done) return;
      done = true; measure(); x = max; paint(true);
      el.classList.add('done');
      if (navigator.vibrate) navigator.vibrate(18);
      setTimeout(onDone, 260);
    }
    el.addEventListener('pointerdown', e => {
      if (done) return;
      measure();
      const kr = knob.getBoundingClientRect();
      const tol = e.pointerType === 'mouse' ? 8 : 28;                                   // ujjal nagyobb a tűrés
      if (e.clientX < kr.left - tol || e.clientX > kr.right + tol) { nudge(); return; }   // csak a fekete gombot lehet megfogni
      e.preventDefault();
      dragging = true; moved = false; startX = e.clientX - x;
      el.setPointerCapture(e.pointerId);
      el.classList.add('drag');
    });
    el.addEventListener('pointermove', e => {
      if (!dragging) return;
      x = Math.max(0, Math.min(max, e.clientX - startX));
      if (x > 4) moved = true;
      paint(false);
    });
    const end = () => {
      if (!dragging) return;
      dragging = false; el.classList.remove('drag');
      if (moved && max && x / max > .85) finish();
      else { if (!moved) nudge(); x = 0; paint(true); }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } });
    function nudge() { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }
    el.reset = () => { done = false; x = 0; el.classList.remove('done', 'drag'); paint(true); };
    addEventListener('resize', () => { if (!done) { measure(); paint(false); } });
    return el;
  }
  const giftSlide = slider($('#openGift'), startFlight);
  const enterSlide = slider($('#enterApp'), enterApp);
  $('#replay').addEventListener('click', showReveal);

  /* ---------- Kezdőlap ---------- */
  const blob = $('.blob');
  blob.insertAdjacentHTML('afterbegin', '<span class="notch-b" aria-hidden="true"></span>');
  // A kivágott sarkot valódi vágással (clip-path) készítjük, nem háttérszínű takarással:
  // így nem marad halvány kontúr a kép eredeti, lekerekített sarkánál.
  if (window.CSS && CSS.supports('clip-path', 'path("M0 0")')) {
    const cutNotch = () => {
      const w = blob.clientWidth, h = blob.clientHeight; if (!w || !h) return;
      const cs = getComputedStyle(blob), v = n => cs.getPropertyValue(n).trim();
      const R = parseFloat(v('--r-xl')) || 44, nr = parseFloat(v('--nr')) || 30, nh = parseFloat(v('--nh')) || 64;
      const nwRaw = v('--nw'), nw = nwRaw.endsWith('%') ? w * parseFloat(nwRaw) / 100 : parseFloat(nwRaw);
      const f = x => Math.round(x * 10) / 10;
      blob.style.clipPath = `path('M ${f(nw + nr)} 0 L ${f(w - R)} 0 A ${R} ${R} 0 0 1 ${f(w)} ${R} L ${f(w)} ${f(h - R)} A ${R} ${R} 0 0 1 ${f(w - R)} ${f(h)} ` +
        `L ${R} ${f(h)} A ${R} ${R} 0 0 1 0 ${f(h - R)} L 0 ${f(nh + nr)} A ${nr} ${nr} 0 0 1 ${nr} ${f(nh)} ` +
        `L ${f(nw - nr)} ${f(nh)} A ${nr} ${nr} 0 0 0 ${f(nw)} ${f(nh - nr)} L ${f(nw)} ${nr} A ${nr} ${nr} 0 0 1 ${f(nw + nr)} 0 Z')`;
      blob.classList.add('clipped');
    };
    cutNotch();
    if (window.ResizeObserver) new ResizeObserver(cutNotch).observe(blob); else addEventListener('resize', cutNotch);
  }
  const heroImg = $('#heroImg');
  // Napszakhoz igazodó kép és olasz köszönés
  const SLOTS = [
    { from: 5, to: 11, photo: 'polignano', hi: 'Buongiorno!' },     // reggel: Lama Monachile nappal
    { from: 11, to: 17, photo: 'alberobello', hi: 'Buon pomeriggio!' }, // délután: trullók
    { from: 17, to: 21, photo: 'hero', hi: 'Buonasera!' },          // naplemente, kék óra Polignanóban
    { from: 21, to: 29, photo: 'materaNight', hi: 'Buonanotte!' }   // éjjel: a kivilágított Matera
  ];
  const slotNow = () => { const h = new Date().getHours(); const x = h < 5 ? h + 24 : h; return SLOTS.find(s => x >= s.from && x < s.to) || SLOTS[2]; };
  let slot = slotNow();
  setImg(heroImg, slot.photo, '(min-width: 1024px) 56vw, 100vw');
  $('#greet').textContent = slot.hi + ' ';
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const n = slotNow();
    if (n === slot) return;
    slot = n;
    $('#greet').textContent = slot.hi + ' ';
    heroImg.classList.add('swap');
    setTimeout(() => {
      setImg(heroImg, slot.photo, '(min-width: 1024px) 56vw, 100vw');
      const done = () => heroImg.classList.remove('swap');
      if (heroImg.complete) done(); else heroImg.addEventListener('load', done, { once: true });
    }, 450);
  });
  heroImg.setAttribute('fetchpriority', 'high');
  const heroIn = () => requestAnimationFrame(() => blob.classList.add('in'));
  if (heroImg.complete) heroIn(); else { heroImg.addEventListener('load', heroIn, { once: true }); heroImg.addEventListener('error', heroIn, { once: true }); }

  // Visszaszámláló a felső sorban
  if (T.departure) {
    const DAY = 864e5, at0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
    const diff = Math.round((at0(T.departure + 'T00:00:00') - at0(new Date())) / DAY);
    if (diff > 0) $('.kicker').insertAdjacentHTML('beforeend', `, <b>még ${diff} nap</b>`);
  }

  // Időjárás-tárcsa
  const W = T.weather || { high: 21, low: 15, note: '' };
  $('#heroTemp').textContent = `~${W.high} °C`;
  $('#dialHigh').textContent = `${W.high}°`;
  $('#dialLow').textContent = `éjjel ${W.low}°`;
  $('#wxNote').textContent = W.note;
  const C = 2 * Math.PI * 50;
  setTimeout(() => { $('#dialVal').style.strokeDasharray = `${(Math.min(W.high, 40) / 40) * C} ${C}`; }, 300);

  // Helyek
  const places = T.places || [];
  $('#faces').innerHTML = places.slice(0, 4).map(p => img(p.photo, '60px', { alt: p.name })).join('');
  $('#placeCount').textContent = places.length;
  $('#faces').insertAdjacentHTML('afterend', `<p class="faces-names">${esc(places.slice(0, 5).map(p => p.name).join(', '))} és a többi</p>`);
  $('#bubbles').innerHTML = places.map((p, i) => `
    <button class="bub" role="listitem" type="button" data-place="${i}">
      <span class="bub-img">${img(p.photo, '130px', { alt: '' })}</span><span>${esc(p.name)}</span>
    </button>`).join('');
  $('#bubbles').addEventListener('click', e => { if (dragMoved) return; const b = e.target.closest('[data-place]'); if (b) openSheet(places[+b.dataset.place]); });
  $('#faces').addEventListener('click', () => openSheet(places[0]));

  // Napok kártyapaklija
  const deck = $('#deck');
  deck.innerHTML = T.days.map((d, i) => `
    <button class="dcard" role="listitem" type="button" data-day="${i}">
      ${img(d.photo, '(min-width: 1024px) 380px, 80vw', { alt: '' })}
      <span class="chip glass">${i + 1}. nap</span>
      <span class="dcard-panel"><b>${esc(d.title)}</b><span>${esc(d.summary)}</span>
        <span class="dcard-go" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span></span>
    </button>`).join('');
  let dragMoved = false;
  deck.addEventListener('click', e => {
    if (dragMoved) { e.preventDefault(); return; }
    const b = e.target.closest('[data-day]');
    if (b) location.hash = `#program/${+b.dataset.day + 1}`;
  });
  // 3D "coverflow" hatás görgetés közben
  let deckRaf = 0;
  function deckFx() {
    deckRaf = 0;
    const r = deck.getBoundingClientRect(), pad = parseFloat(getComputedStyle(deck).paddingLeft) || 0;
    if (!reduce) $$('.dcard', deck).forEach(c => {
      const cr = c.getBoundingClientRect();
      const k = Math.max(-1.5, Math.min(1.5, (cr.left - r.left - pad) / cr.width));
      c.style.setProperty('--ry', `${(-k * 6).toFixed(2)}deg`);
      c.style.setProperty('--sc', (1 - Math.min(Math.abs(k), 1.5) * .05).toFixed(3));
    });
    $('#dayPrev').disabled = deck.scrollLeft < 8;
    $('#dayNext').disabled = deck.scrollLeft + deck.clientWidth >= deck.scrollWidth - 8;
  }
  deck.addEventListener('scroll', () => { if (!deckRaf) deckRaf = requestAnimationFrame(deckFx); }, { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(deckFx));
  const step = dir => { const c = $('.dcard', deck); deck.scrollBy({ left: dir * ((c ? c.offsetWidth : 300) + 16), behavior: reduce ? 'auto' : 'smooth' }); };
  $('#dayPrev').addEventListener('click', () => step(-1));
  $('#dayNext').addEventListener('click', () => step(1));
  // Egérrel húzható (érintésnél a böngésző saját görgetése működik)
  [deck, $('#bubbles')].forEach(el => {
    let sx = 0, sl = 0, down = false;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; dragMoved = false; sx = e.clientX; sl = el.scrollLeft; });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { dragMoved = true; el.classList.add('dragging'); }
      if (dragMoved) el.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('dragging'); setTimeout(() => { dragMoved = false; }, 0); });
  });

  /* ---------- Hely lap ---------- */
  const sheet = $('#sheet');
  let sheetDay = 1;
  function openSheet(p) {
    if (!p) return;
    setImg($('#sheetImg'), p.photo, '(min-width: 700px) 380px, 100vw');
    $('#sheetTitle').textContent = p.name;
    $('#sheetText').textContent = p.text;
    $('#sheetDay').textContent = `${p.day}. nap`;
    sheetDay = p.day;
    if (typeof sheet.showModal === 'function') sheet.showModal(); else sheet.setAttribute('open', '');
  }
  const closeSheet = () => { if (sheet.open) sheet.close(); else sheet.removeAttribute('open'); };
  $('#sheetClose').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  $('#sheetGo').addEventListener('click', () => { closeSheet(); location.hash = `#program/${sheetDay}`; });

  /* ---------- Program és térkép ---------- */
  let map = null, tiles = null, markers = [], recMarkers = [], recAll = false, line = null, currentDay = 0, tilesOk = false, towns = null;
  const STYLE = {
    light: 'https://tiles.openfreemap.org/styles/positron',
    dark: 'https://tiles.openfreemap.org/styles/dark'
  };
  const TOWNS = [
    ['Bari', 41.1171, 16.8719], ['Polignano', 40.9956, 17.2186, 10], ['Monopoli', 40.9506, 17.2984],
    ['Alberobello', 40.7840, 17.2378], ['Matera', 40.6664, 16.6043], ['Ostuni', 40.7290, 17.5773],
    ['Brindisi', 40.6327, 17.9418], ['Taranto', 40.4644, 17.2470], ['Lecce', 40.3515, 18.1750]
  ];
  function placeTowns() {
    if (!towns || !map) return;
    const z = map.getZoom();
    const pins = markers.map(m => map.latLngToContainerPoint(m.getLatLng()));
    towns.eachLayer(t => {
      const p = map.latLngToContainerPoint(t.getLatLng());
      const clash = pins.some(q => Math.abs(q.x - p.x) < 40 && Math.abs(q.y - p.y) < 40);
      const el = t.getElement();
      if (el) el.style.display = (z < t.minZ || clash) ? 'none' : '';
    });
  }
  function showTowns() {
    if (towns || !map) return;
    towns = L.layerGroup(TOWNS.map(([n, la, ln, minZ = 0]) => {
      const m = L.marker([la, ln], { icon: L.divIcon({ className: 'town', html: `<i></i><span>${n}</span>`, iconSize: [0, 0] }), interactive: false, keyboard: false });
      m.minZ = minZ;
      return m;
    })).addTo(map);
    placeTowns();
  }
  function hideTowns() { if (towns) { map.removeLayer(towns); towns = null; } }
  function setTiles() {
    if (tiles) { map.removeLayer(tiles); tiles = null; }
    if (typeof L.maplibreGL !== 'function') { showTowns(); return; }
    try {
      tiles = L.maplibreGL({
        style: STYLE[theme],
        attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);
      const gl = tiles.getMaplibreMap();
      gl.once('load', () => { const first = !tilesOk; tilesOk = true; hideTowns(); if (first) { map.invalidateSize(); fitDay(); setTimeout(fitDay, 350); } });
      gl.on('error', () => { if (!tilesOk) showTowns(); });
    } catch { showTowns(); }
    if (!navigator.onLine) showTowns();
  }
  function ensureMap() {
    if (map || typeof L === 'undefined') return;
    // Érintéssel húzható és csípéssel nagyítható; egérgörgővel csak Ctrl/Cmd mellett, hogy ne akassza meg az oldal görgetését
    map = L.map('map', { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
    $('#map').addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) map.scrollWheelZoom.enable(); else map.scrollWheelZoom.disable(); }, { passive: true });
    map.setView([40.85, 17.25], 8);
    window.PUGLIA_MAP = map;
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.createPane('land').style.zIndex = 150;
    if (window.LAND) L.geoJSON(window.LAND, { className: 'land', interactive: false, pane: 'land', renderer: L.svg({ pane: 'land' }) }).addTo(map);
    map.on('zoomend moveend', placeTowns);
    setTiles();
  }
  function fitDay() {
    if (!map || !markers.length) return;
    const pts = markers.map(m => m.getLatLng());
    const maxZoom = tilesOk ? 14 : 9;
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom });
    else map.setView(pts[0], maxZoom);
    placeTowns();
  }

  const tabs = $('#daytabs');
  tabs.innerHTML = T.days.map((d, i) =>
    `<button class="dtab" role="tab" type="button" data-day="${i}" aria-selected="false">${img(d.photo, '44px', { alt: '' })}${i + 1}. nap<span class="dtab-t" hidden></span></button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) location.hash = `#program/${+b.dataset.day + 1}`; });

  function selectStop(i, fly = true) {
    $$('.stop').forEach((el, j) => el.classList.toggle('active', j === i));
    markers.forEach((m, j) => { const el = m.getElement(); if (el && el.firstElementChild) el.firstElementChild.classList.toggle('active', j === i); });
    if (fly && map && markers[i]) map.flyTo(markers[i].getLatLng(), tilesOk ? 15 : 10, { duration: .8 });
    if (fly && window.innerWidth < 1024) $('.prog-map').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }



  /* ---------- Szállás: a választott, vagy amíg nincs, a javaslatok ---------- */
  function walkMin(a, b) {
    const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    const km = 2 * R * Math.asin(Math.sqrt(h)) * 1.3;   // utcán kb. 30%-kal hosszabb, mint légvonalban
    return Math.max(1, Math.round(km / 4.5 * 60));
  }
  const mapsQ = o => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.name}, ${o.addr}, Monopoli`)}`;
  function lodgingHtml() {
    const L = T.lodging, st = T.station;
    if (L) return `<div class="lodge chosen"><p class="lodge-name">${esc(L.name)}</p><p class="lodge-meta">${esc(L.addr || '')}${L.checkin ? ` · bejelentkezés ${esc(L.checkin)}` : ''}</p>
      <a class="mini" target="_blank" rel="noopener" href="${mapsQ(L)}"><svg aria-hidden="true"><use href="#i-pin"/></svg>Megnézem a térképen</a></div>`;
    const opts = T.stayOptions || [];
    if (!opts.length) return '';
    return `<details class="lodges">
      <summary>${opts.length} szállásjavaslat <svg aria-hidden="true"><use href="#i-chev"/></svg></summary>
      ${T.stayBudget ? `<p class="lodge-budget">${esc(T.stayBudget)}</p>` : ''}
      <ul>${opts.map(o => `
        <li class="lodge">
          <div class="lodge-top"><p class="lodge-name">${esc(o.name)}</p>${o.rating ? `<span class="lodge-rate" aria-label="Google-értékelés ${esc(o.rating)}, ${o.reviews} vélemény">★ ${esc(o.rating)}</span>` : ''}</div>
          <p class="lodge-meta">${esc(o.addr)}${st ? ` · kb. ${walkMin(st, o)} perc séta az állomástól` : ''}</p>
          <p class="lodge-why">${esc(o.why)}</p>
          ${o.note ? `<p class="lodge-note">${esc(o.note)}</p>` : ''}
          <a class="mini" target="_blank" rel="noopener" href="${mapsQ(o)}"><svg aria-hidden="true"><use href="#i-pin"/></svg>Képek, vélemények</a>
        </li>`).join('')}</ul>
      <p class="lodge-src">Értékelés: Google Térkép, 2026. december.</p>
    </details>`;
  }
  /* ---------- Napi idővonal: tervezett időpontok, menetidők, figyelmeztetések ---------- */
  const BY = { walk: ['Séta', 'i-walk'], train: ['Vonat', 'i-train'], car: ['Autó', 'i-car'], taxi: ['Taxi', 'i-car'], bus: ['Busz', 'i-car'], plane: ['Repülő', 'i-plane'] };
  const toMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  const dur = m => m < 60 ? `${m} perc` : `${Math.floor(m / 60)} óra${m % 60 ? ` ${m % 60} perc` : ''}`;
  const WALK_KMH = 4.5;
  function dayPlan(d) {
    const rows = []; let prevEnd = null, travel = 0, walk = 0, first = null, last = null;
    d.stops.forEach((s, j) => {
      const g = s.go || null, stay = s.stay || 0;
      if (s.opt) { rows.push({ opt: true }); return; }
      if (g) {
        if (g.by !== 'plane') travel += g.min;
        if (g.by === 'walk') walk += g.min / 60 * WALK_KMH;
      }
      walk += s.walk || 0;
      const planned = toMin(s.at);
      const arrive = prevEnd != null && g ? prevEnd + g.min : null;
      const start = planned != null ? Math.max(planned, arrive ?? planned) : (arrive ?? 0);
      const tight = planned != null && arrive != null && arrive > planned + 5;
      const gap = arrive != null && planned != null ? planned - arrive : 0;
      rows.push({ start, end: start + stay, tight, gap });
      if (first == null) first = start - (j > 0 || !d.flight ? (g ? g.min : 0) : 0);
      prevEnd = start + stay; last = prevEnd;
    });
    if (d.back) { travel += d.back.min; if (d.back.by === 'walk') walk += d.back.min / 60 * WALK_KMH; last += d.back.min; }
    const warn = [];
    if (walk >= 6) warn.push(['Sok gyaloglás, kényelmes cipő kell', 'walk']);
    if (travel >= 150) warn.push([`Sok utazás: kb. ${dur(Math.round(travel / 5) * 5)}`, 'travel']);
    if (last != null && last >= 23 * 60) warn.push([`Későn értek vissza (kb. ${hhmm(last)})`, 'late']);
    if (rows.some(r => r.tight)) warn.push(['Szoros csatlakozás', 'tight']);
    return { rows, first, last, travel, walk, warn };
  }
  function renderPlan(d, P) {
    const el = $('#dayplan');
    if (!P.rows.some(r => r.start != null)) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `
      <div class="dp-stats">
        <span><svg aria-hidden="true"><use href="#i-clock"/></svg><b>${hhmm(P.first)}–${hhmm(P.last)}</b></span>
        <span><svg aria-hidden="true"><use href="#i-train"/></svg>utazás <b>${dur(Math.round(P.travel / 5) * 5)}</b></span>
        <span><svg aria-hidden="true"><use href="#i-walk"/></svg>gyaloglás <b>kb. ${P.walk.toFixed(P.walk < 10 ? 1 : 0).replace('.', ',')} km</b></span>
      </div>
      ${P.warn.length ? `<div class="dp-warn">${P.warn.map(([t, k]) => `<span class="w-${k}">${esc(t)}</span>`).join('')}</div>` : ''}
      <p class="dp-note">Tervezett időpontok${d.flight ? ', a repülőjárattól függően változhatnak' : ''}. ${d.back ? `A nap végén vissza a szállásra: ${BY[d.back.by][0].toLowerCase()}, kb. ${dur(d.back.min)}.` : ''}</p>`;
  }
  function legHtml(s, j, d) {
    const g = s.go;
    if (!g || (g.by === 'plane' && !g.min && !g.note)) return '';
    const [label, ico] = BY[g.by] || BY.walk;
    const from = j === 0 ? (d.flight ? '' : 'A szállásról: ') : '';
    const what = g.min ? `${label}, ${dur(g.min)}` : label;
    return `<div class="leg leg-${g.by}"><svg aria-hidden="true"><use href="#${ico}"/></svg><span>${from}<b>${esc(what)}</b>${g.note ? ` · ${esc(g.note)}` : ''}</span></div>`;
  }
  function stopTime(s, r) {
    if (s.opt) return `Kitérő · ha belefér${s.stay ? `, kb. ${dur(s.stay)}` : ''}`;
    if (!r || r.start == null) return esc(s.time || '');
    return `<b>${hhmm(r.start)}</b>${s.stay ? ` <span>· ${dur(s.stay)}</span>` : ''}${s.time ? ` <span>· ${esc(s.time.toLowerCase())}</span>` : ''}${r.tight ? ' <em>szoros</em>' : ''}`;
  }
  window.PUGLIA_PLAN = { dayPlan, hhmm };
  function renderDay(i) {
    currentDay = i;
    const d = T.days[i];
    $$('.dtab').forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
    const act = $(`.dtab[data-day="${i}"]`);
    if (act) act.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    const pi = $('#progImg');
    setImg(pi, d.photo, '(min-width: 1024px) 50vw, 100vw');
    pi.style.animation = 'none'; void pi.offsetWidth; pi.style.animation = '';
    $('#progDay').textContent = `${i + 1}. nap`;
    showDayWx(i);
    $('#dayTitle').textContent = d.title;
    $('#daySummary').textContent = d.summary;
    const half = Math.ceil(d.stops.length / 2);
    const P = dayPlan(d);
    renderPlan(d, P);
    $('#stops').innerHTML = d.stops.map((s, j) => `
      <li class="stop${s.opt ? ' opt' : ''}" data-stop="${j}" data-code="${j < half ? 'A' + (j + 1) : 'B' + (j - half + 1)}" data-side="${j === 0 ? 'A' : j === half ? 'B' : ''}">
        ${legHtml(s, j, d)}
        <button class="stop-ph" type="button" aria-label="Mutasd a térképen: ${esc(s.name)}">${img(s.photo || d.photo, '100px', { alt: '' })}<b>${j + 1}</b></button>
        <div>
          <div class="stop-time">${stopTime(s, P.rows[j])}</div>
          <p class="stop-name">${esc(s.name)}</p>
          <p class="stop-text">${esc(s.text || '')}</p>
          <div class="stop-acts">
            <a class="mini dark" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}"><svg aria-hidden="true"><use href="#i-nav"/></svg>Útvonal ide</a>
            <button class="mini" type="button" data-show="${j}"><svg aria-hidden="true"><use href="#i-route"/></svg>Térképen</button>
          </div>
        </div>
        ${s.lodging ? lodgingHtml() : ''}
      </li>`).join('');

    renderRecs(i);
    ensureMap();
    if (!map) return;
    markers.forEach(m => map.removeLayer(m));
    if (line) map.removeLayer(line);
    markers = d.stops.map((s, j) => L.marker([s.lat, s.lng], {
      icon: L.divIcon({ className: '', html: `<div class="ppin-wrap"><div class="ppin">${img(s.photo || d.photo, '60px', { alt: '' })}</div><span class="ppin-n">${j + 1}</span></div>`, iconSize: [54, 54], iconAnchor: [27, 27] }),
      title: s.name, keyboard: false
    }).on('click', () => selectStop(j, false)).addTo(map));
    drawRecs();
    line = L.polyline(d.stops.map(s => [s.lat, s.lng]), { color: theme === 'dark' ? '#2ED3C0' : '#0E8B7E', weight: 3, dashArray: '2 9', lineCap: 'round' }).addTo(map);
    requestAnimationFrame(() => { map.invalidateSize(); fitDay(); });
    document.dispatchEvent(new CustomEvent('puglia:day', { detail: i }));
  }
  /* ---------- Lemezvadász ---------- */
  const RECS = T.records || [];
  const recsOfDay = i => RECS.filter(r => (r.days || []).includes(i + 1));
  const onStop = (r, i) => T.days[i].stops.some(s => Math.abs(s.lat - r.lat) < 3e-4 && Math.abs(s.lng - r.lng) < 3e-4);
  const vinyl = (cls = '') => `<span class="vinyl ${cls}" aria-hidden="true"></span>`;
  function renderRecs(i) {
    const box = $('#recs'), list = recsOfDay(i);
    box.hidden = !list.length;
    if (!list.length) { box.innerHTML = ''; return; }
    box.innerHTML = `
      <header class="recs-head">${vinyl('spin')}<div><h3>Lemezvadászat</h3><p class="muted small">${list.length > 1 ? 'Lemezboltok' : 'Lemezbolt'} útba esik ma</p></div></header>
      ${list.map(r => `
        <article class="rec" data-rec="${RECS.indexOf(r)}">
          <div class="rec-top"><p class="rec-name">${esc(r.name)}</p><span class="rec-city">${esc(r.city)}</span></div>
          <p class="stop-text">${esc(r.text)}</p>
          <p class="rec-meta">${esc(r.addr || '')}${r.hours ? `<br>${esc(r.hours)}` : ''}</p>
          <div class="stop-acts">
            <a class="mini dark" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}"><svg aria-hidden="true"><use href="#i-nav"/></svg>Útvonal ide</a>
            <button class="mini" type="button" data-recshow><svg aria-hidden="true"><use href="#i-route"/></svg>Térképen</button>
            ${r.tel ? `<a class="mini" href="tel:${r.tel.replace(/\s/g, '')}">Hívás</a>` : ''}
          </div>
        </article>`).join('')}`;
  }
  function recIcon(r) {
    return L.divIcon({ className: '', html: `<div class="rpin-v">${vinyl("spin")}<b>${esc(r.name)}</b></div>`, iconSize: [40, 40], iconAnchor: [20, 20] });
  }
  function drawRecs() {
    if (!map) return;
    recMarkers.forEach(m => map.removeLayer(m));
    const i = currentDay;
    const list = recAll ? RECS : recsOfDay(i);
    recMarkers = list.filter(r => recAll || !onStop(r, i)).map(r => L.marker([r.lat, r.lng], { icon: recIcon(r), title: r.name, keyboard: false, zIndexOffset: 500 })
      .on('click', () => { const el = $(`.rec[data-rec="${RECS.indexOf(r)}"]`); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); })
      .addTo(map));
  }
  $('#recAll').addEventListener('click', e => {
    recAll = !recAll;
    e.currentTarget.setAttribute('aria-pressed', String(recAll));
    ensureMap(); drawRecs();
    if (!map) return;
    if (recAll) map.fitBounds(L.latLngBounds(RECS.map(r => [r.lat, r.lng])), { padding: [50, 50], maxZoom: 12 });
    else fitDay();
  });
  $('#recs').addEventListener('click', e => {
    const b = e.target.closest('[data-recshow]'); if (!b) return;
    const r = RECS[+b.closest('[data-rec]').dataset.rec];
    if (!map) return;
    map.flyTo([r.lat, r.lng], tilesOk ? 16 : 11, { duration: .8 });
    if (window.innerWidth < 1024) $('.prog-map').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });

  $('#stops').addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const b = e.target.closest('[data-show], .stop-ph');
    const li = e.target.closest('[data-stop]');
    if (b && li) selectStop(+li.dataset.stop);
  });

  /* ---------- Foglalások ---------- */
  const kindIco = k => /repül/i.test(k) ? 'i-plane' : /szállás/i.test(k) ? 'i-bed' : 'i-pasta';
  const doneCount = T.bookings.filter(b => b.done).length;
  $('#bookingsLede').textContent = doneCount === 0
    ? 'Még semmi nincs lefoglalva: a dátumot januárban közösen választjuk ki. Ami elkészül, itt jelenik meg.'
    : `${doneCount} / ${T.bookings.length} foglalás kész.`;
  $('#bookings').innerHTML = T.bookings.map(b => `
    <li class="booking">
      <span class="bk-ico"><svg aria-hidden="true"><use href="#${kindIco(b.kind)}"/></svg></span>
      <div>
        <p class="booking-kind">${esc(b.kind)}</p>
        <p class="booking-title">${esc(b.title)}</p>
        <p>${esc(b.detail)}</p>
        ${b.where ? `<p>${esc(b.where)}</p>` : ''}
        ${b.stays ? lodgingHtml() : ''}
        ${b.done ? `<span class="status ok"><svg aria-hidden="true"><use href="#i-check"/></svg>Lefoglalva</span>` : `<span class="status todo">Még nincs lefoglalva</span>`}
      </div>
    </li>`).join('');

  /* ---------- Hasznos ---------- */
  const canSpeak = 'speechSynthesis' in window;
  if (!canSpeak) $('#speakNote').textContent = 'Ezen az eszközön a felolvasás nem érhető el.';
  const cats = [...new Set(T.phrases.map(p => p.cat || 'Alapok'))];
  let curCat = cats[0];
  function renderPhrases() {
    $('#phraseCats').innerHTML = cats.map(c =>
      `<button class="pcat" role="tab" type="button" data-cat="${esc(c)}" aria-selected="${c === curCat}">${esc(c)}</button>`).join('');
    $('#phrases').innerHTML = T.phrases.map((p, i) => ({ p, i })).filter(x => (x.p.cat || 'Alapok') === curCat).map(({ p, i }) => `
    <li class="phrase">
      <div><span class="it" lang="it">${esc(p.it)}</span>${p.ph ? `<span class="ph">${esc(p.ph)}</span>` : ''}<span class="hu">${esc(p.hu)}</span></div>
      ${canSpeak ? `<button class="say" type="button" data-say="${i}" aria-label="Felolvasás: ${esc(p.it)}"><svg aria-hidden="true"><use href="#i-sound"/></svg></button>` : ''}
    </li>`).join('');
  }
  renderPhrases();
  $('#phraseCats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b || b.dataset.cat === curCat) return;
    curCat = b.dataset.cat;
    renderPhrases();
  });
  let itVoice = null;
  const pickVoice = () => { itVoice = speechSynthesis.getVoices().find(v => /^it(-|_|$)/i.test(v.lang)) || null; };
  if (canSpeak) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  $('#phrases').addEventListener('click', e => {
    const b = e.target.closest('[data-say]');
    if (!b || !canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(T.phrases[+b.dataset.say].it);
    u.lang = 'it-IT'; u.rate = .85;
    if (itVoice) u.voice = itVoice;
    $$('.say.speaking').forEach(x => x.classList.remove('speaking'));
    b.classList.add('speaking');
    u.onend = u.onerror = () => b.classList.remove('speaking');
    speechSynthesis.speak(u);
  });
  $('#tips').innerHTML = T.tips.map(t => `<div><dt>${esc(t.title)}</dt><dd>${esc(t.text)}</dd></div>`).join('');
  $('#links').innerHTML = T.links.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}<svg aria-hidden="true"><use href="#i-ext"/></svg></a></li>`).join('');


  /* ---------- Időjárás: előrejelzés az út napjaira (Open-Meteo, kulcs nélkül) ---------- */
  const WX_KEY = 'puglia.wx.v1';
  const WMO = c => c === 0 ? ['Napos', 'i-sun'] : c === 1 ? ['Többnyire napos', 'i-sun'] : c === 2 ? ['Részben felhős', 'i-partly']
    : c === 3 ? ['Borult', 'i-cloud'] : c <= 48 ? ['Ködös', 'i-cloud'] : c <= 57 ? ['Szitálás', 'i-rain'] : c <= 67 ? ['Eső', 'i-rain']
    : c <= 77 ? ['Havazás', 'i-cloud'] : c <= 82 ? ['Zápor', 'i-rain'] : ['Zivatar', 'i-storm'];
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function dayDate(i) {
    if (!T.departure) return null;
    const d = new Date(T.departure + 'T12:00:00');
    d.setDate(d.getDate() + i);
    return d;
  }
  let FC = null;
  try { const c = JSON.parse(store.get(WX_KEY) || 'null'); if (c && c.dep === T.departure) FC = c; } catch { /* nincs mentett */ }

  function showDayWx(i) {
    const el = $('#progWx');
    const f = FC && FC.days && FC.days[i];
    if (f) {
      const [label, ico] = WMO(f.code);
      el.innerHTML = `<svg aria-hidden="true"><use href="#${ico}"/></svg>${f.max}° / ${f.min}°${f.rain >= 20 ? `<small>eső ${f.rain}%</small>` : ''}`;
      el.title = `${label}, ${T.days[i].wx.name}`;
      el.setAttribute('aria-label', `Előrejelzés, ${T.days[i].wx.name}: ${label}, ${f.max} és ${f.min} fok`);
    } else {
      el.innerHTML = `<svg aria-hidden="true"><use href="#i-thermo"/></svg>átlag ${W.high}° / ${W.low}°`;
      el.title = 'Az előrejelzés kb. két héttel indulás előtt jelenik meg';
      el.setAttribute('aria-label', `Átlagos idő: ${W.high} és ${W.low} fok`);
    }
    el.hidden = false;
  }
  function applyForecast() {
    if (!FC || !FC.days) return;
    $$('.dtab').forEach((b, i) => {
      const f = FC.days[i], t = $('.dtab-t', b);
      if (f && t) { t.textContent = `${f.max}°`; t.hidden = false; }
    });
    const f0 = FC.days.find(Boolean);
    if (f0) {
      const k = FC.days.indexOf(f0);
      $('#dialHigh').textContent = `${f0.max}°`;
      $('#dialLow').textContent = `éjjel ${f0.min}°`;
      const wh = $('.weather header');
      if (wh) { $('h3', wh).textContent = 'Előrejelzés'; const m = $('.muted', wh); if (m) m.textContent = `${k + 1}. nap, ${T.days[k].wx.name}`; }
      $('#wxNote').textContent = `${WMO(f0.code)[0]}${f0.rain >= 20 ? `, eső esélye ${f0.rain}%` : ''}.`;
      $('#heroTemp').textContent = `${f0.max} °C`;
      $('#dialVal').style.strokeDasharray = `${(Math.min(f0.max, 40) / 40) * C} ${C}`;
    }
    if (!$('#view-program').hidden) showDayWx(currentDay);
  }
  async function loadForecast() {
    if (!T.departure || !navigator.onLine) return;
    const first = dayDate(0), last = dayDate(T.days.length - 1);
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const ahead = (last - today) / 864e5;
    if (ahead > 15 || ahead < 0) return;                     // csak az utolsó két hétben és az út alatt
    if (FC && Date.now() - FC.at < 3 * 3600e3) return;       // 3 órán belül nem kérdezi újra
    const from = first < today ? today : first;
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + T.days.map(d => d.wx.lat).join(',')
      + '&longitude=' + T.days.map(d => d.wx.lng).join(',')
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
      + '&timezone=Europe%2FRome&start_date=' + ymd(from) + '&end_date=' + ymd(last);
    try {
      const j = await fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      const arr = Array.isArray(j) ? j : [j];
      const days = T.days.map((d, i) => {
        const D = arr[i] && arr[i].daily;
        const k = D ? D.time.indexOf(ymd(dayDate(i))) : -1;
        return k < 0 ? null : {
          max: Math.round(D.temperature_2m_max[k]), min: Math.round(D.temperature_2m_min[k]),
          rain: D.precipitation_probability_max[k] ?? 0, code: D.weather_code[k]
        };
      });
      FC = { dep: T.departure, at: Date.now(), days };
      store.set(WX_KEY, JSON.stringify(FC));
      applyForecast();
    } catch { /* offline vagy hiba: marad a mentett / átlag */ }
  }
  applyForecast();
  loadForecast();
  window.addEventListener('online', loadForecast);

  /* ---------- Offline: fotók és térkép előre letöltése ---------- */
  const OFF_KEY = 'puglia.offline.v1';
  const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
  const lat2y = (lat, z) => { const r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
  const getJSON = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
  async function mapUrls() {
    const urls = new Set();
    const stops = T.days.flatMap(d => d.stops);
    const la = stops.map(s => s.lat), ln = stops.map(s => s.lng);
    const bb = { w: Math.min(...ln) - .3, e: Math.max(...ln) + .3, s: Math.min(...la) - .2, n: Math.max(...la) + .2 };
    for (const style of Object.values(STYLE)) {
      urls.add(style);
      const st = await getJSON(style);
      const sprites = Array.isArray(st.sprite) ? st.sprite.map(s => s.url) : st.sprite ? [st.sprite] : [];
      sprites.forEach(b => ['.json', '.png', '@2x.json', '@2x.png'].forEach(x => urls.add(b + x)));
      if (st.glyphs) {
        const stacks = new Set();
        st.layers.forEach(l => { const f = l.layout && l.layout['text-font']; if (Array.isArray(f) && f.every(x => typeof x === 'string')) stacks.add(f.join(',')); });
        stacks.forEach(fs => ['0-255', '256-511', '8192-8447'].forEach(r => urls.add(st.glyphs.replace('{fontstack}', fs).replace('{range}', r))));
      }
      for (const src of Object.values(st.sources || {})) {
        if (src.type !== 'vector') continue;
        let tj = src;
        if (src.url) { urls.add(src.url); tj = await getJSON(src.url); }
        const tpl = (tj.tiles || [])[0];
        if (!tpl) continue;
        const maxz = Math.min(tj.maxzoom ?? 14, 14);
        const add = (z, x, y) => urls.add(tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y));
        for (let z = 5; z <= Math.min(11, maxz); z++)
          for (let x = lon2x(bb.w, z); x <= lon2x(bb.e, z); x++)
            for (let y = lat2y(bb.n, z); y <= lat2y(bb.s, z); y++) add(z, x, y);
        for (let z = 12; z <= maxz; z++)
          stops.forEach(s => { const cx = lon2x(s.lng, z), cy = lat2y(s.lat, z); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) add(z, cx + dx, cy + dy); });
      }
    }
    return [...urls];
  }
  const fmtMB = b => (b / 1048576).toLocaleString('hu-HU', { maximumFractionDigits: 0 }) + ' MB';
  function offStatus() {
    let st = null;
    try { st = JSON.parse(store.get(OFF_KEY) || 'null'); } catch { /* nincs */ }
    if (!st) return;
    const d = new Date(st.at).toLocaleDateString('hu-HU', { month: 'long', day: 'numeric' });
    $('#offText').textContent = st.fail
      ? `${d}: ${st.fail} fájl nem jött le (térerő?). Wifin próbáld újra, a már letöltötteket nem tölti le még egyszer.`
      : `Letöltve: ${d}, ${st.n} fájl, kb. ${fmtMB(st.bytes)}. Térerő nélkül is megy minden. Ha a kezdőképernyőre teszed az appot, a telefon biztosan megtartja.`;
    $('#offLabel').textContent = st.fail ? 'Újrapróbálom' : 'Frissítés';
    $('#offline').classList.toggle('done', !st.fail);
  }
  offStatus();
  let offRunning = false;
  $('#offGo').addEventListener('click', async () => {
    if (offRunning) return;
    if (!('caches' in window)) { $('#offText').textContent = 'Ez a böngésző nem tud offline tárolni.'; return; }
    offRunning = true;
    const btn = $('#offGo'), bar = $('#offBar'), fill = $('i', bar);
    btn.disabled = true; bar.hidden = false; fill.style.width = '2%';
    $('#offLabel').textContent = 'Előkészítés…';
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch { /* nem baj */ }
    const list = [];
    new Set(Object.values(PH).flatMap(p => [p.s, p.m, p.l])).forEach(u => list.push([u, 'puglia-photos']));
    let mapOk = true;
    try { (await mapUrls()).forEach(u => list.push([u, 'puglia-tiles'])); } catch { mapOk = false; }
    const N = list.length;
    let done = 0, fail = 0, bytes = 0;
    const [cPh, cTi] = await Promise.all([caches.open('puglia-photos'), caches.open('puglia-tiles')]);
    const q = list.slice();
    const tick = () => {
      fill.style.width = `${Math.max(2, Math.round(done / N * 100))}%`;
      $('#offLabel').textContent = `${Math.round(done / N * 100)}%`;
    };
    async function worker() {
      while (q.length) {
        const [u, cn] = q.shift();
        const cache = cn === 'puglia-photos' ? cPh : cTi;
        try {
          let r = await cache.match(u);
          if (!r) {
            r = await fetch(u, { mode: 'cors', credentials: 'omit' });
            if (!r.ok) throw new Error(r.status);
            await cache.put(u, r.clone());
          }
          const b = await r.blob();
          bytes += b.size;
        } catch { fail++; }
        done++;
        tick();
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    if (!mapOk) fail++;
    store.set(OFF_KEY, JSON.stringify({ at: Date.now(), n: N, fail, bytes }));
    btn.disabled = false; offRunning = false;
    setTimeout(() => { bar.hidden = true; }, 600);
    offStatus();
    if (navigator.vibrate) navigator.vibrate(20);
  });

  /* ---------- Navigáció ---------- */
  const VIEWS = ['home', 'program', 'bookings', 'info', 'admin'];
  let lastView = null;
  function route(first) {
    const [name = 'home', arg] = location.hash.replace(/^#/, '').split('/');
    const view = VIEWS.includes(name) ? name : 'home';
    if (view === 'admin' && !(window.ADMIN && ADMIN.isOpen())) {
      if (window.ADMIN) ADMIN.ask();
      location.replace('#home');
      return;
    }
    const apply = () => {
      $$('.view').forEach(v => { v.hidden = v.dataset.view !== view; });
      $$('.tn, .dk').forEach(t => { if (t.dataset.go === view) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
      if (view === 'admin') ADMIN.render();
      if (view === 'program') {
        const i = Math.min(Math.max((parseInt(arg, 10) || currentDay + 1) - 1, 0), T.days.length - 1);
        renderDay(i);
      }
      if (view === 'home') {
        const h = $('#view-home');
        h.classList.remove('home-in'); void h.offsetWidth; h.classList.add('home-in');
        requestAnimationFrame(deckFx);
      }
      if (view !== lastView) window.scrollTo(0, 0);
      lastView = view;
      document.dispatchEvent(new CustomEvent('puglia:view', { detail: view }));
    };
    if (!first && view !== lastView) vt(apply); else apply();
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (!g) return;
    location.hash = g.dataset.go === 'program' ? `#program/${currentDay + 1}` : `#${g.dataset.go}`;
  });
  window.addEventListener('hashchange', () => { if (!app.hidden) route(); });

  /* ---------- Térhatás (parallax) ---------- */
  const TILT_KEY = 'puglia.tilt';
  let tiltOn = !reduce && store.get(TILT_KEY) !== 'off';
  let tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = 0, base = null, gotSensor = false;
  const clamp = v => Math.max(-1, Math.min(1, v));
  function tiltLoop() {
    cx += (tx - cx) * .12; cy += (ty - cy) * .12;              // simítás
    root.style.setProperty('--px', cx.toFixed(3));
    root.style.setProperty('--py', cy.toFixed(3));
    tiltRaf = (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) ? requestAnimationFrame(tiltLoop) : 0;
  }
  const kick = () => { if (!tiltRaf) tiltRaf = requestAnimationFrame(tiltLoop); };
  function onOrient(e) {
    if (!tiltOn || e.beta == null || e.gamma == null) return;
    gotSensor = true;
    root.classList.add('tilt');
    let b = e.beta, g = e.gamma;
    const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    if (ang === 90) [b, g] = [-g, b]; else if (ang === -90 || ang === 270) [b, g] = [g, -b];
    if (!base) base = { b, g };
    base.b += (b - base.b) * .004; base.g += (g - base.g) * .004;  // lassan visszaáll a tartás szerinti alaphelyzetre
    tx = clamp((g - base.g) / 18); ty = clamp((b - base.b) / 18);
    kick();
  }
  function onMouse(e) {
    if (!tiltOn || gotSensor || e.pointerType !== 'mouse') return;
    root.classList.add('tilt');
    tx = clamp((e.clientX / innerWidth - .5) * 2) * .6;
    ty = clamp((e.clientY / innerHeight - .5) * 2) * .6;
    kick();
  }
  let sensorAsked = false;
  function askSensor() {
    if (sensorAsked || !tiltOn) return;
    sensorAsked = true;
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {          // iPhone: engedélyt kér egy érintésre
      D.requestPermission().catch(() => {});
    }
  }
  // A figyelő mindig fut; iPhone-on csak az engedély után kezd jelezni (az első érintésre kérjük)
  if (window.DeviceOrientationEvent) addEventListener('deviceorientation', onOrient);
  addEventListener('pointerup', askSensor, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', onMouse, { passive: true });
  const sw = $('#tiltSw');
  const setSw = () => sw.setAttribute('aria-checked', String(tiltOn));
  if (reduce) { sw.disabled = true; sw.closest('.setting').querySelector('p').textContent = 'A telefon csökkentett mozgás beállítása miatt kikapcsolva.'; }
  setSw();
  sw.addEventListener('click', () => {
    tiltOn = !tiltOn;
    store.set(TILT_KEY, tiltOn ? 'on' : 'off');
    setSw();
    if (!tiltOn) { tx = ty = 0; kick(); setTimeout(() => { if (!tiltOn) root.classList.remove('tilt'); }, 600); }
    else { sensorAsked = false; askSensor(); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) base = null; });

  /* ---------- Kezdőképernyőre tétel (Androidon a Chrome saját telepítő ablakával) ---------- */
  const INST_KEY = 'puglia.install';
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSamsung = /SamsungBrowser/.test(ua);
  const isAndroid = /Android/.test(ua);
  let deferredPrompt = null;
  const instDlg = $('#install');
  const istep = (n, html) => `<li><b>${n}</b><span>${html}</span></li>`;
  const key = (ico, label) => `<span class="key"><svg aria-hidden="true"><use href="#${ico}"/></svg>${label ? ` ${label}` : ''}</span>`;
  function instSteps() {
    if (deferredPrompt) return '<p class="inst-note">Koppints a „Hozzáadás” gombra, aztán a megjelenő ablakban a „Telepítés”-re.</p>';
    if (isIOS) return `<ol class="inst-steps">${istep(1, `Koppints alul a ${key('i-share', 'Megosztás')} gombra.`)}${istep(2, 'Görgess le, és válaszd: <em>Főképernyőhöz adás</em>.')}${istep(3, 'Koppints a jobb felső <em>Hozzáadás</em> gombra.')}</ol>`;
    if (isSamsung) return `<ol class="inst-steps">${istep(1, `Koppints alul a ${key('i-burger', 'Menü')} gombra.`)}${istep(2, 'Válaszd: <em>Oldal hozzáadása ehhez</em>, majd <em>Kezdőképernyő</em>.')}${istep(3, 'Koppints a <em>Hozzáadás</em> gombra.')}</ol>`;
    return `<ol class="inst-steps">${istep(1, `Koppints a jobb felső sarokban a ${key('i-dots')} gombra (három pötty).`)}${istep(2, 'Válaszd: <em>Hozzáadás a kezdőképernyőhöz</em> vagy <em>Alkalmazás telepítése</em>.')}${istep(3, 'Koppints a <em>Telepítés</em> gombra, és megjelenik a Puglia ikon.')}</ol>`;
  }
  function openInstall() {
    $('#instBody').innerHTML = instSteps();
    $('#instGo').hidden = !deferredPrompt;
    if (typeof instDlg.showModal === 'function') instDlg.showModal(); else instDlg.setAttribute('open', '');
  }
  const closeInstall = () => { if (instDlg.open) instDlg.close(); else instDlg.removeAttribute('open'); };
  function maybeInstallHint() {
    if (isStandalone() || !app || app.hidden) return;
    const st = store.get(INST_KEY);
    if (st === 'done' || st === 'later2') return;
    openInstall();
  }
  function refreshInstRow() { $('#instRow').hidden = isStandalone() || store.get(INST_KEY) === 'done'; }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; refreshInstRow(); if (instDlg.open) openInstall(); });
  addEventListener('appinstalled', () => { store.set(INST_KEY, 'done'); deferredPrompt = null; refreshInstRow(); closeInstall(); });
  $('#instGo').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { const r = await deferredPrompt.userChoice; if (r.outcome === 'accepted') { store.set(INST_KEY, 'done'); closeInstall(); } } catch { /* nem baj */ }
    deferredPrompt = null; refreshInstRow();
  });
  $('#instLater').addEventListener('click', () => { store.set(INST_KEY, store.get(INST_KEY) === 'later' ? 'later2' : 'later'); closeInstall(); });
  instDlg.addEventListener('click', e => { if (e.target === instDlg) closeInstall(); });
  $('#instOpen').addEventListener('click', openInstall);
  refreshInstRow();
  // ha már egyszer elhalasztotta, a következő megnyitáskor még egyszer szól
  if (!isStandalone() && store.get(INST_KEY) === 'later' && store.get('puglia.opened')) setTimeout(maybeInstallHint, 4000);

  /* ---------- Indulás ---------- */
  const splash = $('#splash');
  if (root.classList.contains('standalone')) {
    setTimeout(() => { splash.classList.add('out'); setTimeout(() => splash.remove(), 700); }, reduce ? 200 : 1100);
  } else splash.remove();
  applyTheme();
  const forceGift = /[?&]ajandek\b/.test(location.search);
  if (forceGift || !store.get('puglia.opened')) showReveal();
  else { app.hidden = false; route(true); }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      // ha az app a háttérből jön elő (telefonon sokáig nyitva marad), megnézi, van-e frissítés
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    let hadCtrl = !!navigator.serviceWorker.controller, pendingReload = false;
    const safeReload = () => { if (!reveal.hidden && reveal.classList.contains('opened') === false && reveal.classList.contains('flying') === false) location.reload(); else if (reveal.hidden) location.reload(); else pendingReload = true; };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadCtrl) { hadCtrl = true; return; }            // első telepítéskor nem kell újratölteni
      safeReload();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && pendingReload) location.reload(); });
  }
  /* ---------- A retró módnak (js/retro.js) ---------- */
  window.PUGLIA = { img, openSheet, store, W, getFC: () => FC, offDone: () => !!store.get(OFF_KEY), currentDay: () => currentDay, theme: () => theme };
})();
