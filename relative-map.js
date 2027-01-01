"use strict";
/* Карта правила Relative Clauses: «Детектив» на движке noeon-canvas.js. Данные — relative-map-data.js.
   Придаточное отвечает на вопрос «какой именно?», как примета подозреваемого. Два стенда. Опознание: без запятых фраза выделяет одного
   из нескольких, с запятыми добавляет подробность. Доска: два показания превращаются в одно, красная нить ведёт к повтору,
   он заменяется на who, which, whose… Сверху слова-связки с номерами улик, ниже папки с конструкциями. */
const RLM_COL_W = 1260, RLM_GAP = 120, RLM_X0 = 220, RLM_HEAD = 230, RLM_ROW = 116, RLM_RGAP = 90;
const rlmColX = c => RLM_X0 + c * (RLM_COL_W + RLM_GAP);
const RLM_W = rlmColX(4) - RLM_GAP + RLM_X0;
function rlmLayout() {
  const items = [], zones = [], jars = [], boards = [], tickets = [];
  const SY = 290, SB = 2110, half = (RLM_W - 2 * RLM_X0 - 120) / 2;
  const stove = { x: RLM_X0, y: 860, w: half, h: 1190 }, pot = { x: RLM_X0 + half + 120, y: 860, w: half, h: 1190 };
  const jw = (RLM_W - 2 * RLM_X0 - 6 * 36) / 7;
  RLM_TAGS.forEach((j, i) => jars.push({ id: 'f' + i, j, name: j[0], x: RLM_X0 + i * (jw + 36), y: 400, w: jw, h: 370 }));
  const tickets3 = (list, k, box) => { const per = list.length > 6 ? 4 : 3, tw = (half - 80 - (per - 1) * 24) / per; list.forEach((d, i) => tickets.push({ id: k + i, label: d[0], x: box.x + 40 + (i % per) * (tw + 24), y: box.y + 940 + Math.floor(i / per) * 116, w: tw, h: 96 })); };
  tickets3(RLM_SHELF, 'd', stove); tickets3(RLM_JOIN, 'p', pot);
  const BY = SB + 80, BH = 430;
  RLM_ASK.forEach((t, i) => boards.push({ id: 't' + i, t, x: rlmColX(i), y: BY, w: RLM_COL_W, h: BH }));
  const legend = { x: rlmColX(3), y: BY, w: RLM_COL_W, h: BH };
  let top = BY + BH + 220;
  for (const row of [...new Set(RLM_ZONES.map(z => z.row))].sort((a, b) => a - b)) {
    const list = RLM_ZONES.filter(z => z.row === row).map(d => { const per = 2; return { d, per, n: Math.ceil(d.chips.length / per) }; });
    const inner = Math.max(...list.map(l => l.n)) * RLM_ROW;
    list.forEach(({ d, per, n }) => {
      const x = rlmColX(d.col), w = RLM_COL_W, chipW = (w - 60 - (per - 1) * 24) / per, pitch = Math.min(inner / n, RLM_ROW * 1.5);
      zones.push({ ...d, id: 'z' + zones.length, x, y: top, w, h: RLM_HEAD + inner + 24 });
      d.chips.forEach((r, i) => {
        const [form, name, pat, mean, e1, t1, plain, e2, t2, check, note = '', ref = ''] = r;
        items.push({ id: 'c' + items.length, zone: d.key, zoneTitle: d.title, zoneIcon: d.icon, ref: ref || d.ref, target: d.target, trap: d.key === 'traps', form, n: i + 1, of: d.chips.length,
          x: x + 30 + (i % per) * (chipW + 24), y: top + RLM_HEAD + Math.floor(i / per) * pitch, w: chipW, h: pitch - 16, name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), plain, check, note });
      });
    });
    top += RLM_HEAD + inner + 24 + RLM_RGAP;
  }
  return { items, zones, jars, boards, tickets, legend, stove, pot, W: RLM_W, H: top + 40, SY, SB, BY, BH };
}
const RLM = rlmLayout();

/* ---------- отрисовка ---------- */
function rlmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function rlmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
function rlmLines(text, max) { const lines = ['']; text.split(' ').forEach(w => { if ((lines.at(-1) + ' ' + w).trim().length > max) lines.push(''); lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim(); }); return lines; }
// Кегль по ширине. Надписи одного размера при любом масштабе: ничего не прячем и не подменяем.
function rlmSize(text, w, max, min = 24) { return Math.max(min, Math.min(max, Math.floor(w / (text.length * 0.57)))); }
function rlmChip(it) {
  const cy = it.y + it.h / 2, max = Math.floor((it.w - 60) / 14.6);
  return `<g class="rlm-st rlm-chip rlm-z-${it.zone}${it.trap ? ' rlm-trap' : ''}${it.plain ? ' rlm-has-plain' : ''} rlm-has-${[...it.form].join(' rlm-has-')}" data-st="${it.id}" tabindex="-1"><rect class="rlm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="20"/><rect class="rlm-stripe rlm-s-${it.form}" x="${it.x}" y="${it.y}" width="14" height="${it.h}" rx="7"/><g class="rlm-ok" transform="translate(${it.x + it.w - 8} ${it.y + 8})"><circle r="24"/><path d="M-10 0l7 8l14 -16"/></g>
    <text class="rlm-tn" x="${it.x + 34}" y="${cy + 2}" font-size="${rlmSize(it.name, it.w - 56, 52)}">${rlmEsc(it.name)}</text><text class="rlm-tp rlm-a" x="${it.x + 34}" y="${cy + 38}">${rlmEsc(rlmClip(it.pat, max))}</text>${it.plain ? `<text class="rlm-tp rlm-b" x="${it.x + 34}" y="${cy + 38}">${rlmEsc(rlmClip(it.plain, max))}</text>` : ''}</g>`;
}
// Папка с делом: цветная крышка и скрепка; одна папка — одна подтема.
function rlmZone(z) {
  const y = z.y, cx = z.x + z.w - 210;
  return `<g class="rlm-zone rlm-z-${z.key}" data-st="${z.id}"><rect class="rlm-zr" x="${z.x}" y="${y}" width="${z.w}" height="${z.h}" rx="36"/><path class="rlm-top" d="M${z.x} ${y + 60}v-24a36 36 0 0 1 36 -36h${z.w - 72}a36 36 0 0 1 36 36v24z"/><path class="rlm-clip" d="M${cx} ${y + 62}v-66a17 17 0 0 1 34 0v80a10 10 0 0 1 -20 0v-62"/>
    <text class="rlm-zi" x="${z.x + 34}" y="${y + 178}">${z.icon}</text><text class="rlm-zn" x="${z.x + z.w - 34}" y="${y + 150}" text-anchor="end"></text><text class="rlm-zt" x="${z.x + 156}" y="${y + 154}" font-size="${rlmSize(z.title, z.w - 346, 92)}">${rlmEsc(z.title)}</text>
    <text class="rlm-zs" x="${z.x + 158}" y="${y + 198}">${rlmEsc(rlmClip(`${z.sub} · «${z.park}»`, 66))}</text>${[1, 2, 3].map(i => `<circle class="rlm-lv${i <= z.lv ? ' on' : ''}" cx="${z.x + z.w - 130 + i * 30}" cy="${y + 96}" r="10"/>`).join('')}</g>`;
}
// Слово-связка: табличка с номером улики.
function rlmJar({ id, j, x, y, w, h }) {
  const cx = x + w / 2;
  return `<g class="rlm-st rlm-jar rlm-f-${j[8]}" data-st="${id}" tabindex="-1"><path class="rlm-glass" d="M${x + 46} ${y}h${w - 92}l46 ${h}h${-w}z"/><circle class="rlm-num" cx="${cx}" cy="${y + 52}" r="34"/><text class="rlm-numt" x="${cx}" y="${y + 67}" text-anchor="middle">${+id.slice(1) + 1}</text>
    <text class="rlm-j1" x="${cx}" y="${y + 200}" font-size="120" text-anchor="middle">${j[0]}</text><text class="rlm-j2" x="${cx}" y="${y + 266}" text-anchor="middle">${j[1]}</text><text class="rlm-j3" x="${cx}" y="${y + 320}" text-anchor="middle">${j[2]}</text></g>`;
}
/* Человек: поле 200 × 340, центр по x = 0, ноги на y = 340. */
const RLM_COL = { red: '#c8392b', green: '#3f8f5b', blue: '#3567a8', yellow: '#e2ad22', black: '#2b2f38' }, RLM_THING = { dog: '🐕', umbrella: '☂️', bag: '👜', flowers: '💐', book: '📕' };
const rlmLook = t => Object.fromEntries(t.split(' ').map(p => p.split(':')));
function rlmPerson(look) {
  const { hat = 'none', coat = 'blue', thing = 'none', beard = 'no', glasses = 'no' } = look, c = RLM_COL[hat];
  return `<path fill="#2b2f38" d="M-38 290h32v46h-44v-12zM38 290h-32v46h44v-12z"/><path fill="${RLM_COL[coat]}" d="M-78 300v-104a62 62 0 0 1 62 -62h32a62 62 0 0 1 62 62v104z"/><path fill="#fff" fill-opacity=".85" d="M-20 134h40l-20 34z"/><path stroke="#1b2230" stroke-opacity=".35" stroke-width="5" fill="none" d="M0 172v126M-50 210v88M50 210v88"/><circle cx="0" cy="84" r="52" fill="#eebd96"/>
    ${beard === 'yes' ? '<path fill="#5b3a24" d="M-52 86c4 62 30 72 52 72s48 -10 52 -72c-12 16 -26 20 -34 18c-10 -8 -26 -8 -36 0c-8 2 -22 -2 -34 -18z"/>' : ''}<circle cx="-18" cy="80" r="6" fill="#1b2230"/><circle cx="18" cy="80" r="6" fill="#1b2230"/><path stroke="${beard === 'yes' ? '#f3d9c4' : '#1b2230'}" stroke-width="5" stroke-linecap="round" fill="none" d="M-12 114q12 8 24 0"/>
    ${glasses === 'yes' ? '<g fill="#fff" fill-opacity=".4" stroke="#1b2230" stroke-width="6"><circle cx="-20" cy="80" r="17"/><circle cx="20" cy="80" r="17"/><path fill="none" d="M-3 80h6M-37 78l-14 -5M37 78l14 -5"/></g>' : ''}
    ${c ? `<path fill="${c}" d="M-84 52a10 10 0 0 1 0 -16h168a10 10 0 0 1 0 16zM-46 40l8 -50q38 -16 76 0l8 50z"/><path fill="#fff" fill-opacity=".5" d="M-45 26h90l2 12h-94z"/>` : '<path fill="#5b3a24" d="M-54 82a54 54 0 0 1 108 0c-20 -28 -76 -34 -108 0z"/>'}
    ${RLM_THING[thing] ? `<text x="78" y="${thing === 'dog' ? 332 : 268}" font-size="${thing === 'dog' ? 96 : 84}" text-anchor="middle">${RLM_THING[thing]}</text>` : ''}`;
}
// Четверо для игры: подходит ровно один, у остальных хотя бы одна примета не совпадает.
const RLM_DIMS = { hat: ['red', 'black', 'yellow', 'none'], coat: ['red', 'green', 'blue', 'yellow'], thing: ['dog', 'umbrella', 'bag', 'flowers', 'book', 'none'], beard: ['yes', 'no'], glasses: ['yes', 'no'] };
const rlmFits = (look, need) => Object.entries(need).every(([k, v]) => v[0] === '!' ? look[k] !== v.slice(1) : look[k] === v);
function rlmLineup(need, rnd = Math.random) {
  const any = l => l[Math.floor(rnd() * l.length)], keys = Object.keys(need), ok = (k, yes) => RLM_DIMS[k].filter(v => rlmFits({ [k]: v }, { [k]: need[k] }) === yes), out = [], seen = new Set();
  while (out.length < 4) {
    const look = Object.fromEntries(Object.keys(RLM_DIMS).map(k => [k, any(RLM_DIMS[k])])), miss = out.length ? keys[(out.length - 1) % keys.length] : '';
    for (const k of keys) look[k] = any(ok(k, k !== miss));
    const key = JSON.stringify(look); if (!seen.has(key)) { seen.add(key); out.push(look); }
  }
  return out;
}
// Ряд на опознании: о ком фраза — под лампой, остальные в тени.
function rlmShelfArt(v) {
  const n = v.items.length, step = 500, x0 = -(n - 1) * step / 2;
  return v.items.map(([pic, mark], i) => { const on = v.hit.includes(i), x = x0 + i * step, man = pic.includes(':'); return `<g class="rlm-thing${on ? ' is-hit' : ''}" transform="translate(${x} 0)">${on ? '<path class="rlm-beam" d="M-60 -250h120l110 440h-340z"/>' : ''}<g class="rlm-who">${man ? `<g transform="translate(0 -150)">${rlmPerson(rlmLook(pic))}</g>` : `<text class="rlm-pic" x="0" y="130" text-anchor="middle">${pic}</text>`}${mark ? `<circle class="rlm-mk" cx="120" cy="-110" r="62"/><text class="rlm-mark" x="120" y="-84" text-anchor="middle">${mark}</text>` : ''}</g></g>`; }).join('');
}
function rlmTicket(t) {
  const { x, y, w, h } = t, size = t.label.length > 9 ? 40 : 46;
  return `<g class="rlm-st rlm-ticket rlm-k-${t.id[0]}" data-st="${t.id}" tabindex="-1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/><text x="${x + w / 2}" y="${y + 63}" text-anchor="middle" font-size="${size}">${t.label}</text></g>`;
}
function rlmScene() {
  const { W, SY, SB, stove: s, pot: p } = RLM, cx = p.x + p.w / 2, sx = s.x + s.w / 2;
  const card = (y, t, pin) => `<rect x="${p.x + 70}" y="${y}" width="${p.w - 140}" height="196" rx="8"/><text x="${p.x + 104}" y="${y + 44}">${t}</text><circle class="rlm-pin" cx="${pin}" cy="${y + 6}" r="17"/>`;
  const tall = [0, 1, 2, 3].map(i => `<path d="M${s.x + 130} ${s.y + 280 + i * 100}H${s.x + s.w - 60}"/><text x="${s.x + 56}" y="${s.y + 292 + i * 100}">${190 - i * 20}</text>`).join('');
  return `<g class="rlm-scene"><rect class="rlm-wall" x="40" y="${SY}" width="${W - 80}" height="${SB - SY}" rx="56"/>
    <rect class="rlm-shelf" x="120" y="768" width="${W - 240}" height="26" rx="13"/>${RLM.jars.map(rlmJar).join('')}
    <g class="rlm-night"><rect class="rlm-stand rlm-stand1" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="48"/><g class="rlm-tall">${tall}</g><text class="rlm-sh" x="${s.x + 50}" y="${s.y + 100}">1. Опознание</text><text class="rlm-sh2" x="${s.x + 54}" y="${s.y + 156}">Запятые меняют смысл. Нажмите на переключатель</text>
      <rect class="rlm-table" x="${s.x + 40}" y="${s.y + 624}" width="${s.w - 80}" height="30" rx="12"/><g class="rlm-dish" transform="translate(${sx} ${s.y + 436})"></g>
      <text class="rlm-d1" data-dish="phrase" x="${sx}" y="${s.y + 736}" text-anchor="middle"></text>
      <g class="rlm-st rlm-switch" data-st="switch" tabindex="-1"><rect x="${s.x + s.w - 830}" y="${s.y + 786}" width="740" height="120" rx="60"/><rect class="rlm-knob" x="${s.x + s.w - 818}" y="${s.y + 798}" width="358" height="96" rx="48"/><text x="${s.x + s.w - 639}" y="${s.y + 862}" text-anchor="middle">без запятых</text><text x="${s.x + s.w - 281}" y="${s.y + 862}" text-anchor="middle">с запятыми</text></g>
      <text class="rlm-cap" x="${s.x + 44}" y="${s.y + 908}">О ком или о чём речь</text></g>
    <g class="rlm-cork"><rect class="rlm-stand rlm-stand2" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="48"/><text class="rlm-sh" x="${p.x + 50}" y="${p.y + 100}">2. Два показания — в одно</text><text class="rlm-sh2" x="${p.x + 54}" y="${p.y + 156}">Нить ведёт к повтору: его меняем на who, which, whose…</text>
      <g class="rlm-note">${card(p.y + 250, 'Показание 1', cx)}</g><g class="rlm-note rlm-note2">${card(p.y + 530, 'Показание 2', cx)}</g><path class="rlm-thread" d=""/><g class="rlm-words" transform="translate(${cx} ${p.y + 372})"></g>
      <text class="rlm-cap" x="${p.x + 44}" y="${p.y + 908}">Выберите пару показаний</text></g>
    ${RLM.tickets.map(rlmTicket).join('')}</g>`;
}
function rlmBoard(b) {
  const [key, icon, title, pat, ex, text] = b.t, x = b.x, y = b.y;
  return `<g class="rlm-st rlm-board rlm-b-${key}" data-st="${b.id}" tabindex="-1"><rect class="rlm-bb" x="${x}" y="${y}" width="${b.w}" height="${b.h}" rx="40"/><text class="rlm-bi" x="${x + 40}" y="${y + 106}">${icon}</text><text class="rlm-bh" x="${x + 172}" y="${y + 100}">${title}</text>
    <text class="rlm-bp" x="${x + 44}" y="${y + 174}">${pat}</text><rect class="rlm-be" x="${x + 40}" y="${y + 204}" width="${b.w - 80}" height="100" rx="26"/><text class="rlm-bx" x="${x + 72}" y="${y + 272}">${rlmEsc(ex)}</text>
    ${rlmLines(text, 60).map((l, i) => `<text class="rlm-bt" x="${x + 44}" y="${y + 356 + i * 42}">${l}</text>`).join('')}</g>`;
}
function rlmLegend() {
  const l = RLM.legend, x = l.x, y = l.y;
  const rows = [['🔢', 'таблички сверху — слова-связки'], ['▌', 'цвет полоски — какое это слово'], ['✓', 'ответили на вопрос в карточке — она отмечена'], ['🎮', 'восемь игр и быстрая тренировка']];
  return `<g class="rlm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="rlm-bi" x="${x + 40}" y="${y + 106}">🗺</text><text class="rlm-bh" x="${x + 172}" y="${y + 100}">Подсказки</text>${rows.map(([i, t], n) => `<text class="rlm-li" x="${x + 70}" y="${y + 188 + n * 62}" text-anchor="middle">${i}</text><text class="rlm-lt" x="${x + 112}" y="${y + 188 + n * 62}">${t}</text>`).join('')}</g>`;
}
function relativeMapSvg() {
  const { W, H, BY, BH } = RLM;
  return `<svg class="rlm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Relative Clauses, Детектив">
    <rect class="rlm-floor" x="40" y="${BY - 40}" width="${W - 80}" height="${H - BY}" rx="56"/>
    <g class="rlm-sign"><rect x="40" y="40" width="${W - 80}" height="200" rx="48"/><text class="rlm-fi" x="${RLM_X0}" y="180">🕵️</text><text class="rlm-fh" x="${RLM_X0 + 175}" y="174">Детектив</text>
      <text class="rlm-ft" x="${W - 200}" y="130" text-anchor="end">Без запятых — какой именно.</text><text class="rlm-ft" x="${W - 200}" y="178" text-anchor="end">С запятыми — кстати, подробность.</text></g>
    ${rlmScene()}${RLM.boards.map(rlmBoard).join('')}${rlmLegend()}<text class="rlm-hl" x="${W / 2}" y="${BY + BH + 135}" text-anchor="middle">Все случаи · нажмите на карточку</text>
    ${RLM.zones.map(rlmZone).join('')}${RLM.items.map(rlmChip).join('')}</svg>`;
}
function relativeMapHtml() {
  const modes = `<span class="rlm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['plain', '↔', 'Из чего'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-rlm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="rlm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="rlm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: whose, where, что, запятая…" autocomplete="off" spellcheck="false"><span class="nc-results rlm-results" hidden></span></label>`;
  return `<section class="rlm-wrap" id="rc-case" aria-labelledby="rlm-title">
    <div class="rlm-head"><p class="eyebrow">Карта правила</p><h2 id="rlm-title">Детектив</h2><p>Кто взял кольцо? The man who was wearing a red hat. Проводите опознание, соединяйте показания, а ниже на карте найдёте все случаи.</p>
      <div class="rlm-prog" hidden><span class="rlm-prog-t"></span><span class="rlm-prog-b"><i></i></span></div></div>
    ${noeonCanvasShell('rlm-canvas', 'Карта правила «Детектив». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function rlmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function rlmCut(text) { const m = text.match(/\[([^\]]+)\]/), opts = m[1].split('|'); return { s: text.replace(m[0], '___'), o: opts, full: text.replace(m[0], opts[0]) }; }
const rlmGap = s => rlmEsc(s).replace('___', '<span class="rlm-gap">___</span>');
function rlmCheck(text) {
  if (!text) return ''; const { s, o } = rlmCut(text);
  return `<div class="rlm-check"><p class="rlm-ch-h">Проверьте себя</p><p class="rlm-ch-q">${rlmGap(s)}</p><div class="rlm-ch-o">${rlmShuffle(o).map(x => `<button type="button"${x === o[0] ? ' data-ok' : ''}>${rlmEsc(x)}</button>`).join('')}</div></div>`;
}
const rlmMarked = t => rlmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function rlmFlipBlock(short, plain, ru = '') {
  return `<div class="rlm-flipbox"><p class="rlm-fl-b"><span class="rlm-pill rlm-pill-b">из чего</span>${rlmEsc(plain)}</p><p class="rlm-fl-a"><span class="rlm-pill rlm-pill-a">итог</span>${rlmEsc(short)}</p>${ru ? `<p class="rlm-ru">${rlmEsc(ru)}</p>` : ''}<button type="button" class="rlm-flip" aria-pressed="false">↔ Из чего получилось</button></div>`;
}
const RLM_FORM_NAME = { w: 'who', h: 'which', t: 'that', s: 'whose', p: 'where, when, why', m: 'whom, предлог', n: 'слово убрано' }, RLM_FORMS_ALL = Object.keys(RLM_FORM_NAME);
const rlmReady = () => typeof GRAMMAR_SECTIONS !== 'undefined' && GRAMMAR_SECTIONS.relative && !GRAMMAR_SECTIONS.relative.soon;
const rlmLinks = (target, ref) => `${rlmReady() ? `<a class="button primary rlm-practice" href="#practice/relative/${target}">Практика →</a>` : ''}<a class="rlm-rule" href="#theory/relative/${ref}" data-rlm-rule="${ref}">Подробно в правиле →</a>`;
function rlmPanelHtml(id) {
  if (id[0] === 't') {
    const [key, icon, title, pat, , text, ref, pairs] = RLM_ASK[+id.slice(1)];
    return `<header><span class="rlm-badge rlm-b-${key}">${icon} Как выбрать форму</span><h3>${title}</h3><p class="rlm-pat">${pat}</p><p class="rlm-mean">${text}</p></header>
      <ol class="rlm-pairs">${pairs.map(p => `<li><p class="rlm-was">${rlmMarked(p[0])}</p><p class="rlm-now">${rlmMarked(p[1])}</p></li>`).join('')}</ol><a class="rlm-rule" href="#theory/relative/${ref}" data-rlm-rule="${ref}">Подробно в правиле →</a>`;
  }
  if (id[0] === 'f') {
    const [form, pat, mean, ex, ru, full, check, ref, k] = RLM_TAGS[+id.slice(1)];
    const n = RLM.items.filter(i => i.form === k).length;
    return `<header><span class="rlm-badge rlm-f-${k}">🔢 Слова-связки</span><h3>${form}</h3><p class="rlm-pat">${pat}</p><p class="rlm-mean">${mean}</p></header>${rlmFlipBlock(ex, full, ru)}<button type="button" class="rlm-find rlm-f-${k}" data-form="${k}">Показать на карте: ${n}</button>${rlmCheck(check)}<a class="rlm-rule" href="#theory/relative/${ref}" data-rlm-rule="${ref}">Подробно в правиле →</a>`;
  }
  const it = RLM.items[+id.slice(1)];
  const note = it.note ? `<p class="rlm-note">${rlmEsc(it.note)}</p>` : '';
  const exs = it.trap ? `<ul class="rlm-exs"><li class="rlm-bad"><span class="rlm-ex">${rlmEsc(it.ex[0][0])}</span></li><li class="rlm-good"><span class="rlm-ex">${rlmEsc(it.ex[1][0])}</span></li></ul>`
    : `${it.plain ? rlmFlipBlock(it.ex[0][0], it.plain, it.ex[0][1]) : ''}<ul class="rlm-exs">${it.ex.slice(it.plain ? 1 : 0).map(([e, r]) => `<li><span class="rlm-ex">${rlmEsc(e)}</span><span class="rlm-ru">${rlmEsc(r)}</span></li>`).join('')}</ul>`;
  return `<header><span class="rlm-badge rlm-z-${it.zone}">${it.zoneIcon} ${rlmEsc(it.zoneTitle)}</span><h3>${rlmEsc(it.name)}</h3><p class="rlm-pat">${it.trap ? '✓ ' : ''}${rlmEsc(it.pat)}</p><p class="rlm-mean">${rlmEsc(it.mean)}</p></header>
    ${exs}${note}${rlmCheck(it.check)}${rlmLinks(it.target, it.ref)}
    <nav class="rlm-nav" aria-label="Соседние случаи"><button type="button" data-near="-1" aria-label="Предыдущий случай"${it.n === 1 ? ' disabled' : ''}>←</button><span>${it.n} из ${it.of}</span><button type="button" data-near="1" aria-label="Следующий случай"${it.n === it.of ? ' disabled' : ''}>→</button></nav>`;
}

/* ---------- журнал: слова на каждом шаге ---------- */
// Слова шага n: [{ k, t, role, row }]. Один ключ — одно и то же место фразы: слово переезжает или меняется.
const rlmStage = (pair, n) => pair[2][n][0].map(([k, t, role = 'a', row = 0]) => ({ k, t, role, row }));
const rlmFinal = pair => rlmStage(pair, pair[2].length - 1).map(w => w.t).join(' ');

/* ---------- запуск ---------- */
let relativeMapAbort = null;
function initialiseRelativeMap(root) {
  const box = root.querySelector('#rlm-canvas'); if (!box) return;
  relativeMapAbort?.abort(); relativeMapAbort = new AbortController(); const signal = relativeMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) relativeMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = relativeMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${RLM.W} ${RLM.H}"><rect class="rlm-mini rlm-mini-wall" x="40" y="${RLM.SY}" width="${RLM.W - 80}" height="${RLM.SB - RLM.SY}" rx="60"/>${RLM.zones.map(z => `<rect class="rlm-mini rlm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const add = (tag, cls) => { const e = document.createElement(tag); e.className = cls; box.append(e); return e; };
  const panel = add('aside', 'nc-panel rlm-panel'); panel.hidden = true; panel.setAttribute('aria-live', 'polite');
  const game = add('div', 'nc-ui rlm-game'); game.hidden = true;
  const guide = add('div', 'nc-ui rlm-guide'); guide.setAttribute('role', 'region'); guide.setAttribute('aria-label', 'Пример');
  guide.innerHTML = `<div class="rlm-gd-top"><button type="button" data-gd="dish">1. Опознание</button><button type="button" data-gd="pot">2. Два показания</button><button type="button" class="rlm-gd-x" aria-label="Скрыть пояснение">✕</button></div><div class="rlm-gd-body"></div>`;
  const body = guide.querySelector('.rlm-gd-body'), svg = world.querySelector('svg'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const game$ = { on: false, kind: null, answered: false, decks: {} };
  const st = { tab: 'dish', dish: 0, done: false, pot: 0, step: 0 };
  let api = null, guideOff = false, autoT = 0, now = '';
  signal.addEventListener('abort', () => clearTimeout(autoT));
  const mobile = () => box.clientWidth < 700;
  const showGuide = on => { const v = on && !guideOff && !game$.on && panel.hidden; guide.hidden = !v; box.classList.toggle('rlm-guided', v); };

  /* полка */
  const drawDish = () => {
    const d = RLM_SHELF[st.dish], v = d[st.done ? 2 : 1], p = svg.querySelector('[data-dish="phrase"]');
    svg.querySelector('.rlm-dish').innerHTML = rlmShelfArt(v); p.textContent = v.en; p.setAttribute('font-size', rlmSize(v.en, RLM.stove.w - 120, 82, 50)); p.setAttribute('class', 'rlm-d1 ' + (st.done ? 'rlm-t-d' : 'rlm-t-i'));
    svg.querySelector('.rlm-switch').classList.toggle('is-done', st.done); svg.querySelectorAll('.rlm-k-d').forEach((t, i) => t.classList.toggle('is-on', i === st.dish));
    if (st.tab !== 'dish') return;
    body.innerHTML = `<div class="rlm-seg" role="group" aria-label="Запятые"><button type="button" data-done="0" aria-pressed="${!st.done}">без запятых</button><button type="button" data-done="1" aria-pressed="${st.done}">с запятыми</button></div>
      <p class="rlm-gd-p ${st.done ? 'rlm-t-d' : 'rlm-t-i'}" lang="en">${rlmEsc(v.en)}</p><p class="rlm-gd-e"><small>${rlmEsc(v.ru)}</small></p><p class="rlm-gd-t" aria-live="polite">${rlmEsc(v.why)}</p>
      <div class="rlm-gd-b"><button type="button" class="rlm-gd-main" data-act="next-dish">Другой пример →</button><button type="button" data-act="all">Все случаи ↓</button></div>`;
  };
  /* журнал */
  const words = svg.querySelector('.rlm-words'), width = t => Math.round(t.length * 29 + 56);
  const place = (pair, first) => {
    if (first) words.innerHTML = [...new Set(pair[2].flatMap(s => s[0].map(w => w[0])))].map(k => `<g class="rlm-w" data-k="${k}"><rect y="-56" height="100" rx="22"/><text y="18" text-anchor="middle"></text></g>`).join('');
    const list = rlmStage(pair, st.step);
    for (const row of [0, 1]) { const r = list.filter(w => w.row === row); let x = -r.reduce((a, w) => a + width(w.t) + 14, -14) / 2; for (const w of r) { w.x = x + width(w.t) / 2; w.y = row * 280; x += width(w.t) + 14; } }
    words.querySelectorAll('.rlm-w').forEach(g => { const w = list.find(w => w.k === g.dataset.k); g.setAttribute('class', 'rlm-w' + (w ? ' rlm-r-' + w.role : ' is-out')); if (!w) return; g.style.transform = `translate(${w.x}px,${w.y}px)`; const r = g.firstElementChild; r.setAttribute('x', -width(w.t) / 2); r.setAttribute('width', width(w.t)); g.lastElementChild.textContent = w.t; });
    svg.querySelector('.rlm-note2').classList.toggle('is-gone', !list.some(w => w.row));
    const a = list.find(w => w.role === 'n'), b = list.find(w => w.row && 'rk'.includes(w.role)), th = svg.querySelector('.rlm-thread'), ox = RLM.pot.x + RLM.pot.w / 2, oy = RLM.pot.y + 372; th.classList.toggle('is-off', !b);
    if (a && b) th.setAttribute('d', `M${ox + a.x} ${oy + a.y + 46}C${ox + a.x} ${oy + 150} ${ox + b.x} ${oy + 110} ${ox + b.x} ${oy + b.y - 58}`); return list;
  };
  const drawPot = (first = false) => {
    const pair = RLM_JOIN[st.pot], list = place(pair, first), total = pair[2].length - 1, end = st.step === total, line = row => list.filter(w => w.row === row).map(w => `<span class="rlm-r-${w.role}">${rlmEsc(w.t)}</span>`).join('');
    svg.querySelectorAll('.rlm-k-p').forEach((t, i) => t.classList.toggle('is-on', i === st.pot));
    if (st.tab !== 'pot') return;
    body.innerHTML = `<p class="rlm-gd-s" lang="en">${line(0)}</p>${list.some(w => w.row) ? `<p class="rlm-gd-s" lang="en">${line(1)}</p>` : ''}
      <p class="rlm-gd-t" aria-live="polite">${st.step ? `<b>${st.step}.</b> ` : ''}${rlmEsc(pair[2][st.step][1])}</p>
      <div class="rlm-gd-b">${end ? `<button type="button" class="rlm-gd-main" data-act="next-pot">Другая пара →</button><button type="button" data-act="again">↻ Ещё раз</button>` : `<button type="button" class="rlm-gd-main" data-act="step">Шаг ${st.step + 1} из ${total} →</button>`}<button type="button" data-act="all">Все случаи ↓</button></div>`;
  };
  const tab = t => { st.tab = t; guide.querySelectorAll('[data-gd]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.gd === t))); if (t === 'dish') drawDish(); else drawPot(!words.children.length); };
  // Вид на стенд: на компьютере — весь, на телефоне — рисунок; снизу место занимает пояснение.
  const standView = t => {
    const side = !guide.hidden && guide.offsetTop < 100 && guide.offsetWidth < box.clientWidth / 2, bw = box.clientWidth - (side ? guide.offsetWidth + 16 : 0), bh = box.clientHeight, m = mobile(), s = RLM[t === 'dish' ? 'stove' : 'pot'], gh = guide.hidden || side ? 0 : guide.offsetHeight + 14, room = Math.max(120, bh - 66 - gh);
    const r = m ? (t === 'dish' ? { x: s.x + 340, y: s.y + 200, w: s.w - 680, h: 470 } : { x: s.x + 440, y: s.y + 240, w: s.w - 880, h: 500 }) : { x: s.x - 20, y: s.y, w: s.w + 40, h: side ? s.h + 20 : 850 };
    const k = Math.min(bw / r.w, room / r.h, 0.62) * 0.98;
    return [bw / 2 - (r.x + r.w / 2) * k, 62 + Math.max(0, (room - r.h * k) / 2) - r.y * k, k];
  };
  const goStand = (ms = 450) => { const [x, y, k] = standView(st.tab); api.animateTo(x, y, k, ms); };
  const openStand = t => { close(); guideOff = false; tab(t); showGuide(true); goStand(); };

  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id[0] === 'f' ? RLM.jars[+id.slice(1)] : id[0] === 't' ? RLM.boards[+id.slice(1)] : id[0] === 'z' ? RLM.zones[+id.slice(1)] : RLM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('rlm-jump'); void el.getBBox(); el.classList.add('rlm-jump'); };
  const off = () => svg.querySelectorAll('.rlm-st.is-on:not(.rlm-ticket),.rlm-zone.is-live').forEach(n => n.classList.remove('is-on', 'is-live'));
  /* что уже проверено: ответ на вопрос в карточке */
  const done = new Set(); try { JSON.parse(localStorage.getItem('rlm-done') || '[]').forEach(n => done.add(n)); } catch {}
  const zoneEl = key => svg.querySelector('.rlm-zone.rlm-z-' + key);
  const drawDone = () => {
    RLM.items.forEach(it => svg.querySelector(`[data-st="${it.id}"]`).classList.toggle('is-ok', done.has(it.name)));
    RLM.zones.forEach(z => { const l = RLM.items.filter(i => i.zone === z.key), n = l.filter(i => done.has(i.name)).length, el = zoneEl(z.key); el.querySelector('.rlm-zn').textContent = n ? `${n}/${l.length}` : ''; el.classList.toggle('is-full', n === l.length); });
    const n = RLM.items.filter(i => done.has(i.name)).length, bar = root.querySelector('.rlm-prog'); if (!bar) return;
    bar.hidden = !n; bar.querySelector('.rlm-prog-t').textContent = `Проверено ${n} из ${RLM.items.length}`; bar.querySelector('i').style.width = n / RLM.items.length * 100 + '%';
  };
  const learnt = id => { const it = RLM.items[+id.slice(1)]; if (id[0] !== 'c' || done.has(it.name)) return; done.add(it.name); try { localStorage.setItem('rlm-done', JSON.stringify([...done])); } catch {} drawDone();
    if (RLM.items.every(i => i.zone !== it.zone || done.has(i.name))) api.say(`Группа «${it.zoneTitle}» пройдена целиком`, 2600); };
  /* одна форма по всей карте */
  const pill = add('div', 'nc-ui rlm-only'); pill.hidden = true; let only = '';
  const showOnly = f => { only = f; RLM_FORMS_ALL.forEach(x => box.classList.toggle('rlm-only-' + x, x === f)); pill.hidden = !f; if (!f) return;
    close(); pill.innerHTML = `<b class="rlm-s-${f}">${RLM_FORM_NAME[f]}</b><span>карточек: ${RLM.items.filter(i => i.form.includes(f)).length}</span><button type="button" aria-label="Показать все слова">✕</button>`; const k = mobile() ? (box.clientWidth - 16) / RLM.W : Math.min(box.clientWidth / (RLM.W - 40), 0.24), z = RLM.zones[0]; guide.hidden = true; box.classList.remove('rlm-guided'); api.animateTo((box.clientWidth - RLM.W * k) / 2, 118 - z.y * k, k, 600); };
  pill.addEventListener('click', e => { if (e.target.closest('button')) showOnly(''); }, { signal });
  const open = (id, fly = true) => {
    clearTimeout(autoT); off(); const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el); now = id; if (id[0] === 'c') zoneEl(RLM.items[+id.slice(1)].zone).classList.add('is-live');
    panel.innerHTML = `<button type="button" class="rlm-close" aria-label="Закрыть">✕</button>${rlmPanelHtml(id)}`; panel.hidden = false; panel.scrollTop = 0; showGuide(false);
    if (box.classList.contains('rlm-mode-plain')) panel.querySelectorAll('.rlm-flip').forEach(f => f.click());
    if (fly) { const it = obj(id); api.focus(it, panelSpace()); }
  };
  const inScene = () => { if (api) showGuide((box.clientHeight / 2 - api.v.y) / api.v.k < RLM.SB + 60); };
  function close() { const was = !panel.hidden; panel.hidden = true; off(); if (was) api?.back(); inScene(); }
  let settleT = 0; const settle = () => { clearTimeout(settleT); settleT = setTimeout(() => { if (!signal.aborted) inScene(); }, 350); };
  box.addEventListener('pointerdown', () => clearTimeout(autoT), { signal, capture: true });
  box.addEventListener('pointerup', settle, { signal }); box.addEventListener('wheel', settle, { signal, passive: true });
  const toZones = () => { guide.hidden = true; box.classList.remove('rlm-guided'); const m = mobile(), a = RLM.zones[0], k = m ? (box.clientWidth - 16) / (a.w + 40) : box.clientWidth / (RLM.W - 40), y = a.y - 190; api.animateTo(m ? 8 - (a.x - 20) * k : (box.clientWidth - RLM.W * k) / 2, 64 - y * k, k, 600); };
  const act = {
    'next-dish': () => { st.dish = (st.dish + 1) % RLM_SHELF.length; st.done = false; drawDish(); },
    'next-pot': () => { st.pot = (st.pot + 1) % RLM_JOIN.length; st.step = 0; drawPot(true); },
    again: () => { st.step = 0; drawPot(true); }, step: () => { st.step++; drawPot(); }, all: toZones,
  };
  guide.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('rlm-gd-x')) { guideOff = true; showGuide(false); return; }
    if (b.dataset.gd) { openStand(b.dataset.gd); return; }
    if (b.dataset.done) { st.done = b.dataset.done === '1'; drawDish(); return; }
    act[b.dataset.act]?.();
  }, { signal });
  let lodT = 0, lodT0 = 0;
  tab('dish'); drawPot(true); drawDone();
  api = initialiseNoeonCanvas(box, {
    W: RLM.W, H: RLM.H, signal, minK: 0.05, maxK: 1.6,
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { box.classList.toggle('lod-low', k < 0.22); }, lodT0 ? 220 : 0); lodT0 = 1; },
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
    if (e.target.closest('.rlm-close')) { close(); return; }
    const near = e.target.closest('[data-near]'); if (near) { open('c' + (+now.slice(1) + +near.dataset.near)); return; }
    const find = e.target.closest('[data-form]'); if (find) { showOnly(find.dataset.form); return; }
    const flip = e.target.closest('.rlm-flip');
    if (flip) { const on = flip.getAttribute('aria-pressed') !== 'true'; flip.setAttribute('aria-pressed', String(on)); flip.closest('.rlm-flipbox').classList.toggle('is-plain', on); flip.textContent = on ? '↔ Готовая фраза' : '↔ Из чего получилось'; return; }
    const opt = e.target.closest('.rlm-ch-o button');
    if (opt) { const c = opt.closest('.rlm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad'); if (ok) learnt(now);
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.rlm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-rlm-rule]');
    if (rule && typeof RK !== 'undefined') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); RK.reveal(document.querySelector('.theory-content'), 'relative', rule.dataset.rlmRule); return; }
    if (e.target.closest('.rlm-practice') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  // поиск
  const input = box.querySelector('.rlm-search input'), results = box.querySelector('.rlm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»“”✗✓…—,.]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...RLM.jars.map(({ id, j }) => ({ id, name: j[0], sub: 'Слова-связки · ' + j[1], words: j.slice(0, 6) })), ...RLM.boards.map(b => ({ id: b.id, name: b.t[2], sub: 'Как выбрать · ' + b.t[3], words: b.t.slice(2, 6) })),
    ...RLM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, it.plain, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${rlmEsc(h.name)}</b><small>${rlmEsc(h.sub)}</small></button>`).join('') : '<span class="rlm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); if (game$.on) setMode('all'); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const said = s => `<span class="rlm-g-s" lang="en">${s}</span>`;
  const gapGame = (title, icon, about, pool) => ({ title, icon, about, pool: () => pool, ask: l => { const [t, why] = l.split('::'), { s, o, full } = rlmCut(t); return { q: said(rlmGap(s)), opts: rlmShuffle(o), right: o[0], full, why }; } });
  const repairPool = () => [
    ...RLM.items.filter(it => it.trap).map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean })),
    ...(window.NoeonGamesData?.relative?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why }; }).filter(Boolean)];
  const checks = [...RLM.jars.map(({ id, j }) => ({ id, check: j[6], why: `${j[0]} — ${j[1]}: ${j[2]}.` })), ...RLM.items.filter(it => it.check).map(it => ({ id: it.id, check: it.check, why: it.mean }))];
  const GAMES = {
    pick: gapGame('Какое слово?', '🧩', 'who, which, that, whose, where, what', RLM_PICK),
    find: { title: 'Найди человека', icon: '🕵️', about: 'прочитайте подсказку и узнайте, кто это', pool: () => RLM_CLUES, ask: w => ({ q: said(rlmEsc(w[0])), people: rlmLineup(rlmLook(w[1])), opts: rlmShuffle(['0', '1', '2', '3']), right: '0', full: '', src: w[0], why: w[2] }) },
    cut: { title: 'Можно убрать?', icon: '✂️', about: 'нужно ли здесь who, which, that', pool: () => RLM_CUT, ask: w => ({ q: said(`${rlmEsc(w[0])} <mark class="rlm-g-m">${rlmEsc(w[1])}</mark> ${rlmEsc(w[2])}`), opts: ['✂️ Можно убрать', '📌 Нужно оставить'], right: w[3] ? '✂️ Можно убрать' : '📌 Нужно оставить', full: w[3] ? `${w[0]} ${w[2]}` : `${w[0]} ${w[1]} ${w[2]}`, why: w[4] }) },
    comma: { title: 'Нужны запятые?', icon: '✏️', about: 'какой именно или просто подробность', pool: () => RLM_COMMAS, ask: w => ({ q: said(rlmEsc(w[0])), opts: ['✏️ Запятые нужны', '🚫 Без запятых'], right: w[1] ? '✏️ Запятые нужны' : '🚫 Без запятых', full: w[2], why: w[3] }) },
    build: { title: 'Одно показание из двух', icon: '📒', about: 'соберите фразу, одно слово лишнее', pool: () => RLM_BUILD, ask: w => ({ build: true, q: `<small>Соедините:</small>${said(rlmEsc(w[0]))}`, words: w[1].split('|'), extra: w[2], full: w[1].replaceAll('|', ' '), why: w[3] }) },
    ru: { title: 'Как это по-английски?', icon: '🇬🇧', about: 'который, у которого, что, то как', pool: () => RLM_RU, ask: w => ({ q: `<span class="rlm-g-s">${rlmEsc(w[0])}</span>`, opts: rlmShuffle(w[1]), right: w[1][0], full: '', src: w[1][0], why: w[2], tall: true }) },
    repair: { title: 'Верно или ошибка?', icon: '🚫', about: 'проверьте предложение', pool: repairPool, ask: it => { const bad = Math.random() < 0.5; return { q: said(rlmEsc(bad ? it.bad : it.good)), opts: ['✅ Верно', '❌ Ошибка'], right: bad ? '❌ Ошибка' : '✅ Верно', full: it.good, why: it.why }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вопросы по всей карте', pool: () => checks, ask: it => { const { s, o, full } = rlmCut(it.check); return { q: said(rlmGap(s)), opts: rlmShuffle(o), right: o[0], full, why: it.why, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('rlm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('rlm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.relative);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['relative'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; game.scrollTop = 0; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="rlm-g-h">Игры</p><div class="rlm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="rlm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="rlm-g-end">Выйти из игр</button>`; game.scrollTop = 0; };
  const drawBuild = () => { const q = game$.q;
    game.querySelector('.rlm-b-line').innerHTML = q.line.map(n => `<button type="button" data-out="${n}">${rlmEsc(q.tiles[n])}</button>`).join('') || '<span>Нажимайте на слова по порядку</span>';
    game.querySelector('.rlm-b-pool').innerHTML = q.tiles.map((t, n) => `<button type="button" data-in="${n}"${q.line.includes(n) ? ' disabled' : ''}>${rlmEsc(t)}</button>`).join('');
    game.querySelector('.rlm-b-go').disabled = q.line.length < 2; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    const head = `<div class="rlm-g-top"><p class="rlm-g-h">${G.icon} ${G.title}</p><p class="rlm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="rlm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="rlm-g-q">${q.q}</p>`;
    if (q.build) { q.tiles = rlmShuffle([...q.words, q.extra]); q.line = []; game.innerHTML = `${head}<div class="rlm-b-line" aria-live="polite" lang="en"></div><div class="rlm-b-pool" lang="en"></div><button type="button" class="rlm-b-go">Проверить</button>`; drawBuild(); }
    else if (q.people) game.innerHTML = `${head}<div class="rlm-g-line">${q.opts.map((o, n) => `<button type="button" data-g="${o}" aria-label="Человек ${n + 1}"><svg viewBox="-110 -24 240 366" aria-hidden="true">${rlmPerson(q.people[+o])}</svg><b>${n + 1}</b></button>`).join('')}</div>`;
    else game.innerHTML = `${head}<div class="rlm-g-o${q.tall ? ' rlm-g-tall' : ''}">${q.opts.map(o => `<button type="button" data-g="${rlmEsc(o)}">${rlmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('rlm-shake', 'rlm-pop'); game.scrollTop = 0; };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok >= 5 && ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Дело раскрыто!' : ok >= 7 ? 'Почти идеально.' : ok >= 5 ? 'Неплохо, но попробуйте ещё раз.' : 'Загляните в правило и попробуйте ещё раз.';
    game.innerHTML = `<div class="rlm-podium"><p class="rlm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '🕵️' : ok >= 5 ? '🔎' : '📖'}</p><p class="rlm-score"><b>${ok}</b> из ${game$.log.length}</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="rlm-miss">${r.full ? `<b lang="en">${rlmEsc(r.full)}</b> ` : ''}${rlmEsc(r.why)}</p>`).join('')}</div><div class="rlm-g-o"><button type="button" class="rlm-g-again">Ещё раз</button><button type="button" class="rlm-g-menu-b">Другая игра</button></div>`; game.scrollTop = 0; };
  // Задания не повторяются, пока не пройден весь набор.
  const deal = k => { const pool = GAMES[k].pool(), out = []; while (out.length < Math.min(10, pool.length)) { let d = game$.decks[k]; if (!d?.length) d = game$.decks[k] = rlmShuffle(pool.map((_, i) => i)); const i = d.pop(); if (!out.includes(i)) out.push(i); } return out.map(i => pool[i]); };
  const startGame = k => { game$.kind = k; game$.list = deal(k); game$.i = 0; game$.log = []; close(); ask(); };
  const verdict = (ok, q) => { game$.answered = true; game$.log.push({ ok, full: q.full || q.src, why: q.why }); game.classList.add(ok ? 'rlm-pop' : 'rlm-shake'); if (!ok) try { navigator.vibrate?.(30); } catch {}
    game.insertAdjacentHTML('beforeend', `<div class="rlm-g-r ${ok ? 'ok' : 'bad'}"><b>${ok ? '✓ Верно' : '✗ Нет'}</b>${q.full ? `<p lang="en">${rlmEsc(q.full)}</p>` : ''}<p>${rlmEsc(q.why)}</p></div><button type="button" class="rlm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`); if (ok && q.open) learnt(q.open); if (q.open && !mobile()) open(q.open); game.scrollTop = game.scrollHeight; };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.rlm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.rlm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.rlm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.rlm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    if (!game$.kind || game$.answered) return; const q = game$.q;
    if (q.build) {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]');
      if (i) { q.line.push(+i.dataset.in); drawBuild(); } else if (o) { q.line = q.line.filter(n => n !== +o.dataset.out); drawBuild(); }
      else if (e.target.closest('.rlm-b-go')) { const ok = q.line.map(n => q.tiles[n]).join('|') === q.words.join('|'); game.querySelectorAll('.rlm-b-line button').forEach(b => { b.disabled = true; }); game.querySelector('.rlm-b-line').classList.add(ok ? 'ok' : 'bad'); game.querySelector('.rlm-b-pool').remove(); game.querySelector('.rlm-b-go').remove(); verdict(ok, q); }
      return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    const ok = b.dataset.g === q.right; if (!ok) b.classList.add('wrong'); verdict(ok, q);
  }, { signal });
  function setMode(m) {
    if (only) showOnly('');
    clearTimeout(autoT); box.querySelectorAll('[data-rlm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rlmMode === m)));
    box.classList.toggle('rlm-mode-plain', m === 'plain'); if (m === 'plain') { close(); api.say('На карточках — два предложения, из которых всё получилось', 2400); if ((box.clientHeight / 2 - api.v.y) / api.v.k < RLM.SB) toZones(); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('rlm-mode-game', game$.on);
    if (game$.on) { showGuide(false); menu(); } else { game$.kind = null; game$.answered = false; if (m !== 'plain') inScene(); }
  }
  box.addEventListener('click', e => { const m = e.target.closest('[data-rlm-mode]'); if (m) setMode(m.dataset.rlmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
