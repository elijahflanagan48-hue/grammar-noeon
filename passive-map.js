"use strict";
/* Карта правила Passive Voice: «Театр залога» на движке noeon-canvas.js. Данные — passive-map-data.js.
   Сверху сцена форм (BE + V3) под прожекторами, ниже оркестровая яма и зрительный зал с районами-конструкциями,
   в последнем ряду — «Провалы» (ошибки). Режим «Прожектор» показывает активных двойников: луч переходит с исполнителя на объект. */
const PVM_COL_W = 1260, PVM_GAP = 120, PVM_X0 = 220, PVM_CHIP_H = 100, PVM_ROW = 116, PVM_HEAD = 176, PVM_RGAP = 80;
const pvmColX = c => PVM_X0 + c * (PVM_COL_W + PVM_GAP);
const PVM_W = pvmColX(4) - PVM_GAP + PVM_X0;
const PVM_GAMECAT = { a: 'active', p: 'passive' };
function pvmLayout() {
  const items = [], zones = [], spots = [];
  // сцена
  const SY = 430, gx = pvmColX(1), gw = PVM_COL_W * 2 + PVM_GAP, lab = 300, sw = (gw - lab - 60) / 3, sh = 196, step = 224, gy = SY + 250;
  PVM_FORMS.forEach(f => {
    const [key, r, c, name, pat, ex, act, ru, mean, check] = f;
    const w = r === 3 ? (gw - lab - 30) / 2 : sw;
    spots.push({ id: 'f' + spots.length, kind: 'spot', key, x: gx + lab + c * (w + 30), y: gy + 100 + r * step, w, h: sh, name, pat, ex, act, ru, mean, check, rare: key === 'fc', row: r });
  });
  const SB = gy + 100 + 4 * step + 40;
  // зал: ряды районов
  let top = SB + 260;
  const rows = [1, 2, 3, 4];
  rows.forEach(row => {
    let bottom = top;
    PVM_ZONES.filter(z => z.row === row).forEach(d => {
      const span = d.span || 1, per = span * 2, x = pvmColX(d.col), w = span * PVM_COL_W + (span - 1) * PVM_GAP;
      const chipW = (w - 60 - (per - 1) * 24) / per, rowsN = Math.ceil(d.chips.length / per), h = PVM_HEAD + rowsN * PVM_ROW + 30;
      zones.push({ ...d, x, y: top, w, h });
      d.chips.forEach((r, i) => {
        const [name, pat, mean, e1, t1, act, e2, t2, check, note = '', target = ''] = r;
        items.push({ id: 'c' + items.length, kind: 'chip', zone: d.key, zoneTitle: d.title, ref: d.ref, target: target || d.target, trap: d.key === 'traps',
          x: x + 30 + (i % per) * (chipW + 24), y: top + PVM_HEAD + Math.floor(i / per) * PVM_ROW, w: chipW, h: PVM_CHIP_H,
          name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), act, check, note });
      });
      bottom = Math.max(bottom, top + h);
    });
    top = bottom + PVM_RGAP;
  });
  const demo = { id: 'demo', kind: 'demo', x: pvmColX(0), y: SY + 120, w: PVM_COL_W, h: SB - SY - 170 };
  const legend = { x: pvmColX(3), y: SY + 120, w: PVM_COL_W, h: SB - SY - 170 };
  return { items, zones, spots, demo, legend, W: PVM_W, H: top + 60, SY, SB, gx, gy, gw, lab, sw, step };
}
const PVM = pvmLayout();

/* ---------- отрисовка ---------- */
function pvmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function pvmFit(text, max, big) { return text.length > max * 1.25 ? Math.round(big * 0.72) : text.length > max ? Math.round(big * 0.85) : big; }
function pvmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
function pvmChip(it) {
  const fsN = pvmFit(it.name, 26, 32), pat = pvmClip(it.pat, 44);
  return `<g class="pvm-st pvm-chip pvm-z-${it.zone}${it.trap ? ' pvm-trap' : ''}${it.act ? ' pvm-has-act' : ''}" data-st="${it.id}" tabindex="-1"><rect class="pvm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="20"/><rect class="pvm-stripe" x="${it.x}" y="${it.y}" width="12" height="${it.h}" rx="6"/>
    <text class="pvm-tn" x="${it.x + 34}" y="${it.y + 44}" font-size="${fsN}">${pvmEsc(it.name)}</text><text class="pvm-tp" x="${it.x + 34}" y="${it.y + 80}">${pvmEsc(pat)}</text>${it.act ? `<text class="pvm-sp-mark" x="${it.x + it.w - 22}" y="${it.y + 40}" text-anchor="end">🔦</text>` : ''}</g>`;
}
function pvmZone(z) {
  return `<g class="pvm-zone pvm-z-${z.key}"><rect class="pvm-zr" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="40"/>
    <text class="pvm-zi" x="${z.x + 36}" y="${z.y + 106}">${z.icon}</text><text class="pvm-zt" x="${z.x + 134}" y="${z.y + 98}">${pvmEsc(z.title)}</text>
    <text class="pvm-zs" x="${z.x + 136}" y="${z.y + 144}">${pvmEsc(z.sub)}</text></g>`;
}
function pvmSpot(s) {
  const cx = s.x + s.w / 2;
  return `<g class="pvm-st pvm-spot${s.rare ? ' pvm-rare' : ''}${s.row === 3 ? ' pvm-extra' : ''}" data-st="${s.id}" tabindex="-1">
    <rect class="pvm-sb" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="28"/><ellipse class="pvm-glow" cx="${cx}" cy="${s.y + s.h - 26}" rx="${s.w * 0.42}" ry="26"/>
    <text class="pvm-sn" x="${s.x + 30}" y="${s.y + 46}">${pvmEsc(s.name)}</text><text class="pvm-sm" x="${s.x + s.w - 28}" y="${s.y + 46}" text-anchor="end">${pvmEsc(s.mean)}</text>
    <text class="pvm-sf" x="${s.x + 30}" y="${s.y + 112}" font-size="${pvmFit(s.pat, 26, 46)}">${pvmEsc(s.pat)}</text>
    <text class="pvm-se pvm-pas" x="${s.x + 30}" y="${s.y + 160}">${pvmEsc(pvmClip(s.ex, 50))}</text><text class="pvm-se pvm-act" x="${s.x + 30}" y="${s.y + 160}">${pvmEsc(pvmClip(s.act || s.ex, 50))}</text></g>`;
}
function pvmStage() {
  const { W, SY, SB, gx, gy, gw, lab, step, sw } = PVM;
  const lamps = [0, 1, 2].map(c => gx + lab + c * (sw + 30) + sw / 2);
  const beams = lamps.map((x, i) => `<path class="pvm-beam" d="M${x - 30} ${SY + 24}L${x + 30} ${SY + 24}L${x + sw / 2 - 10} ${SB - 50}L${x - sw / 2 + 10} ${SB - 50}Z"/><g class="pvm-lamp"><rect x="${x - 46}" y="${SY - 30}" width="92" height="62" rx="16"/><circle cx="${x}" cy="${SY + 30}" r="20"/></g>`).join('');
  const heads = PVM_ASPECTS.map(([a, s], c) => `<text class="pvm-ah" x="${gx + lab + c * (sw + 30) + sw / 2}" y="${gy + 50}" text-anchor="middle">${a}</text><text class="pvm-as" x="${gx + lab + c * (sw + 30) + sw / 2}" y="${gy + 86}" text-anchor="middle">${s}</text>`).join('');
  const rowsT = [...PVM_TIMES, 'Ещё'].map((t, r) => `<text class="pvm-rh" x="${gx + 20}" y="${gy + 100 + r * step + 118}">${t}</text>`).join('');
  const drape = (x, flip) => { const w = 150, folds = [0, 1, 2, 3].map(i => `<path class="pvm-fold" d="M${x + (flip ? -1 : 1) * (24 + i * 34)} ${300}Q${x + (flip ? -1 : 1) * (40 + i * 34)} ${(SY + SB) / 2} ${x + (flip ? -1 : 1) * (10 + i * 30)} ${SB}"/>`).join('');
    return `<path class="pvm-drape" d="M${x} 290H${x + (flip ? -w : w)}Q${x + (flip ? -w * 0.4 : w * 0.4)} ${(SY + SB) / 2} ${x + (flip ? -w * 0.9 : w * 0.9)} ${SB + 20}H${x}Z"/>${folds}`; };
  const swag = Array.from({ length: 12 }, (_, i) => { const a = 60 + i * (W - 120) / 12, b = a + (W - 120) / 12; return `<path class="pvm-swag" d="M${a} 286Q${(a + b) / 2} 400 ${b} 286"/>`; }).join('');
  const bulbs = Array.from({ length: 46 }, (_, i) => `<circle class="pvm-fl" cx="${200 + i * (W - 400) / 45}" cy="${SB + 18}" r="11"/>`).join('');
  return `<g class="pvm-stage"><rect class="pvm-floor" x="60" y="${SY - 50}" width="${W - 120}" height="${SB - SY + 80}" rx="30"/>
    <rect class="pvm-backdrop" x="${gx - 30}" y="${SY + 70}" width="${gw + 60}" height="${SB - SY - 110}" rx="40"/>
    ${beams}
    <text class="pvm-bt" x="${gx + 20}" y="${gy - 70}">Сцена форм</text><text class="pvm-bf" x="${gx + gw - 20}" y="${gy - 60}" text-anchor="end">BE + V3</text>
    <text class="pvm-bs" x="${gx + 20}" y="${gy - 18}">Меняется be — V3 остаётся. Нажмите на клетку.</text>
    ${heads}${rowsT}${PVM.spots.map(pvmSpot).join('')}
    <rect class="pvm-apron" x="60" y="${SB}" width="${W - 120}" height="36" rx="18"/>${bulbs}</g>
    <g class="pvm-curtains">${drape(60, false)}${drape(W - 60, true)}<rect class="pvm-valance" x="60" y="270" width="${W - 120}" height="34" rx="12"/>${swag}</g>`;
}
function pvmDemo() {
  const d = PVM.demo, x = d.x, y = d.y, w = d.w, cx = x + w / 2;
  return `<g class="pvm-st pvm-demo" data-st="demo" tabindex="-1"><rect class="pvm-db" x="${x}" y="${y}" width="${w}" height="${d.h}" rx="40"/>
    <text class="pvm-dh" x="${x + 44}" y="${y + 86}">🔦 Где прожектор?</text>
    <text class="pvm-dt" x="${x + 44}" y="${y + 136}">Одна ситуация — два взгляда.</text>
    <g class="pvm-dlamp"><rect x="${cx - 60}" y="${y + 180}" width="120" height="70" rx="18"/><circle cx="${cx}" cy="${y + 246}" r="24"/></g>
    <path class="pvm-dbeam pvm-dbeam-a" d="M${cx - 30} ${y + 260}L${cx + 20} ${y + 260}L${x + 380} ${y + 520}L${x + 60} ${y + 520}Z"/>
    <path class="pvm-dbeam pvm-dbeam-p" d="M${cx - 20} ${y + 260}L${cx + 30} ${y + 260}L${x + w - 60} ${y + 520}L${x + w - 380} ${y + 520}Z"/>
    <text class="pvm-dfig" x="${x + 220}" y="${y + 640}" text-anchor="middle">🧑‍🔧</text><text class="pvm-dfig" x="${x + w - 220}" y="${y + 640}" text-anchor="middle">🚲</text>
    <text class="pvm-dlab" x="${x + 220}" y="${y + 700}" text-anchor="middle">исполнитель</text><text class="pvm-dlab" x="${x + w - 220}" y="${y + 700}" text-anchor="middle">объект</text>
    <rect class="pvm-dline pvm-dline-a" x="${x + 44}" y="${y + 760}" width="${w - 88}" height="110" rx="24"/><text class="pvm-dk pvm-dk-a" x="${x + 74}" y="${y + 806}">ACTIVE — луч на исполнителе</text><text class="pvm-ds" x="${x + 74}" y="${y + 850}">A mechanic repaired the bike.</text>
    <rect class="pvm-dline pvm-dline-p" x="${x + 44}" y="${y + 890}" width="${w - 88}" height="110" rx="24"/><text class="pvm-dk pvm-dk-p" x="${x + 74}" y="${y + 936}">PASSIVE — луч на объекте</text><text class="pvm-ds" x="${x + 74}" y="${y + 980}">The bike was repaired (by a mechanic).</text>
    <text class="pvm-dt" x="${x + 44}" y="${y + 1060}">Нажмите, чтобы переставить прожектор</text><text class="pvm-dt" x="${x + 44}" y="${y + 1104}">на пяти примерах.</text></g>`;
}
function pvmLegend() {
  const l = PVM.legend, x = l.x, y = l.y;
  const rows = [['stage', 'Сцена: формы по временам'], ['modals', 'Оркестровая яма: модальные'], ['focus', 'Прожектор: зачем пассив'], ['agent', 'Кулисы: by, with'], ['reporting', 'Ложа критиков: It is said…'], ['get', 'Гримёрка: get, have it done'], ['bounds', 'Служебный вход: где пассива нет'], ['russian', 'Суфлёр с русского'], ['traps', 'Провалы: ошибки']];
  return `<g class="pvm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="pvm-lgh" x="${x + 44}" y="${y + 86}">🎟 Программка</text>
    <text class="pvm-lgt pvm-lgm" x="${x + 44}" y="${y + 136}">Как читать карту</text>
    ${rows.map(([k, t], i) => `<rect class="pvm-lgk pvm-z-${k}" x="${x + 44}" y="${y + 176 + i * 66}" width="40" height="40" rx="12"/><text class="pvm-lgt" x="${x + 104}" y="${y + 206 + i * 66}">${pvmEsc(t)}</text>`).join('')}
    <text class="pvm-lgt pvm-lgm" x="${x + 44}" y="${y + 176 + rows.length * 66 + 40}">🔦 на карточке — есть активный двойник:</text>
    <text class="pvm-lgt pvm-lgm" x="${x + 44}" y="${y + 176 + rows.length * 66 + 84}">в режиме «Прожектор» он на сцене.</text></g>`;
}
function pvmHall() {
  const { W, SB, H } = PVM, cx = W / 2;
  const arcs = Array.from({ length: 16 }, (_, i) => { const y = SB + 260 + i * ((H - SB - 300) / 16), half = Math.min(W / 2 - 80, 1400 + i * 220); return `<path d="M${cx - half} ${y}Q${cx} ${y + 160} ${cx + half} ${y}"/>`; }).join('');
  return `<rect class="pvm-hall" x="40" y="${SB + 80}" width="${W - 80}" height="${H - SB - 110}" rx="56"/><g class="pvm-seats">${arcs}</g>
    <text class="pvm-hl" x="${W / 2}" y="${SB + 190}" text-anchor="middle">Зрительный зал · конструкции</text>`;
}
function passiveMapSvg() {
  const { W, H } = PVM;
  const fascia = `<g class="pvm-fascia"><rect x="60" y="40" width="${W - 120}" height="200" rx="44"/>
    ${Array.from({ length: 60 }, (_, i) => `<circle class="pvm-bulb" cx="${100 + i * (W - 200) / 59}" cy="60" r="9"/><circle class="pvm-bulb" cx="${100 + i * (W - 200) / 59}" cy="220" r="9"/>`).join('')}
    <text class="pvm-fa-ic" x="${PVM_X0 + 40}" y="178">🎭</text><text class="pvm-fa-h" x="${PVM_X0 + 190}" y="172">Театр залога</text>
    <text class="pvm-fa-t" x="${W - 200}" y="128" text-anchor="end">Active: прожектор на том, кто действует.</text>
    <text class="pvm-fa-t" x="${W - 200}" y="176" text-anchor="end">Passive: на том, с кем это сделали. Исполнитель — за кулисами (by…).</text></g>`;
  const defs = `<defs><radialGradient id="pvm-g-spot" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".55" stop-color="#fff3b0" stop-opacity=".25"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="pvm-g-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8" stop-opacity=".55"/><stop offset="1" stop-color="#fff1a8" stop-opacity="0"/></linearGradient></defs>`;
  return `<svg class="pvm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Passive Voice, Театр залога">${defs}${fascia}${pvmHall()}${pvmStage()}${pvmDemo()}${pvmLegend()}${PVM.zones.map(pvmZone).join('')}${PVM.items.map(pvmChip).join('')}</svg>`;
}
function passiveMapHtml() {
  const modes = `<span class="pvm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['spot', '🔦', 'Прожектор'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-pvm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="pvm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="pvm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: by, get, is said, мне сказали…" autocomplete="off" spellcheck="false"><span class="nc-results pvm-results" hidden></span></label>`;
  return `<section class="pvm-wrap" id="pv-theatre" aria-labelledby="pvm-title">
    <div class="pvm-head"><div><p class="eyebrow">Карта правила</p><h2 id="pvm-title">Театр залога</h2><p>Active — прожектор на исполнителе, passive — на том, с кем это сделали. На сцене все формы be + V3, в зале — особые конструкции, в последнем ряду — провалы. Нажмите на клетку или карточку: схема, примеры, активный «двойник» и проверка.</p></div>
      <ul class="pvm-key"><li class="pvm-z-stage">формы</li><li class="pvm-z-focus">зачем</li><li class="pvm-z-modals">модальные</li><li class="pvm-z-reporting">особые</li><li class="pvm-z-traps">ошибки</li></ul></div>
    ${noeonCanvasShell('pvm-canvas', 'Карта правила «Театр залога». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на клетку сцены или карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function pvmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function pvmCheck(text) {
  const m = text && text.match(/\[([^\]]+)\]/); if (!m) return '';
  const opts = m[1].split('|');
  return `<div class="pvm-check"><p class="pvm-ch-h">Проверьте себя</p><p class="pvm-ch-q">${pvmEsc(text.replace(m[0], '___')).replace('___', '<span class="pvm-gap">___</span>')}</p><div class="pvm-ch-o">${pvmShuffle(opts).map(o => `<button type="button"${o === opts[0] ? ' data-ok' : ''}>${pvmEsc(o)}</button>`).join('')}</div></div>`;
}
const PVM_DEMO_PAIRS = [
  ['[A mechanic] repaired the bike.', 'The bike [was repaired] (by a mechanic).'],
  ['[Someone] has stolen my phone!', 'My phone [has been stolen]!'],
  ['[They] clean the rooms every morning.', 'The rooms [are cleaned] every morning.'],
  ['[Workers] are building a new school near us.', 'A new school [is being built] near us.'],
  ['[People] speak English all over the world.', 'English [is spoken] all over the world.'],
];
const pvmMarked = t => pvmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function pvmFlipBlock(pas, act) {
  return `<div class="pvm-flipbox"><p class="pvm-fl-a"><span class="pvm-tag pvm-ta">active</span>${pvmEsc(act)}</p><p class="pvm-fl-p"><span class="pvm-tag pvm-tp">passive</span>${pvmEsc(pas)}</p><button type="button" class="pvm-flip" aria-pressed="false">🔦 Переставить прожектор</button></div>`;
}
function pvmPanelHtml(id) {
  if (id === 'demo') {
    return `<header><span class="pvm-badge pvm-z-focus">🔦 Прожектор</span><h3>Где луч?</h3><p class="pvm-pat">Active — на исполнителе · Passive — на объекте</p></header>
      <p class="pvm-how">Ситуация та же, меняется то, с кого начинаем. Нажмите «Переставить» — и посмотрите, как меняется предложение.</p>
      <ol class="pvm-pairs">${PVM_DEMO_PAIRS.map(p => `<li><p class="pvm-real">${pvmMarked(p[0])}</p><p class="pvm-unreal">${pvmMarked(p[1])}</p></li>`).join('')}</ol>
      <button type="button" class="pvm-flipall" aria-pressed="false">🔦 Переставить прожектор</button>
      <a class="pvm-rule" href="#theory/passive/pv-focus" data-pvm-rule="pv-focus">Подробно в правиле →</a>`;
  }
  if (id[0] === 'f') {
    const s = PVM.spots[+id.slice(1)];
    return `<header><span class="pvm-badge pvm-z-stage">🎭 Сцена · BE + V3</span><span class="pvm-where">${pvmEsc(s.mean)}</span><h3>${pvmEsc(s.name)}</h3><p class="pvm-pat">${pvmEsc(s.pat)}</p></header>
      <ul class="pvm-exs"><li><span class="pvm-ex">${pvmEsc(s.ex)}</span><span class="pvm-ru">${pvmEsc(s.ru)}</span></li></ul>
      ${s.act ? pvmFlipBlock(s.ex, s.act) : '<p class="pvm-note">Форму will be being + V3 почти не используют: вместо неё говорят активом, как в примере.</p>'}
      ${pvmCheck(s.check)}<a class="button primary pvm-practice" href="#practice/passive/pv_D1">Практика →</a><a class="pvm-rule" href="#theory/passive/pv-table" data-pvm-rule="pv-table">Подробно в правиле →</a>`;
  }
  const it = PVM.items[+id.slice(1)];
  const note = it.note ? `<p class="${it.trap ? 'pvm-trapnote' : 'pvm-note'}">${it.trap ? '<b>Ловушка.</b> ' : ''}${pvmEsc(it.note)}</p>` : '';
  const exs = it.trap ? `<ul class="pvm-exs"><li class="pvm-bad"><span class="pvm-ex">${pvmEsc(it.ex[0][0])}</span></li><li class="pvm-good"><span class="pvm-ex">${pvmEsc(it.ex[1]?.[0] || '')}</span></li></ul>`
    : `<ul class="pvm-exs">${it.ex.map(([e, r]) => `<li><span class="pvm-ex">${pvmEsc(e)}</span><span class="pvm-ru">${pvmEsc(r)}</span></li>`).join('')}</ul>`;
  return `<header><span class="pvm-badge pvm-z-${it.zone}">${pvmEsc(it.zoneTitle)}</span><h3>${pvmEsc(it.name)}</h3><p class="pvm-pat">${it.trap ? '✓ ' : ''}${pvmEsc(it.pat)}</p><p class="pvm-mean">${pvmEsc(it.mean)}</p></header>
    ${exs}${it.act ? pvmFlipBlock(it.ex[0][0], it.act) : ''}${note}${pvmCheck(it.check)}<a class="button primary pvm-practice" href="#practice/passive/${it.target}">Практика →</a><a class="pvm-rule" href="#theory/passive/${it.ref}" data-pvm-rule="${it.ref}">Подробно в правиле →</a>`;
}
/* ---------- форма для игры «Собери форму» ---------- */
const PVM_CHAINS = { ps: ['is', 'are'], pc: ['is being', 'are being'], pp: ['has been', 'have been'], ss: ['was', 'were'], sc: ['was being', 'were being'], sp: ['had been', 'had been'], fs: ['will be', 'will be'], fp: ['will have been', 'will have been'], gt: ['is going to be', 'are going to be'] };
function pvmActive(key, v, pl) {
  const [v1, , v2, ing] = v, v3 = v[1];
  return { ps: pl ? v1 : (v1.endsWith('s') || v1.endsWith('sh') || v1.endsWith('ch') ? v1 + 'es' : v1 + 's'), pc: (pl ? 'are ' : 'is ') + ing, pp: (pl ? 'have ' : 'has ') + v3, ss: v2, sc: (pl ? 'were ' : 'was ') + ing, sp: 'had ' + v3, fs: 'will ' + v1, fp: 'will have ' + v3, gt: (pl ? 'are' : 'is') + ' going to ' + v1 }[key];
}
function pvmBuildQ() {
  const keys = Object.keys(PVM_CHAINS), key = keys[Math.floor(Math.random() * keys.length)], v = PVM_VERBS[Math.floor(Math.random() * PVM_VERBS.length)], pl = Math.random() < 0.4;
  const chain = PVM_CHAINS[key][pl ? 1 : 0], right = chain + ' ' + v[1];
  const others = keys.filter(k => k !== key && PVM_CHAINS[k][pl ? 1 : 0] !== chain);
  const cand = [v[2] !== v[1] ? chain + ' ' + v[2] : chain.replace(/ ?(been|being|be)$/, '') + ' ' + v[1], pvmActive(key, v, pl), PVM_CHAINS[pvmShuffle(others)[0]][pl ? 1 : 0] + ' ' + v[1], PVM_CHAINS[pvmShuffle(others)[1]][pl ? 1 : 0] + ' ' + v[1]];
  const wrong = [...new Set(cand.filter(c => c && c.trim() !== right))].slice(0, 3);
  const name = PVM_FORMS.find(f => f[0] === key)[3];
  const subj = v[pl ? 5 : 4], spot = PVM.spots.find(s => s.key === key);
  return { q: `<span class="pvm-g-s">${pvmEsc(subj[0].toUpperCase() + subj.slice(1))} <span class="pvm-gap">___</span> · <i>${v[0]}</i></span><small>${name} · passive</small>`, opts: pvmShuffle([right, ...wrong]), right, why: `${name}: ${chain} + ${v[1]}`, open: spot?.id, wide: true };
}

/* ---------- запуск ---------- */
let passiveMapAbort = null;
function initialisePassiveMap(root) {
  const box = root.querySelector('#pvm-canvas'); if (!box) return;
  passiveMapAbort?.abort(); passiveMapAbort = new AbortController(); const signal = passiveMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) passiveMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = passiveMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${PVM.W} ${PVM.H}"><rect class="pvm-mini pvm-mini-stage" x="60" y="${PVM.SY - 50}" width="${PVM.W - 120}" height="${PVM.SB - PVM.SY + 80}" rx="60"/>${PVM.zones.map(z => `<rect class="pvm-mini pvm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const panel = document.createElement('aside'); panel.className = 'nc-panel pvm-panel'; panel.hidden = true; panel.setAttribute('aria-live', 'polite'); box.append(panel);
  const game = document.createElement('div'); game.className = 'nc-ui pvm-game'; game.hidden = true; box.append(game);
  const svg = world.querySelector('svg');
  const mobile = () => box.clientWidth < 700;
  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id === 'demo' ? PVM.demo : id[0] === 'f' ? PVM.spots[+id.slice(1)] : PVM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('pvm-jump'); void el.getBBox(); el.classList.add('pvm-jump'); };
  const open = (id, fly = true) => {
    svg.querySelectorAll('.pvm-st.is-on').forEach(n => n.classList.remove('is-on'));
    const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el);
    panel.innerHTML = `<button type="button" class="pvm-close" aria-label="Закрыть">✕</button>${pvmPanelHtml(id)}`; panel.hidden = false; panel.scrollTop = 0;
    if (box.classList.contains('pvm-mode-spot')) panel.querySelectorAll('.pvm-flip').forEach(f => f.click());
    if (fly) { const it = obj(id); api.flyTo(it.x + it.w / 2, it.y + Math.min(it.h, 400) / 2, Math.min(Math.max(api.v.k, mobile() ? 0.5 : 0.6), (box.clientWidth - 16) / (it.w + 60)), panelSpace()); }
  };
  const close = () => { panel.hidden = true; svg.querySelectorAll('.pvm-st.is-on').forEach(n => n.classList.remove('is-on')); };
  const game$ = { on: false, kind: null, answered: false };
  let lodT = 0, lodT0 = 0;
  const api = initialiseNoeonCanvas(box, {
    W: PVM.W, H: PVM.H, signal, minK: 0.05, maxK: 1.6,
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { const lo = k < 0.26, ti = k < 0.13; if (box.classList.contains('lod-low') !== lo) box.classList.toggle('lod-low', lo); if (box.classList.contains('lod-tiny') !== ti) box.classList.toggle('lod-tiny', ti); }, lodT0 ? 220 : 0); lodT0 = 1; },
    onTap: e => { const st = e.target?.closest?.('[data-st]'); if (st) { if (game$.on && game$.kind && !game$.answered) return; open(st.dataset.st); } else if (!panel.hidden) close(); },
    start: ({ v, apply, fit, box: b }) => { if (b.clientWidth < 700) { v.k = 0.12; v.x = 8 - 60 * 0.12; v.y = 40 - 250 * 0.12; apply(); } else fit(); },
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('.pvm-close')) { close(); return; }
    const flip = e.target.closest('.pvm-flip');
    if (flip) { const on = flip.getAttribute('aria-pressed') !== 'true'; flip.setAttribute('aria-pressed', String(on)); flip.closest('.pvm-flipbox').classList.toggle('is-active', on); flip.textContent = on ? '🔦 Вернуть луч на объект' : '🔦 Переставить прожектор'; return; }
    const all = e.target.closest('.pvm-flipall');
    if (all) { const on = all.getAttribute('aria-pressed') !== 'true'; all.setAttribute('aria-pressed', String(on)); panel.classList.toggle('pvm-flipped', on); all.textContent = on ? '🎬 Вернуть луч на исполнителя' : '🔦 Переставить прожектор'; return; }
    const opt = e.target.closest('.pvm-ch-o button');
    if (opt) { const c = opt.closest('.pvm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad');
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.pvm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-pvm-rule]');
    if (rule && typeof revealPassiveAnchor === 'function') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); revealPassiveAnchor(document.querySelector('.theory-content'), rule.dataset.pvmRule); }
  }, { signal });
  // поиск
  const input = box.querySelector('.pvm-search input'), results = box.querySelector('.pvm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»✗✓…]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...PVM.spots.map(s => ({ id: s.id, name: s.name, sub: 'Сцена · ' + s.pat, words: [s.name, s.pat, s.ex, s.act, s.ru, s.mean] })),
    ...PVM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${pvmEsc(h.name)}</b><small>${pvmEsc(h.sub)}</small></button>`).join('') : '<span class="pvm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const trapItems = PVM.items.filter(it => it.trap && it.ex.length === 2);
  // «Освистать ошибку»: ловушки карты + строки «Найди ошибку» из быстрых игр (noeon-games-data.js, тема passive).
  const booPool = () => {
    const traps = trapItems.map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean, open: it.id }));
    const extra = (window.NoeonGamesData?.passive?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why, open: '' }; }).filter(Boolean);
    return [...traps, ...extra];
  };
  const checks = [...PVM.spots.filter(s => s.check), ...PVM.items.filter(it => it.check)];
  const GAMES = {
    who: { title: 'Кто в луче?', icon: '🔦', about: 'active или passive', pool: () => PVM_WHO,
      ask: w => { const zone = PVM.items.find(it => it.zone === 'focus'); return { q: `<span class="pvm-g-s">${pvmEsc(w[0]).replace('___', '<span class="pvm-gap">___</span>')}</span><small>(${pvmEsc(w[1])})</small>`, opts: pvmShuffle([w[2], w[3], w[5]].filter(Boolean)), right: w[2], why: w[4], open: zone?.id }; } },
    build: { title: 'Собери форму', icon: '🧩', about: 'be нужного времени + V3', pool: () => Array.from({ length: 10 }, () => 0),
      ask: () => pvmBuildQ() },
    boo: { title: 'Освистать ошибку', icon: '🍅', about: 'верно или провал?', pool: () => booPool(),
      ask: it => { const bad = Math.random() < 0.5, s = bad ? it.bad : it.good; return { q: `<span class="pvm-g-s">${pvmEsc(s)}</span><small>Хлопать или бросать помидоры?</small>`, opts: ['👏 Верно', '🍅 Ошибка'], right: bad ? '🍅 Ошибка' : '👏 Верно', why: `${it.good} — ${it.why}`, open: it.open }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вставьте пропущенное', pool: () => checks,
      ask: it => { const m = it.check.match(/\[([^\]]+)\]/), o = m[1].split('|'); return { q: pvmEsc(it.check.replace(m[0], '___')).replace('___', '<span class="pvm-gap">___</span>'), opts: pvmShuffle(o), right: o[0], why: `${it.name} — ${it.kind === 'spot' ? it.pat : it.mean}`, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('pvm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('pvm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.passive);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['passive'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="pvm-g-h">Игры в театре</p><div class="pvm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="pvm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="pvm-g-end">Выйти из игр</button>`; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    game.innerHTML = `<div class="pvm-g-top"><p class="pvm-g-h">${G.icon} ${G.title}</p><p class="pvm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="pvm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="pvm-g-q">${q.q}</p><div class="pvm-g-o${q.wide ? ' pvm-g-wide' : ''}">${q.opts.map(o => `<button type="button" data-g="${pvmEsc(o)}">${pvmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('pvm-shake', 'pvm-pop'); };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Овации! Зал стоя аплодирует.' : ok >= 7 ? 'Браво, почти без ошибок.' : ok >= 5 ? 'Неплохо, но нужна ещё репетиция.' : 'Загляните в правило и выходите на бис.';
    game.innerHTML = `<div class="pvm-podium"><p class="pvm-medal">${ok >= 9 ? '💐' : ok >= 7 ? '👏' : ok >= 5 ? '🎭' : '🍅'}</p><p class="pvm-score"><b>${ok}</b> из 10</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="pvm-miss">✗ ${pvmEsc(r.why)}</p>`).join('')}</div><div class="pvm-g-o"><button type="button" class="pvm-g-again">Ещё раз</button><button type="button" class="pvm-g-menu-b">Другая игра</button></div>`; };
  const startGame = k => { game$.kind = k; game$.list = pvmShuffle(GAMES[k].pool()).slice(0, 10); game$.i = 0; game$.log = []; close(); ask(); };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.pvm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.pvm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.pvm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.pvm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    const b = e.target.closest('[data-g]'); if (!b || game$.answered) return;
    const q = game$.q, ok = b.dataset.g === q.right; game$.answered = true; game$.log.push({ ok, why: q.why });
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    if (ok) { b.classList.add('right'); game.classList.add('pvm-pop'); } else { b.classList.add('wrong'); game.classList.add('pvm-shake'); try { navigator.vibrate?.(30); } catch {} }
    game.insertAdjacentHTML('beforeend', `<p class="pvm-g-r ${ok ? 'ok' : 'bad'}">${ok ? '✓ Верно' : '✗ Нет'}: ${pvmEsc(q.why)}</p><button type="button" class="pvm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`);
    if (q.open) open(q.open, !mobile());
  }, { signal });
  /* ---------- режим «Прожектор» ---------- */
  const explain = document.createElement('div'); explain.className = 'nc-ui pvm-explain'; explain.hidden = true;
  explain.innerHTML = `<button type="button" class="pvm-ex-x" aria-label="Свернуть пояснение">–</button><p class="pvm-ex-h">🔦 Прожектор переставлен</p>
    <p class="pvm-ex-t">На сцене — активные двойники: луч светит на исполнителя. Чтобы получить пассив, начните с объекта и замените глагол на <b>be</b> той же формы + V3:</p>
    <table class="pvm-ex-tb"><tr><th>active</th><th>passive</th></tr><tr><td>clean · cleans</td><td>is cleaned</td></tr><tr><td>is cleaning</td><td>is being cleaned</td></tr><tr><td>has cleaned</td><td>has been cleaned</td></tr><tr><td>cleaned</td><td>was cleaned</td></tr><tr><td>will clean</td><td>will be cleaned</td></tr><tr><td>can clean</td><td>can be cleaned</td></tr></table>
    <p class="pvm-ex-t">Карточки с 🔦 в зале откроются сразу в активе.</p>`;
  box.append(explain);
  explain.addEventListener('click', e => { if (e.target.closest('.pvm-ex-x')) explain.classList.toggle('is-min'); }, { signal });
  const setMode = m => {
    box.querySelectorAll('[data-pvm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pvmMode === m)));
    box.classList.toggle('pvm-mode-spot', m === 'spot'); explain.hidden = m !== 'spot';
    if (m === 'spot') { close(); if (mobile()) { explain.classList.add('is-min'); api.flyTo(PVM.gx + PVM.gw / 2, (PVM.SY + PVM.SB) / 2, 0.16); } else api.flyTo(PVM.W / 2 - 200, (PVM.SY + PVM.SB) / 2, Math.min(0.3, (box.clientWidth - 16) / (PVM.W - 800))); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('pvm-mode-game', game$.on);
    if (game$.on) menu(); else game$.answered = false;
  };
  box.addEventListener('click', e => { const m = e.target.closest('[data-pvm-mode]'); if (m) setMode(m.dataset.pvmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
