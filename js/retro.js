/* =========================================================================
   Retró mód: a kezdőképernyő egy 80-as évekbeli japán erősítő, a napok
   lemezborítók a polcon, a helyek kis lemezek. A többi oldalt a css/retro.css
   alakítja át. Alapból ki van kapcsolva; a fejléc „Retro” gombja kapcsolja.
   ========================================================================= */
(() => {
  'use strict';
  const T = window.TRIP, P = window.PUGLIA;
  if (!T || !P) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // a szegmenses betűkészletben nincs ékezet
  const ascii = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');
  const KEY = 'puglia.retro';
  const DAYS = T.days, N = DAYS.length;
  // a gomb körüli feliratok: a nap városa; ha már szerepelt (pl. a hazaútnál Bari), a nap címe
  const CITY = DAYS.reduce((a, d) => { const n = d.wx && d.wx.name ? d.wx.name.replace(' a Mare', '') : d.title; a.push(a.includes(n) ? d.title : n); return a; }, []);
  const RECS = T.records || [];
  const recOf = i => RECS.find(r => (r.days || []).includes(i + 1));

  /* ---------- be- és kikapcsolás ---------- */
  const btn = $('#retroBtn');
  let on = root.classList.contains('retro');
  let built = false;
  function set(v) {
    on = v;
    P.store.set(KEY, v ? 'on' : 'off');
    const go = () => {
      root.classList.toggle('retro', v);
      btn.setAttribute('aria-pressed', String(v));
      if (v) { build(); start(); } else stop();
    };
    if (v) relay();
    if (document.startViewTransition && !reduce) {
      try { const t = document.startViewTransition(go); t.finished.catch(() => {}).then(() => { if (v) boot(); }); } catch { go(); if (v) boot(); }
    } else { go(); if (v) boot(); }
  }

  /* ---------- bekapcsolás: relé-kattanás, kijelző-önteszt, mutatók végig a skálán ---------- */
  let booting = false;
  function relay() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = relay.ac || (relay.ac = new AC());
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + .02;
      // éles kattanás: rövid, szűrt zaj
      const len = Math.floor(ac.sampleRate * .03), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      const src = ac.createBufferSource(); src.buffer = buf;
      const hp = ac.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 2400; hp.Q.value = .8;
      const g = ac.createGain(); g.gain.value = .5;
      src.connect(hp).connect(g).connect(ac.destination); src.start(t);
      // tompa koppanás alatta
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + .08);
      og.gain.setValueAtTime(.35, t); og.gain.exponentialRampToValueAtTime(.001, t + .12);
      o.connect(og).connect(ac.destination); o.start(t); o.stop(t + .14);
    } catch { /* hang nélkül is megy */ }
    if (navigator.vibrate) navigator.vibrate([18, 40, 10]);
  }
  function boot() {
    if (reduce || !built || $('#view-home').hidden) return;
    booting = true;
    amp.classList.add('boot');
    // minden szegmens és jelzés kigyullad, mint az önteszten
    ['#aDays', '#aUnit', '#aClock', '#aCity'].forEach(id => { const el = $(id); el.textContent = el.dataset.ghost; });
    $$('.ind i', amp).forEach(i => i.classList.add('lit'));
    $$('.led', amp).forEach(l => l.classList.add('lit'));
    mT.set(mT.o.max); mR.set(mR.o.max);
    setTimeout(() => { mT.set(mT.o.min); mR.set(mR.o.min); $$('.led', amp).forEach(l => l.classList.remove('lit')); }, 620);
    setTimeout(() => {
      booting = false;
      amp.classList.remove('boot');
      $$('.ind i', amp).forEach(i => i.classList.remove('lit'));
      tick(); setDay(aDay, true);
    }, 1350);
  }
  btn.setAttribute('aria-pressed', String(on));
  btn.addEventListener('click', () => set(!on));

  /* ---------- napi adatok: előrejelzés, különben májusi átlag ---------- */
  function wx(i) {
    const FC = P.getFC(), f = FC && FC.days && FC.days[i];
    if (f) return { t: f.max, r: f.rain ?? 0, fc: true };
    return { t: P.W.high, r: P.W.rain ?? 16, fc: false };
  }
  const DAYMS = 864e5;
  function tripState() {
    if (!T.departure) return { kind: 'nodate' };
    const start = new Date(T.departure + 'T00:00:00');
    const now = Date.now();
    if (now < start) return { kind: 'before', ms: start - now };
    const d = Math.floor((now - start) / DAYMS);
    if (d < N) return { kind: 'trip', day: d };
    return { kind: 'after' };
  }

  /* ---------- szegmenses kijelző: üres cellák a szellem-szegmensekhez ---------- */
  const fixGhost = el => {
    let v = el.textContent.replace(/ /g, '!');
    const len = v.replace(/\./g, '').length, glen = el.dataset.ghost.replace(/\./g, '').length;
    if (len < glen) v = /^[\d:!.]+$/.test(v) ? '!'.repeat(glen - len) + v : v + '!'.repeat(glen - len);
    if (len > glen) v = v.slice(0, glen);
    if (v !== el.textContent) el.textContent = v;
  };
  const seg = (el, txt) => { el.textContent = txt; fixGhost(el); };

  /* ---------- mérők ---------- */
  const CX = 75, CY = 104;
  const pt = (p, r) => { const a = (-46 + p * 92) * Math.PI / 180; return [CX + Math.sin(a) * r, CY - Math.cos(a) * r]; };
  function meterSvg(o) {
    const { min, max, major, minor, red, unit } = o, P2 = v => (v - min) / (max - min), ink = '#2b2110', redc = '#b3261e';
    const arc = (p1, p2, r) => { const [x1, y1] = pt(p1, r), [x2, y2] = pt(p2, r); return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`; };
    let s = `<defs><radialGradient id="g${o.id}" cx="50%" cy="100%" r="110%"><stop offset="0" stop-color="#fff6d6"/><stop offset=".55" stop-color="#f7e0a0"/><stop offset="1" stop-color="#c89a45"/></radialGradient>
      <filter id="sh${o.id}" filterUnits="userSpaceOnUse" x="0" y="0" width="150" height="110"><feDropShadow dx="1.6" dy="2" stdDeviation="1.1" flood-opacity=".45"/></filter></defs>
      <rect width="150" height="96" fill="#cdb377"/><rect class="face-light" width="150" height="96" fill="url(#g${o.id})"/>
      <path d="${arc(0, P2(red), 62)}" stroke="${ink}" stroke-width=".9" fill="none"/><path d="${arc(P2(red), 1, 64)}" stroke="${redc}" stroke-width="5" fill="none"/>`;
    for (let v = min; v <= max + 1e-6; v += minor) {
      const maj = Math.abs((v - min) % major) < 1e-6 || Math.abs((v - min) % major - major) < 1e-6, hot = v >= red;
      const [x1, y1] = pt(P2(v), 62), [x2, y2] = pt(P2(v), maj ? 71 : 66.5);
      s += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${hot ? redc : ink}" stroke-width="${maj ? 1.3 : .7}"/>`;
      if (maj) { const [xl, yl] = pt(P2(v), 79); s += `<text x="${xl.toFixed(1)}" y="${(yl + 3).toFixed(1)}" font-size="8.5" font-weight="700" text-anchor="middle" fill="${hot ? redc : ink}" font-family="Archivo, sans-serif">${v}</text>`; }
    }
    s += `<text x="75" y="62" font-size="12" font-weight="900" text-anchor="middle" fill="${ink}" font-family="Archivo, sans-serif" letter-spacing="1">${unit}</text>
      <text x="75" y="73" font-size="6" font-weight="800" text-anchor="middle" fill="${ink}" opacity=".7" font-family="Archivo, sans-serif" letter-spacing=".8">P-60</text>
      <g class="nd" filter="url(#sh${o.id})"><line x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - 76}" stroke="#151515" stroke-width="1.3" stroke-linecap="round"/></g>
      <path d="M${CX - 26} 96 A26 18 0 0 1 ${CX + 26} 96 Z" fill="#1a1a1a"/><path d="M${CX - 24} 95 A24 15 0 0 1 ${CX + 24} 95" stroke="rgba(255,255,255,.12)" fill="none"/>`;
    return s;
  }
  const meters = [];
  function meter(svg, o) {
    svg.innerHTML = meterSvg(o);
    const m = { v: o.min, target: o.min, vel: 0, o, nd: $('.nd', svg) };
    m.set = v => { m.target = Math.max(o.min, Math.min(o.max, v)); kick(); };
    meters.push(m);
    return m;
  }

  /* ---------- felépítés (csak az első bekapcsoláskor) ---------- */
  let mT, mR, aDay = 0, ampOn = true, rackLock = 0;
  const amp = $('#amp'), sel = $('#sel'), knob = $('#aKnob'), rack = $('#rack');
  const ANG = i => -135 + i * (270 / (N - 1));
  function build() {
    if (built) return;
    built = true;
    mT = meter($('#mT'), { id: 'rt', min: 10, max: 35, major: 5, minor: 1, red: 30, unit: '°C' });
    mR = meter($('#mR'), { id: 'rr', min: 0, max: 100, major: 25, minor: 5, red: 50, unit: '%' });
    $$('.ghost', amp).forEach(fixGhost);

    // a napválasztó körüli feliratok
    CITY.forEach((n, i) => {
      const a = ANG(i) * Math.PI / 180;
      sel.insertAdjacentHTML('beforeend',
        `<span class="dot" style="left:${86 + Math.sin(a) * 56}px;top:${86 - Math.cos(a) * 56}px"></span>
         <button class="lab eng" type="button" data-i="${i}" style="left:${86 + Math.sin(a) * 70}px;top:${86 - Math.cos(a) * 72}px" aria-label="${i + 1}. nap, ${esc(n)}"><b>${i + 1}</b>${esc(n.toUpperCase())}</button>`);
    });
    sel.addEventListener('click', e => { const l = e.target.closest('.lab'); if (l) setDay(+l.dataset.i); });

    // lemezpolc
    rack.innerHTML = DAYS.map((d, i) => `
      <button class="sleeve" type="button" role="listitem" data-i="${i}" aria-label="${i + 1}. nap: ${esc(d.title)}">
        <span class="srec">${P.img(d.photo, '70px', { alt: '' })}</span>
        <span class="cover">${P.img(d.photo, '220px', { alt: '' })}</span>
        <span class="sticker">${i + 1}<small>NAP</small></span>
        <span class="ttl"><b>${esc(d.title)}</b><span>${d.stops.length} megálló${recOf(i) ? ' · lemezbolt' : ''}</span></span>
      </button>`).join('');
    let rt = 0;
    rack.addEventListener('scroll', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        if (performance.now() - rackLock < 800) return;
        const mid = rack.scrollLeft + rack.clientWidth / 2;
        let best = 0, bd = 1e9;
        $$('.sleeve', rack).forEach((s, j) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = j; } });
        if (best !== aDay) setDay(best, true);
      }, 120);
    }, { passive: true });
    rack.addEventListener('click', e => {
      const s = e.target.closest('.sleeve'); if (!s) return;
      const i = +s.dataset.i;
      if (i !== aDay) setDay(i); else location.hash = `#program/${i + 1}`;
    });

    // helyek mint lemezek
    const places = T.places || [];
    $('#records').innerHTML = places.map((p, i) => `
      <button class="prec" type="button" role="listitem" data-i="${i}"><span class="disc">${P.img(p.photo, '60px', { alt: '' })}</span><span>${esc(p.name)}</span></button>`).join('');
    $('#records').addEventListener('click', e => {
      const b = e.target.closest('.prec'); if (!b) return;
      $$('.prec').forEach(x => x.classList.toggle('spin', x === b));
      setTimeout(() => P.openSheet(places[+b.dataset.i]), reduce ? 0 : 380);
    });

    // gomb forgatása
    let drag = false;
    const ang = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI; };
    knob.addEventListener('pointerdown', e => { drag = true; knob.setPointerCapture(e.pointerId); knob.classList.add('drag'); e.preventDefault(); });
    knob.addEventListener('pointermove', e => {
      if (!drag) return;
      const a = Math.max(-150, Math.min(150, ang(e)));
      const i = Math.max(0, Math.min(N - 1, Math.round((a + 135) / (270 / (N - 1)))));
      if (i !== aDay) { setDay(i); if (navigator.vibrate) navigator.vibrate(8); }
      knob.style.setProperty('--a', Math.max(-135, Math.min(135, a)) + 'deg');
    });
    const up = () => { if (!drag) return; drag = false; knob.classList.remove('drag'); setDay(aDay); };
    knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
    knob.addEventListener('keydown', e => {
      if (/Right|Up/.test(e.key)) { setDay(Math.min(N - 1, aDay + 1)); e.preventDefault(); }
      if (/Left|Down/.test(e.key)) { setDay(Math.max(0, aDay - 1)); e.preventDefault(); }
    });
    knob.addEventListener('click', e => { if (e.detail === 0) setDay((aDay + 1) % N); });

    // nyomógombok
    $$('.pb[data-act]', amp).forEach(b => b.addEventListener('click', () => press(b.dataset.act)));
    $('#aPwr').addEventListener('click', powerOff);

    const st = tripState();
    setDay(st.kind === 'trip' ? st.day : Math.min(P.currentDay(), N - 1), false, true);
  }

  /* ---------- nap kiválasztása ---------- */
  function setDay(i, fromRack, instant) {
    aDay = Math.max(0, Math.min(N - 1, i));
    const d = DAYS[aDay], w = wx(aDay), rec = recOf(aDay);
    knob.style.setProperty('--a', ANG(aDay) + 'deg');
    $$('.lab', sel).forEach(e => e.classList.toggle('on', +e.dataset.i === aDay));
    $$('.dot', sel).forEach((e, j) => e.classList.toggle('on', j === aDay));
    seg($('#aCity'), ascii(CITY[aDay]));
    $('#iDay').textContent = `${aDay + 1}. NAP`;
    $('#iSrc').textContent = w.fc ? 'ELŐREJELZÉS' : 'ÁTLAG';
    const PP = window.PUGLIA_PLAN, PL = PP ? PP.dayPlan(d) : null;
    marquee(d.stops.map((s, j) => { const r = PL && PL.rows[j]; return (r && r.start != null && !r.opt ? PP.hhmm(r.start) + ' ' : '') + ascii(s.name); }).join('   -   '));
    mT.set(w.t); mR.set(w.r);
    $('#mT').setAttribute('aria-label', `Várható legmagasabb hőmérséklet: ${w.t} fok`);
    $('#mR').setAttribute('aria-label', `Eső esélye: ${w.r} százalék`);
    $('[data-led="phono"]', amp).classList.toggle('on', !!rec);
    $$('.sleeve', rack).forEach((s, j) => s.classList.toggle('on', j === aDay));
    if (!fromRack) {
      rackLock = performance.now();
      const s = $$('.sleeve', rack)[aDay];
      if (s) rack.scrollTo({ left: s.offsetLeft - (rack.clientWidth - s.offsetWidth) / 2, behavior: reduce || instant ? 'auto' : 'smooth' });
    }
  }

  /* ---------- kijelző ---------- */
  let mqText = '', msgT = 0;
  function marquee(text, force) {
    if (text === mqText && !force) return;
    mqText = text;
    if (msgT && !force) return;
    const el = $('#aMq'), s = el.firstElementChild;
    s.textContent = text;
    el.style.setProperty('--dur', Math.max(10, text.length * .3) + 's');
    s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
  }
  function vfdMsg(text) {
    clearTimeout(msgT);
    const el = $('#aMq'), s = el.firstElementChild, keep = mqText;
    s.textContent = ascii(text);
    el.classList.add('msg');
    msgT = setTimeout(() => { msgT = 0; el.classList.remove('msg'); marquee(keep, true); }, 4200);
  }
  function tick() {
    if (booting) return;
    const st = tripState();
    $('#iCount').classList.toggle('on', st.kind === 'before');
    $('#iTrip').classList.toggle('on', st.kind === 'trip');
    $('#iOff').classList.toggle('on', P.offDone());
    const now = new Date();
    if (st.kind === 'before') {
      const ms = st.ms;
      seg($('#aDays'), String(Math.floor(ms / DAYMS)));
      seg($('#aUnit'), 'NAP');
      seg($('#aClock'), pad(Math.floor(ms / 36e5) % 24) + ':' + pad(Math.floor(ms / 6e4) % 60) + ':' + pad(Math.floor(ms / 1e3) % 60));
    } else if (st.kind === 'trip') {
      seg($('#aDays'), String(st.day + 1));
      seg($('#aUnit'), 'NAP');
      seg($('#aClock'), pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds()));
    } else {
      // még nincs dátum (vagy már vége): az év és a hónap, mellette az óra
      seg($('#aDays'), '2027');
      seg($('#aUnit'), 'MAJ');
      seg($('#aClock'), pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds()));
    }
  }

  /* ---------- gombok ---------- */
  function afterDay(fn) {
    const h = () => { document.removeEventListener('puglia:day', h); setTimeout(fn, reduce ? 50 : 520); };
    document.addEventListener('puglia:day', h);
  }
  function press(act) {
    $$('[data-led]', amp).forEach(l => { if (l.dataset.led !== 'phono') l.classList.remove('on'); });
    const led = $(`[data-led="${act}"]`, amp);
    const d = aDay;
    if (act === 'program') { led.classList.add('on'); location.hash = `#program/${d + 1}`; }
    if (act === 'map') {
      led.classList.add('on');
      afterDay(() => { const m = $('.prog-map'); if (m) m.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
      location.hash = `#program/${d + 1}`;
    }
    if (act === 'phono') {
      const r = recOf(d);
      if (!r) { vfdMsg('Erre a napra nincs lemezbolt'); return; }
      afterDay(() => { const el = $('#recs'); if (el && !el.hidden) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
      location.hash = `#program/${d + 1}`;
    }
    if (act === 'tape') {
      if (T.playlist) { led.classList.add('on'); vfdMsg('Uti zene'); window.open(T.playlist, '_blank', 'noopener'); }
      else vfdMsg('Az uti zene listaja meg keszul');
    }
    if (navigator.vibrate) navigator.vibrate(12);
  }
  function powerOff() {
    if (!ampOn) return;
    ampOn = false;
    amp.classList.add('off');
    $('#aLed').classList.remove('on');
    kick();
    setTimeout(() => { set(false); amp.classList.remove('off'); $('#aLed').classList.add('on'); ampOn = true; }, reduce ? 0 : 650);
  }

  /* ---------- mozgás: csak amíg a kezdőlap látszik és a retró mód be van kapcsolva ---------- */
  let raf = 0, lt = 0, clock = 0;
  const visible = () => on && !$('#view-home').hidden && !document.hidden;
  function frame(n) {
    raf = 0;
    if (!visible()) return;
    const dt = Math.min(.05, lt ? (n - lt) / 1000 : .016); lt = n;
    const px = parseFloat(getComputedStyle(root).getPropertyValue('--px')) || 0;
    const py = parseFloat(getComputedStyle(root).getPropertyValue('--py')) || 0;
    let moving = false;
    meters.forEach((m, k) => {
      const span = m.o.max - m.o.min;
      const goal = ampOn ? m.target + (px * (k % 2 ? -1 : 1) + py * .4) * span * .015 : m.o.min;
      if (reduce) { m.v = goal; m.vel = 0; } else { const acc = (goal - m.v) * 60 - m.vel * 9; m.vel += acc * dt; m.v += m.vel * dt; }
      if (Math.abs(goal - m.v) > span * .001 || Math.abs(m.vel) > .01) moving = true;
      const p = Math.max(-.03, Math.min(1.03, (m.v - m.o.min) / span));
      m.nd.setAttribute('transform', `rotate(${(-46 + p * 92).toFixed(2)} ${CX} ${CY})`);
    });
    if (moving || Math.abs(px) > .01 || Math.abs(py) > .01) raf = requestAnimationFrame(frame); else lt = 0;
  }
  function kick() { if (!raf && built) raf = requestAnimationFrame(frame); }
  function start() {
    if (!built || !visible()) return;
    setDay(aDay, false, true);
    tick(); kick();
    if (!clock) clock = setInterval(() => { if (visible()) tick(); }, 1000);
  }
  function stop() { clearInterval(clock); clock = 0; if (raf) cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('puglia:view', e => { if (e.detail === 'home') start(); else stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  // döntésre is mozduljanak a mutatók
  addEventListener('deviceorientation', () => { if (visible()) kick(); }, { passive: true });
  addEventListener('pointermove', () => { if (visible()) kick(); }, { passive: true });
  // ha közben megjön az előrejelzés, frissüljenek a mérők
  addEventListener('storage', e => { if (built && e.key === 'puglia.wx.v1') setDay(aDay, true); });

  if (on) {
    build();
    // az app a kezdőlap megjelenítése után indítja a mozgást (puglia:view)
    start();
  }
})();
