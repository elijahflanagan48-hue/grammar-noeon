"use strict";
/* Карта правила Inversion: «Парк инверсий» на движке noeon-canvas.js. Данные — inversion-map-data.js.
   «Инверсия» у американских горок — это мёртвая петля. Предложение — поезд: слово-сигнал (never, only then…) отправляет его в петлю,
   и вагоны с подлежащим и глаголом меняются местами. Слева — колесо обозрения с глаголами, которые едут первыми, ниже — аттракционы-конструкции. */
const IVM_COL_W = 1260, IVM_GAP = 120, IVM_X0 = 220, IVM_HEAD = 220, IVM_ROW = 116, IVM_RGAP = 90;
const ivmColX = c => IVM_X0 + c * (IVM_COL_W + IVM_GAP);
const IVM_W = ivmColX(4) - IVM_GAP + IVM_X0;
const IVM_LV = ['', 'базовый', 'средний', 'продвинутый'];
// Поездки: [билет, путь (loop/full/line), было [[вагон, текст]…], стало, [три шага]]. Вагоны: w — сигнал, s — подлежащее, v — вспомогательный, m — глагол и остальное.
const IVM_RIDES = [
  ['never', 'loop', [['s', 'I'], ['v', 'have'], ['w', 'never'], ['m', 'heard such a story']], [['w', 'Never'], ['v', 'have'], ['s', 'I'], ['m', 'heard such a story']], ['Переносим never в начало.', 'Never впереди — значит, инверсия: поезд идёт в петлю.', 'Глагол have встал перед I.']],
  ['rarely', 'loop', [['s', 'He'], ['w', 'rarely'], ['m', 'smiles']], [['w', 'Rarely'], ['v', 'does'], ['s', 'he'], ['m', 'smile']], ['Переносим rarely в начало.', 'Rarely впереди — нужна инверсия. Вспомогательного глагола нет, поэтому берём does.', 'Does встал перед he, а smiles потерял -s.']],
  ['only later', 'loop', [['s', 'We'], ['m', 'understood'], ['w', 'only later']], [['w', 'Only later'], ['v', 'did'], ['s', 'we'], ['m', 'understand']], ['Переносим only later в начало.', 'Only later впереди — нужна инверсия. Время прошедшее, поэтому берём did.', 'Did встал перед we, а understood стал understand.']],
  ['on no account', 'loop', [['s', 'You'], ['v', 'must'], ['w', 'on no account'], ['m', 'touch it']], [['w', 'On no account'], ['v', 'must'], ['s', 'you'], ['m', 'touch it']], ['Переносим on no account в начало.', 'Запрет впереди — нужна инверсия.', 'Must встал перед you. Ещё одно not не нужно.']],
  ['so … that', 'loop', [['s', 'The wind'], ['v', 'was'], ['w', 'so strong'], ['m', 'that we left']], [['w', 'So strong'], ['v', 'was'], ['s', 'the wind'], ['m', 'that we left']], ['Переносим so strong в начало.', 'So + прилагательное впереди — нужна инверсия.', 'Was встал перед the wind.']],
  ['без if', 'loop', [['w', 'If'], ['s', 'I'], ['v', 'had'], ['m', 'known the truth']], [['v', 'Had'], ['s', 'I'], ['m', 'known the truth']], ['Убираем if.', 'Без if условие показывает инверсия.', 'Had встал перед I — и заменил if.']],
  ['on the hill', 'full', [['s', 'A church'], ['m', 'stood'], ['w', 'on the hill']], [['w', 'On the hill'], ['m', 'stood'], ['s', 'a church']], ['Переносим место в начало.', 'Место впереди — вперёд выходит сам глагол. Did не нужен.', 'Stood встал перед a church.']],
  ['yesterday', 'line', [['s', 'We'], ['m', 'stayed at home'], ['w', 'yesterday']], [['w', 'Yesterday'], ['s', 'we'], ['m', 'stayed at home']], ['Переносим yesterday в начало.', 'Yesterday — обычное слово времени. Инверсия не нужна, едем прямо.', 'We осталось перед stayed: порядок прежний.']],
];
function ivmLayout() {
  const items = [], zones = [], cabins = [], boards = [], tickets = [];
  const SY = 300, GY = 1300, SB = 1740; // небо, рельсы, конец площади
  const wheel = { x: ivmColX(0) + IVM_COL_W / 2 - 20, y: 930, r: 440 };
  IVM_CABINS.forEach((c, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 4, w = 336, h = 124, cx = wheel.x + Math.cos(a) * wheel.r, cy = wheel.y + Math.sin(a) * wheel.r;
    const [key, name, tense, plain, ex, ru, check] = c;
    cabins.push({ id: 'f' + i, key, name, tense, plain, ex, ru, check, x: cx - w / 2, y: cy - 40, w, h, cx, cy });
  });
  const tx0 = ivmColX(1) + 40, tw = (IVM_W - IVM_X0 - tx0 - 7 * 24) / 8;
  IVM_RIDES.forEach((r, i) => tickets.push({ id: 'r' + i, label: r[0], kind: r[1], x: tx0 + i * (tw + 24), y: GY + 250, w: tw, h: 120 }));
  const BY = SB + 80, BH = 470;
  IVM_TRACKS.forEach((t, i) => boards.push({ id: 't' + i, t, x: ivmColX(i), y: BY, w: IVM_COL_W, h: BH }));
  const legend = { x: ivmColX(3), y: BY, w: IVM_COL_W, h: BH };
  let top = BY + BH + 230;
  for (const row of [...new Set(IVM_ZONES.map(z => z.row))].sort((a, b) => a - b)) {
    const list = IVM_ZONES.filter(z => z.row === row).map(d => { const span = d.span || 1, per = span * 2; return { d, span, per, n: Math.ceil(d.chips.length / per) }; });
    const inner = Math.max(...list.map(l => l.n)) * IVM_ROW;
    list.forEach(({ d, span, per, n }) => {
      const x = ivmColX(d.col), w = span * IVM_COL_W + (span - 1) * IVM_GAP, chipW = (w - 60 - (per - 1) * 24) / per, pitch = inner / n;
      zones.push({ ...d, x, y: top, w, h: IVM_HEAD + inner + 24 });
      d.chips.forEach((r, i) => {
        const [name, pat, mean, e1, t1, plain, e2, t2, check, note = '', ref = ''] = r;
        items.push({ id: 'c' + items.length, zone: d.key, zoneTitle: d.title, zoneIcon: d.icon, ref: ref || d.ref, target: d.target, trap: d.key === 'traps', line: name.startsWith('→') || d.key === 'none',
          x: x + 30 + (i % per) * (chipW + 24), y: top + IVM_HEAD + Math.floor(i / per) * pitch, w: chipW, h: pitch - 16, name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), plain, check, note });
      });
    });
    top += IVM_HEAD + inner + 24 + IVM_RGAP;
  }
  return { items, zones, cabins, boards, tickets, legend, wheel, W: IVM_W, H: top + 40, SY, GY, SB, BY, BH, tx0, loop: { x: 3610, r: 430 }, x0: ivmColX(1) + 20, x1: IVM_W - 120 };
}
const IVM = ivmLayout();

/* ---------- отрисовка ---------- */
function ivmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function ivmFit(text, max, big) { return text.length > max * 1.25 ? Math.round(big * 0.74) : text.length > max ? Math.round(big * 0.86) : big; }
function ivmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
const ivmClean = s => s.replace(/^→\s*/, '');
function ivmChip(it) {
  const cy = it.y + it.h / 2, max = Math.floor((it.w - 60) / 13.2);
  return `<g class="ivm-st ivm-chip ivm-z-${it.zone}${it.trap ? ' ivm-trap' : it.line ? ' ivm-line' : ''}${it.plain ? ' ivm-has-plain' : ''}" data-st="${it.id}" tabindex="-1"><rect class="ivm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="20"/><rect class="ivm-stripe" x="${it.x}" y="${it.y}" width="12" height="${it.h}" rx="6"/>
    <text class="ivm-tn" x="${it.x + 34}" y="${cy - 6}" font-size="${ivmFit(it.name, 25, 34)}">${ivmEsc(it.name)}</text><text class="ivm-tp ivm-a" x="${it.x + 34}" y="${cy + 31}">${ivmEsc(ivmClip(it.pat, max))}</text>${it.plain ? `<text class="ivm-tp ivm-b" x="${it.x + 34}" y="${cy + 31}">${ivmEsc(ivmClip(it.plain, max))}</text>` : ''}</g>`;
}
function ivmZone(z) {
  const n = Math.round(z.w / 105), s = z.w / n, y = z.y, h = 46;
  const scallop = from => Array.from({ length: n }, (_, i) => i % 2 === from ? `M${z.x + i * s} ${y}h${s}v${h}a${s / 2} ${s / 2.6} 0 0 1 ${-s} 0z` : '').join('');
  return `<g class="ivm-zone ivm-z-${z.key}"><rect class="ivm-zr" x="${z.x}" y="${y + 10}" width="${z.w}" height="${z.h - 10}" rx="36"/><path class="ivm-aw1" d="${scallop(0)}"/><path class="ivm-aw2" d="${scallop(1)}"/>
    <text class="ivm-zi" x="${z.x + 34}" y="${y + 178}">${z.icon}</text><text class="ivm-zt" x="${z.x + 156}" y="${y + 154}">${ivmEsc(z.title)}</text>
    <text class="ivm-zs" x="${z.x + 158}" y="${y + 196}">${ivmEsc(z.sub)} · «${ivmEsc(z.park)}»</text>${[1, 2, 3].map(i => `<circle class="ivm-lv${i <= z.lv ? ' on' : ''}" cx="${z.x + z.w - 130 + i * 30}" cy="${y + 138}" r="10"/>`).join('')}</g>`;
}
// Рельсы: прямая, петля, прямая. Поезд едет по этой же кривой.
function ivmTrack(kind) {
  const { GY, x0, x1, loop } = IVM, r = loop.r;
  return kind === 'line' ? `M${x0} ${GY}H${x1}` : `M${x0} ${GY}H${loop.x}A${r} ${r} 0 0 0 ${loop.x} ${GY - 2 * r}A${r} ${r} 0 0 0 ${loop.x} ${GY}H${x1}`;
}
function ivmScene() {
  const { W, SY, GY, SB, wheel: w, loop, x0, x1 } = IVM, cy = GY - loop.r;
  const tri = (x, top) => `M${x} ${top}L${x - 60} ${GY + 40}M${x} ${top}L${x + 60} ${GY + 40}`;
  const posts = [loop.x - loop.r - 40, loop.x + loop.r + 40].map(x => `M${x} ${cy}V${GY + 40}`).join('') + `M${loop.x - loop.r - 40} ${cy}H${loop.x - loop.r}M${loop.x + loop.r + 40} ${cy}H${loop.x + loop.r}`;
  const ties = Array.from({ length: Math.floor((x1 - x0) / 70) }, (_, i) => `M${x0 + 20 + i * 70} ${GY + 6}v30`).join('');
  const ring = Array.from({ length: 36 }, (_, i) => { const a = i * Math.PI / 18, c = Math.cos(a), s = Math.sin(a); return `M${loop.x + c * loop.r} ${cy + s * loop.r}L${loop.x + c * (loop.r + 30)} ${cy + s * (loop.r + 30)}`; }).join('');
  const spokes = IVM.cabins.map(c => `M${w.x} ${w.y}L${c.cx} ${c.cy}`).join('');
  const bulbs = Array.from({ length: 40 }, (_, i) => { const a = i * Math.PI / 20; return `<circle class="ivm-bulb" cx="${w.x + Math.cos(a) * (w.r - 34)}" cy="${w.y + Math.sin(a) * (w.r - 34)}" r="8"/>`; }).join('');
  const hill = (a, b, top) => { const m = (a + b) / 2, y = x => { const t = Math.abs(x - m) / ((b - a) / 2); return top + (GY - top) * (1 - Math.cos(Math.PI * Math.min(1, t))) / 2; }; let d = ''; for (let x = a; x <= b; x += 46) d += `${x === a ? 'M' : 'L'}${x} ${y(x).toFixed(0)}`; for (let x = a + 92; x < b - 60; x += 92) d += `M${x} ${y(x).toFixed(0)}V${GY}`; return d; };
  const cloud = (x, y, k) => `<path class="ivm-cloud" d="M${x} ${y}a${60 * k} ${60 * k} 0 0 1 ${110 * k} ${-40 * k}a${80 * k} ${80 * k} 0 0 1 ${150 * k} ${10 * k}a${50 * k} ${50 * k} 0 0 1 ${60 * k} ${30 * k * 1}z"/>`;
  return `<g class="ivm-scene"><rect class="ivm-sky" x="40" y="${SY}" width="${W - 80}" height="${SB - SY}" rx="56"/><path class="ivm-ground" d="M40 ${GY + 40}H${W - 40}V${SB - 56}a56 56 0 0 1 -56 56H96a56 56 0 0 1 -56 -56z"/>
    ${cloud(1640, 560, 1.2)}${cloud(2500, 440, 0.9)}${cloud(4420, 500, 1.3)}${cloud(5100, 660, 0.9)}
    <path class="ivm-hill" d="${hill(4330, 5480, 560)}${hill(2420, 3080, 760)}"/>
    <path class="ivm-leg" d="${tri(w.x, w.y).replaceAll(String(w.x - 60), String(w.x - 250)).replaceAll(String(w.x + 60), String(w.x + 250))}"/><circle class="ivm-rim" cx="${w.x}" cy="${w.y}" r="${w.r}"/><circle class="ivm-rim2" cx="${w.x}" cy="${w.y}" r="${w.r - 68}"/><path class="ivm-spoke" d="${spokes}"/>${bulbs}
    <circle class="ivm-hub" cx="${w.x}" cy="${w.y}" r="176"/><text class="ivm-hub1" x="${w.x}" y="${w.y - 34}" text-anchor="middle">Какой глагол</text><text class="ivm-hub1" x="${w.x}" y="${w.y + 22}" text-anchor="middle">впереди?</text><text class="ivm-hub2" x="${w.x}" y="${w.y + 74}" text-anchor="middle">нажмите на кабинку</text>
    ${IVM.cabins.map(ivmCabin).join('')}
    <text class="ivm-sh" x="${x0 + 10}" y="${SY + 130}">Как работает инверсия</text><text class="ivm-sh2" x="${x0 + 14}" y="${SY + 190}">Обычно подлежащее стоит перед глаголом. Но если первым</text><text class="ivm-sh2" x="${x0 + 14}" y="${SY + 236}">поставить слово-сигнал, глагол выходит вперёд.</text>
    <g class="ivm-carkey">${[['w', 'сигнал'], ['s', 'подлежащее'], ['v', 'вспомогательный'], ['m', 'глагол и остальное']].map(([k, t], i) => `<rect class="ivm-c-${k}" x="${x0 + 14 + [0, 210, 500, 850][i]}" y="${SY + 280}" width="36" height="36" rx="10"/><text x="${x0 + 62 + [0, 210, 500, 850][i]}" y="${SY + 309}">${t}</text>`).join('')}</g>
    <path class="ivm-post" d="${posts}"/><path class="ivm-ties" d="${ties}${ring}"/><path class="ivm-rail" d="${ivmTrack('loop')}"/><path class="ivm-rail-in" d="${ivmTrack('loop')}"/>
    <path class="ivm-path" id="ivm-p-loop" d="${ivmTrack('loop')}"/><path class="ivm-path" id="ivm-p-line" d="${ivmTrack('line')}"/>
    <g class="ivm-st ivm-go" data-st="ride" tabindex="-1"><circle cx="${loop.x}" cy="${cy}" r="190"/><text class="ivm-go-k" x="${loop.x}" y="${cy - 60}" text-anchor="middle">пример</text><text class="ivm-go-w" x="${loop.x}" y="${cy + 10}" text-anchor="middle">never</text><path d="M${loop.x - 30} ${cy + 46}L${loop.x + 50} ${cy + 94}L${loop.x - 30} ${cy + 142}Z"/></g>
    <g class="ivm-st ivm-go" data-st="ride" tabindex="-1"><rect x="${x0 + 14}" y="${SY + 420}" width="500" height="150" rx="75"/><path d="M${x0 + 84} ${SY + 450}L${x0 + 164} ${SY + 495}L${x0 + 84} ${SY + 540}Z"/><text x="${x0 + 196}" y="${SY + 516}">Поехали</text></g>
    <g class="ivm-train"></g>
    <text class="ivm-cap" x="${x0 + 14}" y="${GY + 112}">Было</text><text class="ivm-cap-t" data-cap="a" x="${x0 + 14}" y="${GY + 172}"></text>
    <text class="ivm-cap" x="${loop.x + 160}" y="${GY + 112}">Стало</text><text class="ivm-cap-t ivm-cap-b" data-cap="b" x="${loop.x + 160}" y="${GY + 172}"></text>
    <text class="ivm-cap" x="${x0 + 14}" y="${GY + 230}">🎟 Выберите пример</text>
    ${IVM.tickets.map(ivmTicket).join('')}</g>`;
}
function ivmCabin(c) {
  return `<g class="ivm-st ivm-cabin" data-st="${c.id}" tabindex="-1"><path class="ivm-hang" d="M${c.cx} ${c.cy}L${c.x + 60} ${c.y + 10}M${c.cx} ${c.cy}L${c.x + c.w - 60} ${c.y + 10}"/><rect class="ivm-cb" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="34"/>
    <text class="ivm-cn" x="${c.cx}" y="${c.y + 60}" text-anchor="middle" font-size="${c.name.length > 15 ? 30 : 42}">${c.name}</text><text class="ivm-ct" x="${c.cx}" y="${c.y + 98}" text-anchor="middle">${c.tense}</text></g>`;
}
function ivmTicket(t) {
  const { x, y, w, h } = t, n = 16;
  return `<g class="ivm-st ivm-ticket ivm-k-${t.kind}" data-st="${t.id}" tabindex="-1"><path d="M${x + n} ${y}H${x + w - n}V${y + h / 2 - n}a${n} ${n} 0 0 0 0 ${2 * n}V${y + h}H${x + n}V${y + h / 2 + n}a${n} ${n} 0 0 0 0 ${-2 * n}z"/><text class="ivm-tk" x="${x + w / 2}" y="${y + 58}" text-anchor="middle" font-size="${t.label.length > 11 ? 38 : 46}">${t.label}</text><text class="ivm-tk2" x="${x + w / 2}" y="${y + 96}" text-anchor="middle">${{ loop: 'did, have, can… вперёд', full: 'сам глагол вперёд', line: 'без инверсии' }[t.kind]}</text></g>`;
}
function ivmBoard(b) {
  const [key, icon, title, pat, ex, text] = b.t, x = b.x, y = b.y;
  const words = text.split(' '), lines = ['']; words.forEach(w => { if ((lines.at(-1) + ' ' + w).length > 58) lines.push(''); lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim(); });
  return `<g class="ivm-st ivm-board ivm-k-${key}" data-st="${b.id}" tabindex="-1"><rect class="ivm-bb" x="${x}" y="${y}" width="${b.w}" height="${b.h}" rx="40"/><text class="ivm-bi" x="${x + 40}" y="${y + 106}">${icon}</text><text class="ivm-bh" x="${x + 172}" y="${y + 100}">${title}</text>
    <text class="ivm-bp" x="${x + 44}" y="${y + 178}">${pat}</text><rect class="ivm-be" x="${x + 40}" y="${y + 210}" width="${b.w - 80}" height="110" rx="26"/><text class="ivm-bx" x="${x + 72}" y="${y + 282}">${ivmEsc(ex)}</text>
    ${lines.map((l, i) => `<text class="ivm-bt" x="${x + 44}" y="${y + 376 + i * 44}">${l}</text>`).join('')}</g>`;
}
function ivmLegend() {
  const l = IVM.legend, x = l.x, y = l.y;
  const rows = [['→', 'в названии карточки — порядок обычный, инверсии нет'], ['●', 'точки у вывески — уровень: базовый, средний, продвинутый'], ['⇄', 'режим «Без инверсии» — та же мысль обычным порядком'], ['🎡', 'кабинки — какой глагол ставить вперёд'], ['🎮', 'пять игр и быстрая тренировка']];
  return `<g class="ivm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="ivm-bi" x="${x + 40}" y="${y + 106}">🗺</text><text class="ivm-bh" x="${x + 172}" y="${y + 100}">Подсказки</text>${rows.map(([i, t], n) => `<text class="ivm-li" x="${x + 70}" y="${y + 182 + n * 58}" text-anchor="middle">${i}</text><text class="ivm-lt" x="${x + 112}" y="${y + 182 + n * 58}">${t}</text>`).join('')}</g>`;
}
function inversionMapSvg() {
  const { W, H, SY, BY, BH } = IVM, flags = Array.from({ length: 56 }, (_, i) => `M${80 + i * (W - 160) / 56} 246h${(W - 160) / 56 - 14}l${-((W - 160) / 56 - 14) / 2} 44z`);
  return `<svg class="ivm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Inversion, Парк инверсий">
    <defs><linearGradient id="ivm-g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ivm-s0"/><stop offset="1" class="ivm-s1"/></linearGradient></defs>
    <rect class="ivm-park" x="40" y="${BY - 160}" width="${W - 80}" height="${H - BY + 120}" rx="56"/>${ivmScene()}
    <g class="ivm-sign"><rect x="40" y="40" width="${W - 80}" height="200" rx="48"/><text class="ivm-fi" x="${IVM_X0}" y="180">🎢</text><text class="ivm-fh" x="${IVM_X0 + 175}" y="174">Парк инверсий</text>
      <text class="ivm-ft" x="${W - 200}" y="130" text-anchor="end">Обычно: подлежащее, потом глагол.</text><text class="ivm-ft" x="${W - 200}" y="178" text-anchor="end">Инверсия: глагол едет впереди подлежащего.</text></g>
    <path class="ivm-fl1" d="${flags.filter((_, i) => i % 3 === 0).join('')}"/><path class="ivm-fl2" d="${flags.filter((_, i) => i % 3 === 1).join('')}"/><path class="ivm-fl3" d="${flags.filter((_, i) => i % 3 === 2).join('')}"/>
    ${IVM.boards.map(ivmBoard).join('')}${ivmLegend()}<text class="ivm-hl" x="${W / 2}" y="${BY + BH + 140}" text-anchor="middle">Все виды инверсии · нажмите на карточку</text>
    ${IVM.zones.map(ivmZone).join('')}${IVM.items.map(ivmChip).join('')}</svg>`;
}
function inversionMapHtml() {
  const modes = `<span class="ivm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['plain', '⇄', 'Без инверсии'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-ivm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="ivm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="ivm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: never, only, без if, я тоже…" autocomplete="off" spellcheck="false"><span class="nc-results ivm-results" hidden></span></label>`;
  return `<section class="ivm-wrap" id="iv-park" aria-labelledby="ivm-title">
    <div class="ivm-head"><div><p class="eyebrow">Карта правила</p><h2 id="ivm-title">Парк инверсий</h2><p>Предложение — это поезд, слова — вагоны. Если вперёд вынести слово-сигнал, поезд идёт в петлю, и глагол встаёт перед подлежащим. Посмотрите пример, а ниже на карте — все виды инверсии.</p></div></div>
    ${noeonCanvasShell('ivm-canvas', 'Карта правила «Парк инверсий». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function ivmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function ivmCheck(text) {
  const m = text && text.match(/\[([^\]]+)\]/); if (!m) return '';
  const opts = m[1].split('|');
  return `<div class="ivm-check"><p class="ivm-ch-h">Проверьте себя</p><p class="ivm-ch-q">${ivmEsc(text.replace(m[0], '___')).replace('___', '<span class="ivm-gap">___</span>')}</p><div class="ivm-ch-o">${ivmShuffle(opts).map(o => `<button type="button"${o === opts[0] ? ' data-ok' : ''}>${ivmEsc(o)}</button>`).join('')}</div></div>`;
}
const ivmMarked = t => ivmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function ivmFlipBlock(inv, plain, ru = '') {
  return `<div class="ivm-flipbox"><p class="ivm-fl-b"><span class="ivm-pill ivm-pill-b">обычно</span>${ivmEsc(plain)}</p><p class="ivm-fl-a"><span class="ivm-pill ivm-pill-a">инверсия</span>${ivmEsc(inv)}</p>${ru ? `<p class="ivm-ru">${ivmEsc(ru)}</p>` : ''}<button type="button" class="ivm-flip" aria-pressed="false">⇄ Сказать без инверсии</button></div>`;
}
const ivmLinks = (target, ref) => `<a class="button primary ivm-practice" href="#practice/inversion/${target}">Практика →</a><a class="ivm-rule" href="#theory/inversion/${ref}" data-ivm-rule="${ref}">Подробно в правиле →</a>`;
function ivmPanelHtml(id) {
  if (id[0] === 't') {
    const [key, icon, title, pat, , text, ref, pairs] = IVM_TRACKS[+id.slice(1)];
    return `<header><span class="ivm-badge ivm-k-${key}">${icon} Порядок слов</span><h3>${title}</h3><p class="ivm-pat">${pat}</p><p class="ivm-mean">${text}</p></header>
      <ol class="ivm-pairs">${pairs.map(p => `<li><p class="ivm-was">${ivmMarked(p[0])}</p><p class="ivm-now">${ivmMarked(p[1])}</p></li>`).join('')}</ol><a class="ivm-rule" href="#theory/inversion/${ref}" data-ivm-rule="${ref}">Подробно в правиле →</a>`;
  }
  if (id[0] === 'f') {
    const c = IVM.cabins[+id.slice(1)];
    return `<header><span class="ivm-badge ivm-k-loop">🎡 Какой глагол впереди?</span><h3>${c.name}</h3><p class="ivm-pat">${c.tense}</p></header>
      ${ivmFlipBlock(c.ex, c.plain, c.ru)}
      <p class="ivm-note">${['ds', 'dd'].includes(c.key) ? 'Вспомогательного глагола в обычной фразе нет — добавляем его, а глагол возвращается в начальную форму.' : 'Глагол уже есть во фразе: он просто переезжает вперёд. Если глаголов несколько, едет только первый.'}</p>${ivmCheck(c.check)}<a class="ivm-rule" href="#theory/inversion/iv-machine" data-ivm-rule="iv-machine">Станок инверсии в правиле →</a>`;
  }
  const it = IVM.items[+id.slice(1)];
  const note = it.note ? `<p class="ivm-note">${ivmEsc(it.note)}</p>` : '';
  const exs = it.trap ? `<ul class="ivm-exs"><li class="ivm-bad"><span class="ivm-ex">${ivmEsc(it.ex[0][0])}</span></li><li class="ivm-good"><span class="ivm-ex">${ivmEsc(it.ex[1]?.[0] || '')}</span></li></ul>`
    : `${it.plain ? ivmFlipBlock(it.ex[0][0], it.plain, it.ex[0][1]) : ''}<ul class="ivm-exs">${it.ex.slice(it.plain ? 1 : 0).map(([e, r]) => `<li><span class="ivm-ex">${ivmEsc(e)}</span><span class="ivm-ru">${ivmEsc(r)}</span></li>`).join('')}</ul>`;
  return `<header><span class="ivm-badge ivm-z-${it.zone}">${it.zoneIcon} ${ivmEsc(it.zoneTitle)}</span>${it.line && !it.trap ? '<span class="ivm-straight">→ порядок обычный, инверсии нет</span>' : ''}<h3>${ivmEsc(it.trap ? it.name : ivmClean(it.name))}</h3><p class="ivm-pat">${it.trap ? '✓ ' : ''}${ivmEsc(it.pat)}</p><p class="ivm-mean">${ivmEsc(it.mean)}</p></header>
    ${exs}${note}${ivmCheck(it.check)}${ivmLinks(it.target, it.ref)}`;
}

/* ---------- поезд ---------- */
// Три шага: слово-сигнал переезжает в начало (на прямой, хорошо видно) → петля → глагол стоит перед подлежащим.
function ivmRide(svg, onStep) {
  const g = svg.querySelector('.ivm-train'), caps = k => svg.querySelector(`[data-cap="${k}"]`), paths = { loop: svg.querySelector('#ivm-p-loop'), line: svg.querySelector('#ivm-p-line') };
  const width = t => Math.round(t.length * 31 + 76), GAP = 14, ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let cars = [], ride = null, len = 0, path = null, raf = 0, now = null;
  const offsets = (list, key) => { let o = 0; const r = {}; for (const [id, t] of [...list].reverse()) { const w = width(t); r[id] = { o: o + w / 2, w, t }; o += w + GAP; } cars.forEach(c => { c[key] = r[c.id] || null; }); return o; };
  const text = list => list.map(x => x[1]).join(' ') + (ride[0] === 'без if' ? '…' : '.');
  const place = (head, from, to, e, hop = 0) => cars.forEach(c => {
    const A = c[from], B = c[to]; if (!A && !B) { c.el.setAttribute('visibility', 'hidden'); return; } c.el.removeAttribute('visibility');
    const a = A || B, b = B || A, off = a.o + (b.o - a.o) * e, w = a.w + (b.w - a.w) * e, s = A && B ? 1 : B ? e : 1 - e;
    const at = Math.max(0, Math.min(len, head - off)), p = path.getPointAtLength(at), q = path.getPointAtLength(Math.min(len, at + 4)), q0 = path.getPointAtLength(Math.max(0, at - 4));
    const deg = Math.atan2(q.y - q0.y, q.x - q0.x) * 180 / Math.PI, want = (e < 0.5 ? A || B : B || A).t;
    if (c.shown !== want) { c.shown = want; c.txt.textContent = want; }
    c.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - (c.id === 'w' ? hop : 0)).toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${s.toFixed(3)})`);
    c.box.setAttribute('x', -w / 2); c.box.setAttribute('width', w); c.wh.setAttribute('transform', `scale(${(w / 100).toFixed(3)} 1)`);
  });
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const mark = on => cars.forEach(c => c.el.classList.toggle('is-swapped', on && ride[1] !== 'line' && (c.id === 's' || c.id === (ride[1] === 'full' ? 'm' : 'v'))));
  const order = n => n === 0 ? ride[2] : n === 3 ? ride[3] : ride.mid;
  const step = n => onStep?.({ n, ride, words: order(n), text: n ? ride[4][n - 1] : 'Обычный порядок: сначала подлежащее, потом глагол.' });
  const load = i => {
    stop(); ride = IVM_RIDES[i]; path = paths[ride[1] === 'line' ? 'line' : 'loop']; len = path.getTotalLength();
    const w = ride[3].find(x => x[0] === 'w'), rest = ride[2].filter(x => x[0] !== 'w').map(([id, t]) => [id, id === 's' ? ride[3].find(x => x[0] === 's')[1] : t]);
    ride.mid = w ? [w, ...rest] : rest;
    cars = [...new Set([...ride[2], ...ride[3]].map(x => x[0]))].map(id => ({ id }));
    g.innerHTML = cars.map(c => `<g class="ivm-car ivm-c-${c.id}"><rect y="-132" height="112" rx="26"/><g class="ivm-wh"><path d="M-40 -20h20M20 -20h20"/></g><text y="-58" text-anchor="middle"></text></g>`).join('');
    [...g.children].forEach((el, n) => Object.assign(cars[n], { el, box: el.querySelector('rect'), wh: el.querySelector('.ivm-wh'), txt: el.querySelector('text') }));
    ride.start = Math.max(offsets(ride[2], 'A'), offsets(ride.mid, 'M')) + 30; ride.total = offsets(ride[3], 'B');
    svg.querySelector('.ivm-go-w').textContent = ride[0]; svg.querySelectorAll('.ivm-ticket').forEach((t, n) => t.classList.toggle('is-on', n === i));
    place(ride.start, 'A', 'M', 0); now = ride.start - ride.total / 2; caps('a').textContent = text(ride[2]); caps('b').textContent = '…'; step(0);
  };
  const run = (onFrame, onEnd) => {
    stop(); mark(false); const loopLen = path === paths.loop ? 2 * Math.PI * IVM.loop.r : 0, inAt = IVM.loop.x - IVM.x0, out = inAt + loopLen + 150 + ride.total, from = ride.start;
    let said = 0; const say = n => { if (said < n) { said = n; step(n); if (n === 3) { mark(true); caps('b').textContent = text(ride[3]); } } };
    const finish = () => { raf = 0; place(out, 'M', 'B', 1); say(3); onEnd?.(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); onFrame?.(path.getPointAtLength(out - ride.total / 2)); return; }
    // Подъезд быстрый, в петле поезд едет медленно: там глагол и подлежащее меняются местами, и в этот же момент меняется пояснение.
    const W = [1100, 1500, 900], go = W[0] + W[1] + W[2], t0 = performance.now(), half = ride.total / 2, c0 = from - half, c3 = out - half;
    const herm = (p0, p1, v0, v1, T, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * T * v0 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * T * v1; };
    const L = loopLen ? [1500, 3600, 1500] : [0, 0, 3400], v = loopLen / (L[1] || 1), dur = L[0] + L[1] + L[2];
    const centre = d => !loopLen ? c0 + (c3 - c0) * ease(d / dur) : d < L[0] ? herm(c0, inAt, 0, v, L[0], d / L[0]) : d < L[0] + L[1] ? inAt + v * (d - L[0]) : herm(inAt + loopLen, c3, v, 0, L[2], (d - L[0] - L[1]) / L[2]);
    const sw0 = inAt + loopLen * 0.1, sw1 = inAt + loopLen * 0.5;
    const tick = t => {
      const d = t - t0; let head = from;
      if (d < W[0]) place(from, 'A', 'M', 0);
      else if (d < W[0] + W[1]) { say(1); const e = ease((d - W[0]) / W[1]); place(from, 'A', 'M', e, Math.sin(Math.PI * e) * 190); }
      else if (d < go) { say(2); place(from, 'A', 'M', 1); }
      else { const c = centre(Math.min(dur, d - go)), e = loopLen ? ease(Math.max(0, Math.min(1, (c - sw0) / (sw1 - sw0)))) : 0; head = c + half; place(head, 'M', 'B', e); if (loopLen ? e >= 0.5 : d - go > dur / 2) say(3); }
      onFrame?.(path.getPointAtLength(Math.max(0, Math.min(len, head - ride.total / 2))));
      if (d < go + dur) raf = requestAnimationFrame(tick); else finish();
    };
    raf = requestAnimationFrame(tick);
  };
  return { load, run, stop, busy: () => !!raf };
}

/* ---------- запуск ---------- */
let inversionMapAbort = null;
function initialiseInversionMap(root) {
  const box = root.querySelector('#ivm-canvas'); if (!box) return;
  inversionMapAbort?.abort(); inversionMapAbort = new AbortController(); const signal = inversionMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) inversionMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = inversionMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${IVM.W} ${IVM.H}"><rect class="ivm-mini ivm-mini-sky" x="40" y="${IVM.SY}" width="${IVM.W - 80}" height="${IVM.SB - IVM.SY}" rx="60"/>${IVM.zones.map(z => `<rect class="ivm-mini ivm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const panel = document.createElement('aside'); panel.className = 'nc-panel ivm-panel'; panel.hidden = true; panel.setAttribute('aria-live', 'polite'); box.append(panel);
  const game = document.createElement('div'); game.className = 'nc-ui ivm-game'; game.hidden = true; box.append(game);
  const guide = document.createElement('div'); guide.className = 'nc-ui ivm-guide'; guide.setAttribute('role', 'region'); guide.setAttribute('aria-label', 'Пример по шагам'); box.append(guide);
  guide.innerHTML = `<div class="ivm-gd-top"><b class="ivm-gd-n"></b><span class="ivm-gd-dots" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="ivm-gd-x" aria-label="Скрыть пояснение">✕</button></div><p class="ivm-gd-s" lang="en"></p><p class="ivm-gd-t" aria-live="polite"></p>
    <div class="ivm-gd-b"><button type="button" class="ivm-gd-again">▶ Показать</button><button type="button" class="ivm-gd-next">Следующий пример →</button><button type="button" class="ivm-gd-all">Все виды инверсии ↓</button></div>`;
  const gd = k => guide.querySelector('.ivm-gd-' + k); let guideOff = false;
  const showGuide = on => { const v = on && !guideOff && !game$.on && panel.hidden; guide.hidden = !v; box.classList.toggle('ivm-guided', v); };
  const svg = world.querySelector('svg'); let rideNo = 0;
  const train = ivmRide(svg, ({ n, ride: rd, words, text }) => {
    gd('n').textContent = `Пример ${rideNo + 1} из ${IVM_RIDES.length} · ${rd[0]}`; const was = {}; [...gd('s').children].forEach(x => { was[x.dataset.w] = x.getBoundingClientRect(); });
    gd('s').innerHTML = words.map(([id, t]) => `<span data-w="${id}" class="ivm-w-${id}${n === 3 && rd[1] !== 'line' && (id === 's' || id === (rd[1] === 'full' ? 'm' : 'v')) ? ' is-swapped' : ''}">${ivmEsc(t)}</span>`).join('');
    if (n && !matchMedia('(prefers-reduced-motion: reduce)').matches) [...gd('s').children].forEach(x => { const a = was[x.dataset.w], b = x.getBoundingClientRect(); x.animate(a ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }); });
    gd('t').innerHTML = `${n ? `<b>${n}.</b> ` : ''}${ivmEsc(text)}`; guide.querySelectorAll('.ivm-gd-dots i').forEach((d, i) => d.classList.toggle('on', i < n)); gd('again').textContent = n === 3 ? '↻ Ещё раз' : '▶ Показать';
  });
  const game$ = { on: false, kind: null, answered: false };
  train.load(0);
  signal.addEventListener('abort', () => train.stop());
  const mobile = () => box.clientWidth < 700;
  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id[0] === 'f' ? IVM.cabins[+id.slice(1)] : id[0] === 't' ? IVM.boards[+id.slice(1)] : IVM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('ivm-jump'); void el.getBBox(); el.classList.add('ivm-jump'); };
  const off = () => svg.querySelectorAll('.ivm-st.is-on:not(.ivm-ticket)').forEach(n => n.classList.remove('is-on'));
  const open = (id, fly = true) => {
    off(); const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el);
    panel.innerHTML = `<button type="button" class="ivm-close" aria-label="Закрыть">✕</button>${ivmPanelHtml(id)}`; panel.hidden = false; panel.scrollTop = 0; showGuide(false);
    if (box.classList.contains('ivm-mode-plain')) panel.querySelectorAll('.ivm-flip').forEach(f => f.click());
    if (fly) { const it = obj(id); api.flyTo(it.x + it.w / 2, it.y + it.h / 2, Math.min(Math.max(api.v.k, mobile() ? 0.5 : 0.6), (box.clientWidth - 16) / (it.w + 60)), panelSpace()); }
  };
  const close = () => { panel.hidden = true; off(); inScene(); };
  // Вид на поезд: сцена целиком на компьютере; на телефоне камера едет за поездом. Снизу место занимает пояснение.
  const sceneView = x => {
    const bw = box.clientWidth, bh = box.clientHeight, gh = guide.hidden ? 0 : guide.offsetHeight + 14, room = bh - 64 - gh, m = mobile();
    const y0 = m ? IVM.GY - 2 * IVM.loop.r - 60 : IVM.SY + 10, y1 = m ? IVM.GY + 70 : IVM.GY + 200, k = Math.min(m ? 0.27 : 0.42, room / (y1 - y0), m ? 1 : bw / (IVM.x1 - IVM.x0 + 60));
    return { k, x: bw / 2 - (m ? x : (IVM.x0 + IVM.x1) / 2) * k, y: m ? 64 + room / 2 - (y0 + y1) / 2 * k : 72 - y0 * k + Math.max(0, Math.min(60, (room - (y1 - y0) * k) / 2)) };
  };
  let api = null, follow = false, sceneT = 0;
  const inScene = () => { if (!api) return; showGuide((box.clientHeight / 2 - api.v.y) / api.v.k < IVM.SB + 120); };
  const ride = i => {
    close(); rideNo = i; guideOff = false; train.load(i); showGuide(true);
    const t = sceneView(IVM.x0 + 740); api.animateTo(t.x, t.y, t.k, 400); follow = mobile();
    clearTimeout(ride.t); ride.t = setTimeout(() => { if (!signal.aborted) train.run(p => { if (!follow) return; const c = sceneView(Math.max(p.x, IVM.x0 + 740)); api.v.k = c.k; api.v.x = c.x; api.v.y = c.y; api.apply(); }); }, 450);
  };
  const settle = () => { clearTimeout(sceneT); sceneT = setTimeout(() => { if (!signal.aborted && !follow) inScene(); }, 350); };
  box.addEventListener('pointerdown', e => { if (!e.target.closest('.nc-ui,.nc-panel')) follow = false; autoplay = false; }, { signal, capture: true });
  box.addEventListener('pointerup', settle, { signal }); box.addEventListener('wheel', () => { follow = false; autoplay = false; settle(); }, { signal, passive: true });
  guide.addEventListener('click', e => {
    if (e.target.closest('.ivm-gd-x')) { guideOff = true; showGuide(false); return; }
    if (e.target.closest('.ivm-gd-again')) { ride(rideNo); return; }
    if (e.target.closest('.ivm-gd-next')) { ride((rideNo + 1) % IVM_RIDES.length); return; }
    if (e.target.closest('.ivm-gd-all')) { follow = false; train.stop(); train.load(rideNo); showGuide(false); const z = IVM.zones, m = mobile(), a = z[0], k = m ? (box.clientWidth - 16) / (a.w + 40) : box.clientWidth / (IVM.W - 40), y = a.y - 190; api.animateTo(m ? 8 - (a.x - 20) * k : (box.clientWidth - IVM.W * k) / 2, 64 - y * k, k, 600); }
  }, { signal });
  // Первый пример показываем сами, когда пояснение под поездом видно целиком и карту ещё не трогали.
  let autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) { seen.disconnect(); setTimeout(() => { if (autoplay && !signal.aborted && box.isConnected && panel.hidden && !game$.on) ride(0); }, 700); } }, { threshold: 0.9 });
  seen.observe(guide); signal.addEventListener('abort', () => seen.disconnect());
  let lodT = 0, lodT0 = 0;
  api = initialiseNoeonCanvas(box, {
    W: IVM.W, H: IVM.H, signal, minK: 0.05, maxK: 1.6,
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { const lo = k < 0.22, ti = k < 0.12; if (box.classList.contains('lod-low') !== lo) box.classList.toggle('lod-low', lo); if (box.classList.contains('lod-tiny') !== ti) box.classList.toggle('lod-tiny', ti); }, lodT0 ? 220 : 0); lodT0 = 1; },
    onTap: e => { const st = e.target?.closest?.('[data-st]'); if (st) { if (game$.on) { if (!game$.kind || game$.answered) { if (/^[cft]/.test(st.dataset.st)) open(st.dataset.st); } return; } const id = st.dataset.st; if (id === 'ride') ride(rideNo); else if (id[0] === 'r') ride(+id.slice(1)); else open(id); } else if (!panel.hidden) close(); },
    start: ({ v, apply }) => { showGuide(true); const c = sceneView(IVM.x0 + 740); v.k = c.k; v.x = c.x; v.y = c.y; apply(); },
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('.ivm-close')) { close(); return; }
    const flip = e.target.closest('.ivm-flip');
    if (flip) { const on = flip.getAttribute('aria-pressed') !== 'true'; flip.setAttribute('aria-pressed', String(on)); flip.closest('.ivm-flipbox').classList.toggle('is-plain', on); flip.textContent = on ? '🎢 Вернуть инверсию' : '⇄ Сказать без инверсии'; return; }
    const opt = e.target.closest('.ivm-ch-o button');
    if (opt) { const c = opt.closest('.ivm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad');
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.ivm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-ivm-rule]');
    if (rule && typeof revealInversionAnchor === 'function') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); revealInversionAnchor(document.querySelector('.theory-content'), rule.dataset.ivmRule); return; }
    if (e.target.closest('.ivm-practice') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  // поиск
  const input = box.querySelector('.ivm-search input'), results = box.querySelector('.ivm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»“”✗✓…—]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...IVM.boards.map(b => ({ id: b.id, name: b.t[2], sub: 'Порядок слов · ' + b.t[3], words: [b.t[2], b.t[3], b.t[4], b.t[5]] })), ...IVM.cabins.map(c => ({ id: c.id, name: c.name, sub: 'Какой глагол впереди · ' + c.tense, words: [c.name, c.tense, c.ex, c.plain, c.ru] })),
    ...IVM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, it.plain, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${ivmEsc(h.name)}</b><small>${ivmEsc(h.sub)}</small></button>`).join('') : '<span class="ivm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); if (game$.on) setMode('all'); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const gap = s => ivmEsc(s).replace('___', '<span class="ivm-gap">___</span>');
  const cut = t => { const m = t.match(/\[([^\]]+)\]/); return { s: t.replace(m[0], '___'), o: m[1].split('|') }; };
  const repairPool = () => {
    const traps = IVM.items.filter(it => it.trap).map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean, open: it.id }));
    const extra = (window.NoeonGamesData?.inversion?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why }; }).filter(Boolean);
    return [...traps, ...extra];
  };
  const checks = [...IVM.cabins, ...IVM.items].filter(it => it.check), WAYS = ['Как в вопросе: сначала do, did, have, can, was…', 'Сразу сам глагол, без do и did', 'Обычный порядок: кто, потом глагол'],
    WAY_EX = { [WAYS[0]]: ['Never', 'did I', 'see it'], [WAYS[1]]: ['Here', 'comes the bus', ''], [WAYS[2]]: ['Yesterday', 'I saw', 'it'] };
  const GAMES = {
    loop: { title: 'Нужна ли инверсия?', icon: '🎢', about: 'выберите порядок слов по началу фразы', pool: () => IVM_LOOP, ask: w => ({ q: `<span class="ivm-g-s">${ivmEsc(w[0])}</span><small>Какой порядок слов будет дальше?</small>`, opts: WAYS, ex: WAY_EX, right: WAYS[w[1]], why: `${w[2]} — ${w[3]}` }) },
    train: { title: 'Собери предложение', icon: '🧩', about: 'как в TOEFL: одно слово лишнее', pool: () => IVM_TRAIN, ask: w => ({ build: true, q: `<span class="ivm-g-s">${ivmEsc(w[0])}</span>`, words: w[1].split('|'), extra: w[2], why: `${w[1].replaceAll('|', ' ')} — ${w[3]}` }) },
    aux: { title: 'Какой глагол?', icon: '🎡', about: 'do, did, had или be', pool: () => IVM_AUX, ask: l => { const [t, why] = l.split('::'), { s, o } = cut(t); return { q: `<span class="ivm-g-s">${gap(s)}</span>`, opts: ivmShuffle(o), right: o[0], why }; } },
    repair: { title: 'Верно или нет?', icon: '🔧', about: 'найдите неправильный порядок слов', pool: repairPool, ask: it => { const bad = Math.random() < 0.5; return { q: `<span class="ivm-g-s">${ivmEsc(bad ? it.bad : it.good)}</span><small>Порядок слов правильный?</small>`, opts: ['✅ Верно', '❌ Ошибка'], right: bad ? '❌ Ошибка' : '✅ Верно', why: `${it.good} — ${it.why}`, open: it.open }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вставьте пропущенное', pool: () => checks, ask: it => { const { s, o } = cut(it.check); return { q: `<span class="ivm-g-s">${gap(s)}</span>`, opts: ivmShuffle(o), right: o[0], why: `${ivmClean(it.name)} — ${it.mean || it.tense}`, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('ivm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('ivm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.inversion);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['inversion'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="ivm-g-h">Игры в парке</p><div class="ivm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="ivm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="ivm-g-end">Выйти из игр</button>`; };
  const drawBuild = () => { const q = game$.q, line = game.querySelector('.ivm-b-line'), pool = game.querySelector('.ivm-b-pool');
    line.innerHTML = q.line.map(n => `<button type="button" data-out="${n}">${ivmEsc(q.tiles[n])}</button>`).join('') || '<span>Нажимайте на слова по порядку</span>';
    pool.innerHTML = q.tiles.map((t, n) => `<button type="button" data-in="${n}"${q.line.includes(n) ? ' disabled' : ''}>${ivmEsc(t)}</button>`).join('');
    game.querySelector('.ivm-b-go').disabled = q.line.length < 2; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    const head = `<div class="ivm-g-top"><p class="ivm-g-h">${G.icon} ${G.title}</p><p class="ivm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="ivm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="ivm-g-q">${q.q}</p>`;
    if (q.build) { q.tiles = ivmShuffle([...q.words, q.extra]); q.line = []; game.innerHTML = `${head}<div class="ivm-b-line" aria-live="polite" lang="en"></div><div class="ivm-b-pool" lang="en"></div><button type="button" class="ivm-b-go">Проверить</button>`; drawBuild(); }
    else game.innerHTML = `${head}<div class="ivm-g-o${q.ex ? ' ivm-g-ways' : ''}">${q.opts.map(o => `<button type="button" data-g="${ivmEsc(o)}">${ivmEsc(o)}${q.ex ? `<small lang="en">${q.ex[o][0]} <b>${q.ex[o][1]}</b> ${q.ex[o][2]}</small>` : ''}</button>`).join('')}</div>`;
    game.classList.remove('ivm-shake', 'ivm-pop'); };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Вы прошли все петли.' : ok >= 7 ? 'Почти без остановок.' : ok >= 5 ? 'Неплохо, но нужен ещё круг.' : 'Загляните в правило и прокатитесь ещё раз.';
    game.innerHTML = `<div class="ivm-podium"><p class="ivm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '🎢' : ok >= 5 ? '🎠' : '🔧'}</p><p class="ivm-score"><b>${ok}</b> из ${game$.log.length}</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="ivm-miss">${ivmEsc(r.why)}</p>`).join('')}</div><div class="ivm-g-o"><button type="button" class="ivm-g-again">Ещё раз</button><button type="button" class="ivm-g-menu-b">Другая игра</button></div>`; };
  const startGame = k => { game$.kind = k; game$.list = ivmShuffle(GAMES[k].pool()).slice(0, 10); game$.i = 0; game$.log = []; close(); ask(); };
  const verdict = (ok, q) => { game$.answered = true; game$.log.push({ ok, why: q.why }); game.classList.add(ok ? 'ivm-pop' : 'ivm-shake'); if (!ok) try { navigator.vibrate?.(30); } catch {}
    game.insertAdjacentHTML('beforeend', `<p class="ivm-g-r ${ok ? 'ok' : 'bad'}">${ok ? '✓ Верно' : '✗ Нет'}: ${ivmEsc(q.why)}</p><button type="button" class="ivm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`); if (q.open) open(q.open, !mobile()); game.scrollTop = game.scrollHeight; };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.ivm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.ivm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.ivm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.ivm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    if (!game$.kind || game$.answered) return; const q = game$.q;
    if (q.build) {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]');
      if (i) { q.line.push(+i.dataset.in); drawBuild(); } else if (o) { q.line = q.line.filter(n => n !== +o.dataset.out); drawBuild(); }
      else if (e.target.closest('.ivm-b-go')) { const ok = q.line.map(n => q.tiles[n]).join('|') === q.words.join('|'); game.querySelectorAll('.ivm-b-line button,.ivm-b-pool button').forEach(b => { b.disabled = true; }); game.querySelector('.ivm-b-line').classList.add(ok ? 'ok' : 'bad'); game.querySelector('.ivm-b-pool').remove(); game.querySelector('.ivm-b-go').remove(); verdict(ok, q); }
      return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    const ok = b.dataset.g === q.right; if (!ok) b.classList.add('wrong'); verdict(ok, q);
  }, { signal });
  const setMode = m => {
    box.querySelectorAll('[data-ivm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ivmMode === m)));
    box.classList.toggle('ivm-mode-plain', m === 'plain'); if (m === 'plain') { close(); api.say('На карточках — та же мысль без инверсии', 2400); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (game$.on) { follow = false; showGuide(false); } if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('ivm-mode-game', game$.on);
    if (game$.on) menu(); else { game$.kind = null; game$.answered = false; inScene(); }
  };
  box.addEventListener('click', e => { const m = e.target.closest('[data-ivm-mode]'); if (m) setMode(m.dataset.ivmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
