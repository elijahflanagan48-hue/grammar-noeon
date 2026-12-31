"use strict";
/* Карта правила Say · Tell · Speak · Talk: «Городская площадь» на движке noeon-canvas.js. Данные — speaking-map-data.js.
   Наверху площадь: новость обходит четыре места, в каждом звучит свой глагол. Ниже табло «Что стоит после глагола»:
   лампа горит у глаголов, с которыми так говорят. Под площадью улицы четырёх глаголов, затем общие темы. */
const SPM_VERBS = ['say', 'tell', 'speak', 'talk'], SPM_PLACES = [['Киоск', 'важны слова'], ['Справочная', 'важен слушатель'], ['Сцена', 'голос, речь, язык'], ['Кафе', 'беседа, двое и больше']];
const SPM_COL_W = 1260, SPM_GAP = 120, SPM_X0 = 220, SPM_HEAD = 220, SPM_ROW = 116, SPM_RGAP = 90, SPM_COMMON = 5;
const spmColX = c => SPM_X0 + c * (SPM_COL_W + SPM_GAP);
const SPM_W = spmColX(4) - SPM_GAP + SPM_X0;
function spmLayout() {
  const items = [], zones = [], cells = [], tickets = [], streets = [];
  const SY = 300, MY = 700, MH = 430, LH = 330, LW = 1010, GY = MY + MH + LH + 220, SB = GY + 400;
  const stops = [0, 1, 2, 3, 4].map(i => 700 + i * 1110);
  const tw = (SPM_W - 2 * SPM_X0 - 7 * 26) / 8;
  SPM_NEWS.forEach((r, i) => tickets.push({ id: 'r' + i, label: r[0], x: SPM_X0 + i * (tw + 26), y: GY + 210, w: tw, h: 130 }));
  // табло
  const BY = SB + 80, BW = 3 * SPM_COL_W + 2 * SPM_GAP, cw = (BW - 80 - 60) / 3, BH = 1530;
  SPM_BOARD.forEach((s, i) => { const [name, hint, verbs, note, check, target, ref] = s, col = Math.floor(i / 7), r = i % 7;
    cells.push({ id: 'f' + i, name, hint, verbs, note, check, target, ref, x: spmColX(0) + 40 + col * (cw + 30), y: BY + 260 + r * 176, w: cw, h: 152 }); });
  const legend = { x: spmColX(3), y: BY, w: SPM_COL_W, h: BH };
  let top = BY + BH + 230;
  SPM_VERBS.forEach((v, c) => streets.push({ v, x: spmColX(c), y: top, w: SPM_COL_W, h: 150 })); top += 230;
  for (const row of [...new Set(SPM_ZONES.map(z => z.row))].sort((a, b) => a - b)) {
    if (row === SPM_COMMON) { streets.push({ v: '', x: spmColX(0), y: top + 20, w: SPM_W - 2 * SPM_X0, h: 150 }); top += 250; }
    const list = SPM_ZONES.filter(z => z.row === row).map(d => { const span = d.span || 1, per = span * 2; return { d, span, per, n: Math.ceil(d.chips.length / per) }; });
    const inner = Math.max(...list.map(l => l.n)) * SPM_ROW;
    list.forEach(({ d, span, per, n }) => {
      const x = spmColX(d.col), w = span * SPM_COL_W + (span - 1) * SPM_GAP, chipW = (w - 60 - (per - 1) * 24) / per, pitch = Math.min(inner / n, 150);
      zones.push({ ...d, x, y: top, w, h: SPM_HEAD + inner + 24 });
      d.chips.forEach((r, i) => {
        const [name, pat, mean, e1, t1, e2, t2, check, note = '', ref = '', target = ''] = r;
        items.push({ id: 'c' + items.length, zone: d.key, zoneTitle: d.title, zoneIcon: d.icon, ref: ref || d.ref, target: target || d.target, trap: d.key === 'traps',
          x: x + 30 + (i % per) * (chipW + 24), y: top + SPM_HEAD + Math.floor(i / per) * pitch, w: chipW, h: pitch - 16, name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), direct: t1, check, note });
      });
    });
    top += SPM_HEAD + inner + 24 + SPM_RGAP;
  }
  return { items, zones, cells, tickets, streets, legend, stops, W: SPM_W, H: top + 40, SY, MY, MH, LH, LW, GY, SB, BY, BH, BW, cw };
}
const SPM = spmLayout();

/* ---------- отрисовка ---------- */
function spmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function spmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
// Формы для игры «Какой глагол?»: по верной форме подбираем такие же формы остальных глаголов.
const SPM_FORMS = [['say', 'tell', 'speak', 'talk'], ['says', 'tells', 'speaks', 'talks'], ['said', 'told', 'spoke', 'talked'], ['said', 'told', 'spoken', 'talked'], ['saying', 'telling', 'speaking', 'talking']];
function spmVerbTask(t) {
  const m = t.match(/<([^>]+)>/), given = m[1].split('|'), low = given[0].toLowerCase(), cap = low !== given[0], s = t.replace(m[0], '___');
  if (given.length > 1) return { s, o: given };
  const perfect = /\b(?:have|has|had|’ve|been|was|were|is|are|all)(?: \w+)? ___|’ve \w+ ___|’ve ___/.test(s), row = SPM_FORMS.find((r, i) => r.includes(low) && (i !== 2 || !perfect)) || SPM_FORMS.find(r => r.includes(low));
  return { s, o: [low, ...row.filter(x => x !== low)].map(x => cap ? x[0].toUpperCase() + x.slice(1) : x) };
}
// Кегль по ширине. Надписи одного размера при любом масштабе: ничего не прячем и не подменяем.
function spmSize(text, w, max, min = 24) { return Math.max(min, Math.min(max, Math.floor(w / (text.length * 0.57)))); }
function spmChip(it) {
  const cy = it.y + it.h / 2, max = Math.floor((it.w - 60) / 16.4);
  return `<g class="spm-st spm-chip spm-z-${it.zone}${it.trap ? ' spm-trap' : ''}${it.direct ? ' spm-has-direct' : ''}" data-st="${it.id}" tabindex="-1"><rect class="spm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="20"/><rect class="spm-stripe" x="${it.x}" y="${it.y}" width="12" height="${it.h}" rx="6"/>
    <text class="spm-tn" x="${it.x + 34}" y="${cy + 2}" font-size="${spmSize(it.name, it.w - 56, 52)}">${spmEsc(it.name)}</text><text class="spm-tp spm-a" x="${it.x + 34}" y="${cy + 38}">${spmEsc(spmClip(it.trap ? it.pat : it.mean, max))}</text>${it.direct ? `<text class="spm-tp spm-b" x="${it.x + 34}" y="${cy + 38}">${spmEsc(spmClip(it.direct, max))}</text>` : ''}</g>`;
}
// Навес рынка: полосы с закруглённым краем одним контуром.
function spmAwning(x, y, w, n, h) { const s = w / n; let d = ''; for (let i = 0; i < n; i += 2) d += `M${(x + i * s).toFixed(1)} ${y}h${s.toFixed(1)}v${h}a${(s / 2).toFixed(1)} ${(s / 3).toFixed(1)} 0 0 1 ${(-s).toFixed(1)} 0z`; return d; }
function spmZone(z) {
  const y = z.y, n = Math.round(z.w / 90) | 1;
  return `<g class="spm-zone spm-z-${z.key}"><rect class="spm-zr" x="${z.x}" y="${y}" width="${z.w}" height="${z.h}" rx="26"/><path class="spm-aw" d="${spmAwning(z.x + 26, y, z.w - 52, n, 26)}"/>
    <text class="spm-zi" x="${z.x + 34}" y="${y + 160}">${z.icon}</text><text class="spm-zt" x="${z.x + 156}" y="${y + 136}" font-size="${spmSize(z.title, z.w - 306, 92)}">${spmEsc(z.title)}</text>
    <text class="spm-zs" x="${z.x + 158}" y="${y + 182}">${spmEsc(z.sub)}</text>${[1, 2, 3].map(i => `<circle class="spm-lv${i <= z.lv ? ' on' : ''}" cx="${z.x + z.w - 130 + i * 30}" cy="${y + 86}" r="10"/>`).join('')}</g>`;
}
// Человек: голова и плечи. Рисуется парами и поодиночке, поэтому сразу видно, кто говорит и кто слушает.
const spmMan = (x, y, k = 1, cls = '') => `<g class="spm-man ${cls}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-92" r="34"/><path d="M-58 20v-22a58 52 0 0 1 116 0v22z"/></g>`;
// Рисунок места: киоск с цитатой, окно справочной, сцена с микрофоном, столик кафе.
function spmPlaceArt(i, x, y) {
  if (i === 0) return `<rect class="spm-p1" x="${x}" y="${y}" width="250" height="170" rx="18"/><text class="spm-quote" x="${x + 125}" y="${y + 190}" text-anchor="middle">“ ”</text>`;
  if (i === 1) return `${spmMan(x + 60, y + 150, 1.05, 'is-main')}${spmMan(x + 205, y + 150, 1.05)}<path class="spm-to" d="M${x + 102} ${y + 40}h52m-22 -20l22 20l-22 20"/>`;
  if (i === 2) return `${spmMan(x + 70, y + 110, 1.05, 'is-main')}<path class="spm-to" d="M${x + 134} ${y + 170}v-128"/><rect class="spm-mic" x="${x + 118}" y="${y + 2}" width="32" height="56" rx="16"/><path class="spm-to" d="M${x + 176} ${y + 4}q22 26 0 52M${x + 206} ${y - 14}q38 44 0 88"/><rect class="spm-p1" x="${x}" y="${y + 134}" width="250" height="36" rx="8"/>`;
  return `${spmMan(x + 48, y + 150, 1.05, 'is-main')}${spmMan(x + 206, y + 150, 1.05, 'is-main')}<path class="spm-to" d="M${x + 96} ${y + 28}h60m-18 -16l18 16l-18 16M${x + 156} ${y + 76}h-60m18 -16l-18 16l18 16"/><path class="spm-tbl" d="M${x + 82} ${y + 122}h90M${x + 127} ${y + 122}v46"/>`;
}
// Крыша у каждого места своя: навес, скат, занавес, зонт.
function spmRoof(i, x, y, w) {
  if (i === 0) return `<path class="spm-roof" d="${spmAwning(x - 20, y - 70, w + 40, 13, 60)}"/><path class="spm-roof2" d="M${x - 20} ${y - 76}h${w + 40}v14h${-w - 40}z"/>`;
  if (i === 1) return `<path class="spm-roof" d="M${x - 24} ${y + 20}L${x + w / 2} ${y - 112}L${x + w + 24} ${y + 20}z"/><circle class="spm-clock" cx="${x + w / 2}" cy="${y - 38}" r="34"/><path class="spm-hand" d="M${x + w / 2} ${y - 38}v-22M${x + w / 2} ${y - 38}h16"/>`;
  if (i === 2) return `<path class="spm-roof" d="M${x - 24} ${y + 30}v-90q${w / 2 + 24} -80 ${w + 48} 0v90z"/><path class="spm-roof2" d="M${x - 24} ${y + 14}h${w + 48}v16h${-w - 48}z"/>`;
  return `<path class="spm-roof" d="M${x - 24} ${y + 10}a${w / 2 + 24} 120 0 0 1 ${w + 48} 0z"/><path class="spm-roof2" d="M${x + w / 2 - 170} ${y + 10}q170 -230 340 0z"/>`;
}
function spmStation(i) {
  const { MY, MH, stops } = SPM, x = stops[i + 1], w = 1010, l = x - w / 2, v = SPM_VERBS[i], [place, what] = SPM_PLACES[i];
  return `<g class="spm-st spm-station spm-v-${v}" data-st="s${i + 1}" tabindex="-1">${spmRoof(i, l, MY, w)}<rect class="spm-mb" x="${l}" y="${MY}" width="${w}" height="${MH}" rx="26"/>
    ${spmPlaceArt(i, l + 44, MY + 60)}<text class="spm-verb" x="${l + 350}" y="${MY + 150}">${v}</text><text class="spm-place" x="${l + 352}" y="${MY + 212}">${place} · ${what}</text>
    <rect class="spm-scr" x="${l + 28}" y="${MY + 260}" width="${w - 56}" height="${MH - 288}" rx="20"/><text class="spm-scr-t" data-scr="${i + 1}" x="${x}" y="${MY + 324}" text-anchor="middle"></text><text class="spm-scr-t" data-scr2="${i + 1}" x="${x}" y="${MY + 376}" text-anchor="middle"></text></g>`;
}
function spmScene() {
  const { W, SY, GY, SB, MY, MH, LW, LH, stops } = SPM, base = MY + MH, f = stops[0];
  const sky = [[90, 240], [330, 330], [570, 210], [800, 290], [1240, 260], [1500, 350], [2330, 240], [2560, 330], [3420, 270], [3660, 360], [4530, 250], [4770, 330], [5200, 270]].map(([x, h]) => `M${x} ${base}v${-h}l95 -70l95 70v${h}z`).join('');
  const tree = x => `<path class="spm-trunk" d="M${x} ${base}v-150"/><circle class="spm-leaf" cx="${x}" cy="${base - 210}" r="96"/>`;
  const stones = [0, 1, 2, 3].map(r => `M80 ${base + 90 + r * 150}H${W - 80}`).join('');
  return `<g class="spm-scene"><rect class="spm-wall" x="40" y="${SY}" width="${W - 80}" height="${SB - SY}" rx="56"/><path class="spm-far" d="${sky}"/>
    <path class="spm-floor" d="M40 ${base}H${W - 40}V${SB - 56}a56 56 0 0 1 -56 56H96a56 56 0 0 1 -56 -56z"/><path class="spm-stones" d="${stones}"/>
    <text class="spm-sh" x="${SPM_X0}" y="${SY + 126}">Одна новость — четыре глагола</text><text class="spm-sh2" x="${SPM_X0 + 1640}" y="${SY + 92}">Новость обходит площадь. В каждом месте о ней говорят по-своему,</text><text class="spm-sh2" x="${SPM_X0 + 1640}" y="${SY + 140}">и глагол меняется. На экране — что там происходит.</text>
    ${tree(f - 500)}${tree(f + 470)}${[2365, 3475, 4585].map(x => `<path class="spm-post" d="M${x} ${base + 30}v-330"/><circle class="spm-glow" cx="${x}" cy="${base - 316}" r="26"/>`).join('')}
    ${[[330, 420], [420, 455], [1240, 250], [2330, 120], [2420, 160], [3440, 300], [3530, 265], [4560, 130], [5480, 260], [5400, 310]].map(([x, y], i) => `<path class="spm-bird" transform="translate(${x} ${base + y}) scale(${i % 2 ? 1 : -1} 1)" d="M-34 0q-4 -30 26 -32q8 -24 26 -18l16 8l-14 6q2 34 -30 36l-34 8z"/>`).join('')}
    <g class="spm-fountain"><ellipse cx="${f}" cy="${base + 6}" rx="330" ry="54"/><rect x="${f - 330}" y="${base - 40}" width="660" height="50" rx="24"/><rect x="${f - 24}" y="${base - 190}" width="48" height="160" rx="16"/><ellipse cx="${f}" cy="${base - 190}" rx="150" ry="26"/><path class="spm-water" d="M${f} ${base - 200}q-20 -130 -120 -20M${f} ${base - 200}q20 -130 120 -20M${f} ${base - 200}q-70 -190 -210 150M${f} ${base - 200}q70 -190 210 150"/></g>
    <g class="spm-st spm-go" data-st="ride" tabindex="-1"><rect x="${f - 330}" y="${MY + 10}" width="660" height="160" rx="80"/><path d="M${f - 230} ${MY + 45}L${f - 140} ${MY + 90}L${f - 230} ${MY + 135}Z"/><text x="${f - 98}" y="${MY + 114}">Показать</text></g>
    ${[0, 1, 2, 3].map(spmStation).join('')}<rect class="spm-path" x="90" y="${GY + 6}" width="${W - 180}" height="56" rx="28"/>${stops.slice(1).map((x, i) => `<circle class="spm-spot spm-v-${SPM_VERBS[i]}" cx="${x}" cy="${GY + 34}" r="20"/>`).join('')}
    <text class="spm-end" x="${SPM_X0}" y="${GY + 156}">Новости города</text>
    <g class="spm-letter" transform="translate(${stops[0]} 0)"><g class="spm-boy"><path class="spm-leg" d="M-24 ${GY - 34}v62M24 ${GY - 34}v62"/><rect class="spm-coat" x="-52" y="${GY - 118}" width="104" height="96" rx="34"/><circle class="spm-face" cx="0" cy="${GY - 138}" r="36"/><path class="spm-cap" d="M-42 ${GY - 146}a42 40 0 0 1 84 0h28v12h-112z"/><rect class="spm-bag" x="22" y="${GY - 84}" width="58" height="50" rx="10"/></g>
      <path class="spm-l0" d="M${-LW / 2 + 30} ${GY - LH - 180}H${LW / 2 - 30}a30 30 0 0 1 30 30V${GY - 220}a30 30 0 0 1 -30 30H66L0 ${GY - 176 + 0}L-30 ${GY - 190}H${-LW / 2 + 30}a30 30 0 0 1 -30 -30V${GY - LH - 150}a30 30 0 0 1 30 -30z"/>
      <text class="spm-lw" x="0" text-anchor="middle" y="${GY - LH - 122}"></text><text class="spm-lt" y="0"></text><text class="spm-lt" y="0"></text><text class="spm-lc" x="0" text-anchor="middle" y="${GY - 218}"></text></g>
    ${SPM.tickets.map(spmTicket).join('')}</g>`;
}
function spmTicket(t) {
  const { x, y, w, h } = t;
  return `<g class="spm-st spm-ticket" data-st="${t.id}" tabindex="-1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/><path class="spm-tline" d="M${x + 30} ${y + 26}h${w - 60}M${x + 30} ${y + h - 22}h${w - 60}"/><text class="spm-tk" x="${x + w / 2}" y="${y + 86}" text-anchor="middle" font-size="${spmSize(t.label, w - 70, 62, 40)}">${t.label}</text></g>`;
}
// Состояние лампы: горит, горит с условием, не горит.
const spmLamp = (c, v) => !c.verbs[v] ? 'off' : c.verbs[v][0] === '~' ? 'half' : 'on';
function spmBoard() {
  const { BY, BH, BW } = SPM, x = spmColX(0), LW = 148;
  return `<g class="spm-board"><rect class="spm-bb" x="${x}" y="${BY}" width="${BW}" height="${BH}" rx="40"/><text class="spm-bh" x="${x + 44}" y="${BY + 112}">Что стоит после глагола</text><text class="spm-bt" x="${x + 44}" y="${BY + 180}">Лампа горит — так говорят.</text>
    <g class="spm-key">${[['on', 'так говорят'], ['half', 'с условием, оно в карточке'], ['off', 'так не говорят']].map(([k, t], i) => `<rect class="spm-lamp is-${k} spm-v-tell" x="${x + BW - 1560 + [0, 440, 1120][i]}" y="${BY + 62}" width="70" height="56" rx="16"/><text class="spm-bt" x="${x + BW - 1470 + [0, 440, 1120][i]}" y="${BY + 102}">${t}</text>`).join('')}</g>
    ${SPM.cells.map(c => `<g class="spm-st spm-cell" data-st="${c.id}" tabindex="-1"><rect class="spm-ce" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="24"/><text class="spm-cf" x="${c.x + 32}" y="${c.y + 78}" font-size="${spmSize(c.name, c.w - 4 * LW - 60, 60, 40)}">… ${spmEsc(c.name)}</text><text class="spm-cn" x="${c.x + 32}" y="${c.y + 120}">${c.hint}</text>${SPM_VERBS.map((v, i) => `<rect class="spm-lamp is-${spmLamp(c, v)} spm-v-${v}" x="${c.x + c.w - 4 * LW - 10 + i * LW}" y="${c.y + 38}" width="${LW - 12}" height="76" rx="22"/><text class="spm-lampt is-${spmLamp(c, v)} spm-v-${v}" x="${c.x + c.w - 4 * LW - 10 + i * LW + (LW - 12) / 2}" y="${c.y + 89}" text-anchor="middle">${v}</text>`).join('')}</g>`).join('')}</g>`;
}
function spmLegend() {
  const l = SPM.legend, x = l.x, y = l.y;
  const q = [['say', 'Что сказал?', 'Слова, реплика, that …', 'said /sed/ · said', 'he says /sez/'], ['tell', 'Кому сказал?', 'Человек сразу после глагола, без to', 'told /təʊld/ · told', 'tell me, tell Anna'], ['speak', 'На каком языке? Кто выступает?', 'Язык, голос, официальный разговор', 'spoke · spoken', 'speak to, реже with'], ['talk', 'С кем беседует? О чём?', 'Разговор двоих или многих', 'talked /tɔːkt/ · talked', 'talk to, talk about']];
  return `<g class="spm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="spm-bh" x="${x + 44}" y="${y + 112}">Какой глагол?</text>${q.map(([v, a, b, c, d], n) => { const t = y + 196 + n * 290; return `<g class="spm-v-${v}"><rect class="spm-lq" x="${x + 44}" y="${t}" width="${l.w - 88}" height="262" rx="28"/><text class="spm-lv-v" x="${x + 80}" y="${t + 84}">${v}</text><text class="spm-la" x="${x + 330}" y="${t + 78}" font-size="${spmSize(a, l.w - 400, 48, 34)}">${a}</text><text class="spm-lb" x="${x + 82}" y="${t + 138}">${b}</text><text class="spm-lb" x="${x + 82}" y="${t + 186}">Формы: ${v} · ${c}</text><text class="spm-lb" x="${x + 82}" y="${t + 232}">${d}</text></g>`; }).join('')}
    <text class="spm-lb" x="${x + 44}" y="${y + 1410}">Точки у названия — уровень:</text><text class="spm-lb" x="${x + 44}" y="${y + 1458}">базовый, средний, продвинутый.</text></g>`;
}
function spmStreet(s) {
  return s.v ? `<g class="spm-street spm-v-${s.v}"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="30"/><text x="${s.x + s.w / 2}" y="${s.y + 106}" text-anchor="middle">Улица ${s.v}</text></g>`
    : `<g class="spm-street"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="30"/><text x="${s.x + s.w / 2}" y="${s.y + 106}" text-anchor="middle">Все четыре глагола вместе</text></g>`;
}
function speakingMapSvg() {
  const { W, H, BY, BH } = SPM;
  return `<svg class="spm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Say, Tell, Speak, Talk. Городская площадь">
    <rect class="spm-yard" x="40" y="${BY - 40}" width="${W - 80}" height="${H - BY}" rx="56"/>
    <g class="spm-sign"><rect x="40" y="40" width="${W - 80}" height="220" rx="48"/><text class="spm-fi" x="${SPM_X0}" y="190">⛲</text><text class="spm-fh" x="${SPM_X0 + 175}" y="186">Городская площадь</text>
      <text class="spm-ft" x="${W - 200}" y="134" text-anchor="end">Say — слова. Tell — слушатель.</text><text class="spm-ft" x="${W - 200}" y="190" text-anchor="end">Speak — голос и язык. Talk — беседа.</text></g>
    ${spmScene()}${spmBoard()}${spmLegend()}<text class="spm-hl" x="${W / 2}" y="${BY + BH + 140}" text-anchor="middle">Все конструкции · нажмите на карточку</text>
    ${SPM.streets.map(spmStreet).join('')}${SPM.zones.map(spmZone).join('')}${SPM.items.map(spmChip).join('')}</svg>`;
}
function speakingMapHtml() {
  const modes = `<span class="spm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['self', '💬', 'Переведи сам'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-spm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="spm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="spm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: tell off, говорят, to me…" autocomplete="off" spellcheck="false"><span class="nc-results spm-results" hidden></span></label>`;
  return `<section class="spm-wrap" id="sv-square" aria-labelledby="spm-title">
    <div class="spm-head"><div><p class="eyebrow">Карта правила</p><h2 id="spm-title">Городская площадь</h2><p>Новость обходит площадь. В киоске важны слова, в справочной — слушатель, со сцены выступают, в кафе беседуют. Ниже табло, где видно, что стоит после каждого глагола, и четыре улицы с выражениями.</p></div></div>
    ${noeonCanvasShell('spm-canvas', 'Карта правила «Городская площадь». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function spmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function spmCheck(text) {
  const m = text && text.match(/\[([^\]]+)\]/); if (!m) return '';
  const opts = m[1].split('|');
  return `<div class="spm-check"><p class="spm-ch-h">Проверьте себя</p><p class="spm-ch-q">${spmEsc(text.replace(m[0], '___')).replace('___', '<span class="spm-gap">___</span>')}</p><div class="spm-ch-o">${spmShuffle(opts).map(o => `<button type="button"${o === opts[0] ? ' data-ok' : ''}>${spmEsc(o)}</button>`).join('')}</div></div>`;
}
const spmMarked = t => spmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function spmPairBlock(ru, en) {
  return `<div class="spm-pair"><p class="spm-dir">${spmEsc(ru)}</p><div class="spm-rep"><p lang="en">${spmEsc(en)}</p></div><button type="button" class="spm-show">Показать ответ</button></div>`;
}
const spmLinks = (target, ref) => `<a class="button primary spm-practice" href="#practice/speaking/${target}">Практика →</a><a class="spm-rule" href="#theory/speaking/${ref}" data-spm-rule="${ref}">Правило →</a>`;
const spmExs = list => `<ul class="spm-exs">${list.map(([e, r]) => `<li><span class="spm-ex" lang="en">${spmEsc(e)}</span><span class="spm-ru">${spmEsc(r)}</span></li>`).join('')}</ul>`;
function spmPanelHtml(id, self = false) {
  if (id[0] === 'f') {
    const c = SPM.cells[+id.slice(1)], ok = SPM_VERBS.filter(v => c.verbs[v]);
    return `<header><span class="spm-badge">Что стоит после глагола</span><h3>… ${spmEsc(c.name)}</h3><p class="spm-pat">${c.hint}</p></header>
      ${self ? spmPairBlock(`Какие глаголы подходят: say, tell, speak, talk?`, ok.join(', ')) : `<ul class="spm-exs">${SPM_VERBS.map(v => `<li class="spm-vr spm-v-${v} is-${spmLamp(c, v)}"><b>${v}</b><span lang="en">${c.verbs[v] ? spmEsc(c.verbs[v].replace(/^~/, '')) : '<span lang="ru">так не говорят</span>'}</span></li>`).join('')}</ul>`}${c.note ? `<p class="spm-note">${spmEsc(c.note)}</p>` : ''}${spmCheck(c.check)}${spmLinks(c.target, c.ref)}`;
  }
  const it = SPM.items[+id.slice(1)];
  const exs = it.trap ? `<ul class="spm-exs"><li class="spm-bad"><span class="spm-ex">${spmEsc(it.ex[0][0])}</span></li><li class="spm-good"><span class="spm-ex">${spmEsc(it.ex[1]?.[0] || '')}</span></li></ul>`
    : self ? it.ex.map(([e, r]) => spmPairBlock(r, e)).join('') : spmExs(it.ex);
  return `<header><span class="spm-badge spm-z-${it.zone}">${it.zoneIcon} ${spmEsc(it.zoneTitle)}</span><h3>${spmEsc(it.name)}</h3><p class="spm-pat">${it.trap ? '✓ ' : ''}${spmEsc(it.pat)}</p><p class="spm-mean">${spmEsc(it.mean)}</p></header>
    ${exs}${it.note ? `<p class="spm-note">${spmEsc(it.note)}</p>` : ''}${spmCheck(it.check)}${spmLinks(it.target, it.ref)}`;
}

/* ---------- рычаг ---------- */
// Рычаг едет к положению, и предложение меняется: одно значение за раз. Программа: r = [ярлык, вид, вопрос, края, положения].
const spmStepText = (r, n) => n ? r[2][n - 1][2] : r[1];
// Факт на экране: одна или две примерно равные строки.
function spmFact(t, max = 30) { if (t.length <= max) return [t]; const w = t.split(' '); let b = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const v = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (v < d) { d = v; b = i; } } return [w.slice(0, b).join(' '), w.slice(b).join(' ')]; }
function spmLines(marked, max = 27) {
  // [[слово, изменено?], …] по строкам; длинная фраза делится на две примерно равные строки
  const words = []; let on = false;
  marked.split(' ').forEach(w => { const a = w.startsWith('['), b = /\][^\]]*$/.test(w); if (a) on = true; words.push([w.replace(/[[\]]/g, ''), on]); if (b) on = false; });
  const len = l => l.reduce((n, w) => n + w[0].length + 1, -1), total = len(words);
  if (total <= max) return [words];
  let best = 1, bd = 1e9; for (let i = 1; i < words.length; i++) { const d = Math.max(len(words.slice(0, i)), len(words.slice(i))) + (words[i - 1][1] && words[i][1] ? 5 : 0); if (d < bd) { bd = d; best = i; } }
  return [words.slice(0, best), words.slice(best)];
}
function spmBelt(svg, onStep) {
  const el = svg.querySelector('.spm-letter'), lt = [...el.querySelectorAll('.spm-lt')], who = el.querySelector('.spm-lw'), cond = el.querySelector('.spm-lc');
  const scr = [1, 2, 3, 4].map(i => svg.querySelector(`[data-scr="${i}"]`)), st = [1, 2, 3, 4].map(i => svg.querySelector(`[data-st="s${i}"]`));
  let ride = null, n = 0, x = SPM.stops[0], raf = 0, timers = [];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout); timers = []; st.forEach(s => s.classList.remove('is-press')); };
  const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
  const at = v => { x = v; el.setAttribute('transform', `translate(${v.toFixed(1)} 0)`); };
  const scr2 = [1, 2, 3, 4].map(i => svg.querySelector(`[data-scr2="${i}"]`));
  const draw = k => {
    n = k; const lines = spmLines(spmStepText(ride, k), k ? 24 : 27), long = Math.max(...lines.map(l => l.reduce((s, w) => s + w[0].length + 1, -1))), now = k ? ride[2][k - 1] : null;
    lt.forEach((t, i) => { t.innerHTML = (lines[i] || []).map(([w, on]) => `<tspan${on ? ' class="new"' : ''}>${spmEsc(w)}</tspan>`).join(' '); t.setAttribute('font-size', long > 25 ? 60 : 70); t.setAttribute('y', SPM.GY - SPM.LH - 180 + (lines.length === 1 ? 180 : i ? 214 : 138)); });
    who.textContent = k ? SPM_PLACES[k - 1][0] : 'Новость'; cond.textContent = now ? now[3] : 'Нажмите «Показать» или любое место'; cond.setAttribute('font-size', now && now[3].length > 44 ? 34 : 40);
    el.setAttribute('class', 'spm-letter' + (k ? ' spm-v-' + SPM_VERBS[k - 1] : ''));
    st.forEach((s, i) => { s.classList.toggle('is-on', i === k - 1); s.classList.toggle('is-past', i < k - 1); });
    onStep?.(k, ride);
  };
  const slide = (to, ms, onFrame, end) => {
    cancelAnimationFrame(raf); const from = x, t0 = performance.now();
    if (calm() || Math.abs(to - from) < 2) { at(to); onFrame?.(to); end?.(); return; }
    const tick = t => { const p = Math.max(0, Math.min(1, (t - t0) / ms)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; at(from + (to - from) * e); onFrame?.(x); if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; end?.(); } };
    raf = requestAnimationFrame(tick);
  };
  const visit = (k, onFrame, next) => slide(SPM.stops[k], 1000, onFrame, () => {
    if (!k) { draw(0); return; }
    st[k - 1].classList.add('is-press'); later(() => draw(k), calm() ? 0 : 320); later(() => st[k - 1].classList.remove('is-press'), 700); if (next) later(next, 4600);
  });
  return {
    load(i) { stop(); ride = SPM_NEWS[i]; at(SPM.stops[0]);
      ride[2].forEach(([, fact], j) => { const f = spmFact(fact); scr[j].textContent = f[0]; scr2[j].textContent = f[1] || ''; scr[j].setAttribute('y', SPM.MY + (f[1] ? 322 : 348)); });
      draw(0); svg.querySelectorAll('.spm-ticket').forEach((t, j) => t.classList.toggle('is-on', j === i)); },
    run(onFrame, onEnd) { stop(); const go = k => visit(k, onFrame, k < 4 ? () => go(k + 1) : onEnd); later(() => go(1), 1500); },
    // шаг по нажатию на станцию: письмо сразу едет к ней со всеми прежними изменениями
    go(k, onFrame) { stop(); visit(k, onFrame); },
    stop, x: () => x, n: () => n,
  };
}

/* ---------- запуск ---------- */
let speakingMapAbort = null;
function initialiseSpeakingMap(root) {
  const box = root.querySelector('#spm-canvas'); if (!box) return;
  speakingMapAbort?.abort(); speakingMapAbort = new AbortController(); const signal = speakingMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) speakingMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = speakingMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${SPM.W} ${SPM.H}"><rect class="spm-mini spm-mini-wall" x="40" y="${SPM.SY}" width="${SPM.W - 80}" height="${SPM.SB - SPM.SY}" rx="60"/>${SPM.zones.map(z => `<rect class="spm-mini spm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const panel = document.createElement('aside'); panel.className = 'nc-panel spm-panel'; panel.hidden = true; panel.setAttribute('aria-live', 'polite'); box.append(panel);
  const game = document.createElement('div'); game.className = 'nc-ui spm-game'; game.hidden = true; box.append(game);
  const guide = document.createElement('div'); guide.className = 'nc-ui spm-guide'; guide.setAttribute('role', 'region'); guide.setAttribute('aria-label', 'Пример по шагам'); box.append(guide);
  guide.innerHTML = `<div class="spm-gd-top"><b class="spm-gd-n"></b><button type="button" class="spm-gd-x" aria-label="Скрыть пояснение">✕</button></div><p class="spm-gd-s" lang="en"></p><p class="spm-gd-t" aria-live="polite"></p>
    <div class="spm-gd-steps" role="group" aria-label="Места площади">${[1, 2, 3, 4].map(i => `<button type="button" data-step="${i}"></button>`).join('')}</div>
    <div class="spm-gd-b"><button type="button" class="spm-gd-again">▶ Показать</button><button type="button" class="spm-gd-next">Другая новость →</button><button type="button" class="spm-gd-all">Все правила ↓</button></div>`;
  const gd = k => guide.querySelector('.spm-gd-' + k); let guideOff = false;
  const showGuide = on => { const v = on && !guideOff && !game$.on && panel.hidden; guide.hidden = !v; box.classList.toggle('spm-guided', v); };
  const svg = world.querySelector('svg'); let rideNo = 0;
  const belt = spmBelt(svg, (n, r) => {
    gd('n').textContent = `Новость ${rideNo + 1} из ${SPM_NEWS.length} · ${r[0]}`;
    gd('s').innerHTML = n ? spmMarked(spmStepText(r, n)) : `<span lang="ru">${spmEsc(r[1])}</span>`;
    gd('t').innerHTML = n ? `<span class="spm-gd-f">${spmEsc(r[2][n - 1][1])}</span> ${spmEsc(r[2][n - 1][4])}` : 'Одна новость, четыре места. Смотрите, что происходит в каждом и какой там глагол.';
    guide.querySelectorAll('[data-step]').forEach((b, i) => { b.textContent = SPM_VERBS[i]; b.classList.toggle('on', i < n); if (i === n - 1) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    gd('again').textContent = n ? '↻ Сначала' : '▶ Показать';
  });
  const game$ = { on: false, kind: null, answered: false };
  belt.load(0);
  signal.addEventListener('abort', () => belt.stop());
  const mobile = () => box.clientWidth < 700;
  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id[0] === 'f' ? SPM.cells[+id.slice(1)] : SPM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('spm-jump'); void el.getBBox(); el.classList.add('spm-jump'); };
  const off = () => svg.querySelectorAll('.spm-chip.is-on,.spm-cell.is-on').forEach(n => n.classList.remove('is-on'));
  const open = (id, fly = true) => {
    follow = false; autoplay = false; clearTimeout(ride.t);
    off(); const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el);
    panel.innerHTML = `<button type="button" class="spm-close" aria-label="Закрыть">✕</button>${spmPanelHtml(id, box.classList.contains('spm-mode-self'))}`; panel.hidden = false; panel.scrollTop = 0; showGuide(false);
    if (box.classList.contains('spm-mode-self')) panel.querySelectorAll('.spm-pair').forEach(p => p.classList.add('is-hid'));
    if (fly) { const it = obj(id); api.focus(it, panelSpace()); }
  };
  const close = () => { if (!panel.hidden) api?.back(); panel.hidden = true; off(); inScene(); };
  // Вид на пульт: камера едет за рычагом. Снизу место занимает пояснение.
  const sceneView = x => {
    const bw = box.clientWidth, bh = box.clientHeight, gh = guide.hidden ? 0 : guide.offsetHeight + 14, room = bh - 64 - gh, y0 = SPM.MY - 120, y1 = SPM.GY + 66, k = Math.min(0.46, room / (y1 - y0), bw / (SPM.LW + 40));
    const half = bw / 2 / k, c = half * 2 > SPM.W ? SPM.W / 2 : Math.max(half, Math.min(SPM.W - half, x));
    return { k, x: bw / 2 - c * k, y: 64 + room / 2 - (y0 + y1) / 2 * k };
  };
  let api = null, follow = false, sceneT = 0;
  const inScene = () => { if (!api) return; showGuide(api.v.k > 0.16 && (box.clientHeight / 2 - api.v.y) / api.v.k < SPM.SB + 120); };
  const track = x => { if (!follow) return; const c = sceneView(x); api.v.k = c.k; api.v.x = c.x; api.v.y = c.y; api.apply(); };
  const toScene = () => { close(); guideOff = false; showGuide(true); const t = sceneView(belt.x()); api.animateTo(t.x, t.y, t.k, 400); follow = true; clearTimeout(ride.t); };
  const ride = i => { belt.stop(); rideNo = i; belt.load(i); toScene(); ride.t = setTimeout(() => { if (!signal.aborted) belt.run(track); }, 450); };
  const step = n => { autoplay = false; belt.stop(); toScene(); ride.t = setTimeout(() => { if (!signal.aborted) belt.go(n, track); }, 420); };
  const settle = () => { clearTimeout(sceneT); sceneT = setTimeout(() => { if (!signal.aborted && !follow) inScene(); }, 350); };
  box.addEventListener('pointerdown', e => { if (!e.target.closest('.nc-ui,.nc-panel')) follow = false; autoplay = false; }, { signal, capture: true });
  box.addEventListener('pointerup', settle, { signal }); box.addEventListener('wheel', () => { follow = false; autoplay = false; settle(); }, { signal, passive: true });
  // «Вся карта» и кнопки масштаба: пояснение не должно закрывать карту.
  box.addEventListener('click', e => { if (e.target.closest('[data-nc-fit],[data-nc-z]')) { follow = false; autoplay = false; clearTimeout(sceneT); sceneT = setTimeout(() => { if (!signal.aborted) inScene(); }, 480); } }, { signal });
  guide.addEventListener('click', e => {
    if (e.target.closest('.spm-gd-x')) { guideOff = true; showGuide(false); return; }
    if (e.target.closest('.spm-gd-again')) { ride(rideNo); return; }
    if (e.target.closest('.spm-gd-next')) { ride((rideNo + 1) % SPM_NEWS.length); return; }
    const sb = e.target.closest('[data-step]'); if (sb) { step(+sb.dataset.step); return; }
    if (e.target.closest('.spm-gd-all')) { follow = false; autoplay = false; belt.stop(); showGuide(false); const m = mobile(), z = SPM.zones[0], k = m ? (box.clientWidth - 16) / (z.w + 40) : box.clientWidth / (SPM.W - 40), y = m ? z.y - 40 : SPM.BY - 30; api.animateTo(m ? 8 - (z.x - 20) * k : (box.clientWidth - SPM.W * k) / 2, 64 - y * k, k, 600); }
  }, { signal });
  // Первую ситуацию показываем сами, когда пояснение видно целиком и карту ещё не трогали.
  let autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) { seen.disconnect(); setTimeout(() => { if (autoplay && !signal.aborted && box.isConnected && panel.hidden && !game$.on) ride(0); }, 700); } }, { threshold: 0.9 });
  seen.observe(guide); signal.addEventListener('abort', () => seen.disconnect());
  api = initialiseNoeonCanvas(box, {
    W: SPM.W, H: SPM.H, signal, minK: 0.05, maxK: 1.6,
    onTap: e => { const st = e.target?.closest?.('[data-st]'); if (st) { if (game$.on) { if (!game$.kind || game$.answered) { if (/^[cf]/.test(st.dataset.st)) open(st.dataset.st); } return; } const id = st.dataset.st; if (id === 'ride') ride(rideNo); else if (id[0] === 'r') ride(+id.slice(1)); else if (id[0] === 's') step(+id.slice(1)); else open(id); } else if (!panel.hidden) close(); },
    start: ({ v, apply }) => { showGuide(true); const c = sceneView(SPM.stops[0]); v.k = c.k; v.x = c.x; v.y = c.y; apply(); },
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('.spm-close')) { close(); return; }
    const show = e.target.closest('.spm-show'); if (show) { show.closest('.spm-pair').classList.remove('is-hid'); return; }
    const opt = e.target.closest('.spm-ch-o button');
    if (opt) { const c = opt.closest('.spm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad');
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.spm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-spm-rule]');
    if (rule && typeof revealSpeakingVerbsAnchor === 'function') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); revealSpeakingVerbsAnchor(document.querySelector('.theory-content'), rule.dataset.spmRule); return; }
    if (e.target.closest('.spm-practice') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  // поиск
  const input = box.querySelector('.spm-search input'), results = box.querySelector('.spm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»“”✗✓…—]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...SPM.cells.map(c => ({ id: c.id, name: `… ${c.name}`, sub: 'Что после глагола · ' + SPM_VERBS.filter(v => c.verbs[v]).join(', '), words: [c.name, c.hint, ...Object.values(c.verbs)] })),
    ...SPM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, it.direct, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${spmEsc(h.name)}</b><small>${spmEsc(h.sub)}</small></button>`).join('') : '<span class="spm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); if (game$.on) setMode('all'); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const gap = s => spmEsc(s).replace('___', '<span class="spm-gap">___</span>');
  const cut = t => { const m = t.match(/\[([^\]]+)\]/); return { s: t.replace(m[0], '___'), o: m[1].split('|') }; };
  const repairPool = () => {
    const traps = SPM.items.filter(it => it.trap).map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean, open: it.id }));
    const extra = (window.NoeonGamesData?.speaking?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why }; }).filter(Boolean);
    return [...traps, ...extra];
  };
  const checks = [...SPM.cells, ...SPM.items].filter(it => it.check);
  // Задание: реплика (если есть), пересказ с пропуском, варианты. После ответа — верное предложение целиком и объяснение.
  const said = (label, q) => `<span class="spm-g-said"><small>${label}</small><span lang="en">${spmEsc(q)}</span></span>`;
  const fill = (s, w) => `<span lang="en">${spmEsc(s).replace('___', `<b>${spmEsc(w)}</b>`)}</span>`;
  const task = (s, label = '') => `<span class="spm-g-said spm-g-ret">${label ? `<small>${label}</small>` : ''}<span class="spm-g-s" lang="en">${gap(s)}</span></span>`;
  const askGap = l => { const [t, why] = l.split('::'), { s, o } = cut(t); return { q: task(s), opts: spmShuffle(o), right: o[0], full: fill(s, o[0]), why }; };
  // «Какой глагол?»: в угловых скобках верная форма, остальные варианты — те же формы других глаголов.
  const askVerb = l => { const [t, why] = l.split('::'), { s, o } = spmVerbTask(t); return { q: task(s), opts: spmShuffle(o), right: o[0], full: fill(s, o[0]), why }; };
  const GAMES = {
    verb: { title: 'Какой глагол?', icon: '💬', about: 'say, tell, speak или talk', pool: () => SPM_VERB, ask: askVerb },
    street: { title: 'На чью улицу?', icon: '🪧', about: 'к какому глаголу идёт выражение', pool: () => SPM_STREET, ask: l => { const [t, ru] = l.split('::'), { s, o } = spmVerbTask(t); return { q: `<span class="spm-g-s" lang="en">${gap(s)}</span><small>${spmEsc(ru)}</small>`, opts: SPM_VERBS, right: o[0], full: fill(s, o[0]), why: 'Улица ' + o[0] + '.' }; } },
    next: { title: 'Что дальше?', icon: '➡️', about: 'с to или без, about или нет', pool: () => SPM_NEXT, ask: askGap },
    phr: { title: 'Выражения', icon: '✨', about: 'talk into, tell off, now you’re talking', pool: () => SPM_PHR, ask: askGap },
    mean: { title: 'Что это значит?', icon: '🧠', about: 'выберите верный смысл', pool: () => SPM_MEAN, ask: l => { const [s, o, why] = l.split('::'), a = o.slice(1, -1).split('|'); return { q: `<span class="spm-g-s" lang="en">${spmEsc(s)}</span><small>Что это значит?</small>`, opts: spmShuffle(a), right: a[0], full: `<span lang="en">${spmEsc(s)}</span> = <span lang="en">${spmEsc(a[0])}</span>`, why }; } },
    ru: { title: 'С русского', icon: '🇷🇺', about: 'выберите верный перевод', pool: () => SPM_RU, ask: l => { const [s, o, why] = l.split('::'), a = o.slice(1, -1).split('|'); return { q: `<span class="spm-g-s">${spmEsc(s)}</span><small>Какой перевод верный?</small>`, opts: spmShuffle(a), right: a[0], full: `<span lang="en">${spmEsc(a[0])}</span>`, why }; } },
    build: { title: 'Собери предложение', icon: '🧩', about: 'слова по порядку, одно лишнее', pool: () => SPM_BUILD, ask: w => ({ build: true, q: `<span class="spm-g-s">${spmEsc(w[0])}</span><small>Соберите это по-английски. Одно слово лишнее.</small>`, words: w[1].split('|'), extra: w[2], full: `<span lang="en">${spmEsc(w[1].replaceAll('|', ' '))}</span>`, why: w[3][0].toUpperCase() + w[3].slice(1) }) },
    repair: { title: 'Верно или ошибка?', icon: '🧨', about: 'найдите неправильные предложения', pool: () => (repairs ||= repairPool()), ask: it => { const bad = Math.random() < 0.5; return { q: `<span class="spm-g-s" lang="en">${spmEsc(bad ? it.bad : it.good)}</span><small>Это предложение правильное?</small>`, opts: ['✅ Правильное', '❌ Есть ошибка'], right: bad ? '❌ Есть ошибка' : '✅ Правильное', full: `<span lang="en">${spmEsc(it.good)}</span>`, why: it.why, open: it.open }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вопросы по всем карточкам карты', pool: () => checks, ask: it => { const { s, o } = cut(it.check); return { q: task(s), opts: spmShuffle(o), right: o[0], full: fill(s, o[0]), why: it.verbs ? it.note : `${it.pat}: ${it.mean}`, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('spm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('spm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.speaking);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['speaking'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="spm-g-h">Игры</p><div class="spm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="spm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="spm-g-end">Выйти из игр</button>`; };
  const drawBuild = () => { const q = game$.q, line = game.querySelector('.spm-b-line'), pool = game.querySelector('.spm-b-pool');
    line.innerHTML = q.line.map(n => `<button type="button" data-out="${n}">${spmEsc(q.tiles[n])}</button>`).join('') || '<span>Нажимайте на слова по порядку</span>';
    pool.innerHTML = q.tiles.map((t, n) => `<button type="button" data-in="${n}"${q.line.includes(n) ? ' disabled' : ''}>${spmEsc(t)}</button>`).join('');
    game.querySelector('.spm-b-go').disabled = q.line.length < 2; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    const head = `<div class="spm-g-top"><p class="spm-g-h">${G.icon} ${G.title}</p><p class="spm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="spm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="spm-g-q">${q.q}</p>`;
    if (q.build) { q.tiles = spmShuffle([...q.words, q.extra]); q.line = []; game.innerHTML = `${head}<div class="spm-b-line" aria-live="polite" lang="en"></div><div class="spm-b-pool" lang="en"></div><button type="button" class="spm-b-go">Проверить</button>`; drawBuild(); }
    else game.innerHTML = `${head}<div class="spm-g-o">${q.opts.map(o => `<button type="button" data-g="${spmEsc(o)}">${spmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('spm-shake', 'spm-pop'); };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Отлично!' : ok >= 7 ? 'Хорошо, почти без ошибок.' : ok >= 5 ? 'Уже неплохо. Попробуйте ещё раз.' : 'Загляните в карточки карты и сыграйте ещё раз.';
    game.innerHTML = `<div class="spm-podium"><p class="spm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '⛲' : ok >= 5 ? '🙂' : '🗺️'}</p><p class="spm-score"><b>${ok}</b> из ${game$.log.length}</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="spm-miss">${r.full}<br>${spmEsc(r.why)}</p>`).join('')}</div><div class="spm-g-o"><button type="button" class="spm-g-again">Ещё раз</button><button type="button" class="spm-g-menu-b">Другая игра</button></div>`; };
  // Задания не повторяются, пока не пройден весь набор игры
  let repairs = null;
  const decks = {}, deal = k => { const pool = GAMES[k].pool(); if (!decks[k] || decks[k].length < Math.min(10, pool.length)) { const left = decks[k] || []; decks[k] = [...left, ...spmShuffle(pool.filter(x => !left.includes(x)))]; } return decks[k].splice(0, 10); };
  const startGame = k => { game$.kind = k; game$.list = deal(k); game$.i = 0; game$.log = []; close(); ask(); };
  const verdict = (ok, q) => { game$.answered = true; game$.log.push({ ok, full: q.full, why: q.why }); game.classList.add(ok ? 'spm-pop' : 'spm-shake'); if (!ok) try { navigator.vibrate?.(30); } catch {}
    game.insertAdjacentHTML('beforeend', `<p class="spm-g-r ${ok ? 'ok' : 'bad'}"><b>${ok ? '✓ Верно' : '✗ Неверно. Правильно так:'}</b><span class="spm-g-full">${q.full}</span><span class="spm-g-why">${spmEsc(q.why)}</span></p><button type="button" class="spm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`); if (q.open) open(q.open, !mobile()); game.scrollTop = game.scrollHeight; };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.spm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.spm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.spm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.spm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    if (!game$.kind || game$.answered) return; const q = game$.q;
    if (q.build) {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]');
      if (i) { q.line.push(+i.dataset.in); drawBuild(); } else if (o) { q.line = q.line.filter(n => n !== +o.dataset.out); drawBuild(); }
      else if (e.target.closest('.spm-b-go')) { const ok = q.line.map(n => q.tiles[n]).join('|') === q.words.join('|'); game.querySelectorAll('.spm-b-line button,.spm-b-pool button').forEach(b => { b.disabled = true; }); game.querySelector('.spm-b-line').classList.add(ok ? 'ok' : 'bad'); game.querySelector('.spm-b-pool').remove(); game.querySelector('.spm-b-go').remove(); verdict(ok, q); }
      return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    const ok = b.dataset.g === q.right; if (!ok) b.classList.add('wrong'); verdict(ok, q);
  }, { signal });
  const setMode = m => {
    box.querySelectorAll('[data-spm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spmMode === m)));
    box.classList.toggle('spm-mode-self', m === 'self'); if (m === 'self') { close(); api.say('На карточках — русский перевод. Скажите по-английски, потом откройте карточку', 3200); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (game$.on) { follow = false; autoplay = false; belt.stop(); showGuide(false); } if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('spm-mode-game', game$.on);
    if (game$.on) menu(); else { game$.kind = null; game$.answered = false; inScene(); }
  };
  box.addEventListener('click', e => { const m = e.target.closest('[data-spm-mode]'); if (m) setMode(m.dataset.spmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
