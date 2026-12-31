"use strict";
/* Карта правила Modal Verbs: «Громкость глагола» на движке noeon-canvas.js. Данные — modals-map-data.js.
   Наверху пульт: рычаг проходит четыре положения, одно и то же предложение меняет силу. У каждого положения — факт, из которого оно следует.
   Ниже — доска форм (что после модального, чем заменить в прошлом и будущем) и районы значений. */
const MDM_COL_W = 1260, MDM_GAP = 120, MDM_X0 = 220, MDM_HEAD = 220, MDM_ROW = 116, MDM_RGAP = 90;
const mdmColX = c => MDM_X0 + c * (MDM_COL_W + MDM_GAP);
const MDM_W = mdmColX(4) - MDM_GAP + MDM_X0;
function mdmLayout() {
  const items = [], zones = [], cells = [], tickets = [];
  const SY = 300, MY = 580, MH = 300, LH = 370, LW = 1010, GY = MY + MH + 80 + LH + 14, SB = GY + 400;
  const stops = [0, 1, 2, 3, 4].map(i => 700 + i * 1110), LEDS = 52;
  const tw = (MDM_W - 2 * MDM_X0 - 7 * 26) / 8;
  MDM_RIDES.forEach((r, i) => tickets.push({ id: 'r' + i, label: r[0], kind: r[1], x: MDM_X0 + i * (tw + 26), y: GY + 210, w: tw, h: 130 }));
  // доска времён
  const BY = SB + 80, BW = 3 * MDM_COL_W + 2 * MDM_GAP, cw = (BW - 80 - 60) / 3, BH = 1450, count = [0, 0, 0];
  MDM_FORMS.forEach((s, i) => { const [col, from, to, name, ex, ru, check, note, target, ref] = s, r = count[col]++;
    cells.push({ id: 'f' + i, col, from, to, name, ex: [[ex, ru]], direct: ru, check, note, target, ref, x: mdmColX(0) + 40 + col * (cw + 30), y: BY + 300 + r * 160, w: cw, h: 138 }); });
  const legend = { x: mdmColX(3), y: BY, w: MDM_COL_W, h: BH };
  let top = BY + BH + 230;
  for (const row of [...new Set(MDM_ZONES.map(z => z.row))].sort((a, b) => a - b)) {
    const list = MDM_ZONES.filter(z => z.row === row).map(d => { const span = d.span || 1, per = span * 2; return { d, span, per, n: Math.ceil(d.chips.length / per) }; });
    const inner = Math.max(...list.map(l => l.n)) * MDM_ROW;
    list.forEach(({ d, span, per, n }) => {
      const x = mdmColX(d.col), w = span * MDM_COL_W + (span - 1) * MDM_GAP, chipW = (w - 60 - (per - 1) * 24) / per, pitch = Math.min(inner / n, 150);
      zones.push({ ...d, x, y: top, w, h: MDM_HEAD + inner + 24 });
      d.chips.forEach((r, i) => {
        const [name, pat, mean, e1, t1, e2, t2, check, note = '', ref = '', target = ''] = r, direct = t1;
        items.push({ id: 'c' + items.length, zone: d.key, zoneTitle: d.title, zoneIcon: d.icon, ref: ref || d.ref, target: target || d.target, trap: d.key === 'traps',
          x: x + 30 + (i % per) * (chipW + 24), y: top + MDM_HEAD + Math.floor(i / per) * pitch, w: chipW, h: pitch - 16, name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), direct, check, note });
      });
    });
    top += MDM_HEAD + inner + 24 + MDM_RGAP;
  }
  return { items, zones, cells, tickets, legend, stops, W: MDM_W, H: top + 40, SY, MY, MH, LH, LW, GY, SB, BY, BH, BW, cw, LEDS };
}
const MDM = mdmLayout();

/* ---------- отрисовка ---------- */
function mdmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function mdmFit(text, max, big) { return text.length > max * 1.25 ? Math.round(big * 0.74) : text.length > max ? Math.round(big * 0.86) : big; }
function mdmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
const mdmQuote = s => `“${s}”`;
function mdmChip(it) {
  const cy = it.y + it.h / 2, max = Math.floor((it.w - 60) / 13.2);
  return `<g class="mdm-st mdm-chip mdm-z-${it.zone}${it.trap ? ' mdm-trap' : ''}${it.direct ? ' mdm-has-direct' : ''}" data-st="${it.id}" tabindex="-1"><rect class="mdm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="20"/><rect class="mdm-stripe" x="${it.x}" y="${it.y}" width="12" height="${it.h}" rx="6"/>
    <text class="mdm-tn${it.name.length > 21 ? ' mdm-long' : ''}" x="${it.x + 34}" y="${cy - 6}" font-size="${mdmFit(it.name, 25, 34)}">${mdmEsc(it.name)}</text><text class="mdm-tp mdm-a" x="${it.x + 34}" y="${cy + 31}">${mdmEsc(mdmClip(it.trap ? it.pat : it.mean, max))}</text>${it.direct ? `<text class="mdm-tp mdm-b" x="${it.x + 34}" y="${cy + 31}">${mdmEsc(mdmClip(it.direct, max))}</text>` : ''}</g>`;
}
// Индикаторы: полоса ламп, разгорается слева направо.
function mdmLeds(x, y, w, n, h = 22) { const s = w / n; return Array.from({ length: n }, (_, i) => `<rect x="${(x + i * s).toFixed(1)}" y="${y}" width="${(s - 8).toFixed(1)}" height="${h}" rx="6" opacity="${(0.15 + 0.85 * i / (n - 1)).toFixed(2)}"/>`).join(''); }
function mdmZone(z) {
  const y = z.y;
  return `<g class="mdm-zone mdm-z-${z.key}"><rect class="mdm-zr" x="${z.x}" y="${y}" width="${z.w}" height="${z.h}" rx="26"/><g class="mdm-leds">${mdmLeds(z.x + 34, y + 20, z.w - 68, Math.round(z.w / 90))}</g>
    <text class="mdm-zi" x="${z.x + 34}" y="${y + 160}">${z.icon}</text><text class="mdm-zt" x="${z.x + 156}" y="${y + 136}">${mdmEsc(z.title)}</text>
    <text class="mdm-zs" x="${z.x + 158}" y="${y + 182}">${mdmEsc(z.sub)}</text>${[1, 2, 3].map(i => `<circle class="mdm-lv${i <= z.lv ? ' on' : ''}" cx="${z.x + z.w - 130 + i * 30}" cy="${y + 76}" r="10"/>`).join('')}</g>`;
}
// Положение рычага: глагол крупно, под ним — факт на экране.
function mdmStation(i) {
  const { MY, MH, GY, stops } = MDM, x = stops[i + 1], w = 1010;
  return `<g class="mdm-st mdm-station" data-st="s${i + 1}" tabindex="-1"><path class="mdm-pipe" d="M${x} ${MY + MH}V${GY + 34}"/>
    <rect class="mdm-mb" x="${x - w / 2}" y="${MY}" width="${w}" height="${MH}" rx="36"/><circle class="mdm-mc" cx="${x - w / 2 + 82}" cy="${MY + 70}" r="44"/><text class="mdm-mn" x="${x - w / 2 + 82}" y="${MY + 88}" text-anchor="middle">${i + 1}</text>
    <text class="mdm-mt" data-name="${i + 1}" x="${x - w / 2 + 150}" y="${MY + 94}"></text>
    <rect class="mdm-scr" x="${x - w / 2 + 28}" y="${MY + 130}" width="${w - 56}" height="${MH - 158}" rx="20"/><text class="mdm-scr-t" data-scr="${i + 1}" x="${x}" y="${MY + 196}" text-anchor="middle"></text><text class="mdm-scr-t" data-scr2="${i + 1}" x="${x}" y="${MY + 250}" text-anchor="middle"></text></g>`;
}
function mdmScene() {
  const { W, SY, GY, SB, MY, LW, LH, LEDS, stops } = MDM, lx = 130, lw = W - 260, s = lw / LEDS;
  const leds = Array.from({ length: LEDS }, (_, i) => `<rect class="mdm-led" x="${(lx + i * s).toFixed(1)}" y="${GY + 14}" width="${(s - 14).toFixed(1)}" height="40" rx="12"/>`).join('');
  return `<g class="mdm-scene"><rect class="mdm-wall" x="40" y="${SY}" width="${W - 80}" height="${SB - SY}" rx="56"/><path class="mdm-floor" d="M40 ${GY + 150}H${W - 40}V${SB - 56}a56 56 0 0 1 -56 56H96a56 56 0 0 1 -56 -56z"/>
    <text class="mdm-sh" x="${MDM_X0}" y="${SY + 126}">Одно действие — разная сила</text><text class="mdm-sh2" x="${MDM_X0 + 1480}" y="${SY + 92}">Двигайте регулятор: глагол меняется, и меняется смысл.</text><text class="mdm-sh2" x="${MDM_X0 + 1480}" y="${SY + 140}">На экране — факт, из которого это следует.</text>
    <rect class="mdm-belt" x="90" y="${GY}" width="${W - 180}" height="68" rx="34"/>${leds}<text class="mdm-end" data-end="0" x="130" y="${GY + 122}"></text><text class="mdm-end" data-end="1" x="${W - 130}" y="${GY + 122}" text-anchor="end"></text>
    <g class="mdm-st mdm-go" data-st="ride" tabindex="-1"><rect x="${stops[0] - 330}" y="${MY + 70}" width="660" height="160" rx="80"/><path d="M${stops[0] - 230} ${MY + 105}L${stops[0] - 140} ${MY + 150}L${stops[0] - 230} ${MY + 195}Z"/><text x="${stops[0] - 98}" y="${MY + 174}">Показать</text></g>
    ${[0, 1, 2, 3].map(mdmStation).join('')}
    <g class="mdm-letter" transform="translate(${stops[0]} 0)"><rect class="mdm-lever" x="-26" y="${GY - 60}" width="52" height="110" rx="20"/><circle class="mdm-knob" cx="0" cy="${GY + 34}" r="58"/><rect class="mdm-l0" x="${-LW / 2}" y="${GY - LH}" width="${LW}" height="${LH - 40}" rx="30"/>
      <text class="mdm-lw" x="0" text-anchor="middle" y="${GY - LH + 70}"></text><text class="mdm-lt" y="${GY - LH + 160}"></text><text class="mdm-lt" y="${GY - LH + 232}"></text><text class="mdm-lc" x="0" text-anchor="middle" y="${GY - 74}"></text></g>
    ${MDM.tickets.map(mdmTicket).join('')}</g>`;
}
function mdmTicket(t) {
  const { x, y, w, h } = t;
  return `<g class="mdm-st mdm-ticket mdm-k-${t.kind}" data-st="${t.id}" tabindex="-1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/><circle cx="${x + w / 2}" cy="${y + 32}" r="12"/><text class="mdm-tk" x="${x + w / 2}" y="${y + 98}" text-anchor="middle" font-size="${t.label.length > 18 ? 50 : t.label.length > 15 ? 54 : 60}">${t.label}</text></g>`;
}
function mdmBoard() {
  const { BY, BH, BW, cw } = MDM, x = mdmColX(0);
  return `<g class="mdm-board"><rect class="mdm-bb" x="${x}" y="${BY}" width="${BW}" height="${BH}" rx="40"/><text class="mdm-bh" x="${x + 44}" y="${BY + 112}">Формы</text><text class="mdm-bt" x="${x + BW - 44}" y="${BY + 78}" text-anchor="end">Модальный глагол не меняется. Меняется то, что стоит после.</text><text class="mdm-bt" x="${x + BW - 44}" y="${BY + 124}" text-anchor="end">Если нужной формы нет, берём замену.</text>
    ${MDM_FORM_COLS.map(([t, s], c) => `<text class="mdm-bc" x="${x + 44 + c * (cw + 30)}" y="${BY + 218}">${t}</text><text class="mdm-bt" x="${x + 44 + c * (cw + 30)}" y="${BY + 264}">${s}</text>`).join('')}
    ${MDM.cells.map(c => { const m = c.x + (c.col ? c.w * 0.36 : c.w * 0.25); return `<g class="mdm-st mdm-cell" data-st="${c.id}" tabindex="-1"><rect class="mdm-ce" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="24"/><text class="mdm-cf" x="${c.x + 34}" y="${c.y + 66}">${c.from}</text><text class="mdm-cn" x="${c.x + 34}" y="${c.y + 108}">${c.name}</text>${c.col ? `<path class="mdm-ar" d="M${m - 20} ${c.y + 49}H${m + 62}M${m + 36} ${c.y + 25}L${m + 64} ${c.y + 49}L${m + 36} ${c.y + 73}"/>` : ''}<text class="mdm-ct" x="${c.col ? m + 104 : m + 20}" y="${c.y + 68}">${c.to}</text></g>`; }).join('')}</g>`;
}
function mdmLegend() {
  const l = MDM.legend, x = l.x, y = l.y;
  const rows = [['can, could, may, might', 'без to: You can go'], ['must, shall, should', 'без to: You must go'], ['will, would', 'без to: I will go'], ['had better, would rather', 'без to: You’d better go'], ['needn’t', 'без to: You needn’t go'], ['ought to', 'с to: You ought to go'], ['have to, need to', 'с to: She has to go'], ['be able to, be allowed to', 'с to: He is able to go'], ['be supposed to, be to', 'с to: We are supposed to go'], ['used to, managed to', 'с to: I managed to go']];
  return `<g class="mdm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="mdm-bh" x="${x + 44}" y="${y + 112}">С to или без to</text>${rows.map(([a, b], n) => `<text class="mdm-la${n > 4 ? ' mdm-la2' : ''}" x="${x + 44}" y="${y + 204 + n * 104}">${a}</text><text class="mdm-lb" x="${x + 44}" y="${y + 244 + n * 104}">${b}</text>`).join('')}
    <path class="mdm-lsep" d="M${x + 44} ${y + 1250}H${x + l.w - 44}"/><text class="mdm-lb" x="${x + 44}" y="${y + 1318}">Точки у названия — уровень:</text><text class="mdm-lb" x="${x + 44}" y="${y + 1366}">базовый, средний, продвинутый.</text></g>`;
}
function modalsMapSvg() {
  const { W, H, BY, BH } = MDM;
  return `<svg class="mdm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Modal Verbs, Громкость глагола">
    <rect class="mdm-yard" x="40" y="${BY - 40}" width="${W - 80}" height="${H - BY}" rx="56"/>
    <g class="mdm-sign"><rect x="40" y="40" width="${W - 80}" height="220" rx="48"/><g class="mdm-signled">${mdmLeds(110, 58, W - 220, 60, 16)}</g><text class="mdm-fi" x="${MDM_X0}" y="206">🔊</text><text class="mdm-fh" x="${MDM_X0 + 175}" y="200">Громкость глагола</text>
      <text class="mdm-ft" x="${W - 200}" y="150" text-anchor="end">Модальный глагол показывает наше отношение к действию:</text><text class="mdm-ft" x="${W - 200}" y="202" text-anchor="end">можно, нужно, нельзя, возможно, наверняка.</text></g>
    ${mdmScene()}${mdmBoard()}${mdmLegend()}<text class="mdm-hl" x="${W / 2}" y="${BY + BH + 140}" text-anchor="middle">Все модальные · нажмите на карточку</text>
    ${MDM.zones.map(mdmZone).join('')}${MDM.items.map(mdmChip).join('')}</svg>`;
}
function modalsMapHtml() {
  const modes = `<span class="mdm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['self', '💬', 'Переведи сам'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-mdm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="mdm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="mdm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: must, нельзя, should have…" autocomplete="off" spellcheck="false"><span class="nc-results mdm-results" hidden></span></label>`;
  return `<section class="mdm-wrap" id="mv-desk" aria-labelledby="mdm-title">
    <div class="mdm-head"><div><p class="eyebrow">Карта правила</p><h2 id="mdm-title">Громкость глагола</h2><p>Might звучит тихо, must — громко. Предложение то же, а сила у него разная. Двигайте регулятор и смотрите, какой факт стоит за каждым глаголом. Ниже на карте — формы и все значения.</p></div></div>
    ${noeonCanvasShell('mdm-canvas', 'Карта правила «Громкость глагола». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function mdmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function mdmCheck(text) {
  const m = text && text.match(/\[([^\]]+)\]/); if (!m) return '';
  const opts = m[1].split('|');
  return `<div class="mdm-check"><p class="mdm-ch-h">Проверьте себя</p><p class="mdm-ch-q">${mdmEsc(text.replace(m[0], '___')).replace('___', '<span class="mdm-gap">___</span>')}</p><div class="mdm-ch-o">${mdmShuffle(opts).map(o => `<button type="button"${o === opts[0] ? ' data-ok' : ''}>${mdmEsc(o)}</button>`).join('')}</div></div>`;
}
const mdmMarked = t => mdmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function mdmPairBlock(ru, en) {
  return `<div class="mdm-pair"><p class="mdm-dir">${mdmEsc(ru)}</p><div class="mdm-rep"><p lang="en">${mdmEsc(en)}</p></div><button type="button" class="mdm-show">Показать по-английски</button></div>`;
}
const mdmLinks = (target, ref) => `<a class="button primary mdm-practice" href="#practice/modals/${target}">Практика →</a><a class="mdm-rule" href="#theory/modals/${ref}" data-mdm-rule="${ref}">Правило →</a>`;
const mdmExs = list => `<ul class="mdm-exs">${list.map(([e, r]) => `<li><span class="mdm-ex" lang="en">${mdmEsc(e)}</span><span class="mdm-ru">${mdmEsc(r)}</span></li>`).join('')}</ul>`;
function mdmPanelHtml(id, self = false) {
  if (id[0] === 'f') {
    const c = MDM.cells[+id.slice(1)];
    return `<header><span class="mdm-badge">Формы · ${MDM_FORM_COLS[c.col][0].toLowerCase()}</span><h3>${c.from} ${c.col ? '→ ' : ''}${c.to}</h3><p class="mdm-pat">${c.name}</p></header>
      ${self ? mdmPairBlock(c.ex[0][1], c.ex[0][0]) : mdmExs(c.ex)}${c.note ? `<p class="mdm-note">${mdmEsc(c.note)}</p>` : ''}${mdmCheck(c.check)}${mdmLinks(c.target, c.ref)}`;
  }
  const it = MDM.items[+id.slice(1)];
  const exs = it.trap ? `<ul class="mdm-exs"><li class="mdm-bad"><span class="mdm-ex">${mdmEsc(it.ex[0][0])}</span></li><li class="mdm-good"><span class="mdm-ex">${mdmEsc(it.ex[1]?.[0] || '')}</span></li></ul>`
    : self ? it.ex.map(([e, r]) => mdmPairBlock(r, e)).join('') : mdmExs(it.ex);
  return `<header><span class="mdm-badge mdm-z-${it.zone}">${it.zoneIcon} ${mdmEsc(it.zoneTitle)}</span><h3>${mdmEsc(it.name)}</h3><p class="mdm-pat">${it.trap ? '✓ ' : ''}${mdmEsc(it.pat)}</p><p class="mdm-mean">${mdmEsc(it.mean)}</p></header>
    ${exs}${it.note ? `<p class="mdm-note">${mdmEsc(it.note)}</p>` : ''}${mdmCheck(it.check)}${mdmLinks(it.target, it.ref)}`;
}

/* ---------- рычаг ---------- */
// Рычаг едет к положению, и предложение меняется: одно значение за раз. Программа: r = [ярлык, вид, вопрос, края, положения].
const mdmStepText = (r, n) => n ? r[4][n - 1][2] : r[2];
// Факт на экране: одна или две примерно равные строки.
function mdmFact(t, max = 30) { if (t.length <= max) return [t]; const w = t.split(' '); let b = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const v = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (v < d) { d = v; b = i; } } return [w.slice(0, b).join(' '), w.slice(b).join(' ')]; }
function mdmLines(marked, max = 27) {
  // [[слово, изменено?], …] по строкам; длинная фраза делится на две примерно равные строки
  const words = []; let on = false;
  marked.split(' ').forEach(w => { const a = w.startsWith('['), b = /\][^\]]*$/.test(w); if (a) on = true; words.push([w.replace(/[[\]]/g, ''), on]); if (b) on = false; });
  const len = l => l.reduce((n, w) => n + w[0].length + 1, -1), total = len(words);
  if (total <= max) return [words];
  let best = 1, bd = 1e9; for (let i = 1; i < words.length; i++) { const d = Math.max(len(words.slice(0, i)), len(words.slice(i))) + (words[i - 1][1] && words[i][1] ? 5 : 0); if (d < bd) { bd = d; best = i; } }
  return [words.slice(0, best), words.slice(best)];
}
function mdmBelt(svg, onStep) {
  const el = svg.querySelector('.mdm-letter'), lt = [...el.querySelectorAll('.mdm-lt')], who = el.querySelector('.mdm-lw'), cond = el.querySelector('.mdm-lc');
  const scr = [1, 2, 3, 4].map(i => svg.querySelector(`[data-scr="${i}"]`)), st = [1, 2, 3, 4].map(i => svg.querySelector(`[data-st="s${i}"]`));
  let ride = null, n = 0, x = MDM.stops[0], raf = 0, timers = [];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout); timers = []; st.forEach(s => s.classList.remove('is-press')); };
  const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
  const at = v => { x = v; el.setAttribute('transform', `translate(${v.toFixed(1)} 0)`); };
  const name = [1, 2, 3, 4].map(i => svg.querySelector(`[data-name="${i}"]`)), scr2 = [1, 2, 3, 4].map(i => svg.querySelector(`[data-scr2="${i}"]`)), leds = [...svg.querySelectorAll('.mdm-led')], ends = [...svg.querySelectorAll('.mdm-end')], scene = svg.querySelector('.mdm-scene');
  const draw = k => {
    n = k; const lines = mdmLines(mdmStepText(ride, k), k ? 24 : 27), long = Math.max(...lines.map(l => l.reduce((s, w) => s + w[0].length + 1, -1))), now = k ? ride[4][k - 1] : null;
    lt.forEach((t, i) => { t.innerHTML = (lines[i] || []).map(([w, on]) => `<tspan${on ? ' class="new"' : ''}>${mdmEsc(w)}</tspan>`).join(' '); t.setAttribute('font-size', long > 25 ? 60 : 70); t.setAttribute('y', MDM.GY - MDM.LH + (lines.length === 1 ? 196 : i ? 232 : 158)); });
    who.textContent = k ? ride[2] : 'Вопрос'; cond.textContent = now ? now[3] : 'Нажмите «Показать» или любое положение'; cond.setAttribute('font-size', now && now[3].length > 44 ? 34 : 40);
    leds.forEach((l, i) => l.classList.toggle('on', !!now && i <= now[5] / 100 * (leds.length - 1)));
    st.forEach((s, i) => { s.classList.toggle('is-on', i === k - 1); s.classList.toggle('is-past', i < k - 1); });
    onStep?.(k, ride);
  };
  const slide = (to, ms, onFrame, end) => {
    cancelAnimationFrame(raf); const from = x, t0 = performance.now();
    if (calm() || Math.abs(to - from) < 2) { at(to); onFrame?.(to); end?.(); return; }
    const tick = t => { const p = Math.max(0, Math.min(1, (t - t0) / ms)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; at(from + (to - from) * e); onFrame?.(x); if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; end?.(); } };
    raf = requestAnimationFrame(tick);
  };
  const visit = (k, onFrame, next) => slide(MDM.stops[k], 1000, onFrame, () => {
    if (!k) { draw(0); return; }
    st[k - 1].classList.add('is-press'); later(() => draw(k), calm() ? 0 : 320); later(() => st[k - 1].classList.remove('is-press'), 700); if (next) later(next, 4600);
  });
  return {
    load(i) { stop(); ride = MDM_RIDES[i]; at(MDM.stops[0]); scene.setAttribute('class', 'mdm-scene mdm-scale-' + ride[1]);
      ride[4].forEach(([v, fact], j) => { name[j].textContent = v; name[j].setAttribute('font-size', v.length > 13 ? 70 : 84); const f = mdmFact(fact); scr[j].textContent = f[0]; scr2[j].textContent = f[1] || ''; scr[j].setAttribute('y', MDM.MY + (f[1] ? 192 : 216)); });
      ends.forEach((e, j) => { e.textContent = ride[3][j]; }); leds.forEach((l, j) => l.style.setProperty('--h', Math.round(j / (leds.length - 1) * 130)));
      draw(0); svg.querySelectorAll('.mdm-ticket').forEach((t, j) => t.classList.toggle('is-on', j === i)); },
    run(onFrame, onEnd) { stop(); const go = k => visit(k, onFrame, k < 4 ? () => go(k + 1) : onEnd); later(() => go(1), 1500); },
    // шаг по нажатию на станцию: письмо сразу едет к ней со всеми прежними изменениями
    go(k, onFrame) { stop(); visit(k, onFrame); },
    stop, x: () => x, n: () => n,
  };
}

/* ---------- запуск ---------- */
let modalsMapAbort = null;
function initialiseModalsMap(root) {
  const box = root.querySelector('#mdm-canvas'); if (!box) return;
  modalsMapAbort?.abort(); modalsMapAbort = new AbortController(); const signal = modalsMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) modalsMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = modalsMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${MDM.W} ${MDM.H}"><rect class="mdm-mini mdm-mini-wall" x="40" y="${MDM.SY}" width="${MDM.W - 80}" height="${MDM.SB - MDM.SY}" rx="60"/>${MDM.zones.map(z => `<rect class="mdm-mini mdm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const panel = document.createElement('aside'); panel.className = 'nc-panel mdm-panel'; panel.hidden = true; panel.setAttribute('aria-live', 'polite'); box.append(panel);
  const game = document.createElement('div'); game.className = 'nc-ui mdm-game'; game.hidden = true; box.append(game);
  const guide = document.createElement('div'); guide.className = 'nc-ui mdm-guide'; guide.setAttribute('role', 'region'); guide.setAttribute('aria-label', 'Пример по шагам'); box.append(guide);
  guide.innerHTML = `<div class="mdm-gd-top"><b class="mdm-gd-n"></b><button type="button" class="mdm-gd-x" aria-label="Скрыть пояснение">✕</button></div><p class="mdm-gd-s" lang="en"></p><p class="mdm-gd-t" aria-live="polite"></p>
    <div class="mdm-gd-steps" role="group" aria-label="Положения регулятора">${[1, 2, 3, 4].map(i => `<button type="button" data-step="${i}"></button>`).join('')}</div>
    <div class="mdm-gd-b"><button type="button" class="mdm-gd-again">▶ Показать</button><button type="button" class="mdm-gd-next">Другая ситуация →</button><button type="button" class="mdm-gd-all">Все правила ↓</button></div>`;
  const gd = k => guide.querySelector('.mdm-gd-' + k); let guideOff = false;
  const showGuide = on => { const v = on && !guideOff && !game$.on && panel.hidden; guide.hidden = !v; box.classList.toggle('mdm-guided', v); };
  const svg = world.querySelector('svg'); let rideNo = 0;
  const belt = mdmBelt(svg, (n, r) => {
    gd('n').textContent = `Ситуация ${rideNo + 1} из ${MDM_RIDES.length} · ${r[0]}`;
    gd('s').innerHTML = n ? mdmMarked(mdmStepText(r, n)) : `<span lang="ru">${mdmEsc(r[2])}</span>`;
    gd('t').innerHTML = n ? `<span class="mdm-gd-f">${mdmEsc(r[4][n - 1][1])}</span> ${mdmEsc(r[4][n - 1][4])}` : 'Одно предложение, четыре положения регулятора. Смотрите, какой факт за каким глаголом.';
    guide.querySelectorAll('[data-step]').forEach((b, i) => { b.textContent = r[4][i][0]; b.classList.toggle('on', i < n); if (i === n - 1) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    gd('again').textContent = n ? '↻ Сначала' : '▶ Показать';
  });
  const game$ = { on: false, kind: null, answered: false };
  belt.load(0);
  signal.addEventListener('abort', () => belt.stop());
  const mobile = () => box.clientWidth < 700;
  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id[0] === 'f' ? MDM.cells[+id.slice(1)] : MDM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('mdm-jump'); void el.getBBox(); el.classList.add('mdm-jump'); };
  const off = () => svg.querySelectorAll('.mdm-chip.is-on,.mdm-cell.is-on').forEach(n => n.classList.remove('is-on'));
  const open = (id, fly = true) => {
    follow = false; autoplay = false; clearTimeout(ride.t);
    off(); const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el);
    panel.innerHTML = `<button type="button" class="mdm-close" aria-label="Закрыть">✕</button>${mdmPanelHtml(id, box.classList.contains('mdm-mode-self'))}`; panel.hidden = false; panel.scrollTop = 0; showGuide(false);
    if (box.classList.contains('mdm-mode-self')) panel.querySelectorAll('.mdm-pair').forEach(p => p.classList.add('is-hid'));
    if (fly) { const it = obj(id); api.focus(it, panelSpace()); }
  };
  const close = () => { if (!panel.hidden) api?.back(); panel.hidden = true; off(); inScene(); };
  // Вид на пульт: камера едет за рычагом. Снизу место занимает пояснение.
  const sceneView = x => {
    const bw = box.clientWidth, bh = box.clientHeight, gh = guide.hidden ? 0 : guide.offsetHeight + 14, room = bh - 64 - gh, y0 = MDM.MY - 20, y1 = MDM.GY + 70, k = Math.min(0.46, room / (y1 - y0), bw / (MDM.LW + 40));
    const half = bw / 2 / k, c = half * 2 > MDM.W ? MDM.W / 2 : Math.max(half, Math.min(MDM.W - half, x));
    return { k, x: bw / 2 - c * k, y: 64 + room / 2 - (y0 + y1) / 2 * k };
  };
  let api = null, follow = false, sceneT = 0;
  const inScene = () => { if (!api) return; showGuide((box.clientHeight / 2 - api.v.y) / api.v.k < MDM.SB + 120); };
  const track = x => { if (!follow) return; const c = sceneView(x); api.v.k = c.k; api.v.x = c.x; api.v.y = c.y; api.apply(); };
  const toScene = () => { close(); guideOff = false; showGuide(true); const t = sceneView(belt.x()); api.animateTo(t.x, t.y, t.k, 400); follow = true; clearTimeout(ride.t); };
  const ride = i => { belt.stop(); rideNo = i; belt.load(i); toScene(); ride.t = setTimeout(() => { if (!signal.aborted) belt.run(track); }, 450); };
  const step = n => { autoplay = false; belt.stop(); toScene(); ride.t = setTimeout(() => { if (!signal.aborted) belt.go(n, track); }, 420); };
  const settle = () => { clearTimeout(sceneT); sceneT = setTimeout(() => { if (!signal.aborted && !follow) inScene(); }, 350); };
  box.addEventListener('pointerdown', e => { if (!e.target.closest('.nc-ui,.nc-panel')) follow = false; autoplay = false; }, { signal, capture: true });
  box.addEventListener('pointerup', settle, { signal }); box.addEventListener('wheel', () => { follow = false; autoplay = false; settle(); }, { signal, passive: true });
  guide.addEventListener('click', e => {
    if (e.target.closest('.mdm-gd-x')) { guideOff = true; showGuide(false); return; }
    if (e.target.closest('.mdm-gd-again')) { ride(rideNo); return; }
    if (e.target.closest('.mdm-gd-next')) { ride((rideNo + 1) % MDM_RIDES.length); return; }
    const sb = e.target.closest('[data-step]'); if (sb) { step(+sb.dataset.step); return; }
    if (e.target.closest('.mdm-gd-all')) { follow = false; autoplay = false; belt.stop(); showGuide(false); const m = mobile(), z = MDM.zones[0], k = m ? (box.clientWidth - 16) / (z.w + 40) : box.clientWidth / (MDM.W - 40), y = m ? z.y - 40 : MDM.BY - 30; api.animateTo(m ? 8 - (z.x - 20) * k : (box.clientWidth - MDM.W * k) / 2, 64 - y * k, k, 600); }
  }, { signal });
  // Первую ситуацию показываем сами, когда пояснение видно целиком и карту ещё не трогали.
  let autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) { seen.disconnect(); setTimeout(() => { if (autoplay && !signal.aborted && box.isConnected && panel.hidden && !game$.on) ride(0); }, 700); } }, { threshold: 0.9 });
  seen.observe(guide); signal.addEventListener('abort', () => seen.disconnect());
  let lodT = 0, lodT0 = 0;
  api = initialiseNoeonCanvas(box, {
    W: MDM.W, H: MDM.H, signal, minK: 0.05, maxK: 1.6,
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { const lo = k < 0.22, ti = k < 0.12; if (box.classList.contains('lod-low') !== lo) box.classList.toggle('lod-low', lo); if (box.classList.contains('lod-tiny') !== ti) box.classList.toggle('lod-tiny', ti); }, lodT0 ? 220 : 0); lodT0 = 1; },
    onTap: e => { const st = e.target?.closest?.('[data-st]'); if (st) { if (game$.on) { if (!game$.kind || game$.answered) { if (/^[cf]/.test(st.dataset.st)) open(st.dataset.st); } return; } const id = st.dataset.st; if (id === 'ride') ride(rideNo); else if (id[0] === 'r') ride(+id.slice(1)); else if (id[0] === 's') step(+id.slice(1)); else open(id); } else if (!panel.hidden) close(); },
    start: ({ v, apply }) => { showGuide(true); const c = sceneView(MDM.stops[0]); v.k = c.k; v.x = c.x; v.y = c.y; apply(); },
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('.mdm-close')) { close(); return; }
    const show = e.target.closest('.mdm-show'); if (show) { show.closest('.mdm-pair').classList.remove('is-hid'); return; }
    const opt = e.target.closest('.mdm-ch-o button');
    if (opt) { const c = opt.closest('.mdm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad');
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.mdm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-mdm-rule]');
    if (rule && typeof revealModalAnchor === 'function') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); revealModalAnchor(document.querySelector('.theory-content'), rule.dataset.mdmRule); return; }
    if (e.target.closest('.mdm-practice') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  // поиск
  const input = box.querySelector('.mdm-search input'), results = box.querySelector('.mdm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»“”✗✓…—]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...MDM.cells.map(c => ({ id: c.id, name: `${c.from} → ${c.to}`, sub: 'Формы · ' + c.name, words: [c.from, c.to, c.name, c.direct, ...c.ex.flat()] })),
    ...MDM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, it.direct, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${mdmEsc(h.name)}</b><small>${mdmEsc(h.sub)}</small></button>`).join('') : '<span class="mdm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); if (game$.on) setMode('all'); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const gap = s => mdmEsc(s).replace('___', '<span class="mdm-gap">___</span>');
  const cut = t => { const m = t.match(/\[([^\]]+)\]/); return { s: t.replace(m[0], '___'), o: m[1].split('|') }; };
  const repairPool = () => {
    const traps = MDM.items.filter(it => it.trap).map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean, open: it.id }));
    const extra = (window.NoeonGamesData?.modals?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why }; }).filter(Boolean);
    return [...traps, ...extra];
  };
  const checks = [...MDM.cells, ...MDM.items].filter(it => it.check);
  // Задание: реплика (если есть), пересказ с пропуском, варианты. После ответа — верное предложение целиком и объяснение.
  const said = (label, q) => `<span class="mdm-g-said"><small>${label}</small><span lang="en">${mdmEsc(q)}</span></span>`;
  const fill = (s, w) => `<span lang="en">${mdmEsc(s).replace('___', `<b>${mdmEsc(w)}</b>`)}</span>`;
  const task = (s, label = '') => `<span class="mdm-g-said mdm-g-ret">${label ? `<small>${label}</small>` : ''}<span class="mdm-g-s" lang="en">${gap(s)}</span></span>`;
  const askGap = l => { const [t, why] = l.split('::'), { s, o } = cut(t); return { q: task(s), opts: mdmShuffle(o), right: o[0], full: fill(s, o[0]), why }; };
  // «Вывод по факту»: всё до предложения с пропуском — факт
  const askFact = l => { const r = askGap(l), { s } = cut(l.split('::')[0]), i = Math.max(...['. ', '? ', '! '].map(p => s.lastIndexOf(p, s.indexOf('___')))); return i > 0 ? { ...r, q: said('Факт', s.slice(0, i + 1)) + task(s.slice(i + 2), 'Вывод') } : r; };
  const GAMES = {
    facts: { title: 'Вывод по факту', icon: '🔎', about: 'must, might или can’t — что следует из факта', pool: () => MDM_FACTS, ask: askFact },
    need: { title: 'Нужно или нельзя?', icon: '🚦', about: 'mustn’t, don’t have to, should', pool: () => MDM_NEED, ask: askGap },
    past: { title: 'О прошлом', icon: '⏪', about: 'had to, managed to, should have', pool: () => MDM_PAST, ask: askGap },
    talk: { title: 'Что сказать?', icon: '💬', about: 'просьбы, предложения, советы', pool: () => MDM_TALK, ask: askGap },
    mean: { title: 'Что это значит?', icon: '🧠', about: 'выберите верный смысл', pool: () => MDM_MEAN, ask: l => { const [s, o, why] = l.split('::'), a = o.slice(1, -1).split('|'); return { q: `<span class="mdm-g-s" lang="en">${mdmEsc(s)}</span><small>Что это значит?</small>`, opts: mdmShuffle(a), right: a[0], full: `<span lang="en">${mdmEsc(s)}</span> = <span lang="en">${mdmEsc(a[0])}</span>`, why }; } },
    build: { title: 'Собери предложение', icon: '🧩', about: 'слова по порядку, одно лишнее', pool: () => MDM_BUILD, ask: w => ({ build: true, q: `<span class="mdm-g-s">${mdmEsc(w[0])}</span><small>Соберите это по-английски. Одно слово лишнее.</small>`, words: w[1].split('|'), extra: w[2], full: `<span lang="en">${mdmEsc(w[1].replaceAll('|', ' '))}</span>`, why: w[3][0].toUpperCase() + w[3].slice(1) }) },
    repair: { title: 'Верно или ошибка?', icon: '🧨', about: 'найдите неправильные предложения', pool: () => (repairs ||= repairPool()), ask: it => { const bad = Math.random() < 0.5; return { q: `<span class="mdm-g-s" lang="en">${mdmEsc(bad ? it.bad : it.good)}</span><small>Это предложение правильное?</small>`, opts: ['✅ Правильное', '❌ Есть ошибка'], right: bad ? '❌ Есть ошибка' : '✅ Правильное', full: `<span lang="en">${mdmEsc(it.good)}</span>`, why: it.why, open: it.open }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вопросы по всем карточкам карты', pool: () => checks, ask: it => { const { s, o } = cut(it.check); return { q: task(s), opts: mdmShuffle(o), right: o[0], full: fill(s, o[0]), why: it.from ? `${it.from} ${it.col ? '→ ' : ''}${it.to}: ${it.name}` : `${it.pat}: ${it.mean}`, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('mdm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('mdm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.modals);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['modals'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="mdm-g-h">Игры</p><div class="mdm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="mdm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="mdm-g-end">Выйти из игр</button>`; };
  const drawBuild = () => { const q = game$.q, line = game.querySelector('.mdm-b-line'), pool = game.querySelector('.mdm-b-pool');
    line.innerHTML = q.line.map(n => `<button type="button" data-out="${n}">${mdmEsc(q.tiles[n])}</button>`).join('') || '<span>Нажимайте на слова по порядку</span>';
    pool.innerHTML = q.tiles.map((t, n) => `<button type="button" data-in="${n}"${q.line.includes(n) ? ' disabled' : ''}>${mdmEsc(t)}</button>`).join('');
    game.querySelector('.mdm-b-go').disabled = q.line.length < 2; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    const head = `<div class="mdm-g-top"><p class="mdm-g-h">${G.icon} ${G.title}</p><p class="mdm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="mdm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="mdm-g-q">${q.q}</p>`;
    if (q.build) { q.tiles = mdmShuffle([...q.words, q.extra]); q.line = []; game.innerHTML = `${head}<div class="mdm-b-line" aria-live="polite" lang="en"></div><div class="mdm-b-pool" lang="en"></div><button type="button" class="mdm-b-go">Проверить</button>`; drawBuild(); }
    else game.innerHTML = `${head}<div class="mdm-g-o">${q.opts.map(o => `<button type="button" data-g="${mdmEsc(o)}">${mdmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('mdm-shake', 'mdm-pop'); };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Отлично!' : ok >= 7 ? 'Хорошо, почти без ошибок.' : ok >= 5 ? 'Уже неплохо. Попробуйте ещё раз.' : 'Загляните в карточки карты и сыграйте ещё раз.';
    game.innerHTML = `<div class="mdm-podium"><p class="mdm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '🔊' : ok >= 5 ? '🙂' : '🗺️'}</p><p class="mdm-score"><b>${ok}</b> из ${game$.log.length}</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="mdm-miss">${r.full}<br>${mdmEsc(r.why)}</p>`).join('')}</div><div class="mdm-g-o"><button type="button" class="mdm-g-again">Ещё раз</button><button type="button" class="mdm-g-menu-b">Другая игра</button></div>`; };
  // Задания не повторяются, пока не пройден весь набор игры
  let repairs = null;
  const decks = {}, deal = k => { const pool = GAMES[k].pool(); if (!decks[k] || decks[k].length < Math.min(10, pool.length)) { const left = decks[k] || []; decks[k] = [...left, ...mdmShuffle(pool.filter(x => !left.includes(x)))]; } return decks[k].splice(0, 10); };
  const startGame = k => { game$.kind = k; game$.list = deal(k); game$.i = 0; game$.log = []; close(); ask(); };
  const verdict = (ok, q) => { game$.answered = true; game$.log.push({ ok, full: q.full, why: q.why }); game.classList.add(ok ? 'mdm-pop' : 'mdm-shake'); if (!ok) try { navigator.vibrate?.(30); } catch {}
    game.insertAdjacentHTML('beforeend', `<p class="mdm-g-r ${ok ? 'ok' : 'bad'}"><b>${ok ? '✓ Верно' : '✗ Неверно. Правильно так:'}</b><span class="mdm-g-full">${q.full}</span><span class="mdm-g-why">${mdmEsc(q.why)}</span></p><button type="button" class="mdm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`); if (q.open) open(q.open, !mobile()); game.scrollTop = game.scrollHeight; };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.mdm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.mdm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.mdm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.mdm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    if (!game$.kind || game$.answered) return; const q = game$.q;
    if (q.build) {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]');
      if (i) { q.line.push(+i.dataset.in); drawBuild(); } else if (o) { q.line = q.line.filter(n => n !== +o.dataset.out); drawBuild(); }
      else if (e.target.closest('.mdm-b-go')) { const ok = q.line.map(n => q.tiles[n]).join('|') === q.words.join('|'); game.querySelectorAll('.mdm-b-line button,.mdm-b-pool button').forEach(b => { b.disabled = true; }); game.querySelector('.mdm-b-line').classList.add(ok ? 'ok' : 'bad'); game.querySelector('.mdm-b-pool').remove(); game.querySelector('.mdm-b-go').remove(); verdict(ok, q); }
      return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    const ok = b.dataset.g === q.right; if (!ok) b.classList.add('wrong'); verdict(ok, q);
  }, { signal });
  const setMode = m => {
    box.querySelectorAll('[data-mdm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mdmMode === m)));
    box.classList.toggle('mdm-mode-self', m === 'self'); if (m === 'self') { close(); api.say('На карточках — русский перевод. Скажите по-английски, потом откройте карточку', 3200); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (game$.on) { follow = false; autoplay = false; belt.stop(); showGuide(false); } if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('mdm-mode-game', game$.on);
    if (game$.on) menu(); else { game$.kind = null; game$.answered = false; inScene(); }
  };
  box.addEventListener('click', e => { const m = e.target.closest('[data-mdm-mode]'); if (m) setMode(m.dataset.mdmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
