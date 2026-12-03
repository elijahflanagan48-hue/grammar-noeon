"use strict";
/* Карта правила Tenses: «Река времён» на движке noeon-canvas.js. Данные — tenses-river-map-data.js, TENSE_MAP (app.js), TENSE_EXTRA (tense-map.js).
   Четыре течения (факт, процесс, итог, как долго) идут слева направо через три берега времени: прошлое, настоящее, будущее.
   На течениях стоят 12 времён; выше — берег маркеров, ниже — берег правил: ловушки, мосты-путаницы, формы, stative verbs. */
const TRM_COL_W = 1400, TRM_GAP = 150, TRM_X0 = 540, TRM_LANE = 610, TRM_NODE_H = 500, TRM_ROW = 116, TRM_CHIP_H = 100, TRM_HEAD = 176, TRM_ZGAP = 64;
const trmColX = c => TRM_X0 + c * (TRM_COL_W + TRM_GAP);
const trmEsc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trmClip = (t, max) => t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : t;
const trmFit = (text, max, big) => text.length > max * 1.25 ? Math.round(big * 0.72) : text.length > max ? Math.round(big * 0.85) : big;
const trmTimeCol = key => TRM_TIMES.findIndex(t => t.key === key);
let TRM = null;

function trmLayout() {
  const tenses = [], markers = [], zones = [], chips = [], per = [[], [], []], mk = new Map();
  TENSE_MAP.forEach(row => {
    const col = trmTimeCol(row.time);
    row.items.forEach((item, lane) => {
      tenses.push({ kind: 'tense', name: item.name, item, row, col, lane });
      item.markers.forEach(w => {
        const k = w.toLowerCase(); if (!mk.has(k)) mk.set(k, { word: w, tenses: [] });
        const o = mk.get(k); if (!o.tenses.includes(item.name)) o.tenses.push(item.name);
        if (!per[col].some(x => x.k === k)) per[col].push({ k, o });
      });
    });
  });
  const PERROW = 5, chipW = Math.floor((TRM_COL_W - 60 - 18 * (PERROW - 1)) / PERROW), MY = 440, MHEAD = 150;
  const rowsMax = Math.max(...per.map(p => Math.ceil(p.length / PERROW)));
  const MH = MHEAD + rowsMax * 100 + 36;
  per.forEach((list, col) => list.forEach(({ k, o }, i) => markers.push({ kind: 'marker', key: k, word: o.word, tenses: o.tenses, col, x: trmColX(col) + 30 + (i % PERROW) * (chipW + 18), y: MY + MHEAD + Math.floor(i / PERROW) * 100, w: chipW, h: 84 })));
  const RY = MY + MH + 100, RB = RY + 4 * TRM_LANE - 30;
  tenses.forEach((n, i) => { n.id = 't' + i; n.x = trmColX(n.col) + 30; n.y = RY + n.lane * TRM_LANE + 20; n.w = 1010; n.h = TRM_NODE_H; });
  markers.forEach((m, i) => { m.id = 'm' + i; });
  const SY = RB + 100, cw = (TRM_COL_W - 60 - 24) / 2, bottoms = [SY, SY, SY];
  [...TRM_ZONES].sort((a, b) => a.col - b.col || a.order - b.order).forEach(z => {
    const x = trmColX(z.col), y = bottoms[z.col];
    if (z.special) {
      const h = TRM_HEAD + TRM_COMPASS.length * 112 + 30; zones.push({ ...z, x, y, w: TRM_COL_W, h }); bottoms[z.col] += h + TRM_ZGAP; return;
    }
    const rows = TRM_CHIPS[z.key], h = TRM_HEAD + Math.ceil(rows.length / 2) * TRM_ROW + 30; zones.push({ ...z, x, y, w: TRM_COL_W, h });
    rows.forEach((r, i) => {
      const [name, pat, mean, e1, t1, e2, t2, check, note = '', pair = ''] = r;
      chips.push({ kind: 'chip', zone: z.key, zoneTitle: z.title, col: z.col, x: x + 30 + (i % 2) * (cw + 24), y: y + TRM_HEAD + Math.floor(i / 2) * TRM_ROW, w: cw, h: TRM_CHIP_H,
        name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), check, note, pair: pair || null, trap: z.key === 'traps' });
    });
    bottoms[z.col] += h + TRM_ZGAP;
  });
  chips.forEach((c, i) => { c.id = 'c' + i; });
  const W = trmColX(3) - TRM_GAP + 100, H = Math.max(...bottoms) - TRM_ZGAP + 140;
  return { W, H, tenses, markers, zones, chips, MY, MH, RY, RB, SY, chipW, mk };
}

/* ---------- отрисовка ---------- */
function trmGlyph(n) {
  const ref = n.x + n.w / 2, y = n.y + 352, lane = TRM_LANES[n.lane].key, bar = (a, b) => `<rect class="trm-ev" x="${a}" y="${y - 18}" width="${b - a}" height="36" rx="18"/>`;
  let g = '';
  if (lane === 'Simple') g = `<circle class="trm-ev trm-dot" cx="${ref}" cy="${y}" r="22"/>`;
  if (lane === 'Continuous') g = bar(ref - 210, ref + 210);
  if (lane === 'Perfect') g = `<circle class="trm-ev trm-dot" cx="${ref - 330}" cy="${y}" r="22"/><path class="trm-arrow" d="M${ref - 290} ${y}H${ref - 40}"/><path class="trm-ev trm-dot" d="M${ref - 40} ${y - 24}L${ref - 4} ${y}L${ref - 40} ${y + 24}Z"/>`;
  if (lane === 'Perfect Continuous') g = `${bar(ref - 440, ref - 30)}<path class="trm-ev trm-dot" d="M${ref - 40} ${y - 30}L${ref + 6} ${y}L${ref - 40} ${y + 30}Z"/>`;
  const label = n.row.time === 'Present' ? 'сейчас' : 'тот момент';
  return `<path class="trm-tick" d="M${ref} ${y - 52}V${y + 52}"/><text class="trm-tl" x="${ref}" y="${y - 62}" text-anchor="middle">${label}</text>${g}`;
}
function trmNode(n) {
  const { item, x, y, w } = n, lane = TRM_LANES[n.lane], ex = (TENSE_EX[item.name] || TENSE_EXTRA[item.name] || {});
  const en = (ex.ex || item.examples)[0], ru = (ex.ru || [])[0] || '';
  return `<g class="trm-st trm-node trm-t-${n.row.time.toLowerCase()}" data-st="${n.id}" tabindex="-1"><rect class="trm-card" x="${x}" y="${y}" width="${w}" height="${n.h}" rx="44"/><rect class="trm-band" x="${x}" y="${y}" width="22" height="${n.h}" rx="11"/>
    <text class="trm-eb" x="${x + 56}" y="${y + 66}">${trmEsc(lane.title.toUpperCase())} · ${trmEsc(lane.ask)}</text>
    <text class="trm-nm" x="${x + 56}" y="${y + 150}" font-size="${trmFit(item.name, 22, 76)}">${trmEsc(item.name)}</text>
    <text class="trm-fm" x="${x + 56}" y="${y + 208}">${trmEsc(item.formula)}</text>
    <text class="trm-fc" x="${x + 56}" y="${y + 250}">${trmEsc(item.focus)}</text>
    ${trmGlyph(n)}
    <text class="trm-ex1" x="${x + 56}" y="${y + 440}">${trmEsc(trmClip(en, 40))}</text><text class="trm-ex2" x="${x + 56}" y="${y + 480}">${trmEsc(trmClip(ru, 46))}</text></g>`;
}
function trmMarker(m) {
  return `<g class="trm-st trm-mk trm-t-${TRM_TIMES[m.col].key.toLowerCase()}" data-st="${m.id}" data-mk="${trmEsc(m.key)}" tabindex="-1"><rect class="trm-tag" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="${m.h / 2}"/>
    <text class="trm-mw" x="${m.x + m.w / 2}" y="${m.y + 54}" text-anchor="middle" font-size="${trmFit(m.word, 13, 34)}">${trmEsc(m.word)}</text></g>`;
}
function trmChip(c) {
  const fsN = trmFit(c.name, 26, 32), pat = trmClip(c.pat, 46);
  return `<g class="trm-st trm-chip trm-z-${c.zone}" data-st="${c.id}" tabindex="-1"><rect class="trm-tag" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="20"/><rect class="trm-stripe" x="${c.x}" y="${c.y}" width="12" height="${c.h}" rx="6"/>
    <text class="trm-tn" x="${c.x + 34}" y="${c.y + 44}" font-size="${fsN}">${trmEsc(c.name)}</text><text class="trm-tp" x="${c.x + 34}" y="${c.y + 80}">${trmEsc(pat)}</text></g>`;
}
function trmZone(z) {
  const inner = z.special ? TRM_COMPASS.map(([q, a], i) => `<circle class="trm-cn" cx="${z.x + 72}" cy="${z.y + TRM_HEAD + 30 + i * 112}" r="30"/><text class="trm-cnt" x="${z.x + 72}" y="${z.y + TRM_HEAD + 42 + i * 112}" text-anchor="middle">${i + 1}</text><text class="trm-cq" x="${z.x + 126}" y="${z.y + TRM_HEAD + 26 + i * 112}">${trmEsc(q)}</text><text class="trm-lgt" x="${z.x + 126}" y="${z.y + TRM_HEAD + 66 + i * 112}">${trmEsc(a)}</text>`).join('') : '';
  return `<g class="trm-zone trm-z-${z.key}"><rect class="trm-zr" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="40"/>
    <text class="trm-zi" x="${z.x + 36}" y="${z.y + 106}">${z.icon}</text><text class="trm-zt" x="${z.x + 134}" y="${z.y + 98}">${trmEsc(z.title)}</text><text class="trm-zs" x="${z.x + 136}" y="${z.y + 144}">${trmEsc(z.sub)}</text>${inner}</g>`;
}
function trmWaterPath(x0, x1, y0, y1, amp) {
  const n = Math.round((x1 - x0) / 160), xe = x0 + n * 160; let d = `M${x0} ${y0}`;
  d += `q40 ${-amp} 80 0` + 't80 0'.repeat(2 * n - 1);
  d += `Q${xe + 30} ${(y0 + y1) / 2} ${xe} ${y1}`;
  d += `q-40 ${amp} -80 0` + 't-80 0'.repeat(2 * n - 1);
  return d + `Q${x0 - 30} ${(y0 + y1) / 2} ${x0} ${y0}Z`;
}
function trmWavy(x0, n, y, amp) { return `M${x0} ${y}q40 ${-amp} 80 0` + 't80 0'.repeat(2 * n - 1); }
function trmWaves(W, y, n) { return `<path class="trm-wave" d="${trmWavy(TRM_X0 - 40, n, y, 16)}"/>`; }
function trmLaneLabel(l, y) {
  const parts = l.title.split(' '), two = parts.length > 1, y0 = two ? y + 150 : y + 190;
  return `${parts.map((p, i) => `<text class="trm-ln" x="84" y="${y0 + i * 76}">${trmEsc(p)}</text>`).join('')}<text class="trm-la" x="86" y="${y0 + parts.length * 76 + 4}">${trmEsc(l.ask)}</text><text class="trm-lh" x="86" y="${y0 + parts.length * 76 + 52}">${trmEsc(l.hint)}</text>`;
}
function tensesRiverSvg() {
  const { W, H, MY, MH, RY, RB, SY } = TRM, mid = trmColX(1) + TRM_COL_W / 2;
  const fascia = `<g class="trm-fascia"><rect x="60" y="50" width="${W - 120}" height="200" rx="44"/><path class="trm-fa-w" d="${trmWavy(100, Math.floor((W - 200) / 160), 214, 14)}"/><path class="trm-fa-w" d="${trmWavy(100, Math.floor((W - 200) / 160), 176, 14)}"/><text class="trm-fa-ic" x="112" y="196">🌊</text><text class="trm-fa-h" x="260" y="190">Река времён</text>
    <text class="trm-fa-t" x="${W - 112}" y="120" text-anchor="end">Четыре течения несут одно событие по-разному: как факт, процесс, итог и длительность.</text>
    <text class="trm-fa-t" x="${W - 112}" y="168" text-anchor="end">Время выбирают по смыслу и точке отсчёта, а слова-маркеры только подсказывают.</text></g>`;
  const times = TRM_TIMES.map((t, c) => `<g class="trm-time trm-t-${t.key.toLowerCase()}"><rect x="${trmColX(c)}" y="290" width="${TRM_COL_W}" height="100" rx="50"/><text class="trm-time-h" x="${trmColX(c) + TRM_COL_W / 2}" y="358" text-anchor="middle">${t.arrow && c === 0 ? '← ' : ''}${t.title}${t.arrow && c === 2 ? ' →' : ''}</text><text class="trm-time-s" x="${trmColX(c) + TRM_COL_W - 44}" y="354" text-anchor="end">${trmEsc(t.sub)}</text></g>`).join('');
  const north = `<rect class="trm-bank trm-bank-n" x="40" y="${MY - 20}" width="${W - 80}" height="${MH + 20}" rx="56"/>
    <text class="trm-side-ic" x="96" y="${MY + 130}">🔖</text><text class="trm-side-h" x="80" y="${MY + 290}">Маркеры</text><text class="trm-side-t" x="84" y="${MY + 350}">слова, которые подсказывают время</text><text class="trm-side-t" x="84" y="${MY + 408}">нажмите на слово: подсветятся времена</text>
    ${TRM.markers.map(trmMarker).join('')}`;
  const x0 = 40, wN = Math.floor((W - 80) / 160), x1 = x0 + wN * 160, nW = Math.floor((W - 520) / 160);
  const defs = `<defs><linearGradient id="trm-wg" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}" y1="0" y2="0"><stop offset="0" style="stop-color:var(--trm-w0)"/><stop offset="${((trmColX(0) + TRM_COL_W - x0) / (x1 - x0)).toFixed(3)}" style="stop-color:var(--trm-w0)"/><stop offset="${((trmColX(1) + 200 - x0) / (x1 - x0)).toFixed(3)}" style="stop-color:var(--trm-w1)"/><stop offset="${((trmColX(1) + TRM_COL_W - x0) / (x1 - x0)).toFixed(3)}" style="stop-color:var(--trm-w1)"/><stop offset="${((trmColX(2) + 200 - x0) / (x1 - x0)).toFixed(3)}" style="stop-color:var(--trm-w2)"/><stop offset="1" style="stop-color:var(--trm-w2)"/></linearGradient></defs>`;
  const lanes = TRM_LANES.map((l, i) => { const y = RY + i * TRM_LANE, yc = y + 20 + 352;
    const bar = i < 3 ? `<rect class="trm-bar" x="70" y="${y + TRM_LANE - 54}" width="${W - 140}" height="46" rx="23"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<text class="trm-reed" x="${160 + k * ((W - 360) / 7)}" y="${y + TRM_LANE - 14}">${k % 3 === 1 ? '🪨' : '🌾'}</text>`).join('')}` : '';
    return `<path class="trm-water" d="${trmWaterPath(x0, x1, y, y + TRM_LANE - 54, 10)}"/>${[110, 250, 430, 520].map((o, k) => `<path class="trm-shim trm-shim${k % 2}" d="${trmWavy(TRM_X0 - 40 + (k % 2) * 80, nW, y + o, 14)}"/>`).join('')}
      <path class="trm-bed" d="M${TRM_X0 - 20} ${yc}H${W - 70}"/>${bar}${trmLaneLabel(l, y)}`; }).join('');
  const rivers = TRM_LANES.map((l, i) => { const y = RY + i * TRM_LANE + 20 + 352; return `<path class="trm-river" d="M${TRM_X0 - 20} ${y}H${W - 70}"/><path class="trm-river-h" d="M${W - 90} ${y - 22}L${W - 56} ${y}L${W - 90} ${y + 22}"/>`; }).join('');
  const bx = trmColX(1) - TRM_GAP / 2, by0 = RY - 36, by1 = RB + 36;
  const now = `<g class="trm-now"><rect class="trm-deck" x="${bx - 46}" y="${by0}" width="92" height="${by1 - by0}" rx="14"/><path class="trm-planks" d="M${bx - 46} ${by0 + 10}V${by1}" /><path class="trm-rail" d="M${bx - 46} ${by0}V${by1}M${bx + 46} ${by0}V${by1}"/><text class="trm-nowt" x="${bx}" y="${by0 - 22}" text-anchor="middle">мост «сейчас»</text><text class="trm-nows" x="${bx}" y="${by1 + 44}" text-anchor="middle">слева прошлое · справа настоящее</text></g>`;
  const south = `<rect class="trm-bank trm-bank-s" x="40" y="${SY - 20}" width="${W - 80}" height="${H - SY - 40}" rx="56"/><text class="trm-side-ic" x="96" y="${SY + 130}">📚</text><text class="trm-side-h" x="80" y="${SY + 290}">Правила</text><text class="trm-side-t" x="84" y="${SY + 350}">ловушки, мосты, формы</text>`;
  return `<svg class="trm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Tenses, Река времён">${defs}${fascia}${times}${north}<path class="trm-shore" d="${trmWavy(70, Math.floor((W - 140) / 160), MY + MH - 6, 12)}"/>${lanes}${rivers}${now}${TRM.tenses.map(trmNode).join('')}<g class="trm-arcs"></g><g class="trm-boat"><text class="trm-boat-i" text-anchor="middle">🛶</text></g>${south}<path class="trm-shore" d="${trmWavy(70, Math.floor((W - 140) / 160), SY - 26, 12)}"/>${TRM.zones.map(trmZone).join('')}${TRM.chips.map(trmChip).join('')}</svg>`;
}
function tensesRiverHtml() {
  const modes = `<span class="trm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['marks', '🔖', 'Маркеры'], ['bridges', '🌉', 'Мосты'], ['diag', '🧭', 'Предложение'], ['path', '🛶', 'Путь события'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-trm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="trm-search"><span class="sr-only">Найти время, маркер или правило на карте</span><i class="trm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: since, yesterday, have been…" autocomplete="off" spellcheck="false"><span class="nc-results trm-results" hidden></span></label>`;
  return `<section class="trm-wrap" id="tenses-river" aria-labelledby="trm-title">
    <div class="trm-head"><div><p class="eyebrow">Карта правила</p><h2 id="trm-title">Река времён</h2><p>Четыре течения идут слева направо через прошлое, настоящее и будущее. Нажмите на время, чтобы увидеть формы, схему и примеры; на слово-маркер, чтобы увидеть, к каким временам оно подходит; на мост, чтобы сравнить два похожих времени.</p></div>
      <ul class="trm-key"><li class="trm-k-past">прошлое</li><li class="trm-k-present">настоящее</li><li class="trm-k-future">будущее</li><li class="trm-k-bridge">путаницы</li></ul></div>
    ${noeonCanvasShell('trm-canvas', 'Карта правила «Река времён». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на время, маркер или мост')}
  </section>`;
}

/* ---------- карточки ---------- */
const trmShuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function trmCheck(text) {
  const m = text && text.match(/\[([^\]]+)\]/); if (!m) return '';
  const opts = m[1].split('|');
  return `<div class="trm-check"><p class="trm-ch-h">Проверьте себя</p><p class="trm-ch-q">${trmEsc(text.replace(m[0], '___')).replace('___', '<span class="trm-gap">___</span>')}</p><div class="trm-ch-o">${trmShuffle(opts).map(o => `<button type="button"${o === opts[0] ? ' data-ok' : ''}>${trmEsc(o)}</button>`).join('')}</div></div>`;
}
function trmTensePanel(n) {
  const item = n.item, ex = TENSE_EXTRA[item.name] || {}, lane = TRM_LANES[n.lane];
  const forms = [['＋', ex.aff], ['−', ex.neg], ['?', ex.q]].filter(f => f[1]);
  const bridge = TRM.chips.find(c => c.pair && c.pair.includes(item.name));
  return `<header><span class="trm-badge trm-t-${n.row.time.toLowerCase()}">${trmEsc(TRM_TIMES[n.col].title)} · ${trmEsc(lane.title)}</span><h3>${trmEsc(item.name)}</h3><p class="trm-pat">${trmEsc(item.formula)}</p><p class="trm-mean">${trmEsc(item.focus)}</p></header>
    <div class="trm-diagram">${tenseTimelineSvg(n.row.time, lane.key, true)}</div>
    ${forms.length ? `<ul class="trm-forms" lang="en">${forms.map(f => `<li><b>${f[0]}</b>${trmEsc(f[1].split(' · ')[0])}</li>`).join('')}</ul>` : ''}
    <h4>Когда используем</h4><ul class="trm-uses">${item.uses.map((u, i) => `<li><span>${trmEsc(u)}</span>${(ex.ex || item.examples)[i] ? `<em lang="en">${trmEsc((ex.ex || item.examples)[i])}</em>` : ''}${ex.ru && ex.ru[i] ? `<small>${trmEsc(ex.ru[i])}</small>` : ''}</li>`).join('')}</ul>
    <h4>Слова-маркеры</h4><p class="trm-mks">${item.markers.map(m => `<button type="button" data-trm-marker="${trmEsc(m.toLowerCase())}">${trmEsc(m)}</button>`).join('')}</p>
    ${typeof TENSE_TIP !== 'undefined' && TENSE_TIP[item.name] ? `<p class="trm-note">💡 ${trmEsc(TENSE_TIP[item.name])}</p>` : ''}<p class="trm-trapnote"><b>Обратите внимание.</b> ${trmEsc(item.trap)}</p>
    ${bridge ? `<button type="button" class="trm-bridge-b" data-trm-go="${bridge.id}">🌉 С чем путают: ${trmEsc(bridge.name)}</button>` : ''}
    <a class="button primary trm-practice" href="#practice/tenses">Практика →</a><a class="trm-rule" href="#theory/${item.anchor ? n.row.route + '/' + item.anchor : 'foundations'}" data-trm-rule>Полное правило →</a>`;
}
function trmMarkerPanel(m) {
  const list = m.tenses.map(name => TRM.tenses.find(t => t.name === name)).filter(Boolean);
  return `<header><span class="trm-badge trm-b-mark">🔖 слово-маркер</span><h3>${trmEsc(m.word)}</h3><p class="trm-mean">${list.length > 1 ? `Подходит к ${list.length} временам: выбирает смысл, а не слово.` : 'Чаще всего идёт с одним временем.'}</p></header>
    <ul class="trm-mlist">${list.map(t => `<li><button type="button" data-trm-go="${t.id}"><b>${trmEsc(t.name)}</b><small lang="en">${trmEsc(t.item.examples[0])}</small></button></li>`).join('')}</ul>
    <p class="trm-note">Маркер подсказывает, но не решает: сначала определите точку отсчёта и что в фокусе — факт, процесс, итог или длительность.</p>`;
}
function trmChipPanel(c) {
  const note = c.note ? `<p class="${c.trap ? 'trm-trapnote' : 'trm-note'}">${c.trap ? '<b>Ловушка.</b> ' : ''}${trmEsc(c.note)}</p>` : '';
  const pair = c.pair ? `<div class="trm-pair">${c.pair.map(name => { const t = TRM.tenses.find(x => x.name === name); return t ? `<button type="button" data-trm-go="${t.id}">${trmEsc(name)}</button>` : ''; }).join('<span>↔</span>')}</div>` : '';
  return `<header><span class="trm-badge trm-z-${c.zone}">${trmEsc(c.zoneTitle)}</span><h3>${trmEsc(c.name)}</h3><p class="trm-pat">${trmEsc(c.pat)}</p><p class="trm-mean">${trmEsc(c.mean)}</p></header>
    ${pair}<ul class="trm-exs">${c.ex.map(([e, r]) => `<li><span class="trm-exe" lang="en">${trmEsc(e)}</span><span class="trm-exr">${trmEsc(r)}</span></li>`).join('')}</ul>${note}${trmCheck(c.check)}
    <a class="button primary trm-practice" href="#practice/tenses">Практика →</a><a class="trm-rule" href="#theory/contrasts" data-trm-rule>Подробно в правиле →</a>`;
}

/* ---------- запуск ---------- */
let tensesRiverAbort = null;
function initialiseTensesRiver(root) {
  const box = root.querySelector('#trm-canvas'); if (!box) return;
  TRM = TRM || trmLayout();
  tensesRiverAbort?.abort(); tensesRiverAbort = new AbortController(); const signal = tensesRiverAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) tensesRiverAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = tensesRiverSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${TRM.W} ${TRM.H}"><rect class="trm-mini trm-mini-n" x="40" y="${TRM.MY - 20}" width="${TRM.W - 80}" height="${TRM.MH + 20}" rx="60"/><rect class="trm-mini trm-mini-r" x="40" y="${TRM.RY}" width="${TRM.W - 80}" height="${TRM.RB - TRM.RY}" rx="60"/>${TRM.tenses.map(t => `<rect class="trm-mini trm-t-${t.row.time.toLowerCase()}" x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="40"/>`).join('')}${TRM.zones.map(z => `<rect class="trm-mini trm-mini-z" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const panel = document.createElement('aside'); panel.className = 'nc-panel trm-panel'; panel.hidden = true; panel.setAttribute('aria-live', 'polite'); box.append(panel);
  const game = document.createElement('div'); game.className = 'nc-ui trm-game'; game.hidden = true; box.append(game);
  const hint = document.createElement('div'); hint.className = 'nc-ui trm-explain'; hint.hidden = true; box.append(hint);
  const svg = world.querySelector('svg'), arcs = svg.querySelector('.trm-arcs');
  const mobile = () => box.clientWidth < 700;
  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const byId = id => id[0] === 't' ? TRM.tenses[+id.slice(1)] : id[0] === 'm' ? TRM.markers[+id.slice(1)] : TRM.chips[+id.slice(1)];
  const clearFocus = () => { svg.classList.remove('trm-focus'); svg.querySelectorAll('.is-hit,.is-on').forEach(n => n.classList.remove('is-hit', 'is-on')); arcs.innerHTML = ''; };
  const hit = names => { svg.classList.add('trm-focus'); TRM.tenses.filter(t => names.includes(t.name)).forEach(t => svg.querySelector(`[data-st="${t.id}"]`)?.classList.add('is-hit')); };
  const drawBridge = pair => {
    const [a, b] = pair.map(name => TRM.tenses.find(t => t.name === name)); if (!a || !b) return null;
    let d;
    if (a.col === b.col) { const x = a.x + a.w, y1 = a.y + a.h / 2, y2 = b.y + b.h / 2; d = `M${x} ${y1}C${x + 90} ${y1},${x + 90} ${y2},${x} ${y2}`; }
    else { const [l, r] = a.col < b.col ? [a, b] : [b, a], x1 = l.x + l.w, y1 = l.y + l.h / 2, x2 = r.x, y2 = r.y + r.h / 2; d = `M${x1} ${y1}C${x1 + 60} ${y1},${x2 - 60} ${y2},${x2} ${y2}`; }
    arcs.innerHTML = `<path class="trm-arc-halo" d="${d}"/><path class="trm-arc" d="${d}"/>`; svg.classList.add('trm-focus'); [a, b].forEach(t => svg.querySelector(`[data-st="${t.id}"]`)?.classList.add('is-hit'));
    return [a, b];
  };
  const bump = el => { if (!el) return; el.classList.remove('trm-jump'); void el.getBBox(); el.classList.add('trm-jump'); };
  const open = (id, fly = true) => {
    clearFocus(); const o = byId(id), el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el);
    let focusBox = o;
    if (o.kind === 'tense') { panel.innerHTML = `<button type="button" class="trm-close" aria-label="Закрыть">✕</button>${trmTensePanel(o)}`; }
    else if (o.kind === 'marker') { panel.innerHTML = `<button type="button" class="trm-close" aria-label="Закрыть">✕</button>${trmMarkerPanel(o)}`; hit(o.tenses); focusBox = null; }
    else { panel.innerHTML = `<button type="button" class="trm-close" aria-label="Закрыть">✕</button>${trmChipPanel(o)}`; if (o.pair) { const ab = drawBridge(o.pair); if (ab) focusBox = { x: Math.min(ab[0].x, ab[1].x), y: Math.min(ab[0].y, ab[1].y), w: Math.max(ab[0].x + ab[0].w, ab[1].x + ab[1].w) - Math.min(ab[0].x, ab[1].x), h: Math.max(ab[0].y + ab[0].h, ab[1].y + ab[1].h) - Math.min(ab[0].y, ab[1].y) }; } }
    panel.hidden = false; panel.scrollTop = 0;
    if (fly) {
      if (o.kind === 'marker') { const hs = TRM.tenses.filter(t => o.tenses.includes(t.name)); const y0 = Math.min(...hs.map(t => t.y)), y1 = Math.max(...hs.map(t => t.y + t.h)); api.flyTo(TRM.W / 2, (y0 + y1) / 2, Math.min(0.26, (box.clientHeight - (mobile() ? panel.offsetHeight : 0) - 24) / (y1 - y0 + 80)), panelSpace()); }
      else { const k = Math.min(Math.max(api.v.k, mobile() ? 0.3 : 0.2), (box.clientWidth - (mobile() ? 16 : panel.offsetWidth + 32)) / (focusBox.w + 120), (box.clientHeight - (mobile() ? panel.offsetHeight : 0) - 24) / (focusBox.h + 120) * 1.0);
        api.flyTo(focusBox.x + focusBox.w / 2, focusBox.y + focusBox.h / 2, Math.max(0.1, k), panelSpace()); }
    }
  };
  const close = () => { panel.hidden = true; clearFocus(); };
  const game$ = { on: false, kind: null, answered: false };
  let lodT = 0, lodT0 = 0;
  const api = initialiseNoeonCanvas(box, {
    W: TRM.W, H: TRM.H, signal, minK: 0.05, maxK: 1.6,
    labels: [
      { text: '🔖 Маркеры', x: TRM.W / 2, y: TRM.MY + 70, maxK: 0.16, fy: TRM.MY + 260, w: 1500, k: 0.2 },
      { text: '〰 Течения времён', x: TRM.W / 2, y: TRM.RY - 70, maxK: 0.16, fy: TRM.RY + 400, w: 1500, k: 0.2 },
      { text: '🌉 Мосты', x: trmColX(1) + TRM_COL_W / 2, y: TRM.SY + 60, maxK: 0.16, fy: TRM.SY + 500, w: 900, k: 0.22 },
      { text: '🪧 Слова-ловушки', x: trmColX(0) + TRM_COL_W / 2, y: TRM.SY + 60, maxK: 0.16, fy: TRM.SY + 500, w: 900, k: 0.22 },
      { text: '❓ Формы и вопросы', x: trmColX(2) + TRM_COL_W / 2, y: TRM.SY + 60, maxK: 0.16, fy: TRM.SY + 500, w: 900, k: 0.22 },
    ],
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { const lo = k < 0.2; if (box.classList.contains('lod-low') !== lo) box.classList.toggle('lod-low', lo); }, lodT0 ? 200 : 0); lodT0 = 1; },
    onTap: e => { const st = e.target?.closest?.('[data-st]'); if (st) { if (game$.on && game$.kind && !game$.answered) return; open(st.dataset.st); } else if (!panel.hidden) close(); },
    start: ({ v, apply, fit, box: b }) => { if (b.clientWidth < 700) { v.k = 0.22; v.x = 8 - (TRM_X0 - 60) * 0.22; v.y = 40 - 40 * 0.22; apply(); } else { const k = Math.min(b.clientWidth / TRM.W, (b.clientHeight - 70) / (TRM.RB + 140)) * 0.97; v.k = k; v.x = (b.clientWidth - TRM.W * k) / 2; v.y = 70; apply(); } },
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('.trm-close')) { close(); return; }
    const opt = e.target.closest('.trm-ch-o button');
    if (opt) { const c = opt.closest('.trm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad');
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.trm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const go = e.target.closest('[data-trm-go]'); if (go) { open(go.dataset.trmGo); return; }
    const mark = e.target.closest('[data-trm-marker]'); if (mark) { const m = TRM.markers.find(x => x.key === mark.dataset.trmMarker); if (m) open(m.id); return; }
    if (e.target.closest('[data-trm-rule]') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  /* поиск */
  const input = box.querySelector('.trm-search input'), results = box.querySelector('.trm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/…/g, ' ').replace(/\s+/g, ' ').trim();
  const pool = () => [...TRM.tenses.map(t => ({ o: t, title: t.name, sub: t.item.formula, words: [t.name, t.item.formula, t.item.focus, ...t.item.markers, ...t.item.examples, ...t.item.uses] })),
    ...TRM.markers.filter((m, i, a) => a.findIndex(x => x.key === m.key) === i).map(m => ({ o: m, title: m.word, sub: 'маркер · ' + m.tenses.join(', '), words: [m.word] })),
    ...TRM.chips.map(c => ({ o: c, title: c.name, sub: c.zoneTitle + ' · ' + c.mean, words: [c.name, c.pat, c.mean, ...c.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.title).startsWith(q) ? 0 : norm(h.title).includes(q) ? 1 : 2;
    const hits = pool().filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.o.id}"><b>${trmEsc(h.title)}</b><small>${trmEsc(h.sub)}</small></button>`).join('') : '<span class="trm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const sentences = TRM.tenses.flatMap(t => (TENSE_EX[t.name]?.ex || t.item.examples).map(s => ({ t, s })));
  const checks = TRM.chips.filter(c => c.check), bridgeChecks = checks.filter(c => c.zone === 'bridges' || c.zone === 'words');
  const GAMES = {
    which: { title: 'Какое время?', icon: '🌊', about: 'узнайте время по предложению', pool: () => sentences,
      ask: ({ t, s }) => { const same = TRM.tenses.filter(x => x !== t && (x.col === t.col || x.lane === t.lane)); const wrong = trmShuffle(same).slice(0, 3).map(x => x.name);
        return { q: `<span class="trm-g-s" lang="en">${trmEsc(s)}</span><small>Какое это время?</small>`, opts: trmShuffle([t.name, ...wrong]), right: t.name, why: `${t.name}: ${t.item.formula}`, open: t.id, wide: true }; } },
    bridge: { title: 'Мосты', icon: '🌉', about: 'выберите форму в спорной паре', pool: () => bridgeChecks,
      ask: c => { const m = c.check.match(/\[([^\]]+)\]/), o = m[1].split('|'); return { q: trmEsc(c.check.replace(m[0], '___')).replace('___', '<span class="trm-gap">___</span>'), opts: trmShuffle(o), right: o[0], why: `${c.name} — ${c.mean}`, open: c.id }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вставьте пропущенное', pool: () => checks,
      ask: c => { const m = c.check.match(/\[([^\]]+)\]/), o = m[1].split('|'); return { q: trmEsc(c.check.replace(m[0], '___')).replace('___', '<span class="trm-gap">___</span>'), opts: trmShuffle(o), right: o[0], why: `${c.name} — ${c.mean}`, open: c.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('trm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('trm-best-' + k, v); } catch {} } };
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = window.NoeonGames ? window.NoeonGames.open(game, { topics: ['tenses'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="trm-g-h">Игры на реке</p><div class="trm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="trm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div><button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button><button type="button" class="trm-g-end">Выйти из игр</button>`; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    game.innerHTML = `<div class="trm-g-top"><p class="trm-g-h">${G.icon} ${G.title}</p><p class="trm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="trm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="trm-g-q">${q.q}</p><div class="trm-g-o${q.wide ? ' trm-g-wide' : ''}">${q.opts.map(o => `<button type="button" data-g="${trmEsc(o)}">${trmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('trm-shake', 'trm-pop'); };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Вы свободно плывёте по реке времён!' : ok >= 7 ? 'Почти без ошибок.' : ok >= 5 ? 'Хорошо, но есть мели.' : 'Загляните в правило и попробуйте ещё.';
    game.innerHTML = `<div class="trm-podium"><p class="trm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '🥈' : ok >= 5 ? '🥉' : '🌊'}</p><p class="trm-score"><b>${ok}</b> из 10</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="trm-miss">✗ ${trmEsc(r.why)}</p>`).join('')}</div><div class="trm-g-o"><button type="button" class="trm-g-again">Ещё раз</button><button type="button" class="trm-g-menu-b">Другая игра</button></div>`; };
  const startGame = k => { game$.kind = k; game$.list = trmShuffle(GAMES[k].pool()).slice(0, 10); game$.i = 0; game$.log = []; close(); ask(); };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.trm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.trm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.trm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.trm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    const b = e.target.closest('[data-g]'); if (!b || game$.answered) return;
    const q = game$.q, ok = b.dataset.g === q.right; game$.answered = true; game$.log.push({ ok, why: q.why });
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    if (ok) { b.classList.add('right'); game.classList.add('trm-pop'); } else { b.classList.add('wrong'); game.classList.add('trm-shake'); try { navigator.vibrate?.(30); } catch {} }
    game.insertAdjacentHTML('beforeend', `<p class="trm-g-r ${ok ? 'ok' : 'bad'}">${ok ? '✓ Верно' : '✗ Нет'}: ${trmEsc(q.why)}</p><button type="button" class="trm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`);
    open(q.open);
  }, { signal });

  /* ---------- режим «Предложение»: определить время ---------- */
  const IRR2 = 'was were had did went came saw took made got gave found told thought knew began wrote ate drank ran spoke bought sold brought built felt kept left lost met paid read said sat sent stood taught understood won wore flew drove rode chose forgot heard held put set cut hit let shut sang swam threw broke fell grew hid led meant slept spent spoke woke caught fought taught became drew dug fed forgave lay lent lit rang rose shook shot shone slid stole stuck swept swung tore wept'.split(' ');
  const IRR3 = 'been had done gone come seen taken made got given found told thought known begun written eaten drunk run spoken bought sold brought built felt kept left lost met paid read said sat sent stood taught understood won worn flown driven ridden chosen forgotten heard held put set cut hit let shut sung swum thrown broken fallen grown hidden led meant slept spent woken caught fought become drawn dug fed forgiven lain lent lit rung risen shaken shot shone slid stolen stuck swept swung torn wept gotten'.split(' ');
  const NOT_ING = new Set(['thing', 'something', 'nothing', 'anything', 'everything', 'morning', 'evening', 'king', 'ring', 'spring', 'bring', 'sing', 'during', 'ceiling', 'wing', 'swing']);
  const isIng = w => /^[a-z]{2,}ing$/.test(w) && !NOT_ING.has(w), isV3 = w => (/^[a-z]{2,}ed$/.test(w) && !['need', 'speed', 'seed', 'feed', 'bed', 'red', 'weed'].includes(w)) || IRR3.includes(w), isV2 = w => (/^[a-z]{2,}ed$/.test(w) && !['need', 'speed', 'seed', 'feed', 'bed', 'red', 'weed'].includes(w)) || IRR2.includes(w);
  const ASPECT_INFO = {
    Simple: ['факт или привычка: событие названо целиком, без деталей хода и итога', 'период не важен: событие закрыто или повторяется'],
    Continuous: ['процесс: действие в развитии в нужный момент', 'нужный момент внутри действия; действие ещё не закончено'],
    Perfect: ['итог: результат или опыт к точке отсчёта', 'период к точке отсчёта закрыт, результат уже есть'],
    'Perfect Continuous': ['длительность: как долго шло действие до точки отсчёта', 'период тянется до точки отсчёта и измеряется'],
  };
  const REF = { Past: 'прошлый момент', Present: 'сейчас', Future: 'будущий срок' };
  const normSentence = t => String(t).toLowerCase().replace(/[’]/g, "'").replace(/won't/g, 'will not').replace(/can't/g, 'can not').replace(/n't\b/g, ' not').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'re\b/g, ' are').replace(/'m\b/g, ' am').replace(/'d\s+((?:already |just |never |not )?(?:been|[a-z]+ed|[a-z]+en))\b/g, ' had $1').replace(/'s\s+(been|[a-z]+ed|[a-z]+en|gone|done|got|had)\b/g, ' has $1').replace(/'s\b/g, ' is').replace(/[^a-z\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const diagnose = text => {
    const toks = normSentence(text).split(' ').filter(Boolean); if (toks.length < 2) return null;
    const idx = (...ws) => toks.findIndex(w => ws.includes(w)), after = (i, pred, gap = 4) => { for (let j = i + 1; j <= i + 1 + gap && j < toks.length; j++) if (typeof pred === 'string' ? toks[j] === pred : pred(toks[j])) return j; return -1; };
    const group = (a, b) => toks.slice(a, b + 1).filter((w, i, arr) => i === 0 || i === arr.length - 1 || ['have', 'has', 'had', 'been', 'be', 'will', 'am', 'is', 'are', 'was', 'were', 'to', 'going', 'not', 'already', 'just', 'never', 'still', 'yet', 'ever'].includes(w) || isIng(w) || isV3(w)).join(' ');
    let name = '', span = '', passive = false;
    const w = idx('will', 'shall');
    if (w >= 0) { const h = after(w, 'have'), be = after(w, 'be');
      if (h >= 0 && after(h, 'been') >= 0 && after(after(h, 'been'), isIng, 3) >= 0) { name = 'Future Perfect Continuous'; span = group(w, after(after(h, 'been'), isIng, 3)); }
      else if (h >= 0 && after(h, isV3, 3) >= 0) { name = 'Future Perfect'; span = group(w, after(h, isV3, 3)); }
      else if (be >= 0 && after(be, isIng, 3) >= 0) { name = 'Future Continuous'; span = group(w, after(be, isIng, 3)); }
      else { name = 'Future Simple'; span = group(w, Math.min(toks.length - 1, w + 1 + (toks[w + 1] === 'not' ? 1 : 0))); } }
    if (!name) { const g = toks.findIndex((x, i) => x === 'going' && toks[i + 1] === 'to' && i > 0 && ['am', 'is', 'are'].includes(toks[i - 1]) || (x === 'going' && toks[i + 1] === 'to' && ['am', 'is', 'are'].some(a => toks.slice(Math.max(0, i - 3), i).includes(a)))); if (g >= 0) { name = 'Future Simple'; span = toks.slice(Math.max(0, g - 1), g + 3).join(' '); } }
    if (!name) { const h = idx('had'); if (h >= 0) { const b = after(h, 'been'), ing = b >= 0 ? after(b, isIng, 3) : -1, v3 = after(h, isV3, 3);
      if (ing >= 0) { name = 'Past Perfect Continuous'; span = group(h, ing); } else if (v3 >= 0) { name = 'Past Perfect'; span = group(h, v3); } } }
    if (!name) { const h = idx('have', 'has'); if (h >= 0) { const b = after(h, 'been'), ing = b >= 0 ? after(b, isIng, 3) : -1, v3 = after(h, isV3, 3);
      if (ing >= 0) { name = 'Present Perfect Continuous'; span = group(h, ing); } else if (v3 >= 0 && true) { name = 'Present Perfect'; span = group(h, v3); } } }
    if (!name) { const a = idx('was', 'were'); if (a >= 0) { const ing = after(a, isIng, 3), v3 = after(a, isV3, 2);
      if (ing >= 0) { name = 'Past Continuous'; span = group(a, ing); } else if (v3 >= 0 && !['was', 'were'].includes(toks[v3])) { name = 'Past Simple'; passive = true; span = group(a, v3); } else { name = 'Past Simple'; span = toks[a]; } } }
    if (!name) { const a = idx('am', 'is', 'are'); if (a >= 0) { const ing = after(a, isIng, 3), v3 = after(a, isV3, 2);
      if (ing >= 0) { name = 'Present Continuous'; span = group(a, ing); } else if (v3 >= 0) { name = 'Present Simple'; passive = true; span = group(a, v3); } else { name = 'Present Simple'; span = toks[a]; } } }
    if (!name) { const d = idx('did'); if (d >= 0) { name = 'Past Simple'; span = group(d, Math.min(toks.length - 1, d + 2)); } }
    if (!name) { const v = toks.findIndex((x, i) => i > 0 && isV2(x) || (i === 0 && /ed$/.test(x) && x.length > 4)); if (v >= 0) { name = 'Past Simple'; span = toks[v]; } }
    let guess = false; if (!name) { name = 'Present Simple'; guess = true; const d = idx('do', 'does'); span = d >= 0 ? group(d, Math.min(toks.length - 1, d + 2)) : toks.find(x => /s$/.test(x) && x.length > 3) || toks[1]; }
    const n = TRM.tenses.find(t => t.name === name), lane = TRM_LANES[n.lane], time = TRM_TIMES[n.col];
    const found = TRM.markers.filter((m, i, a) => a.findIndex(x => x.key === m.key) === i && new RegExp('(^| )' + m.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/…/g, '') + '( |$)').test(toks.join(' '))).slice(0, 5);
    const conflict = found.filter(m => !m.tenses.includes(name));
    return { n, name, span, passive, guess, lane, time, found, conflict, steps: [
      ['Глагольная группа', `<b lang="en">${trmEsc(span)}</b>${passive ? ' — это пассив (be + V3): время определяет вспомогательный глагол be, а пассив отдельная тема' : ''}`],
      ['Точка отсчёта', `<b>${REF[n.row.time]}</b>`],
      ['Границы периода', trmEsc(ASPECT_INFO[lane.key][1])],
      ['Что в фокусе', trmEsc(ASPECT_INFO[lane.key][0])],
      ['Маркеры', found.length ? found.map(m => `<i lang="en">${trmEsc(m.word)}</i>`).join(', ') + (conflict.length ? `. Но ${conflict.map(m => trmEsc(m.word)).join(', ')} чаще идёт с другим временем: решает смысл, а не слово` : ': подтверждают выбор') : 'в предложении нет маркеров: опираемся на смысл'],
    ] };
  };
  const diag = document.createElement('div'); diag.className = 'nc-ui trm-diag'; diag.hidden = true; box.append(diag);
  const DEMO = ['I have been working here since 2020.', 'By noon she will have finished the report.', 'They were watching TV when I called.', 'We went to Rome last summer.', 'He has already left.'];
  diag.innerHTML = `<div class="trm-ex-h">🧭 Определите время предложения</div><p class="trm-ex-t">Введите английское предложение. Карта пройдёт «Компас» из пяти шагов и подсветит время. Это подсказка по формам, смысл проверяйте сами.</p>
    <form class="trm-d-form"><input type="text" placeholder="She has been writing since morning" autocomplete="off" spellcheck="false" lang="en"><button type="submit" class="button primary">Определить</button></form>
    <div class="trm-d-demo">${DEMO.map(d => `<button type="button" lang="en">${trmEsc(d)}</button>`).join('')}</div><div class="trm-d-out" aria-live="polite"></div>`;
  const flyLeft = (x, y, k, L) => { const bw = box.clientWidth - L, k2 = Math.min(k, 1.2); api.animateTo(L + bw / 2 - x * k2, box.clientHeight / 2 - y * k2, k2); };
  const runDiag = text => {
    const out = diag.querySelector('.trm-d-out'), r = diagnose(text);
    if (!r) { out.innerHTML = '<p class="trm-none">Введите предложение целиком, хотя бы из двух слов.</p>'; return; }
    diag.classList.add('has-res'); clearFocus(); hit([r.name]); const el = svg.querySelector(`[data-st="${r.n.id}"]`); el?.classList.add('is-on'); bump(el);
    out.innerHTML = `<div class="trm-d-res trm-t-${r.n.row.time.toLowerCase()}"><p class="trm-d-v">${r.guess ? 'Скорее всего ' : ''}<b>${trmEsc(r.name)}</b></p><p class="trm-d-f">${trmEsc(r.n.item.formula)}</p></div>
      <ol class="trm-d-steps">${r.steps.map(([h, t]) => `<li><span>${h}</span><p>${t}</p></li>`).join('')}</ol>${r.guess ? '<p class="trm-note">Явных признаков другого времени нет. Если действие не про привычку и факты, проверьте глагол вручную.</p>' : ''}
      <button type="button" class="trm-bridge-b" data-d-open="${r.n.id}">Открыть правило: ${trmEsc(r.name)}</button>`;
    if (!mobile()) flyLeft(r.n.x + r.n.w / 2, r.n.y + r.n.h / 2, Math.min(0.4, (box.clientWidth - 420) / (r.n.w + 500)), 392); else api.flyTo(r.n.x + r.n.w / 2, r.n.y + r.n.h / 2, 0.3, { bottom: Math.min(diag.offsetHeight, box.clientHeight * 0.55) });
  };
  diag.addEventListener('submit', e => { e.preventDefault(); runDiag(diag.querySelector('input').value); }, { signal });
  diag.addEventListener('click', e => { const d = e.target.closest('.trm-d-demo button'); if (d) { diag.querySelector('input').value = d.textContent; runDiag(d.textContent); return; } const o = e.target.closest('[data-d-open]'); if (o) { open(o.dataset.dOpen); } }, { signal });

  /* ---------- режим «Путь события»: одно событие плывёт по всем временам ---------- */
  const EVENTS = [
    { ru: 'писать отчёт', v: ['write', 'wrote', 'written', 'writing', 'writes'], o: 'a report', hab: 'every Monday', past: 'yesterday', fut: 'tomorrow', now: 'right now', atP: 'at six yesterday', atF: 'at six tomorrow', ref: 'before the meeting', refF: 'by Friday', dur: 'for two hours' },
    { ru: 'готовить ужин', v: ['cook', 'cooked', 'cooked', 'cooking', 'cooks'], o: 'dinner', hab: 'every evening', past: 'last night', fut: 'tonight', now: 'right now', atP: 'at seven yesterday', atF: 'at seven tonight', ref: 'before the guests arrived', refF: 'by eight', dur: 'for an hour' },
    { ru: 'учить английский', v: ['learn', 'learned', 'learned', 'learning', 'learns'], o: 'English', hab: 'every day', past: 'last year', fut: 'next year', now: 'these days', atP: 'in 2019', atF: 'in 2030', ref: 'before she moved', refF: 'by next summer', dur: 'for three years' },
  ];
  const PATH_RU = { 'Present Simple': 'привычка: делает регулярно', 'Past Simple': 'факт в прошлом: сделала и закрыли тему', 'Future Simple': 'решение или прогноз: сделает', 'Present Continuous': 'процесс идёт прямо сейчас', 'Past Continuous': 'процесс шёл в тот момент', 'Future Continuous': 'процесс будет идти в тот момент', 'Present Perfect': 'итог: результат есть к настоящему', 'Past Perfect': 'итог к прошлой точке: сделала раньше другого события', 'Future Perfect': 'итог к будущему сроку: уже сделает', 'Present Perfect Continuous': 'длительность до сейчас: делает уже какое-то время', 'Past Perfect Continuous': 'длительность до прошлой точки: делала какое-то время до неё', 'Future Perfect Continuous': 'длительность к будущему сроку: к тому времени будет делать уже N' };
  const pathSentence = (ev, name) => { const [b, p2, p3, ing, s] = ev.v, o = ev.o; const F = {
    'Present Simple': [s, `${o} ${ev.hab}`], 'Past Simple': [p2, `${o} ${ev.past}`], 'Future Simple': [`will ${b}`, `${o} ${ev.fut}`],
    'Present Continuous': [`is ${ing}`, `${o} ${ev.now}`], 'Past Continuous': [`was ${ing}`, `${o} ${ev.atP}`], 'Future Continuous': [`will be ${ing}`, `${o} ${ev.atF}`],
    'Present Perfect': [`has already ${p3}`, o], 'Past Perfect': [`had already ${p3}`, `${o} ${ev.ref}`], 'Future Perfect': [`will have ${p3}`, `${o} ${ev.refF}`],
    'Present Perfect Continuous': [`has been ${ing}`, `${o} ${ev.dur}`], 'Past Perfect Continuous': [`had been ${ing}`, `${o} ${ev.dur} ${ev.ref}`], 'Future Perfect Continuous': [`will have been ${ing}`, `${o} ${ev.dur} ${ev.refF}`] }[name];
    return `She <mark>${trmEsc(F[0])}</mark> ${trmEsc(F[1])}.`; };
  const order = [0, 1, 2, 3].flatMap(l => [0, 1, 2].map(c => TRM.tenses.find(t => t.lane === l && t.col === c)));
  const pathCard = document.createElement('div'); pathCard.className = 'nc-ui trm-path'; pathCard.hidden = true; box.append(pathCard);
  const path$ = { ev: 0, i: 0, timer: 0 };
  const boat = svg.querySelector('.trm-boat');
  const pathStop = () => { clearInterval(path$.timer); path$.timer = 0; pathCard.querySelector('[data-p="play"]') && (pathCard.querySelector('[data-p="play"]').textContent = '▶ Плыть'); };
  const pathShow = () => {
    const n = order[path$.i], ev = EVENTS[path$.ev], lane = TRM_LANES[n.lane];
    clearFocus(); hit([n.name]); const el = svg.querySelector(`[data-st="${n.id}"]`); el?.classList.add('is-on'); bump(el);
    boat.style.transform = `translate(${n.x + n.w + 130}px,${n.y + 372}px)`;
    pathCard.innerHTML = `<div class="trm-ex-h">🛶 Путь события</div>
      <div class="trm-p-ev" role="group" aria-label="Событие">${EVENTS.map((e, i) => `<button type="button" data-p-ev="${i}" aria-pressed="${i === path$.ev}">${e.ru}</button>`).join('')}</div>
      <div class="trm-p-main trm-t-${n.row.time.toLowerCase()}"><p class="trm-p-s" lang="en">${pathSentence(ev, n.name)}</p><p class="trm-p-t"><b>${trmEsc(n.name)}</b> · ${trmEsc(TRM_TIMES[n.col].title.toLowerCase())}, ${trmEsc(lane.ask.replace(/\?$/, ''))}</p><p class="trm-p-r">${trmEsc(PATH_RU[n.name])}</p></div>
      <div class="trm-p-dots" aria-hidden="true">${order.map((t, i) => `<i class="trm-t-${t.row.time.toLowerCase()}${i === path$.i ? ' on' : ''}"></i>`).join('')}</div>
      <div class="trm-p-bar"><button type="button" data-p="prev" aria-label="Назад">←</button><button type="button" data-p="play" class="button primary">${path$.timer ? '❚❚ Пауза' : '▶ Плыть'}</button><button type="button" data-p="next" aria-label="Дальше">→</button></div>
      <p class="trm-p-h">Одно и то же событие меняет форму: меняются время (колонка) и взгляд на действие (течение).</p>`;
    const k = mobile() ? 0.3 : Math.min(0.4, (box.clientWidth - 420) / (n.w + 520));
    if (mobile()) api.flyTo(n.x + n.w / 2 + 200, n.y + n.h / 2, k, { bottom: Math.min(pathCard.offsetHeight, box.clientHeight * 0.55) }); else flyLeft(n.x + n.w / 2 + 200, n.y + n.h / 2, k, 392);
  };
  const pathStep = d => { path$.i = (path$.i + d + order.length) % order.length; pathShow(); };
  pathCard.addEventListener('click', e => {
    const ev = e.target.closest('[data-p-ev]'); if (ev) { path$.ev = +ev.dataset.pEv; pathShow(); return; }
    const b = e.target.closest('[data-p]'); if (!b) return;
    if (b.dataset.p === 'prev') { pathStop(); pathStep(-1); } else if (b.dataset.p === 'next') { pathStop(); pathStep(1); }
    else if (path$.timer) { pathStop(); } else { path$.timer = setInterval(() => pathStep(1), 2600); pathStep(1); }
  }, { signal });
  signal.addEventListener('abort', () => clearInterval(path$.timer));
  /* ---------- режимы ---------- */
  const HINTS = {
    marks: ['🔖 Маркеры', 'Слова вроде since, yesterday, already подсказывают время. Нажмите на слово: подсветятся все времена, с которыми оно встречается. Одно слово подходит к нескольким временам, поэтому решает смысл.'],
    bridges: ['🌉 Мосты', 'Нажмите на пару времён, которые путают: на реке появится мост между ними, а в карточке — отличие и проверка.'],
  };
  const setMode = m => {
    box.querySelectorAll('[data-trm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.trmMode === m)));
    close(); hint.hidden = !HINTS[m]; if (HINTS[m]) hint.innerHTML = `<button type="button" class="trm-ex-x" aria-label="Свернуть">–</button><p class="trm-ex-h">${HINTS[m][0]}</p><p class="trm-ex-t">${HINTS[m][1]}</p>`;
    diag.hidden = m !== 'diag'; pathCard.hidden = m !== 'path'; svg.classList.toggle('trm-boat-on', m === 'path'); if (m !== 'path') pathStop(); if (m === 'path') { path$.i = 0; pathShow(); } if (m === 'diag') { diag.querySelector('input').focus({ preventScroll: true }); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('trm-mode-game', game$.on);
    if (m === 'marks') api.flyTo(TRM.W / 2, TRM.MY + 280, Math.min(0.3, (box.clientWidth - 16) / (TRM.W - 400)));
    if (m === 'bridges') { const z = TRM.zones.find(x => x.key === 'bridges'); api.flyTo(z.x + z.w / 2, z.y + z.h / 2, Math.min(0.5, (box.clientWidth - 24) / (z.w + 120), (box.clientHeight - 24) / (z.h + 120))); }
    if (m === 'all') api.fit();
    if (game$.on) menu(); else game$.answered = false;
  };
  hint.addEventListener('click', e => { if (e.target.closest('.trm-ex-x')) hint.classList.toggle('is-min'); }, { signal });
  box.addEventListener('click', e => { const m = e.target.closest('[data-trm-mode]'); if (m) setMode(m.dataset.trmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
