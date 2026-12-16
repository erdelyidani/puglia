/* Rajzolt jelenetek – 1960-as évekbeli olasz utazási plakátok stílusában.
   A színeket a CSS adja (osztályokkal), így sötét módban "éjszakai" változat lesz. */
window.ART = (() => {
  const wrap = (body, cls = '') =>
    `<svg class="art ${cls}" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;

  const sky = `<rect class="a-sky" width="360" height="220"/>`;
  const sun = (x = 284, y = 58, r = 30) =>
    `<circle class="a-sun" cx="${x}" cy="${y}" r="${r}"/><circle class="a-sun-in" cx="${x}" cy="${y}" r="${r * 0.62}"/>`;
  const sea = (y = 150) => `
    <rect class="a-sea" y="${y}" width="360" height="${220 - y}"/>
    <path class="a-wave" d="M0 ${y + 14} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0"/>
    <path class="a-wave a-wave2" d="M-15 ${y + 34} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0"/>
    <path class="a-wave" d="M0 ${y + 54} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0"/>`;
  const boat = (x, y, s = 1) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path class="a-red" d="M-26 0 H26 L18 12 H-18 Z"/>
      <path class="a-wall" d="M-22 4 H22 L20 7 H-20 Z"/>
      <path class="a-ink" d="M-2 0 V-26 M-2 -26 L14 -4 H-2" fill="none" stroke-width="1.6"/>
      <path class="a-wall" d="M0 -24 L13 -5 H0 Z"/>
    </g>`;
  const windows = (pts) => pts.map(([x, y, w = 4, h = 6]) =>
    `<rect class="a-win" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}"/>`).join('');

  /* Polignano: sziklára épült fehér házak, tenger, csónak */
  function polignano(cls) {
    return wrap(`${sky}${sun()}${sea(146)}
      <path class="a-rock" d="M0 92 L158 96 L176 118 L184 150 L172 220 H0 Z"/>
      <path class="a-rock2" d="M118 120 L176 118 L184 150 L172 220 H132 L146 168 Z"/>
      <path class="a-rock2" d="M0 132 L60 140 L40 220 H0 Z"/>
      <g>
        <rect class="a-wall" x="4" y="56" width="34" height="38"/>
        <rect class="a-shade" x="38" y="66" width="8" height="28"/>
        <rect class="a-wall" x="46" y="44" width="30" height="50"/>
        <rect class="a-wall" x="76" y="62" width="40" height="32"/>
        <rect class="a-shade" x="116" y="62" width="8" height="32"/>
        <rect class="a-wall" x="124" y="72" width="30" height="22"/>
        <path class="a-wall" d="M52 44 a12 12 0 0 1 24 0 Z"/>
        <rect class="a-wall" x="86" y="40" width="12" height="22"/>
        <rect class="a-red" x="85" y="38" width="14" height="4"/>
        ${windows([[12, 64], [24, 64], [12, 78], [54, 56], [64, 56], [54, 72], [64, 72], [84, 70], [96, 70], [106, 70], [130, 78], [142, 78], [90, 46, 4, 7]])}
      </g>
      ${boat(268, 178, 1.1)}`, cls);
  }

  /* Bari: a Szent Miklós-bazilika homlokzata */
  function bari(cls) {
    return wrap(`${sky}${sun(70, 52, 24)}${sea(186)}
      <rect class="a-rock" x="0" y="176" width="360" height="12"/>
      <rect class="a-stone" x="96" y="70" width="168" height="108"/>
      <path class="a-stone" d="M96 70 L180 30 L264 70 Z"/>
      <rect class="a-stone2" x="72" y="44" width="30" height="134"/>
      <rect class="a-stone2" x="258" y="56" width="30" height="122"/>
      <path class="a-stone2" d="M72 44 L87 30 L102 44 Z M258 56 L273 42 L288 56 Z"/>
      <circle class="a-shade" cx="180" cy="78" r="17"/>
      <circle class="a-stone" cx="180" cy="78" r="11"/>
      <path class="a-shade" d="M164 178 V140 a16 16 0 0 1 32 0 V178 Z"/>
      <path class="a-win" d="M124 120 v-14 a5 5 0 0 1 10 0 v14 Z M226 120 v-14 a5 5 0 0 1 10 0 v14 Z"/>
      <path class="a-ink" d="M96 100 H264" stroke-width="1.2" fill="none"/>`, cls);
  }

  /* Alberobello: trullók és olajfa */
  function trulli(cls) {
    const t = (x, y, s, sym = '') => `
      <g transform="translate(${x} ${y}) scale(${s})">
        <rect class="a-wall" x="-30" y="0" width="60" height="40"/>
        <path class="a-roof" d="M-32 2 Q-20 -40 0 -62 Q20 -40 32 2 Z"/>
        <circle class="a-wall" cx="0" cy="-66" r="5"/>
        <rect class="a-wall" x="-2" y="-64" width="4" height="6"/>
        ${sym}
        <path class="a-shade" d="M-8 40 V24 a8 8 0 0 1 16 0 V40 Z"/>
      </g>`;
    const heart = `<path class="a-wall" d="M0 -22 c-3 -6 -11 -4 -9 3 c1 4 9 9 9 9 c0 0 8 -5 9 -9 c2 -7 -6 -9 -9 -3Z"/>`;
    const cross = `<path class="a-wall" d="M-1.5 -34 h3 v6 h6 v3 h-6 v10 h-3 v-10 h-6 v-3 h6 Z"/>`;
    return wrap(`${sky}${sun(296, 50, 26)}
      <rect class="a-field" y="168" width="360" height="52"/>
      <path class="a-field2" d="M0 176 Q90 160 180 172 T360 166 V220 H0 Z"/>
      ${t(92, 128, 1.15, heart)}${t(178, 136, .95, cross)}${t(250, 132, 1.05)}
      <g class="a-olive">
        <rect class="a-trunk" x="322" y="140" width="6" height="34"/>
        <circle cx="314" cy="132" r="14"/><circle cx="332" cy="126" r="16"/><circle cx="326" cy="142" r="12"/>
        <rect class="a-trunk" x="22" y="148" width="5" height="28"/>
        <circle cx="18" cy="142" r="11"/><circle cx="32" cy="138" r="12"/>
      </g>`, cls);
  }

  /* Ostuni: fehér város a dombon, tetején a katedrális */
  function ostuni(cls) {
    const houses = [
      [60, 150, 40, 30], [96, 138, 34, 42], [126, 124, 30, 56], [152, 112, 34, 68], [182, 104, 26, 76],
      [204, 116, 32, 64], [232, 128, 30, 52], [258, 140, 36, 40], [290, 152, 34, 28]
    ].map(([x, y, w, h]) => `<rect class="a-wall" x="${x}" y="${y}" width="${w}" height="${h}"/><rect class="a-shade" x="${x + w - 5}" y="${y}" width="5" height="${h}"/>`).join('');
    return wrap(`${sky}${sun(64, 54, 24)}
      <path class="a-field" d="M0 176 Q180 130 360 176 V220 H0 Z"/>
      ${houses}
      <rect class="a-wall" x="168" y="66" width="44" height="44"/>
      <path class="a-wall" d="M168 66 L190 50 L212 66 Z"/>
      <circle class="a-shade" cx="190" cy="80" r="8"/>
      <rect class="a-wall" x="212" y="58" width="12" height="52"/>
      <path class="a-roof" d="M212 58 L218 44 L224 58 Z"/>
      ${windows([[104, 150], [116, 150], [134, 136], [160, 124], [160, 140], [212, 128], [222, 128], [240, 140], [268, 152], [280, 152]])}
      <path class="a-field2" d="M0 196 Q180 170 360 196 V220 H0 Z"/>`, cls);
  }

  /* Lecce: barokk homlokzat */
  function lecce(cls) {
    const col = (x) => `<rect class="a-stone2" x="${x}" y="88" width="10" height="92"/><rect class="a-stone" x="${x - 3}" y="84" width="16" height="6"/>`;
    return wrap(`${sky}${sun(300, 46, 22)}
      <rect class="a-stone" x="86" y="84" width="188" height="96"/>
      <path class="a-stone" d="M86 84 Q120 58 140 66 Q160 30 180 30 Q200 30 220 66 Q240 58 274 84 Z"/>
      <circle class="a-shade" cx="180" cy="62" r="15"/>
      <circle class="a-stone2" cx="180" cy="62" r="9"/>
      ${col(100)}${col(130)}${col(220)}${col(250)}
      <path class="a-shade" d="M160 180 V132 a20 20 0 0 1 40 0 V180 Z"/>
      <path class="a-red" d="M86 98 H274 V102 H86 Z" opacity=".85"/>
      <circle class="a-stone2" cx="148" cy="120" r="5"/><circle class="a-stone2" cx="212" cy="120" r="5"/>
      <rect class="a-field" y="180" width="360" height="40"/>
      <path class="a-wave" d="M0 194 H360" />`, cls);
  }

  /* Hazaút: repülő a tenger fölött */
  function plane(cls) {
    return wrap(`${sky}${sun(80, 70, 26)}${sea(166)}
      <path class="a-trail" d="M40 150 Q140 70 250 92"/>
      <g transform="translate(272 84) rotate(-8)">
        <path class="a-wall" d="M-40 -3 H28 Q40 -3 40 0 Q40 3 28 3 H-40 Z"/>
        <path class="a-red" d="M-4 0 L-22 22 H-14 L8 2 Z M-4 0 L-22 -22 H-14 L8 -2 Z"/>
        <path class="a-red" d="M-36 0 L-44 -12 H-38 L-30 -2 Z"/>
        <rect class="a-win" x="10" y="-1.5" width="14" height="3" rx="1.5"/>
      </g>
      ${boat(110, 190, .8)}`, cls);
  }

  return { polignano, bari, trulli, ostuni, lecce, plane, days: [bari, polignano, trulli, ostuni, lecce, plane] };
})();
