(() => {
  'use strict';
  const T = window.TRIP;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* privát mód */ } }
  };
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const joinNames = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' és ' + a[a.length - 1];

  /* ---------- Szövegek kitöltése ---------- */
  const fill = (sel, val) => $$(sel).forEach(el => { el.textContent = val; });
  fill('[data-honoree]', T.honoree);
  fill('[data-travelers]', joinNames(T.travelers));
  fill('[data-month]', T.monthLabel);
  fill('[data-from]', T.from);
  fill('[data-age]', T.age);
  $('#pcText').textContent = T.postcard || '';
  // Rajzolt jelenetek
  $('#pcArt').innerHTML = ART.polignano().replace('xMidYMid slice', 'xMidYMax meet');
  $('#heroArt').innerHTML = ART.polignano();
  fill('[data-from-code]', T.route.fromCode);
  fill('[data-from-city]', T.route.fromCity);
  fill('[data-to-code]', T.route.toCode);
  fill('[data-to-city]', T.route.toCity);
  $('#intro').textContent = T.intro;
  $('#base').textContent = T.base;

  /* ---------- Téma ---------- */
  const root = document.documentElement;
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  let theme = store.get('puglia.theme') || (sysDark.matches ? 'dark' : 'light');
  const applyTheme = () => {
    root.dataset.theme = theme;
    $('#themeBtn use').setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
    $('meta[name="theme-color"]').setAttribute('content', theme === 'dark' ? '#0B1C2E' : '#0F2F4F');
    if (map) { setTiles(); renderDay(currentDay); }
  };
  $('#themeBtn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    store.set('puglia.theme', theme);
    applyTheme();
  });

  /* ---------- Kicsomagolás ---------- */
  const reveal = $('#reveal');
  const app = $('#app');
  const showReveal = () => {
    reveal.classList.remove('opened');
    reveal.hidden = false;
    app.hidden = true;
  };
  const enterApp = () => {
    store.set('puglia.opened', '1');
    reveal.hidden = true;
    app.hidden = false;
    route();
  };
  $('#openGift').addEventListener('click', () => {
    reveal.classList.add('opened');
    if (navigator.vibrate) navigator.vibrate([18, 60, 18]);
  });
  $('#enterApp').addEventListener('click', enterApp);
  $('#replay').addEventListener('click', showReveal);

  /* ---------- Visszaszámláló ---------- */
  const DAY = 864e5;
  const atMidnight = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  function renderCountdown() {
    const box = $('#countdown');
    if (!T.departure) {
      box.innerHTML = `<p>Az indulás napját januárban együtt választjuk ki. Addig itt lehet nézelődni.</p>`;
      return;
    }
    const today = atMidnight(new Date());
    const dep = atMidnight(T.departure + 'T00:00:00');
    const ret = T.returnDate ? atMidnight(T.returnDate + 'T00:00:00') : new Date(dep.getTime() + 5 * DAY);
    const diff = Math.round((dep - today) / DAY);
    if (diff > 1) box.innerHTML = `<span class="num">${diff}</span><p>nap van még az indulásig.</p>`;
    else if (diff === 1) box.innerHTML = `<span class="num">1</span><p>Holnap indultok! Útlevél, töltő, kényelmes cipő.</p>`;
    else if (today <= ret) {
      const n = Math.round((today - dep) / DAY) + 1;
      box.innerHTML = `<span class="num">${n}.</span><p>nap Pugliában. Jó utat!</p>`;
    } else box.innerHTML = `<p>Az út véget ért. Reméljük, gyönyörű volt!</p>`;
  }

  /* ---------- Hat képeslap ---------- */
  $('#daycards').innerHTML = T.days.map((d, i) => `
    <button class="card" role="listitem" type="button" data-day="${i}">
      <span class="card-art">${(ART.days[i] || ART.polignano)()}</span>
      <span class="card-n">${i + 1}. nap</span>
      <span class="card-t">${esc(d.title)}</span>
      <span class="card-s">${esc(d.summary)}</span>
    </button>`).join('');
  $('#daycards').addEventListener('click', e => {
    const b = e.target.closest('[data-day]');
    if (b) location.hash = `#program/${+b.dataset.day + 1}`;
  });

  /* ---------- Program és térkép ---------- */
  let map = null, tiles = null, markers = [], line = null, currentDay = 0;
  // Ugyanaz a kulcs nélküli vektoros térkép, mint a Garage-ban (OpenFreeMap).
  const STYLE = {
    light: 'https://tiles.openfreemap.org/styles/positron',
    dark: 'https://tiles.openfreemap.org/styles/dark'
  };
  const TOWNS = [
    ['Bari', 41.1171, 16.8719], ['Polignano', 40.9956, 17.2186, 10], ['Monopoli', 40.9506, 17.2984],
    ['Alberobello', 40.7840, 17.2378], ['Matera', 40.6664, 16.6043], ['Ostuni', 40.7290, 17.5773],
    ['Brindisi', 40.6327, 17.9418], ['Taranto', 40.4644, 17.2470], ['Lecce', 40.3515, 18.1750]
  ];
  let tilesOk = false, towns = null;
  function showTowns() {
    if (towns || !map) return;
    map.getContainer().classList.add('no-tiles');
    towns = L.layerGroup(TOWNS.map(([n, la, ln, minZ = 0]) => {
      const m = L.marker([la, ln], {
        icon: L.divIcon({ className: 'town', html: `<i></i><span>${n}</span>`, iconSize: [0, 0] }),
        interactive: false, keyboard: false
      });
      m.minZ = minZ;
      return m;
    })).addTo(map);
    placeTowns();
  }
  // Egy városnév ne lógjon rá a nap számozott pontjaira, és a közeli városok ne fedjék egymást.
  function placeTowns() {
    if (!towns || !map) return;
    const z = map.getZoom();
    const pins = markers.map(m => map.latLngToContainerPoint(m.getLatLng()));
    towns.eachLayer(t => {
      const p = map.latLngToContainerPoint(t.getLatLng());
      const clash = pins.some(q => Math.abs(q.x - p.x) < 30 && Math.abs(q.y - p.y) < 30);
      const el = t.getElement();
      if (el) el.style.display = (z < t.minZ || clash) ? 'none' : '';
    });
  }
  function hideTowns() {
    if (!towns) return;
    map.removeLayer(towns); towns = null;
    map.getContainer().classList.remove('no-tiles');
  }
  function setTiles() {
    if (tiles) { map.removeLayer(tiles); tiles = null; }
    if (typeof L.maplibreGL !== 'function') { showTowns(); return; }
    try {
      tiles = L.maplibreGL({
        style: STYLE[theme],
        attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);
      const gl = tiles.getMaplibreMap();
      // Ha a térkép nem tölt be (nincs net, vagy tiltja a környezet),
      // marad a saját partvonal-térkép városnevekkel.
      gl.once('load', () => { const first = !tilesOk; tilesOk = true; hideTowns(); if (first) fitDay(); });
      gl.on('error', () => { if (!tilesOk) showTowns(); });
    } catch { showTowns(); }
    if (!navigator.onLine) showTowns();
  }
  function ensureMap() {
    if (map || typeof L === 'undefined') return;
    map = L.map('map', { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
    map.setView([40.85, 17.25], 8);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    // A tartalék partvonal a térkép ALATT van, így csak akkor látszik, ha az nem tölt be.
    map.createPane('land').style.zIndex = 150;
    if (window.LAND) L.geoJSON(window.LAND, { className: 'land', interactive: false, pane: 'land', renderer: L.svg({ pane: 'land' }) }).addTo(map);
    map.on('zoomend moveend', placeTowns);
    setTiles();
  }

  const tabs = $('#daytabs');
  tabs.innerHTML = T.days.map((d, i) =>
    `<button class="daytab" role="tab" type="button" data-day="${i}" aria-selected="false">${i + 1}. nap</button>`).join('');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-day]');
    if (b) location.hash = `#program/${+b.dataset.day + 1}`;
  });

  function selectStop(i, fly = true) {
    $$('.stop').forEach((el, j) => el.classList.toggle('active', j === i));
    markers.forEach((m, j) => {
      const el = m.getElement();
      if (el) el.querySelector('.pin').classList.toggle('active', j === i);
    });
    if (fly && map && markers[i]) map.flyTo(markers[i].getLatLng(), tilesOk ? 15 : 10, { duration: .8 });
  }

  // Utcatérkép nélkül csak regionális nézet van, mert a partvonal közelről pontatlan.
  function fitDay() {
    if (!map || !markers.length) return;
    const pts = markers.map(m => m.getLatLng());
    const maxZoom = tilesOk ? 14 : 9;
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom });
    else map.setView(pts[0], maxZoom);
    placeTowns();
  }

  function renderDay(i) {
    currentDay = i;
    const d = T.days[i];
    $$('.daytab').forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
    const active = $(`.daytab[data-day="${i}"]`);
    if (active) active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    $('#dayArt').innerHTML = (ART.days[i] || ART.polignano)();
    $('#dayTitle').textContent = d.title;
    $('#daySummary').textContent = d.summary;
    $('#stops').innerHTML = d.stops.map((s, j) => `
      <li class="stop" data-stop="${j}">
        <button class="stop-n" type="button" aria-label="Mutasd a térképen: ${esc(s.name)}">${j + 1}</button>
        <div>
          <div class="stop-time">${esc(s.time || '')}</div>
          <p class="stop-name">${esc(s.name)}</p>
          <p class="stop-text">${esc(s.text || '')}</p>
          <a class="stop-nav" target="_blank" rel="noopener"
             href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}">
            <svg aria-hidden="true"><use href="#i-nav"/></svg>Útvonal ide
          </a>
        </div>
      </li>`).join('');

    ensureMap();
    if (!map) return;
    markers.forEach(m => map.removeLayer(m));
    if (line) map.removeLayer(line);
    markers = d.stops.map((s, j) => L.marker([s.lat, s.lng], {
      icon: L.divIcon({ className: '', html: `<span class="pin">${j + 1}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }),
      title: s.name, keyboard: false
    }).on('click', () => selectStop(j, false)).addTo(map));
    const pts = d.stops.map(s => [s.lat, s.lng]);
    line = L.polyline(pts, { color: theme === 'dark' ? '#F0B429' : '#1F4FA0', weight: 3, dashArray: '2 8', lineCap: 'round' }).addTo(map);
    requestAnimationFrame(() => {
      map.invalidateSize();
      fitDay();
    });
  }
  $('#stops').addEventListener('click', e => {
    if (e.target.closest('.stop-nav')) return;
    const li = e.target.closest('[data-stop]');
    if (li) selectStop(+li.dataset.stop);
  });

  /* ---------- Foglalások ---------- */
  const doneCount = T.bookings.filter(b => b.done).length;
  $('#bookingsLede').textContent = doneCount === 0
    ? 'Még semmi nincs lefoglalva: a dátumot januárban közösen választjuk ki. Ami elkészül, itt jelenik meg.'
    : `${doneCount} / ${T.bookings.length} foglalás kész.`;
  $('#bookings').innerHTML = T.bookings.map(b => `
    <li class="booking ${b.done ? 'done' : ''}">
      <p class="booking-kind">${esc(b.kind)}</p>
      <p class="booking-title">${esc(b.title)}</p>
      <p>${esc(b.detail)}</p>
      ${b.where ? `<p class="where">${esc(b.where)}</p>` : ''}
      ${b.done
        ? `<span class="status ok"><svg aria-hidden="true"><use href="#i-check"/></svg>Lefoglalva</span>`
        : `<span class="status todo">Még nincs lefoglalva</span>`}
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
  $('#links').innerHTML = T.links.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}</a></li>`).join('');

  /* ---------- Navigáció ---------- */
  function route() {
    const [name = 'home', arg] = location.hash.replace(/^#/, '').split('/');
    let view = ['home', 'program', 'bookings', 'info', 'admin'].includes(name) ? name : 'home';
    if (view === 'admin') {
      if (!(window.ADMIN && ADMIN.isOpen())) { if (window.ADMIN) ADMIN.ask(); location.replace('#home'); return; }
      ADMIN.render();
    }
    $$('.view').forEach(v => { v.hidden = v.dataset.view !== view; });
    $$('.tab').forEach(t => { if (t.dataset.go === view) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
    if (view === 'program') {
      const i = Math.min(Math.max((parseInt(arg, 10) || currentDay + 1) - 1, 0), T.days.length - 1);
      renderDay(i);
    }
    window.scrollTo(0, 0);
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => {
    location.hash = t.dataset.go === 'program' ? `#program/${currentDay + 1}` : `#${t.dataset.go}`;
  }));
  window.addEventListener('hashchange', () => { if (!app.hidden) route(); });

  /* ---------- Indulás ---------- */
  applyTheme();
  renderCountdown();
  const forceGift = /[?&]ajandek\b/.test(location.search);
  if (forceGift || !store.get('puglia.opened')) showReveal();
  else { app.hidden = false; route(); }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
