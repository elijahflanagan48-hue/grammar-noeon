"use strict";
/* Карта правила Participles: «Кухня причастий» на движке noeon-canvas.js. Данные — participles-map-data.js.
   Два стенда. Плита: одно блюдо в двух видах — «готовится» (V-ing) и «готово» (V3). Кастрюля: фраза уваривается, лишние слова (who, is, because, повтор подлежащего)
   испаряются, глагол становится причастием. Сверху полка с пятью формами, ниже — столы с конструкциями. */
const PTM_COL_W = 1260, PTM_GAP = 120, PTM_X0 = 220, PTM_HEAD = 230, PTM_ROW = 116, PTM_RGAP = 90;
const ptmColX = c => PTM_X0 + c * (PTM_COL_W + PTM_GAP);
const PTM_W = ptmColX(4) - PTM_GAP + PTM_X0;
function ptmLayout() {
  const items = [], zones = [], jars = [], boards = [], tickets = [];
  const SY = 290, SB = 2110, half = (PTM_W - 2 * PTM_X0 - 120) / 2;
  const stove = { x: PTM_X0, y: 860, w: half, h: 1190 }, pot = { x: PTM_X0 + half + 120, y: 860, w: half, h: 1190 };
  const jw = (PTM_W - 2 * PTM_X0 - 4 * 50) / 5;
  PTM_JARS.forEach((j, i) => jars.push({ id: 'f' + i, j, name: j[0], x: PTM_X0 + i * (jw + 50), y: 340, w: jw, h: 400 }));
  const tw = (half - 80 - 3 * 24) / 4;
  PTM_DISHES.forEach((d, i) => tickets.push({ id: 'd' + i, label: d[0], x: stove.x + 40 + (i % 4) * (tw + 24), y: stove.y + 940 + Math.floor(i / 4) * 116, w: tw, h: 96 }));
  PTM_POTS.forEach((d, i) => tickets.push({ id: 'p' + i, label: d[0], x: pot.x + 40 + (i % 4) * (tw + 24), y: pot.y + 940 + Math.floor(i / 4) * 116, w: tw, h: 96 }));
  const BY = SB + 80, BH = 430;
  PTM_TRACKS.forEach((t, i) => boards.push({ id: 't' + i, t, x: ptmColX(i), y: BY, w: PTM_COL_W, h: BH }));
  const legend = { x: ptmColX(3), y: BY, w: PTM_COL_W, h: BH };
  let top = BY + BH + 220;
  for (const row of [...new Set(PTM_ZONES.map(z => z.row))].sort((a, b) => a - b)) {
    const list = PTM_ZONES.filter(z => z.row === row).map(d => { const span = d.span || 1, per = span * 2; return { d, span, per, n: Math.ceil(d.chips.length / per) }; });
    const inner = Math.max(...list.map(l => l.n)) * PTM_ROW;
    list.forEach(({ d, span, per, n }) => {
      const x = ptmColX(d.col), w = span * PTM_COL_W + (span - 1) * PTM_GAP, chipW = (w - 60 - (per - 1) * 24) / per, pitch = Math.min(inner / n, PTM_ROW * 1.5);
      const forms = PTM_FORMS[d.key].split(' ').map(t => t.split(':'));
      zones.push({ ...d, id: 'z' + zones.length, x, y: top, w, h: PTM_HEAD + inner + 24 });
      d.chips.forEach((r, i) => {
        const [name, pat, mean, e1, t1, plain, e2, t2, check, note = '', ref = ''] = r;
        items.push({ id: 'c' + items.length, zone: d.key, zoneTitle: d.title, zoneIcon: d.icon, ref: ref || d.ref, target: d.target, trap: d.key === 'traps', form: forms[i][0], scene: forms[i][1] || '', n: i + 1, of: d.chips.length,
          x: x + 30 + (i % per) * (chipW + 24), y: top + PTM_HEAD + Math.floor(i / per) * pitch, w: chipW, h: pitch - 16, name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), plain, check, note });
      });
    });
    top += PTM_HEAD + inner + 24 + PTM_RGAP;
  }
  return { items, zones, jars, boards, tickets, legend, stove, pot, W: PTM_W, H: top + 40, SY, SB, BY, BH };
}
const PTM = ptmLayout();

/* ---------- отрисовка ---------- */
function ptmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function ptmFit(text, max, big) { return text.length > max * 1.25 ? Math.round(big * 0.74) : text.length > max ? Math.round(big * 0.86) : big; }
function ptmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
function ptmLines(text, max) { const lines = ['']; text.split(' ').forEach(w => { if ((lines.at(-1) + ' ' + w).trim().length > max) lines.push(''); lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim(); }); return lines; }
function ptmChip(it) {
  const cy = it.y + it.h / 2, max = Math.floor((it.w - 60) / 13.2);
  return `<g class="ptm-st ptm-chip ptm-z-${it.zone}${it.trap ? ' ptm-trap' : ''}${it.plain ? ' ptm-has-plain' : ''} ptm-has-${[...it.form].join(' ptm-has-')}" data-st="${it.id}" tabindex="-1"><rect class="ptm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="20"/>${it.form === 'id' ? `<path class="ptm-stripe ptm-s-i" d="M${it.x} ${cy}V${it.y + 7}a7 7 0 0 1 14 0V${cy}z"/><path class="ptm-stripe ptm-s-d" d="M${it.x} ${cy}V${it.y + it.h - 7}a7 7 0 0 0 14 0V${cy}z"/>` : `<rect class="ptm-stripe ptm-s-${it.form}" x="${it.x}" y="${it.y}" width="14" height="${it.h}" rx="7"/>`}<g class="ptm-ok" transform="translate(${it.x + it.w - 8} ${it.y + 8})"><circle r="24"/><path d="M-10 0l7 8l14 -16"/></g>
    <text class="ptm-tn" x="${it.x + 34}" y="${cy - 6}" font-size="${ptmFit(it.name, 25, 34)}">${ptmEsc(it.name)}</text><text class="ptm-tp ptm-a" x="${it.x + 34}" y="${cy + 31}">${ptmEsc(ptmClip(it.pat, max))}</text>${it.plain ? `<text class="ptm-tp ptm-b" x="${it.x + 34}" y="${cy + 31}">${ptmEsc(ptmClip(it.plain, max))}</text>` : ''}</g>`;
}
// Стол с клетчатой скатертью: один стол — одна подтема.
function ptmZone(z) {
  const s = z.w / Math.round(z.w / 42), n = Math.round(z.w / s), y = z.y;
  let d = ''; for (let r = 0; r < 2; r++) for (let i = r; i < n; i += 2) d += `M${(z.x + i * s).toFixed(1)} ${y + r * 30}h${s.toFixed(1)}v30h${(-s).toFixed(1)}z`;
  const id = 'ptm-cl-' + z.key;
  return `<g class="ptm-zone ptm-z-${z.key}" data-st="${z.id}"><clipPath id="${id}"><rect x="${z.x}" y="${y}" width="${z.w}" height="${z.h}" rx="36"/></clipPath><rect class="ptm-zr" x="${z.x}" y="${y}" width="${z.w}" height="${z.h}" rx="36"/><g clip-path="url(#${id})"><rect class="ptm-ck1" x="${z.x}" y="${y}" width="${z.w}" height="60"/><path class="ptm-ck2" d="${d}"/></g>
    <g class="ptm-vapour">${[0, 1, 2].map(i => `<path class="ptm-steam" style="animation-delay:${i * -0.8}s" d="M${z.x + 56 + i * 30} ${y + 92}c-14 -18 14 -30 0 -50s14 -30 0 -50"/>`).join('')}</g><text class="ptm-zi" x="${z.x + 34}" y="${y + 178}">${z.icon}</text><text class="ptm-zn" x="${z.x + z.w - 34}" y="${y + 150}" text-anchor="end"></text><text class="ptm-zt${z.title.length > 19 && !(z.span > 1) ? ' ptm-long' : ''}" x="${z.x + 156}" y="${y + 154}" font-size="${z.title.length > 24 && !(z.span > 1) ? 60 : 72}">${ptmEsc(z.title)}</text>
    <text class="ptm-zs" x="${z.x + 158}" y="${y + 198}">${ptmEsc(ptmClip(`${z.sub} · «${z.park}»`, z.span > 1 ? 130 : 66))}</text>${[1, 2, 3].map(i => `<circle class="ptm-lv${i <= z.lv ? ' on' : ''}" cx="${z.x + z.w - 130 + i * 30}" cy="${y + 96}" r="10"/>`).join('')}</g>`;
}
function ptmJar({ id, j, x, y, w, h }) {
  const cx = x + w / 2, big = j[0].length > 15 ? 74 : 92;
  return `<g class="ptm-st ptm-jar ptm-f-${j[8]}" data-st="${id}" tabindex="-1"><rect class="ptm-lid" x="${x + 60}" y="${y}" width="${w - 120}" height="56" rx="16"/><rect class="ptm-glass" x="${x}" y="${y + 48}" width="${w}" height="${h - 48}" rx="54"/><rect class="ptm-label" x="${x + 34}" y="${y + 104}" width="${w - 68}" height="${h - 156}" rx="24"/>
    <text class="ptm-j1" x="${cx}" y="${y + 206}" font-size="${big}" text-anchor="middle">${j[0]}</text><text class="ptm-j2" x="${cx}" y="${y + 262}" text-anchor="middle">${j[1]}</text><text class="ptm-j3" x="${cx}" y="${y + 316}" text-anchor="middle">${j[2]}</text></g>`;
}
/* Рисунки блюд: поле 1200 × 640, стол на высоте 560. hot — готовится, иначе готово. */
const PTM_ART = (() => {
  const steam = (x, y) => [0, 1, 2].map(i => `<path class="ptm-steam" style="animation-delay:${i * -0.8}s" d="M${x + i * 90} ${y}c-30 -40 30 -70 0 -110s30 -70 0 -110"/>`).join('');
  const flame = (x, w) => Array.from({ length: Math.round(w / 60) }, (_, i) => `<path class="ptm-flame" style="animation-delay:${i * -0.17}s" d="M${x + i * 60} 560c-26 -34 6 -48 14 -78c14 28 42 42 20 78z"/>`).join('');
  const pot = (x, w, h, fill) => `<path class="ptm-steel" d="M${x} ${482 - h}h${w}v${h - 46}a46 46 0 0 1 -46 46h${92 - w}a46 46 0 0 1 -46 -46z"/><path class="ptm-handle" d="M${x} ${520 - h}h-70M${x + w} ${520 - h}h70"/><ellipse cx="${x + w / 2}" cy="${482 - h}" rx="${w / 2}" ry="34" fill="${fill}"/>`;
  const bubbles = (x, w, y) => Array.from({ length: 9 }, (_, i) => `<circle class="ptm-bub" style="animation-delay:${i * -0.23}s" cx="${x + 40 + (i * 83) % (w - 80)}" cy="${y}" r="${10 + i % 3 * 6}"/>`).join('');
  const plate = (cx, r) => `<ellipse class="ptm-plate" cx="${cx}" cy="540" rx="${r}" ry="34"/><ellipse class="ptm-plate2" cx="${cx}" cy="532" rx="${r * 0.72}" ry="20"/>`;
  const cook = (x, y, mood, hat = true) => `<path class="ptm-coat" d="M${x - 110} ${y + 330}v-140a90 90 0 0 1 90 -90h40a90 90 0 0 1 90 90v140z"/><circle class="ptm-skin" cx="${x}" cy="${y + 40}" r="74"/>${hat ? `<path class="ptm-hat" d="M${x - 72} ${y + 6}v-46a50 50 0 0 1 20 -92a62 62 0 0 1 104 0a50 50 0 0 1 20 92v46z"/>` : `<path fill="#4a3426" d="M${x - 76} ${y + 34}a76 76 0 0 1 152 0c-30 -34 -110 -40 -152 0z"/><path fill="#1b2a3a" d="M${x - 34} ${y + 116}l34 16l34 -16v36l-34 -16l-34 16z"/>`}
    ${mood === 'bored' ? `<path class="ptm-face" d="M${x - 44} ${y + 34}h30M${x + 14} ${y + 34}h30M${x - 20} ${y + 80}h40"/>` : `<circle cx="${x - 26}" cy="${y + 34}" r="8" fill="#1b2a3a"/><circle cx="${x + 26}" cy="${y + 34}" r="8" fill="#1b2a3a"/><path class="ptm-face" d="${mood === 'oh' ? `M${x - 12} ${y + 78}a12 12 0 1 0 24 0a12 12 0 1 0 -24 0` : `M${x - 26} ${y + 68}q26 26 52 0`}"/>`}`;
  const fries = (cx, y, jump) => Array.from({ length: 11 }, (_, i) => `<rect${jump ? ` class="ptm-jumpy" style="animation-delay:${i * -0.13}s"` : ''} x="${cx - 150 + i * 27}" y="${y - 40 - (i * 37) % 60}" width="22" height="104" rx="6" fill="${i % 2 ? '#f3b61f' : '#f7c948'}" transform="rotate(${(i * 47) % 70 - 35} ${cx - 140 + i * 27} ${y})"/>`).join('');
  const pizza = (cx, cy, r, ry, cut) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${ry}" fill="#d98a3d"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.87}" ry="${ry * 0.85}" fill="#f7c948"/>${[[-.5, -.2], [.1, -.5], [.45, .1], [-.15, .35], [-.6, .3], [.3, .55]].map(([a, b]) => `<ellipse cx="${cx + a * r}" cy="${cy + b * ry}" rx="${r * 0.13}" ry="${ry * 0.14}" fill="#c8321f"/>`).join('')}${cut ? `<path class="ptm-cut" d="M${cx} ${cy}L${cx + r * 1.04} ${cy - ry * 0.5}L${cx + r * 1.04} ${cy + ry * 0.4}z"/>` : ''}`;
  const apple = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="#d9442f" d="M0 -54c30 -34 104 -20 104 50c0 60 -46 112 -76 112c-14 0 -18 -8 -28 -8s-14 8 -28 8c-30 0 -76 -52 -76 -112c0 -70 74 -84 104 -50z"/><path d="M0 -54c0 -30 8 -46 22 -60" stroke="#6b4423" stroke-width="12" fill="none" stroke-linecap="round"/><path fill="#5da34a" d="M20 -84c30 -30 66 -26 84 -14c-22 26 -54 32 -84 14z"/></g>`;
  const toast = (x, y, a, b) => `<path fill="${a}" d="M${x - 130} ${y}v-150a62 62 0 0 1 20 -110h220a62 62 0 0 1 20 110v150z"/><path fill="${b}" d="M${x - 104} ${y - 24}v-134a44 44 0 0 1 14 -76h180a44 44 0 0 1 14 76v134z"/>`;
  const shard = (x, y, r) => `<path class="ptm-plate" d="M${x} ${y}l${60} ${-26}l${34} ${44}l${-70} ${22}z" transform="rotate(${r} ${x} ${y})"/>`;
  return {
    water: hot => hot ? `${flame(400, 420)}${pot(380, 440, 250, '#8fd0f0')}${bubbles(400, 400, 232)}${steam(500, 190)}` : `<path class="ptm-jug" d="M420 230h230l-24 330h-182z"/><path fill="#8fd0f0" d="M428 330h214l-18 222h-178z"/><path class="ptm-handle" d="M644 280c90 0 90 160 -12 160"/><path class="ptm-jug" d="M760 380h130l-14 180h-102z"/><path fill="#8fd0f0" d="M765 440h120l-10 112h-100z"/>`,
    choc: hot => hot ? `${flame(430, 360)}${pot(410, 380, 200, '#5b3219')}${[[470, 262, 8], [560, 246, -14], [660, 258, 20]].map(([x, y, r]) => `<rect class="ptm-sink" x="${x}" y="${y}" width="74" height="46" rx="8" fill="#7a4526" transform="rotate(${r} ${x} ${y})"/>`).join('')}${steam(520, 200)}` : `${plate(600, 270)}<rect x="430" y="400" width="340" height="130" rx="20" fill="#f1d3a2"/><path fill="#5b3219" d="M420 410a30 30 0 0 1 30 -36h300a30 30 0 0 1 30 36v44a18 18 0 0 1 -36 0v-10a18 18 0 0 0 -36 0v40a18 18 0 0 1 -36 0v-34a18 18 0 0 0 -36 0v14a18 18 0 0 1 -36 0v-20a18 18 0 0 0 -36 0v46a18 18 0 0 1 -36 0v-50a18 18 0 0 0 -36 0v24a18 18 0 0 1 -36 0z"/><circle cx="600" cy="356" r="26" fill="#d9442f"/>`,
    chef: hot => hot ? `${cook(330, 210, 'ok')}${flame(620, 300)}<path class="ptm-steel" d="M560 450h440l-46 64h-348z"/><path class="ptm-handle" d="M566 466L430 430"/>${fries(780, 380, true)}${steam(700, 230)}` : `${plate(600, 300)}${fries(600, 460, false)}<circle cx="800" cy="500" r="36" fill="#c8321f"/>`,
    pizza: hot => `${hot ? `<rect class="ptm-oven" x="300" y="120" width="600" height="440" rx="30"/><rect x="350" y="230" width="500" height="280" rx="24" fill="#3a1408"/><rect class="ptm-glow" x="350" y="230" width="500" height="280" rx="24"/>${pizza(600, 410, 200, 46, false)}<path class="ptm-handle" d="M380 180h440"/><circle cx="860" cy="180" r="14" fill="#f3b61f"/>` : `${plate(560, 330)}${pizza(560, 420, 270, 110, true)}${cook(990, 200, 'ok')}`}`,
    apple: hot => `<path fill="#6b4423" d="M150 560V120h70v440z"/><path fill="#5da34a" d="M60 200a130 130 0 0 1 180 -150a150 150 0 0 1 290 40a90 90 0 0 1 -50 150h-330a80 80 0 0 1 -90 -40z"/>${hot ? `<g class="ptm-fall">${apple(640, 300)}</g><path class="ptm-speed" d="M580 150v-90M640 120v-90M700 150v-90"/>` : `${apple(640, 470, 0.9)}<path class="ptm-grass" d="M500 560l14 -40l14 40M760 560l14 -46l14 46M850 560l12 -34l12 34"/>`}`,
    toast: hot => hot ? `${plate(600, 260)}${toast(600, 520, '#7a4526', '#4a2a16')}${[470, 560, 650, 730].map((x, i) => `<path class="ptm-flame" style="animation-delay:${i * -0.2}s" d="M${x - 34} 330c-50 -70 14 -90 24 -160c30 58 84 80 40 160z"/>`).join('')}${steam(520, 170)}` : `${plate(600, 260)}${toast(600, 520, '#2b1c14', '#171009')}`,
    book: hot => hot ? `<path class="ptm-page" d="M600 230c-90 -50 -230 -50 -320 -10v320c90 -36 230 -36 320 10c90 -46 230 -46 320 -10V220c-90 -40 -230 -40 -320 10z"/><path class="ptm-line" d="M600 230v320M340 300h190M340 360h190M340 420h120M670 300h190M670 360h190"/><text class="ptm-zz" x="900" y="170">Zzz…</text>` : `${cook(520, 200, 'bored')}<rect x="680" y="380" width="96" height="160" rx="16" fill="#1b2a3a"/><rect x="690" y="394" width="76" height="122" rx="6" fill="#8fd0f0"/><path d="M620 450l70 0" stroke="#f0c29b" stroke-width="40" stroke-linecap="round"/><text class="ptm-zz" x="640" y="190">…</text>`,
    plate: hot => hot ? `${cook(420, 210, 'oh', false)}<path d="M520 380l110 -60" stroke="#f0c29b" stroke-width="40" stroke-linecap="round"/><g class="ptm-crash">${shard(660, 330, 10)}${shard(760, 260, 70)}${shard(780, 380, -30)}${shard(880, 320, 130)}</g><path class="ptm-speed" d="M700 220l-30 -60M810 210l10 -70M910 250l50 -50"/>` : `${shard(330, 536, 0)}${shard(460, 552, 100)}${shard(560, 530, -20)}${shard(690, 548, 40)}${shard(800, 532, 10)}${shard(900, 552, 160)}`,
  };
})();
function ptmTicket(t) {
  const { x, y, w, h } = t, size = t.label.length > 9 ? 40 : 46;
  return `<g class="ptm-st ptm-ticket ptm-k-${t.id[0]}" data-st="${t.id}" tabindex="-1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/><text x="${x + w / 2}" y="${y + 63}" text-anchor="middle" font-size="${size}">${t.label}</text></g>`;
}
function ptmScene() {
  const { W, SY, SB, stove: s, pot: p } = PTM, tiles = [];
  for (let y = SY + 90; y < SB - 60; y += 110) tiles.push(`M40 ${y}H${W - 40}`);
  for (let x = 150; x < W - 60; x += 110) tiles.push(`M${x} ${SY}V${SB}`);
  const cx = p.x + p.w / 2, py = p.y + 480;
  return `<g class="ptm-scene"><rect class="ptm-wall" x="40" y="${SY}" width="${W - 80}" height="${SB - SY}" rx="56"/><path class="ptm-tiles" d="${tiles.join('')}"/>
    <rect class="ptm-shelf" x="120" y="738" width="${W - 240}" height="40" rx="14"/>${PTM.jars.map(ptmJar).join('')}
    <g><rect class="ptm-stand" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="48"/><text class="ptm-sh" x="${s.x + 50}" y="${s.y + 100}">1. V-ing или V3?</text><text class="ptm-sh2" x="${s.x + 54}" y="${s.y + 156}">Процесс или результат? Нажмите на переключатель</text>
      <rect class="ptm-table" x="${s.x + 40}" y="${s.y + 780}" width="${s.w - 80}" height="44" rx="14"/><g class="ptm-dish" transform="translate(${s.x + 10} ${s.y + 136}) scale(1.15)"></g>
      <text class="ptm-d1" data-dish="phrase" x="${s.x + s.w - 90}" y="${s.y + 420}" text-anchor="end"></text><text class="ptm-d2" data-dish="full" x="${s.x + s.w - 90}" y="${s.y + 484}" text-anchor="end"></text>
      <g class="ptm-st ptm-switch" data-st="switch" tabindex="-1"><rect x="${s.x + s.w - 830}" y="${s.y + 560}" width="740" height="130" rx="65"/><rect class="ptm-knob" x="${s.x + s.w - 818}" y="${s.y + 572}" width="358" height="106" rx="53"/><text x="${s.x + s.w - 639}" y="${s.y + 643}" text-anchor="middle" data-dish="a"></text><text x="${s.x + s.w - 281}" y="${s.y + 643}" text-anchor="middle" data-dish="b"></text></g>
      <text class="ptm-cap" x="${s.x + 44}" y="${s.y + 908}">Выберите блюдо</text></g>
    <g><rect class="ptm-stand" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="48"/><text class="ptm-sh" x="${p.x + 50}" y="${p.y + 100}">2. Сократите фразу</text><text class="ptm-sh2" x="${p.x + 54}" y="${p.y + 156}">Лишние слова испаряются, глагол становится причастием</text>
      <rect class="ptm-table" x="${p.x + 40}" y="${p.y + 780}" width="${p.w - 80}" height="44" rx="14"/>${Array.from({ length: 16 }, (_, i) => `<path class="ptm-flame" style="animation-delay:${i * -0.17}s" d="M${cx - 510 + i * 66} ${p.y + 780}c-26 -34 6 -48 14 -78c14 28 42 42 20 78z"/>`).join('')}
      <path class="ptm-steel" d="M${cx - 620} ${py}h1240v160a70 70 0 0 1 -70 70h-1100a70 70 0 0 1 -70 -70z"/><path class="ptm-handle" d="M${cx - 620} ${py + 60}h-90M${cx + 620} ${py + 60}h90"/><ellipse class="ptm-soup" cx="${cx}" cy="${py}" rx="620" ry="46"/>${[-460, -300, -120, 60, 240, 420].map((d, i) => `<circle class="ptm-bub" style="animation-delay:${i * -0.31}s" cx="${cx + d}" cy="${py}" r="${14 + i % 3 * 7}"/>`).join('')}
      <text class="ptm-pot-t" x="${cx}" y="${py + 146}" text-anchor="middle"></text><g class="ptm-words" transform="translate(${cx} ${p.y + 380})"></g>
      <text class="ptm-cap" x="${p.x + 44}" y="${p.y + 908}">Выберите фразу</text></g>
    ${PTM.tickets.map(ptmTicket).join('')}</g>`;
}
function ptmBoard(b) {
  const [key, icon, title, pat, ex, text] = b.t, x = b.x, y = b.y;
  return `<g class="ptm-st ptm-board ptm-b-${key}" data-st="${b.id}" tabindex="-1"><rect class="ptm-bb" x="${x}" y="${y}" width="${b.w}" height="${b.h}" rx="40"/><text class="ptm-bi" x="${x + 40}" y="${y + 106}">${icon}</text><text class="ptm-bh" x="${x + 172}" y="${y + 100}">${title}</text>
    <text class="ptm-bp" x="${x + 44}" y="${y + 174}">${pat}</text><rect class="ptm-be" x="${x + 40}" y="${y + 204}" width="${b.w - 80}" height="100" rx="26"/><text class="ptm-bx" x="${x + 72}" y="${y + 272}">${ptmEsc(ex)}</text>
    ${ptmLines(text, 60).map((l, i) => `<text class="ptm-bt" x="${x + 44}" y="${y + 356 + i * 42}">${l}</text>`).join('')}</g>`;
}
function ptmLegend() {
  const l = PTM.legend, x = l.x, y = l.y;
  const rows = [['🫙', 'банки на полке — пять форм причастия'], ['▌', 'цвет полоски — форма, как у банок на полке'], ['✓', 'ответили на вопрос в карточке — она отмечена'], ['🎮', 'восемь игр и быстрая тренировка']];
  return `<g class="ptm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="ptm-bi" x="${x + 40}" y="${y + 106}">🗺</text><text class="ptm-bh" x="${x + 172}" y="${y + 100}">Подсказки</text>${rows.map(([i, t], n) => `<text class="ptm-li" x="${x + 70}" y="${y + 188 + n * 62}" text-anchor="middle">${i}</text><text class="ptm-lt" x="${x + 112}" y="${y + 188 + n * 62}">${t}</text>`).join('')}</g>`;
}
function participlesMapSvg() {
  const { W, H, BY, BH } = PTM;
  return `<svg class="ptm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Participles, Кухня причастий">
    <rect class="ptm-floor" x="40" y="${BY - 40}" width="${W - 80}" height="${H - BY}" rx="56"/>
    <g class="ptm-sign"><rect x="40" y="40" width="${W - 80}" height="200" rx="48"/><text class="ptm-fi" x="${PTM_X0}" y="180">🍲</text><text class="ptm-fh" x="${PTM_X0 + 175}" y="174">Кухня причастий</text>
      <text class="ptm-ft" x="${W - 200}" y="130" text-anchor="end">V-ing — делает само или ещё готовится.</text><text class="ptm-ft" x="${W - 200}" y="178" text-anchor="end">V3 — с ним сделали или уже готово.</text></g>
    ${ptmScene()}${PTM.boards.map(ptmBoard).join('')}${ptmLegend()}<text class="ptm-hl" x="${W / 2}" y="${BY + BH + 135}" text-anchor="middle">Все случаи · нажмите на карточку</text>
    ${PTM.zones.map(ptmZone).join('')}${PTM.items.map(ptmChip).join('')}</svg>`;
}
function participlesMapHtml() {
  const modes = `<span class="ptm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['plain', '↔', 'Полная фраза'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-ptm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="ptm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="ptm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: bored, having, with, сделав…" autocomplete="off" spellcheck="false"><span class="nc-results ptm-results" hidden></span></label>`;
  return `<section class="ptm-wrap" id="pt-kitchen" aria-labelledby="ptm-title">
    <div class="ptm-head"><p class="eyebrow">Карта правила</p><h2 id="ptm-title">Кухня причастий</h2><p>Вода кипит — boiling water. Уже вскипятили — boiled water. Переключайте блюда, уваривайте длинные фразы, а ниже на карте найдёте все случаи.</p>
      <div class="ptm-prog" hidden><span class="ptm-prog-t"></span><span class="ptm-prog-b"><i></i></span></div></div>
    ${noeonCanvasShell('ptm-canvas', 'Карта правила «Кухня причастий». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function ptmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function ptmCut(text) { const m = text.match(/\[([^\]]+)\]/), opts = m[1].split('|'); return { s: text.replace(m[0], '___'), o: opts, full: text.replace(m[0], opts[0]) }; }
const ptmGap = s => ptmEsc(s).replace('___', '<span class="ptm-gap">___</span>');
function ptmCheck(text) {
  if (!text) return ''; const { s, o } = ptmCut(text);
  return `<div class="ptm-check"><p class="ptm-ch-h">Проверьте себя</p><p class="ptm-ch-q">${ptmGap(s)}</p><div class="ptm-ch-o">${ptmShuffle(o).map(x => `<button type="button"${x === o[0] ? ' data-ok' : ''}>${ptmEsc(x)}</button>`).join('')}</div></div>`;
}
const ptmMarked = t => ptmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function ptmFlipBlock(short, plain, ru = '') {
  return `<div class="ptm-flipbox"><p class="ptm-fl-b"><span class="ptm-pill ptm-pill-b">полностью</span>${ptmEsc(plain)}</p><p class="ptm-fl-a"><span class="ptm-pill ptm-pill-a">коротко</span>${ptmEsc(short)}</p>${ru ? `<p class="ptm-ru">${ptmEsc(ru)}</p>` : ''}<button type="button" class="ptm-flip" aria-pressed="false">↔ Полная фраза</button></div>`;
}
// Схема карточки: кто действует и когда. Рисуется один раз, кнопка повторяет.
const PTM_SCENES = {
  Ni: 'Делает это само', Nd: 'Это сделали с ним', Ns: 'Само уже это сделало', Np: 'Это делают с ним прямо сейчас', F: '-ing вызывает чувство, -ed его испытывает',
  Ti: 'Два действия идут вместе', Ts: 'Одно сразу за другим', Th: 'Сначала это, потом главное', Tb: 'Сначала это сделали с ним, потом главное', Td: 'Это делают с подлежащим', Tr: 'Первая часть привела к результату',
};
function ptmSceneSvg(kind) {
  if (!PTM_SCENES[kind]) return '';
  const box = (x, w, t, c) => `<g class="ptm-sc-box ptm-s-${c}"><rect x="${x}" y="28" width="${w}" height="40" rx="11"/><text x="${x + w / 2}" y="54" text-anchor="middle">${t}</text></g>`;
  const arrow = (x1, x2, c, n = 1) => `<g class="ptm-sc-go ptm-s-${c}" style="--n:${n}"><path pathLength="1" d="M${x1} 48H${x2 - 5}"/><path class="ptm-sc-tip" d="M${x2 - 13} 39l11 9l-11 9"/></g>`;
  const bar = (x, w, row, t, c, n) => `<g class="ptm-sc-bar ptm-s-${c}" style="--n:${n}"><rect x="${x}" y="${8 + row * 38}" width="${w}" height="30" rx="9"/><text x="${x + w / 2}" y="${28 + row * 38}" text-anchor="middle">${t}</text></g>`;
  const art = {
    Ni: () => box(8, 110, 'кто · что', 'o') + arrow(124, 196, 'i') + box(202, 110, 'V-ing', 'i'),
    Nd: () => box(8, 110, 'V3', 'd') + arrow(124, 196, 'd') + box(202, 110, 'кто · что', 'o'),
    Ns: () => box(8, 110, 'кто · что', 'o') + arrow(124, 196, 'd') + box(202, 110, 'V3 ✓', 'd'),
    Np: () => box(8, 122, 'being + V3', 'p') + arrow(136, 196, 'p') + box(202, 110, 'кто · что', 'o') + '<circle class="ptm-sc-now" cx="166" cy="24" r="6"/>',
    F: () => box(8, 118, 'что · -ing', 'i') + arrow(132, 188, 'i') + box(194, 118, 'кто · -ed', 'd'),
    Ti: () => bar(8, 304, 0, 'V-ing', 'i', 1) + bar(90, 150, 1, 'главное действие', 'o', 1),
    Ts: () => bar(8, 130, 0, 'V-ing', 'i', 1) + bar(142, 170, 1, 'главное действие', 'o', 2),
    Th: () => bar(8, 140, 0, 'раньше', 'h', 1) + bar(156, 156, 1, 'главное действие', 'o', 2),
    Tb: () => bar(8, 140, 0, 'с ним, раньше', 'h', 1) + bar(156, 156, 1, 'главное действие', 'o', 2),
    Td: () => box(8, 110, 'V3', 'd') + arrow(124, 188, 'd') + box(194, 118, 'подлежащее', 'o'),
    Tr: () => bar(8, 150, 0, 'первая часть', 'o', 1) + bar(162, 150, 1, 'V-ing: результат', 'i', 2),
  }[kind]();
  return `<button type="button" class="ptm-scene2" aria-label="${PTM_SCENES[kind]}. Показать ещё раз"><svg viewBox="0 0 320 ${kind[0] === 'T' && kind !== 'Td' ? 84 : 78}" aria-hidden="true">${art}</svg><span>${PTM_SCENES[kind]}</span></button>`;
}
const PTM_FORM_NAME = { i: 'V-ing', d: 'V3', p: 'being + V3', h: 'having + V3', b: 'having been + V3' }, PTM_JAR_FORM = ['i', 'p', 'd', 'h', 'b'];
const ptmReady = () => typeof GRAMMAR_SECTIONS !== 'undefined' && GRAMMAR_SECTIONS.participles && !GRAMMAR_SECTIONS.participles.soon;
const ptmLinks = (target, ref) => `${ptmReady() ? `<a class="button primary ptm-practice" href="#practice/participles/${target}">Практика →</a>` : ''}<a class="ptm-rule" href="#theory/participles/${ref}" data-ptm-rule="${ref}">Подробно в правиле →</a>`;
function ptmPanelHtml(id) {
  if (id[0] === 't') {
    const [key, icon, title, pat, , text, ref, pairs] = PTM_TRACKS[+id.slice(1)];
    return `<header><span class="ptm-badge ptm-b-${key}">${icon} Как выбрать форму</span><h3>${title}</h3><p class="ptm-pat">${pat}</p><p class="ptm-mean">${text}</p></header>
      <ol class="ptm-pairs">${pairs.map(p => `<li><p class="ptm-was">${ptmMarked(p[0])}</p><p class="ptm-now">${ptmMarked(p[1])}</p></li>`).join('')}</ol><a class="ptm-rule" href="#theory/participles/${ref}" data-ptm-rule="${ref}">Подробно в правиле →</a>`;
  }
  if (id[0] === 'f') {
    const [form, pat, mean, ex, ru, full, check, ref, k] = PTM_JARS[+id.slice(1)];
    const f = PTM_JAR_FORM[+id.slice(1)], n = PTM.items.filter(i => i.form.includes(f)).length;
    return `<header><span class="ptm-badge ptm-f-${k}">🫙 Пять форм</span><h3>${form}</h3><p class="ptm-pat">${pat}</p><p class="ptm-mean">${mean}</p></header>${ptmFlipBlock(ex, full, ru)}<button type="button" class="ptm-find ptm-f-${k}" data-form="${f}">Показать на карте: ${n}</button>${ptmCheck(check)}<a class="ptm-rule" href="#theory/participles/${ref}" data-ptm-rule="${ref}">Подробно в правиле →</a>`;
  }
  const it = PTM.items[+id.slice(1)];
  const note = it.note ? `<p class="ptm-note">${ptmEsc(it.note)}</p>` : '';
  const exs = it.trap ? `<ul class="ptm-exs"><li class="ptm-bad"><span class="ptm-ex">${ptmEsc(it.ex[0][0])}</span></li><li class="ptm-good"><span class="ptm-ex">${ptmEsc(it.ex[1][0])}</span></li></ul>`
    : `${it.plain ? ptmFlipBlock(it.ex[0][0], it.plain, it.ex[0][1]) : ''}<ul class="ptm-exs">${it.ex.slice(it.plain ? 1 : 0).map(([e, r]) => `<li><span class="ptm-ex">${ptmEsc(e)}</span><span class="ptm-ru">${ptmEsc(r)}</span></li>`).join('')}</ul>`;
  return `<header><span class="ptm-badge ptm-z-${it.zone}">${it.zoneIcon} ${ptmEsc(it.zoneTitle)}</span><h3>${ptmEsc(it.name)}</h3><p class="ptm-pat">${it.trap ? '✓ ' : ''}${ptmEsc(it.pat)}</p><p class="ptm-mean">${ptmEsc(it.mean)}</p></header>
    ${ptmSceneSvg(it.scene)}${exs}${note}${ptmCheck(it.check)}${ptmLinks(it.target, it.ref)}
    <nav class="ptm-nav" aria-label="Соседние случаи"><button type="button" data-near="-1" aria-label="Предыдущий случай"${it.n === 1 ? ' disabled' : ''}>←</button><span>${it.n} из ${it.of}</span><button type="button" data-near="1" aria-label="Следующий случай"${it.n === it.of ? ' disabled' : ''}>→</button></nav>`;
}

/* ---------- кастрюля: слова фразы на каждом шаге ---------- */
// Возвращает слова после n шагов: [{ i, t, role, gone, now }]; gone — испарилось на этом шаге, now — изменилось на этом шаге.
function ptmStage(pot, n) {
  const [, words, steps] = pot;
  return words.map(([t, role = '', to], i) => {
    const at = role ? steps.findIndex(s => s[0].includes(role)) + 1 : 0, evap = 'xsb'.includes(role) && role, done = at && n >= at;
    return { i, role, t: done && !evap ? to : t, out: !!(evap && done), now: at === n && n > 0 };
  });
}
const ptmFinal = pot => ptmStage(pot, pot[2].length).filter(w => !w.out).map(w => w.t).join(' ');

/* ---------- запуск ---------- */
let participlesMapAbort = null;
function initialiseParticiplesMap(root) {
  const box = root.querySelector('#ptm-canvas'); if (!box) return;
  participlesMapAbort?.abort(); participlesMapAbort = new AbortController(); const signal = participlesMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) participlesMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = participlesMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${PTM.W} ${PTM.H}"><rect class="ptm-mini ptm-mini-wall" x="40" y="${PTM.SY}" width="${PTM.W - 80}" height="${PTM.SB - PTM.SY}" rx="60"/>${PTM.zones.map(z => `<rect class="ptm-mini ptm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const add = (tag, cls) => { const e = document.createElement(tag); e.className = cls; box.append(e); return e; };
  const panel = add('aside', 'nc-panel ptm-panel'); panel.hidden = true; panel.setAttribute('aria-live', 'polite');
  const game = add('div', 'nc-ui ptm-game'); game.hidden = true;
  const guide = add('div', 'nc-ui ptm-guide'); guide.setAttribute('role', 'region'); guide.setAttribute('aria-label', 'Пример');
  guide.innerHTML = `<div class="ptm-gd-top"><button type="button" data-gd="dish">1. V-ing или V3?</button><button type="button" data-gd="pot">2. Сократите фразу</button><button type="button" class="ptm-gd-x" aria-label="Скрыть пояснение">✕</button></div><div class="ptm-gd-body"></div>`;
  const body = guide.querySelector('.ptm-gd-body'), svg = world.querySelector('svg'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const game$ = { on: false, kind: null, answered: false, decks: {} };
  const st = { tab: 'dish', dish: 0, done: false, pot: 0, step: 0 };
  let api = null, guideOff = false, autoT = 0, now = '';
  signal.addEventListener('abort', () => clearTimeout(autoT));
  const mobile = () => box.clientWidth < 700;
  const showGuide = on => { const v = on && !guideOff && !game$.on && panel.hidden; guide.hidden = !v; box.classList.toggle('ptm-guided', v); };

  /* плита */
  const drawDish = () => {
    const d = PTM_DISHES[st.dish], [phrase, full, en, ru] = d[st.done ? 3 : 2];
    const g = svg.querySelector('.ptm-dish'); g.innerHTML = PTM_ART[d[1]](!st.done);
    const p = svg.querySelector('[data-dish="phrase"]'); p.textContent = phrase; p.setAttribute('font-size', phrase.length > 20 ? 76 : 104); p.setAttribute('class', 'ptm-d1 ' + (st.done ? 'ptm-t-d' : 'ptm-t-i'));
    svg.querySelector('[data-dish="full"]').textContent = '= ' + full; svg.querySelector('.ptm-switch').classList.toggle('is-done', st.done); svg.querySelector('[data-dish="a"]').textContent = d[5][0]; svg.querySelector('[data-dish="b"]').textContent = d[5][1];
    svg.querySelectorAll('.ptm-k-d').forEach((t, i) => t.classList.toggle('is-on', i === st.dish));
    if (st.tab !== 'dish') return;
    body.innerHTML = `<div class="ptm-seg" role="group" aria-label="Что происходит"><button type="button" data-done="0" aria-pressed="${!st.done}">${d[5][0]}</button><button type="button" data-done="1" aria-pressed="${st.done}">${d[5][1]}</button></div>
      <p class="ptm-gd-p ${st.done ? 'ptm-t-d' : 'ptm-t-i'}" lang="en">${ptmEsc(phrase)}</p><p class="ptm-gd-f" lang="en">= ${ptmEsc(full)}</p><p class="ptm-gd-e"><span lang="en">${ptmEsc(en)}</span> <small>${ptmEsc(ru)}</small></p><p class="ptm-gd-t" aria-live="polite">${ptmEsc(d[4])}</p>
      <div class="ptm-gd-b"><button type="button" class="ptm-gd-main" data-act="next-dish">Другое блюдо →</button><button type="button" data-act="all">Все случаи ↓</button></div>`;
  };
  /* кастрюля */
  const words = svg.querySelector('.ptm-words');
  const width = t => Math.round(t.length * 27 + 56);
  const place = (list, first) => {
    if (first) words.innerHTML = list.map(w => `<g class="ptm-w ptm-r-${w.role || 'o'}"><rect y="-52" height="96" rx="22"/><text y="18" text-anchor="middle"></text></g>`).join('');
    const live = list.filter(w => !w.out), rows = [[]]; let sum = 0;
    live.forEach(w => { const wd = width(w.t); if (sum + wd > PTM.pot.w - 260 && rows.at(-1).length) { rows.push([]); sum = 0; } rows.at(-1).push(w); sum += wd + 14; });
    rows.forEach((r, n) => { let x = -(r.reduce((a, w) => a + width(w.t) + 14, -14)) / 2; r.forEach(w => { const wd = width(w.t); w.x = x + wd / 2; w.y = (n - (rows.length - 1)) * 116; x += wd + 14; }); });
    list.forEach(w => { const g = words.children[w.i], wd = width(w.t); if (w.out) { g.classList.add('is-out'); return; }
      g.classList.remove('is-out'); g.classList.toggle('is-new', w.role === 'v' && st.step === PTM_POTS[st.pot][2].length); g.style.transform = `translate(${w.x}px,${w.y}px)`;
      const r = g.firstElementChild; r.setAttribute('x', -wd / 2); r.setAttribute('width', wd); g.lastElementChild.textContent = w.t; });
  };
  const drawPot = (first = false) => {
    const pot = PTM_POTS[st.pot], [, , steps, form] = pot, list = ptmStage(pot, st.step), end = st.step === steps.length;
    place(list, first); svg.querySelector('.ptm-pot-t').textContent = end ? form : '';
    svg.querySelectorAll('.ptm-k-p').forEach((t, i) => t.classList.toggle('is-on', i === st.pot));
    if (st.tab !== 'pot') return;
    const was = {}; body.querySelectorAll('[data-w]').forEach(x => { was[x.dataset.w] = x.getBoundingClientRect(); });
    body.innerHTML = `<p class="ptm-gd-s" lang="en">${list.filter(w => !w.out || w.now && !still).map(w => `<span data-w="${w.i}" class="ptm-r-${w.role || 'o'}${w.out ? ' is-out' : ''}${w.role === 'v' && end ? ' is-new' : ''}">${ptmEsc(w.t)}</span>`).join('')}</p>
      <p class="ptm-gd-t" aria-live="polite">${st.step ? `<b>${st.step}.</b> ${ptmEsc(steps[st.step - 1][1])}` : 'Полная фраза. Уберём лишнее по шагам.'}</p>
      <div class="ptm-gd-b">${end ? `<button type="button" class="ptm-gd-main" data-act="next-pot">Другая фраза →</button><button type="button" data-act="again">↻ Ещё раз</button>` : `<button type="button" class="ptm-gd-main" data-act="step">Шаг ${st.step + 1} из ${steps.length} →</button>`}<button type="button" data-act="all">Все случаи ↓</button></div>`;
    const goneEls = body.querySelectorAll('.is-out');
    if (goneEls.length) { goneEls.forEach(x => x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px) scale(.9)' }], { duration: 650, fill: 'forwards' })); setTimeout(() => {
      if (signal.aborted) return; const a = {}; const line = body.querySelector('.ptm-gd-s'); if (!line || ![...goneEls].some(x => x.isConnected)) return; line.querySelectorAll('[data-w]').forEach(x => { a[x.dataset.w] = x.getBoundingClientRect(); });
      goneEls.forEach(x => x.remove()); line.querySelectorAll('[data-w]').forEach(x => { const b = x.getBoundingClientRect(), o = a[x.dataset.w]; x.animate([{ transform: `translate(${o.left - b.left}px,${o.top - b.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }); }, 640); }
  };
  const tab = t => { st.tab = t; guide.querySelectorAll('[data-gd]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.gd === t))); if (t === 'dish') drawDish(); else drawPot(!words.children.length); };
  // Вид на стенд: на компьютере — весь, на телефоне — рисунок; снизу место занимает пояснение.
  const standView = t => {
    const side = !guide.hidden && guide.offsetTop < 100 && guide.offsetWidth < box.clientWidth / 2, bw = box.clientWidth - (side ? guide.offsetWidth + 16 : 0), bh = box.clientHeight, m = mobile(), s = PTM[t === 'dish' ? 'stove' : 'pot'], gh = guide.hidden || side ? 0 : guide.offsetHeight + 14, room = Math.max(120, bh - 66 - gh);
    const r = m ? (t === 'dish' ? { x: s.x + 60, y: s.y + 190, w: 1200, h: 640 } : { x: s.x + 440, y: s.y + 190, w: s.w - 880, h: 640 }) : { x: s.x - 20, y: s.y, w: s.w + 40, h: side ? s.h + 20 : 850 };
    const k = Math.min(bw / r.w, room / r.h, 0.62) * 0.98;
    return [bw / 2 - (r.x + r.w / 2) * k, 62 + Math.max(0, (room - r.h * k) / 2) - r.y * k, k];
  };
  const goStand = (ms = 450) => { const [x, y, k] = standView(st.tab); api.animateTo(x, y, k, ms); };
  const openStand = t => { close(); guideOff = false; tab(t); showGuide(true); goStand(); };

  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id[0] === 'f' ? PTM.jars[+id.slice(1)] : id[0] === 't' ? PTM.boards[+id.slice(1)] : id[0] === 'z' ? PTM.zones[+id.slice(1)] : PTM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('ptm-jump'); void el.getBBox(); el.classList.add('ptm-jump'); };
  const off = () => svg.querySelectorAll('.ptm-st.is-on:not(.ptm-ticket),.ptm-zone.is-live').forEach(n => n.classList.remove('is-on', 'is-live'));
  /* что уже проверено: ответ на вопрос в карточке */
  const done = new Set(); try { JSON.parse(localStorage.getItem('ptm-done') || '[]').forEach(n => done.add(n)); } catch {}
  const zoneEl = key => svg.querySelector('.ptm-zone.ptm-z-' + key);
  const drawDone = () => {
    PTM.items.forEach(it => svg.querySelector(`[data-st="${it.id}"]`).classList.toggle('is-ok', done.has(it.name)));
    PTM.zones.forEach(z => { const l = PTM.items.filter(i => i.zone === z.key), n = l.filter(i => done.has(i.name)).length, el = zoneEl(z.key); el.querySelector('.ptm-zn').textContent = n ? `${n}/${l.length}` : ''; el.classList.toggle('is-full', n === l.length); });
    const n = PTM.items.filter(i => done.has(i.name)).length, bar = root.querySelector('.ptm-prog'); if (!bar) return;
    bar.hidden = !n; bar.querySelector('.ptm-prog-t').textContent = `Проверено ${n} из ${PTM.items.length}`; bar.querySelector('i').style.width = n / PTM.items.length * 100 + '%';
  };
  const learnt = id => { const it = PTM.items[+id.slice(1)]; if (id[0] !== 'c' || done.has(it.name)) return; done.add(it.name); try { localStorage.setItem('ptm-done', JSON.stringify([...done])); } catch {} drawDone();
    if (PTM.items.every(i => i.zone !== it.zone || done.has(i.name))) api.say(`Группа «${it.zoneTitle}» пройдена целиком`, 2600); };
  /* одна форма по всей карте */
  const pill = add('div', 'nc-ui ptm-only'); pill.hidden = true; let only = '';
  const showOnly = f => { only = f; ['i', 'd', 'p', 'h', 'b'].forEach(x => box.classList.toggle('ptm-only-' + x, x === f)); pill.hidden = !f; if (!f) return;
    close(); pill.innerHTML = `<b class="ptm-s-${f}">${PTM_FORM_NAME[f]}</b><span>карточек: ${PTM.items.filter(i => i.form.includes(f)).length}</span><button type="button" aria-label="Показать все формы">✕</button>`; const k = mobile() ? (box.clientWidth - 16) / PTM.W : Math.min(box.clientWidth / (PTM.W - 40), 0.24), z = PTM.zones[0]; guide.hidden = true; box.classList.remove('ptm-guided'); api.animateTo((box.clientWidth - PTM.W * k) / 2, 118 - z.y * k, k, 600); };
  pill.addEventListener('click', e => { if (e.target.closest('button')) showOnly(''); }, { signal });
  const open = (id, fly = true) => {
    clearTimeout(autoT); off(); const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el); now = id; if (id[0] === 'c') zoneEl(PTM.items[+id.slice(1)].zone).classList.add('is-live');
    panel.innerHTML = `<button type="button" class="ptm-close" aria-label="Закрыть">✕</button>${ptmPanelHtml(id)}`; panel.hidden = false; panel.scrollTop = 0; showGuide(false);
    if (box.classList.contains('ptm-mode-plain')) panel.querySelectorAll('.ptm-flip').forEach(f => f.click());
    if (fly) { const it = obj(id); api.focus(it, panelSpace()); }
  };
  const inScene = () => { if (api) showGuide((box.clientHeight / 2 - api.v.y) / api.v.k < PTM.SB + 60); };
  function close() { const was = !panel.hidden; panel.hidden = true; off(); if (was) api?.back(); inScene(); }
  let settleT = 0; const settle = () => { clearTimeout(settleT); settleT = setTimeout(() => { if (!signal.aborted) inScene(); }, 350); };
  box.addEventListener('pointerdown', () => clearTimeout(autoT), { signal, capture: true });
  box.addEventListener('pointerup', settle, { signal }); box.addEventListener('wheel', settle, { signal, passive: true });
  const toZones = () => { guide.hidden = true; box.classList.remove('ptm-guided'); const m = mobile(), a = PTM.zones[0], k = m ? (box.clientWidth - 16) / (a.w + 40) : box.clientWidth / (PTM.W - 40), y = a.y - 190; api.animateTo(m ? 8 - (a.x - 20) * k : (box.clientWidth - PTM.W * k) / 2, 64 - y * k, k, 600); };
  const act = {
    'next-dish': () => { st.dish = (st.dish + 1) % PTM_DISHES.length; st.done = false; drawDish(); },
    'next-pot': () => { st.pot = (st.pot + 1) % PTM_POTS.length; st.step = 0; drawPot(true); },
    again: () => { st.step = 0; drawPot(true); }, step: () => { st.step++; drawPot(); }, all: toZones,
  };
  guide.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('ptm-gd-x')) { guideOff = true; showGuide(false); return; }
    if (b.dataset.gd) { openStand(b.dataset.gd); return; }
    if (b.dataset.done) { st.done = b.dataset.done === '1'; drawDish(); return; }
    act[b.dataset.act]?.();
  }, { signal });
  let lodT = 0, lodT0 = 0;
  tab('dish'); drawPot(true); drawDone();
  api = initialiseNoeonCanvas(box, {
    W: PTM.W, H: PTM.H, signal, minK: 0.05, maxK: 1.6,
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { box.classList.toggle('lod-low', k < 0.22); box.classList.toggle('lod-tiny', k < 0.12); }, lodT0 ? 220 : 0); lodT0 = 1; },
    onTap: e => {
      const s = e.target?.closest?.('[data-st]');
      if (!s) { if (!panel.hidden) close(); return; }
      const id = s.dataset.st; if (id[0] === 'z') { if (game$.on) return; close(); const z = obj(id), m = mobile(), k = Math.min((box.clientWidth - 16) / (z.w + 40), (box.clientHeight - 90) / (z.h + 20), 0.4); if (k > api.v.k * 1.05) api.flyTo(z.x + z.w / 2, z.y + z.h / 2 - 30 / k, k); return; }
      if (game$.on) { if (/^[cft]/.test(id) && (!game$.kind || game$.answered)) open(id); return; }
      if (id === 'switch') { st.done = !st.done; openStand('dish'); }
      else if (id[0] === 'd') { st.dish = +id.slice(1); st.done = false; openStand('dish'); }
      else if (id[0] === 'p') { st.pot = +id.slice(1); st.step = 0; words.innerHTML = ''; openStand('pot'); }
      else open(id);
    },
    start: ({ v, apply }) => { showGuide(true); [v.x, v.y, v.k] = standView('dish'); apply(); },
  });
  // Один раз сами показываем, как «готовится» превращается в «готово».
  if (!still) { const seen = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { seen.disconnect(); autoT = setTimeout(() => { if (!signal.aborted && box.isConnected && st.tab === 'dish' && !st.done && !game$.on && panel.hidden) { st.done = true; drawDish(); } }, 3200); } }, { threshold: 0.9 }); seen.observe(guide); signal.addEventListener('abort', () => seen.disconnect()); }

  panel.addEventListener('click', e => {
    if (e.target.closest('.ptm-close')) { close(); return; }
    const near = e.target.closest('[data-near]'); if (near) { open('c' + (+now.slice(1) + +near.dataset.near)); return; }
    const find = e.target.closest('[data-form]'); if (find) { showOnly(find.dataset.form); return; }
    const sc = e.target.closest('.ptm-scene2'); if (sc) { const g = sc.querySelector('svg'); g.replaceWith(g.cloneNode(true)); return; }
    const flip = e.target.closest('.ptm-flip');
    if (flip) { const on = flip.getAttribute('aria-pressed') !== 'true'; flip.setAttribute('aria-pressed', String(on)); flip.closest('.ptm-flipbox').classList.toggle('is-plain', on); flip.textContent = on ? '↔ Короткая фраза' : '↔ Полная фраза'; return; }
    const opt = e.target.closest('.ptm-ch-o button');
    if (opt) { const c = opt.closest('.ptm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad'); if (ok) learnt(now);
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.ptm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-ptm-rule]');
    if (rule && typeof revealParticiplesAnchor === 'function') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); revealParticiplesAnchor(document.querySelector('.theory-content'), rule.dataset.ptmRule); return; }
    if (e.target.closest('.ptm-practice') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  // поиск
  const input = box.querySelector('.ptm-search input'), results = box.querySelector('.ptm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»“”✗✓…—,.]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...PTM.jars.map(({ id, j }) => ({ id, name: j[0], sub: 'Пять форм · ' + j[1], words: j.slice(0, 6) })), ...PTM.boards.map(b => ({ id: b.id, name: b.t[2], sub: 'Как выбрать · ' + b.t[3], words: b.t.slice(2, 6) })),
    ...PTM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, it.plain, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${ptmEsc(h.name)}</b><small>${ptmEsc(h.sub)}</small></button>`).join('') : '<span class="ptm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); if (game$.on) setMode('all'); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const said = s => `<span class="ptm-g-s" lang="en">${s}</span>`;
  const gapGame = (title, icon, about, pool) => ({ title, icon, about, pool: () => pool, ask: l => { const [t, why] = l.split('::'), { s, o, full } = ptmCut(t); return { q: said(ptmGap(s)), opts: ptmShuffle(o), right: o[0], full, why }; } });
  const repairPool = () => [
    ...PTM.items.filter(it => it.trap).map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean })),
    ...(window.NoeonGamesData?.participles?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why }; }).filter(Boolean)];
  const checks = [...PTM.jars.map(({ id, j }) => ({ id, check: j[6], why: `${j[0]} — ${j[2]}.` })), ...PTM.items.filter(it => it.check).map(it => ({ id: it.id, check: it.check, why: it.mean }))];
  const GAMES = {
    pick: gapGame('V-ing или V3?', '🍳', 'boiling или boiled, boring или bored', PTM_PICK),
    who: { title: 'Чьё это действие?', icon: '🔎', about: 'кто бежал, сидел, читал — и где ошибка', pool: () => PTM_WHO, ask: w => ({ q: `${said(ptmEsc(w[0]))}<b class="ptm-g-ask">${ptmEsc(w[1])}</b>`, opts: [...ptmShuffle(w[2].filter(x => x !== PTM_WRONG)), PTM_WRONG], right: w[2][0], full: '', src: w[0], why: w[3], tall: true }) },
    short: { title: 'Сократи фразу', icon: '🍲', about: 'соберите короткий вариант, одно слово лишнее', pool: () => PTM_SHORT, ask: w => ({ build: true, q: `<small>Скажите короче:</small>${said(ptmEsc(w[0]))}`, words: w[1].split('|'), extra: w[2], full: w[1].replaceAll('|', ' '), why: w[3] }) },
    form: gapGame('Какая форма?', '🫙', 'doing, done, being done, having done', PTM_FORM),
    end: { title: 'Закончи фразу', icon: '🧩', about: 'выберите продолжение с правильным подлежащим', pool: () => PTM_END, ask: w => ({ q: said(ptmEsc(w[0]) + ' …'), opts: ptmShuffle(w[1]), right: w[1][0], full: `${w[0]} ${w[1][0]}`, why: w[2], tall: true }) },
    ru: { title: 'Как это по-английски?', icon: '🇬🇧', about: 'сделав, строящийся, с закрытыми глазами', pool: () => PTM_RU, ask: w => ({ q: `<span class="ptm-g-s">${ptmEsc(w[0])}</span>`, opts: ptmShuffle(w[1]), right: w[1][0], full: '', src: w[1][0], why: w[2], tall: true }) },
    repair: { title: 'Верно или ошибка?', icon: '🔥', about: 'проверьте предложение', pool: repairPool, ask: it => { const bad = Math.random() < 0.5; return { q: said(ptmEsc(bad ? it.bad : it.good)), opts: ['✅ Верно', '❌ Ошибка'], right: bad ? '❌ Ошибка' : '✅ Верно', full: it.good, why: it.why }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вопросы по всей карте', pool: () => checks, ask: it => { const { s, o, full } = ptmCut(it.check); return { q: said(ptmGap(s)), opts: ptmShuffle(o), right: o[0], full, why: it.why, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('ptm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('ptm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.participles);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['participles'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; game.scrollTop = 0; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="ptm-g-h">Игры</p><div class="ptm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="ptm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="ptm-g-end">Выйти из игр</button>`; game.scrollTop = 0; };
  const drawBuild = () => { const q = game$.q;
    game.querySelector('.ptm-b-line').innerHTML = q.line.map(n => `<button type="button" data-out="${n}">${ptmEsc(q.tiles[n])}</button>`).join('') || '<span>Нажимайте на слова по порядку</span>';
    game.querySelector('.ptm-b-pool').innerHTML = q.tiles.map((t, n) => `<button type="button" data-in="${n}"${q.line.includes(n) ? ' disabled' : ''}>${ptmEsc(t)}</button>`).join('');
    game.querySelector('.ptm-b-go').disabled = q.line.length < 2; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    const head = `<div class="ptm-g-top"><p class="ptm-g-h">${G.icon} ${G.title}</p><p class="ptm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="ptm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="ptm-g-q">${q.q}</p>`;
    if (q.build) { q.tiles = ptmShuffle([...q.words, q.extra]); q.line = []; game.innerHTML = `${head}<div class="ptm-b-line" aria-live="polite" lang="en"></div><div class="ptm-b-pool" lang="en"></div><button type="button" class="ptm-b-go">Проверить</button>`; drawBuild(); }
    else game.innerHTML = `${head}<div class="ptm-g-o${q.tall ? ' ptm-g-tall' : ''}">${q.opts.map(o => `<button type="button" data-g="${ptmEsc(o)}">${ptmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('ptm-shake', 'ptm-pop'); game.scrollTop = 0; };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok >= 5 && ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Шеф доволен!' : ok >= 7 ? 'Почти идеально.' : ok >= 5 ? 'Неплохо, но нужен ещё подход.' : 'Загляните в правило и попробуйте ещё раз.';
    game.innerHTML = `<div class="ptm-podium"><p class="ptm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '👩‍🍳' : ok >= 5 ? '🍲' : '📖'}</p><p class="ptm-score"><b>${ok}</b> из ${game$.log.length}</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="ptm-miss">${r.full ? `<b lang="en">${ptmEsc(r.full)}</b> ` : ''}${ptmEsc(r.why)}</p>`).join('')}</div><div class="ptm-g-o"><button type="button" class="ptm-g-again">Ещё раз</button><button type="button" class="ptm-g-menu-b">Другая игра</button></div>`; game.scrollTop = 0; };
  // Задания не повторяются, пока не пройден весь набор.
  const deal = k => { const pool = GAMES[k].pool(), out = []; while (out.length < Math.min(10, pool.length)) { let d = game$.decks[k]; if (!d?.length) d = game$.decks[k] = ptmShuffle(pool.map((_, i) => i)); const i = d.pop(); if (!out.includes(i)) out.push(i); } return out.map(i => pool[i]); };
  const startGame = k => { game$.kind = k; game$.list = deal(k); game$.i = 0; game$.log = []; close(); ask(); };
  const verdict = (ok, q) => { game$.answered = true; game$.log.push({ ok, full: q.full || q.src, why: q.why }); game.classList.add(ok ? 'ptm-pop' : 'ptm-shake'); if (!ok) try { navigator.vibrate?.(30); } catch {}
    game.insertAdjacentHTML('beforeend', `<div class="ptm-g-r ${ok ? 'ok' : 'bad'}"><b>${ok ? '✓ Верно' : '✗ Нет'}</b>${q.full ? `<p lang="en">${ptmEsc(q.full)}</p>` : ''}<p>${ptmEsc(q.why)}</p></div><button type="button" class="ptm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`); if (ok && q.open) learnt(q.open); if (q.open && !mobile()) open(q.open); game.scrollTop = game.scrollHeight; };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.ptm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.ptm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.ptm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.ptm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    if (!game$.kind || game$.answered) return; const q = game$.q;
    if (q.build) {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]');
      if (i) { q.line.push(+i.dataset.in); drawBuild(); } else if (o) { q.line = q.line.filter(n => n !== +o.dataset.out); drawBuild(); }
      else if (e.target.closest('.ptm-b-go')) { const ok = q.line.map(n => q.tiles[n]).join('|') === q.words.join('|'); game.querySelectorAll('.ptm-b-line button').forEach(b => { b.disabled = true; }); game.querySelector('.ptm-b-line').classList.add(ok ? 'ok' : 'bad'); game.querySelector('.ptm-b-pool').remove(); game.querySelector('.ptm-b-go').remove(); verdict(ok, q); }
      return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    const ok = b.dataset.g === q.right; if (!ok) b.classList.add('wrong'); verdict(ok, q);
  }, { signal });
  function setMode(m) {
    if (only) showOnly('');
    clearTimeout(autoT); box.querySelectorAll('[data-ptm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ptmMode === m)));
    box.classList.toggle('ptm-mode-plain', m === 'plain'); if (m === 'plain') { close(); api.say('На карточках — та же мысль полной фразой', 2400); if ((box.clientHeight / 2 - api.v.y) / api.v.k < PTM.SB) toZones(); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('ptm-mode-game', game$.on);
    if (game$.on) { showGuide(false); menu(); } else { game$.kind = null; game$.answered = false; if (m !== 'plain') inScene(); }
  }
  box.addEventListener('click', e => { const m = e.target.closest('[data-ptm-mode]'); if (m) setMode(m.dataset.ptmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
