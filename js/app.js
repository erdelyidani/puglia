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
  $('#rvCards').innerHTML = ['materaNight', 'alberobello', 'lecce'].map(k => `<div class="rv-card">${img(k, '200px')}</div>`).join('');
  function showReveal() {
    reveal.classList.remove('opened');
    reveal.scrollTop = 0;
    reveal.hidden = false;
    app.hidden = true;
  }
  function enterApp() {
    store.set('puglia.opened', '1');
    const go = () => { reveal.hidden = true; app.hidden = false; route(true); };
    vt(go);
  }
  $('#openGift').addEventListener('click', () => {
    reveal.classList.add('opened');
    if (navigator.vibrate) navigator.vibrate([16, 60, 16]);
  });
  $('#enterApp').addEventListener('click', enterApp);
  $('#replay').addEventListener('click', showReveal);

  /* ---------- Kezdőlap ---------- */
  const blob = $('.blob');
  blob.insertAdjacentHTML('afterbegin', '<span class="notch-b" aria-hidden="true"></span>');
  const heroImg = $('#heroImg');
  setImg(heroImg, 'hero', '(min-width: 1024px) 56vw, 100vw');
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
    const f = ph(p.photo);
    setImg($('#sheetImg'), p.photo, '(min-width: 700px) 380px, 100vw');
    $('#sheetTitle').textContent = p.name;
    $('#sheetText').textContent = p.text;
    $('#sheetDay').textContent = `${p.day}. nap`;
    $('#sheetCredit').textContent = f ? `Fotó: ${f.by}, ${f.lic}` : '';
    sheetDay = p.day;
    if (typeof sheet.showModal === 'function') sheet.showModal(); else sheet.setAttribute('open', '');
  }
  const closeSheet = () => { if (sheet.open) sheet.close(); else sheet.removeAttribute('open'); };
  $('#sheetClose').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  $('#sheetGo').addEventListener('click', () => { closeSheet(); location.hash = `#program/${sheetDay}`; });

  /* ---------- Program és térkép ---------- */
  let map = null, tiles = null, markers = [], line = null, currentDay = 0, tilesOk = false, towns = null;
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
    `<button class="dtab" role="tab" type="button" data-day="${i}" aria-selected="false">${img(d.photo, '44px', { alt: '' })}${i + 1}. nap</button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) location.hash = `#program/${+b.dataset.day + 1}`; });

  function selectStop(i, fly = true) {
    $$('.stop').forEach((el, j) => el.classList.toggle('active', j === i));
    markers.forEach((m, j) => { const el = m.getElement(); if (el && el.firstElementChild) el.firstElementChild.classList.toggle('active', j === i); });
    if (fly && map && markers[i]) map.flyTo(markers[i].getLatLng(), tilesOk ? 15 : 10, { duration: .8 });
    if (fly && window.innerWidth < 1024) $('.prog-map').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }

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
    $('#dayTitle').textContent = d.title;
    $('#daySummary').textContent = d.summary;
    $('#stops').innerHTML = d.stops.map((s, j) => `
      <li class="stop" data-stop="${j}">
        <button class="stop-ph" type="button" aria-label="Mutasd a térképen: ${esc(s.name)}">${img(s.photo || d.photo, '100px', { alt: '' })}<b>${j + 1}</b></button>
        <div>
          <div class="stop-time">${esc(s.time || '')}</div>
          <p class="stop-name">${esc(s.name)}</p>
          <p class="stop-text">${esc(s.text || '')}</p>
          <div class="stop-acts">
            <a class="mini dark" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}"><svg aria-hidden="true"><use href="#i-nav"/></svg>Útvonal ide</a>
            <button class="mini" type="button" data-show="${j}"><svg aria-hidden="true"><use href="#i-route"/></svg>Térképen</button>
          </div>
        </div>
      </li>`).join('');

    ensureMap();
    if (!map) return;
    markers.forEach(m => map.removeLayer(m));
    if (line) map.removeLayer(line);
    markers = d.stops.map((s, j) => L.marker([s.lat, s.lng], {
      icon: L.divIcon({ className: '', html: `<div class="ppin-wrap"><div class="ppin">${img(s.photo || d.photo, '60px', { alt: '' })}</div><span class="ppin-n">${j + 1}</span></div>`, iconSize: [54, 54], iconAnchor: [27, 27] }),
      title: s.name, keyboard: false
    }).on('click', () => selectStop(j, false)).addTo(map));
    line = L.polyline(d.stops.map(s => [s.lat, s.lng]), { color: theme === 'dark' ? '#2ED3C0' : '#0E8B7E', weight: 3, dashArray: '2 9', lineCap: 'round' }).addTo(map);
    requestAnimationFrame(() => { map.invalidateSize(); fitDay(); });
  }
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
        ${b.done ? `<span class="status ok"><svg aria-hidden="true"><use href="#i-check"/></svg>Lefoglalva</span>` : `<span class="status todo">Még nincs lefoglalva</span>`}
      </div>
    </li>`).join('');

  /* ---------- Hasznos ---------- */
  const canSpeak = 'speechSynthesis' in window;
  if (!canSpeak) $('#speakNote').textContent = 'Ezen az eszközön a felolvasás nem érhető el.';
  $('#phrases').innerHTML = T.phrases.map((p, i) => `
    <li class="phrase">
      <div><span class="it" lang="it">${esc(p.it)}</span><span class="hu">${esc(p.hu)}</span></div>
      ${canSpeak ? `<button class="say" type="button" data-say="${i}" aria-label="Felolvasás: ${esc(p.it)}"><svg aria-hidden="true"><use href="#i-sound"/></svg></button>` : ''}
    </li>`).join('');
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
  $('#credits').innerHTML = Object.values(PH).map(p => `
    <li><img src="${esc(p.s)}" alt="" loading="lazy" crossorigin="anonymous">
      <span><b>${esc(p.cap)}</b><br><a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.by)}</a>, <a href="${esc(p.licUrl)}" target="_blank" rel="noopener">${esc(p.lic)}</a></span></li>`).join('');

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
    };
    if (!first && view !== lastView) vt(apply); else apply();
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (!g) return;
    location.hash = g.dataset.go === 'program' ? `#program/${currentDay + 1}` : `#${g.dataset.go}`;
  });
  window.addEventListener('hashchange', () => { if (!app.hidden) route(); });

  /* ---------- Indulás ---------- */
  applyTheme();
  const forceGift = /[?&]ajandek\b/.test(location.search);
  if (forceGift || !store.get('puglia.opened')) showReveal();
  else { app.hidden = false; route(true); }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
