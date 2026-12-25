"use strict";
/* Карта правила Reported Speech: «Почта чужих слов» на движке noeon-canvas.js. Данные — reported-map-data.js.
   Чужие слова — письмо. На ленте оно проходит четыре станции: начало (said, told, asked), кто (I, you), время (шаг назад), когда и где.
   Ниже — доска времён и отделения почты с конструкциями; глаголы пересказа — почтовые марки. */
const RPM_COL_W = 1260, RPM_GAP = 120, RPM_X0 = 220, RPM_HEAD = 220, RPM_ROW = 116, RPM_RGAP = 90;
const rpmColX = c => RPM_X0 + c * (RPM_COL_W + RPM_GAP);
const RPM_W = rpmColX(4) - RPM_GAP + RPM_X0;
const RPM_STATIONS = [['Начало', 'said, told, asked'], ['Кто', 'I, you, my и порядок слов'], ['Время', 'шаг назад'], ['Когда и где', 'today, here, this']];
function rpmLayout() {
  const items = [], zones = [], cells = [], tickets = [];
  const SY = 300, MY = 580, MH = 300, LH = 370, LW = 1010, GY = MY + MH + 80 + LH + 14, SB = GY + 400;
  const stops = [0, 1, 2, 3, 4].map(i => 700 + i * 1110);
  const tw = (RPM_W - 2 * RPM_X0 - 7 * 26) / 8;
  RPM_RIDES.forEach((r, i) => tickets.push({ id: 'r' + i, label: r[0], kind: r[1], x: RPM_X0 + i * (tw + 26), y: GY + 210, w: tw, h: 130 }));
  // доска времён
  const BY = SB + 80, BW = 3 * RPM_COL_W + 2 * RPM_GAP, cw = (BW - 80 - 60) / 3, BH = 1450, count = [0, 0, 0];
  RPM_SHIFT.forEach((s, i) => { const [col, from, to, name, ex, ru, direct, check, note, target] = s, r = count[col]++;
    cells.push({ id: 'f' + i, col, from, to, name, ex: [[ex, ru]], direct, check, note, target, ref: /will|going/.test(from) || /Simple|be/.test(name) ? 'rs02' : col === 2 ? 'rs08' : 'rs03', same: from === to, x: rpmColX(0) + 40 + col * (cw + 30), y: BY + 300 + r * 160, w: cw, h: 138 }); });
  const legend = { x: rpmColX(3), y: BY, w: RPM_COL_W, h: BH };
  let top = BY + BH + 230;
  for (const row of [...new Set(RPM_ZONES.map(z => z.row))].sort((a, b) => a - b)) {
    const list = RPM_ZONES.filter(z => z.row === row).map(d => { const span = d.span || 1, per = span * 2; return { d, span, per, n: Math.ceil(d.chips.length / per) }; });
    const inner = Math.max(...list.map(l => l.n)) * RPM_ROW;
    list.forEach(({ d, span, per, n }) => {
      const x = rpmColX(d.col), w = span * RPM_COL_W + (span - 1) * RPM_GAP, chipW = (w - 60 - (per - 1) * 24) / per, pitch = Math.min(inner / n, 150);
      zones.push({ ...d, x, y: top, w, h: RPM_HEAD + inner + 24 });
      d.chips.forEach((r, i) => {
        const [name, pat, mean, e1, t1, direct, e2, t2, check, note = '', ref = '', target = ''] = r;
        items.push({ id: 'c' + items.length, zone: d.key, zoneTitle: d.title, zoneIcon: d.icon, stamp: !!d.stamp, ref: ref || d.ref, target: target || d.target, trap: d.key === 'traps',
          x: x + 30 + (i % per) * (chipW + 24), y: top + RPM_HEAD + Math.floor(i / per) * pitch, w: chipW, h: pitch - 16, name, pat, mean, ex: [[e1, t1], [e2, t2]].filter(e => e[0]), direct, check, note });
      });
    });
    top += RPM_HEAD + inner + 24 + RPM_RGAP;
  }
  return { items, zones, cells, tickets, legend, stops, W: RPM_W, H: top + 40, SY, MY, MH, LH, LW, GY, SB, BY, BH, BW, cw };
}
const RPM = rpmLayout();

/* ---------- отрисовка ---------- */
function rpmEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function rpmFit(text, max, big) { return text.length > max * 1.25 ? Math.round(big * 0.74) : text.length > max ? Math.round(big * 0.86) : big; }
function rpmClip(text, max) { return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + ' …' : text; }
const rpmQuote = s => `“${s}”`;
function rpmChip(it) {
  const cy = it.y + it.h / 2, max = Math.floor((it.w - 60) / 13.2);
  return `<g class="rpm-st rpm-chip rpm-z-${it.zone}${it.trap ? ' rpm-trap' : ''}${it.stamp ? ' rpm-stamp' : ''}${it.direct ? ' rpm-has-direct' : ''}" data-st="${it.id}" tabindex="-1"><rect class="rpm-tag" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.stamp ? 4 : 20}"/>${it.stamp ? `<rect class="rpm-perf" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}"/>` : `<rect class="rpm-stripe" x="${it.x}" y="${it.y}" width="12" height="${it.h}" rx="6"/>`}
    <text class="rpm-tn${it.name.length > 21 ? ' rpm-long' : ''}" x="${it.x + 34}" y="${cy - 6}" font-size="${rpmFit(it.name, 25, 34)}">${rpmEsc(it.name)}</text><text class="rpm-tp rpm-a" x="${it.x + 34}" y="${cy + 31}">${rpmEsc(rpmClip(it.pat, max))}</text>${it.direct ? `<text class="rpm-tp rpm-b" x="${it.x + 34}" y="${cy + 31}">${rpmEsc(rpmClip(rpmQuote(it.direct), max))}</text>` : ''}</g>`;
}
// Кромка авиаконверта: чередование косых полос.
function rpmAirmail(x, y, w, h, from) {
  const n = Math.round(w / 90), s = w / n, k = h * 0.6;
  return Array.from({ length: n }, (_, i) => { if (i % 4 !== from) return ''; const a = x + i * s, r = Math.min(a + s, x + w); return `M${a + k} ${y}H${Math.min(r + k, x + w)}L${r} ${y + h}H${a}z`; }).join('');
}
function rpmZone(z) {
  const y = z.y;
  return `<g class="rpm-zone rpm-z-${z.key}"><rect class="rpm-zr" x="${z.x}" y="${y}" width="${z.w}" height="${z.h}" rx="26"/><path class="rpm-air1" d="${rpmAirmail(z.x + 26, y + 16, z.w - 52, 26, 0)}"/><path class="rpm-air2" d="${rpmAirmail(z.x + 26, y + 16, z.w - 52, 26, 2)}"/>
    <text class="rpm-zi" x="${z.x + 34}" y="${y + 160}">${z.icon}</text><text class="rpm-zt" x="${z.x + 156}" y="${y + 136}">${rpmEsc(z.title)}</text>
    <text class="rpm-zs" x="${z.x + 158}" y="${y + 182}">${rpmEsc(z.sub)} · «${rpmEsc(z.park)}»</text>${[1, 2, 3].map(i => `<circle class="rpm-lv${i <= z.lv ? ' on' : ''}" cx="${z.x + z.w - 130 + i * 30}" cy="${y + 76}" r="10"/>`).join('')}</g>`;
}
function rpmStation(i) {
  const { MY, MH, stops } = RPM, x = stops[i + 1], w = 880, [t, s] = RPM_STATIONS[i];
  return `<g class="rpm-st rpm-station" data-st="s${i + 1}" tabindex="-1"><path class="rpm-pipe" d="M${x} ${MY}V${RPM.SY + 40}"/><g class="rpm-press"><rect x="${x - 150}" y="${MY + MH - 20}" width="300" height="74" rx="16"/></g>
    <rect class="rpm-mb" x="${x - w / 2}" y="${MY}" width="${w}" height="${MH}" rx="36"/><circle class="rpm-mc" cx="${x - w / 2 + 82}" cy="${MY + 78}" r="46"/><text class="rpm-mn" x="${x - w / 2 + 82}" y="${MY + 97}" text-anchor="middle">${i + 1}</text>
    <text class="rpm-mt" x="${x - w / 2 + 150}" y="${MY + 76}">${t}</text><text class="rpm-ms" x="${x - w / 2 + 152}" y="${MY + 118}">${s}</text>
    <rect class="rpm-scr" x="${x - w / 2 + 30}" y="${MY + 148}" width="${w - 60}" height="118" rx="20"/><text class="rpm-scr-t" data-scr="${i + 1}" x="${x}" y="${MY + 225}" text-anchor="middle"></text></g>`;
}
function rpmScene() {
  const { W, SY, GY, SB, MY, LW, LH, stops } = RPM;
  const rollers = Array.from({ length: 46 }, (_, i) => `<circle cx="${130 + i * (W - 260) / 45}" cy="${GY + 34}" r="20"/>`).join('');
  const legs = stops.map(x => `M${x + 555} ${GY + 68}V${GY + 150}`).slice(0, 4).join('') + `M170 ${GY + 68}V${GY + 150}M${W - 170} ${GY + 68}V${GY + 150}`;
  return `<g class="rpm-scene"><rect class="rpm-wall" x="40" y="${SY}" width="${W - 80}" height="${SB - SY}" rx="56"/><rect class="rpm-rail" x="40" y="${SY + 200}" width="${W - 80}" height="14"/><path class="rpm-floor" d="M40 ${GY + 150}H${W - 40}V${SB - 56}a56 56 0 0 1 -56 56H96a56 56 0 0 1 -56 -56z"/>
    <text class="rpm-sh" x="${RPM_X0}" y="${SY + 126}">Как пересказать чужие слова</text><text class="rpm-sh2" x="${RPM_X0 + 1480}" y="${SY + 92}">Чужие слова — письмо. Оно проходит четыре станции,</text><text class="rpm-sh2" x="${RPM_X0 + 1480}" y="${SY + 140}">и на каждой меняется что-то одно. Нажмите на станцию.</text>
    <path class="rpm-leg" d="${legs}"/><rect class="rpm-belt" x="90" y="${GY}" width="${W - 180}" height="68" rx="34"/><g class="rpm-roll">${rollers}</g>
    <g class="rpm-st rpm-go" data-st="ride" tabindex="-1"><rect x="${stops[0] - 330}" y="${MY + 70}" width="660" height="160" rx="80"/><path d="M${stops[0] - 250} ${MY + 105}L${stops[0] - 160} ${MY + 150}L${stops[0] - 250} ${MY + 195}Z"/><text x="${stops[0] - 118}" y="${MY + 174}">Отправить</text></g>
    ${RPM_STATIONS.map((_, i) => rpmStation(i)).join('')}
    <g class="rpm-letter" transform="translate(${stops[0]} 0)"><rect class="rpm-l0" x="${-LW / 2}" y="${GY - LH}" width="${LW}" height="${LH}" rx="22"/><rect class="rpm-l1" x="${-LW / 2 + 12}" y="${GY - LH + 12}" width="${LW - 24}" height="${LH - 24}" rx="14"/><rect class="rpm-l2" x="${-LW / 2 + 12}" y="${GY - LH + 12}" width="${LW - 24}" height="${LH - 24}" rx="14"/>
      <text class="rpm-lw" x="${-LW / 2 + 52}" y="${GY - LH + 76}"></text><text class="rpm-lt" y="${GY - LH + 172}"></text><text class="rpm-lt" y="${GY - LH + 246}"></text><text class="rpm-lc" x="${-LW / 2 + 52}" y="${GY - 46}"></text></g>
    <text class="rpm-cap" x="${RPM_X0}" y="${GY + 190}">Выберите письмо</text>${RPM.tickets.map(rpmTicket).join('')}</g>`;
}
function rpmTicket(t) {
  const { x, y, w, h } = t;
  return `<g class="rpm-st rpm-ticket rpm-k-${t.kind}" data-st="${t.id}" tabindex="-1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/><path d="M${x + 8} ${y + 12}L${x + w / 2} ${y + 50}L${x + w - 8} ${y + 12}"/><text class="rpm-tk" x="${x + w / 2}" y="${y + 100}" text-anchor="middle" font-size="${t.label.length > 12 ? 44 : 50}">${t.label}</text></g>`;
}
function rpmBoard() {
  const { BY, BH, BW, cw } = RPM, x = rpmColX(0);
  return `<g class="rpm-board"><rect class="rpm-bb" x="${x}" y="${BY}" width="${BW}" height="${BH}" rx="40"/><text class="rpm-bh" x="${x + 44}" y="${BY + 112}">Время: шаг назад</text><text class="rpm-bt" x="${x + BW - 44}" y="${BY + 78}" text-anchor="end">После said, told, asked глагол отступает на шаг в прошлое.</text><text class="rpm-bt" x="${x + BW - 44}" y="${BY + 124}" text-anchor="end">Слева — что сказал человек, справа — как мы это передаём.</text>
    ${RPM_SHIFT_COLS.map(([t, s], c) => `<text class="rpm-bc" x="${x + 44 + c * (cw + 30)}" y="${BY + 218}">${t}</text><text class="rpm-bt" x="${x + 44 + c * (cw + 30)}" y="${BY + 264}">${s}</text>`).join('')}
    ${RPM.cells.map(c => { const m = c.x + c.w * 0.5; return `<g class="rpm-st rpm-cell${c.same ? ' rpm-same' : ''}" data-st="${c.id}" tabindex="-1"><rect class="rpm-ce" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="24"/><text class="rpm-cf" x="${c.x + 34}" y="${c.y + 66}">${c.from}</text><text class="rpm-cn" x="${c.x + 34}" y="${c.y + 108}">${c.name}</text><path class="rpm-ar" d="M${m - 20} ${c.y + 69}H${m + 62}M${m + 36} ${c.y + 45}L${m + 64} ${c.y + 69}L${m + 36} ${c.y + 93}"/><text class="rpm-ct" x="${m + 104}" y="${c.y + 86}">${c.to}</text></g>`; }).join('')}</g>`;
}
function rpmLegend() {
  const l = RPM.legend, x = l.x, y = l.y;
  const rows = [['says', 'Lily says she is busy'], ['had done', 'дальше отступать некуда'], ['would, could, might', 'уже вторая форма'], ['should, ought to', 'не меняются'], ['must', 'если это вывод: She must be ill'], ['used to, had better', 'не меняются'], ['факт', 'Water boils at 100 degrees'], ['ещё правда', 'He said he lives near the sea'], ['when, while', 'He said he had met her when he lived in Paris'], ['wish, if + would', 'He said he wished he had a car']];
  return `<g class="rpm-legend"><rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" rx="40"/><text class="rpm-bh" x="${x + 44}" y="${y + 112}">Шаг не нужен</text>${rows.map(([a, b], n) => `<text class="rpm-la" x="${x + 44}" y="${y + 204 + n * 104}">${a}</text><text class="rpm-lb" x="${x + 44}" y="${y + 244 + n * 104}">${b}</text>`).join('')}
    <path class="rpm-lsep" d="M${x + 44} ${y + 1250}H${x + l.w - 44}"/><text class="rpm-lb" x="${x + 44}" y="${y + 1310}">Карточки с зубчиками — марки: глаголы пересказа.</text><text class="rpm-lb" x="${x + 44}" y="${y + 1358}">Точки у вывески — уровень: базовый, средний,</text><text class="rpm-lb" x="${x + 44}" y="${y + 1400}">продвинутый.</text></g>`;
}
function reportedMapSvg() {
  const { W, H, BY, BH } = RPM;
  return `<svg class="rpm-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Карта правила: Reported Speech, Почта чужих слов">
    <rect class="rpm-yard" x="40" y="${BY - 40}" width="${W - 80}" height="${H - BY}" rx="56"/>
    <g class="rpm-sign"><rect x="40" y="40" width="${W - 80}" height="220" rx="48"/><path class="rpm-air1" d="${rpmAirmail(90, 58, W - 180, 22, 0)}"/><path class="rpm-air3" d="${rpmAirmail(90, 58, W - 180, 22, 2)}"/><text class="rpm-fi" x="${RPM_X0}" y="206">📮</text><text class="rpm-fh" x="${RPM_X0 + 175}" y="200">Почта чужих слов</text>
      <text class="rpm-ft" x="${W - 200}" y="150" text-anchor="end">Прямая речь: точные слова в кавычках.</text><text class="rpm-ft" x="${W - 200}" y="202" text-anchor="end">Косвенная речь: тот же смысл, но говорим мы.</text></g>
    ${rpmScene()}${rpmBoard()}${rpmLegend()}<text class="rpm-hl" x="${W / 2}" y="${BY + BH + 140}" text-anchor="middle">Все правила пересказа · нажмите на карточку</text>
    ${RPM.zones.map(rpmZone).join('')}${RPM.items.map(rpmChip).join('')}</svg>`;
}
function reportedMapHtml() {
  const modes = `<span class="rpm-modes" role="group" aria-label="Режим карты">${[['all', '👁', 'Всё'], ['self', '💬', 'Перескажи сам'], ['game', '🎮', 'Игры']].map(([m, i, t], n) => `<button type="button" data-rpm-mode="${m}" aria-pressed="${!n}" title="${t}"><i aria-hidden="true">${i}</i><span>${t}</span></button>`).join('')}</span>`;
  const search = `<label class="rpm-search"><span class="sr-only">Найти конструкцию на карте</span><i class="rpm-s-ic" aria-hidden="true">🔍</i><input type="search" placeholder="Найти: told, tomorrow, suggest, ли…" autocomplete="off" spellcheck="false"><span class="nc-results rpm-results" hidden></span></label>`;
  return `<section class="rpm-wrap" id="rs-post" aria-labelledby="rpm-title">
    <div class="rpm-head"><div><p class="eyebrow">Карта правила</p><h2 id="rpm-title">Почта чужих слов</h2><p>Чужие слова — это письмо. На ленте видно, что меняется в пересказе и в каком порядке: начало, кто, время, когда и где. Ниже на карте — все правила, а глаголы пересказа собраны как марки.</p></div></div>
    ${noeonCanvasShell('rpm-canvas', 'Карта правила «Почта чужих слов». Перетаскивайте, масштабируйте колесом или щипком', search + modes, 'Тяните карту · колесо или щипок — масштаб · нажмите на карточку')}
  </section>`;
}

/* ---------- карточки ---------- */
function rpmShuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function rpmCheck(text) {
  const m = text && text.match(/\[([^\]]+)\]/); if (!m) return '';
  const opts = m[1].split('|');
  return `<div class="rpm-check"><p class="rpm-ch-h">Проверьте себя</p><p class="rpm-ch-q">${rpmEsc(text.replace(m[0], '___')).replace('___', '<span class="rpm-gap">___</span>')}</p><div class="rpm-ch-o">${rpmShuffle(opts).map(o => `<button type="button"${o === opts[0] ? ' data-ok' : ''}>${rpmEsc(o)}</button>`).join('')}</div></div>`;
}
const rpmMarked = t => rpmEsc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
function rpmPairBlock(direct, said, ru) {
  return `<div class="rpm-pair"><p class="rpm-dir"><span class="rpm-pill rpm-pill-b">сказали</span>${rpmEsc(rpmQuote(direct))}</p><div class="rpm-rep"><p><span class="rpm-pill rpm-pill-a">пересказ</span>${rpmEsc(said)}</p><p class="rpm-ru">${rpmEsc(ru)}</p></div><button type="button" class="rpm-show">Показать пересказ</button></div>`;
}
const rpmLinks = (target, ref) => `<a class="button primary rpm-practice" href="#practice/reported/${target}">Практика →</a><a class="rpm-rule" href="#theory/reported/${ref}" data-rpm-rule="${ref}">Правило →</a><a class="rpm-rule" href="content/theory/reported-full.html#${ref}" target="_blank" rel="noopener">Полный справочник →</a>`;
function rpmPanelHtml(id) {
  if (id[0] === 'f') {
    const c = RPM.cells[+id.slice(1)];
    return `<header><span class="rpm-badge rpm-k-ask">Время: шаг назад</span><h3>${c.from} → ${c.to}</h3><p class="rpm-pat">${c.name}</p></header>
      ${rpmPairBlock(c.direct, c.ex[0][0], c.ex[0][1])}${c.note ? `<p class="rpm-note">${rpmEsc(c.note)}</p>` : ''}${rpmCheck(c.check)}${rpmLinks(c.target, c.ref)}`;
  }
  const it = RPM.items[+id.slice(1)];
  const exs = it.trap ? `<ul class="rpm-exs"><li class="rpm-bad"><span class="rpm-ex">${rpmEsc(it.ex[0][0])}</span></li><li class="rpm-good"><span class="rpm-ex">${rpmEsc(it.ex[1]?.[0] || '')}</span></li></ul>`
    : `${it.direct ? rpmPairBlock(it.direct, it.ex[0][0], it.ex[0][1]) : ''}<ul class="rpm-exs">${it.ex.slice(it.direct ? 1 : 0).map(([e, r]) => `<li><span class="rpm-ex">${rpmEsc(e)}</span><span class="rpm-ru">${rpmEsc(r)}</span></li>`).join('')}</ul>`;
  return `<header><span class="rpm-badge rpm-z-${it.zone}">${it.zoneIcon} ${rpmEsc(it.zoneTitle)}</span><h3>${rpmEsc(it.name)}</h3><p class="rpm-pat">${it.trap ? '✓ ' : ''}${rpmEsc(it.pat)}</p><p class="rpm-mean">${rpmEsc(it.mean)}</p></header>
    ${exs}${it.note ? `<p class="rpm-note">${rpmEsc(it.note)}</p>` : ''}${rpmCheck(it.check)}${rpmLinks(it.target, it.ref)}`;
}

/* ---------- письмо на ленте ---------- */
// Письмо переезжает к станции, станция «штампует» его, и только тогда меняются слова: одно изменение за раз.
const rpmStepText = (r, n) => n ? r[5][n - 1][1] : rpmQuote(r[3]);
function rpmLines(marked, max = 27) {
  // [[слово, изменено?], …] по строкам; длинная фраза делится на две примерно равные строки
  const words = []; let on = false;
  marked.split(' ').forEach(w => { const a = w.startsWith('['), b = /\][^\]]*$/.test(w); if (a) on = true; words.push([w.replace(/[[\]]/g, ''), on]); if (b) on = false; });
  const len = l => l.reduce((n, w) => n + w[0].length + 1, -1), total = len(words);
  if (total <= max) return [words];
  let best = 1, bd = 1e9; for (let i = 1; i < words.length; i++) { const d = Math.max(len(words.slice(0, i)), len(words.slice(i))) + (words[i - 1][1] && words[i][1] ? 5 : 0); if (d < bd) { bd = d; best = i; } }
  return [words.slice(0, best), words.slice(best)];
}
function rpmBelt(svg, onStep) {
  const el = svg.querySelector('.rpm-letter'), lt = [...el.querySelectorAll('.rpm-lt')], who = el.querySelector('.rpm-lw'), cond = el.querySelector('.rpm-lc');
  const scr = [1, 2, 3, 4].map(i => svg.querySelector(`[data-scr="${i}"]`)), st = [1, 2, 3, 4].map(i => svg.querySelector(`[data-st="s${i}"]`));
  let ride = null, n = 0, x = RPM.stops[0], raf = 0, timers = [];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout); timers = []; st.forEach(s => s.classList.remove('is-press')); };
  const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
  const at = v => { x = v; el.setAttribute('transform', `translate(${v.toFixed(1)} 0)`); };
  const draw = k => {
    n = k; const lines = rpmLines(rpmStepText(ride, k)), long = Math.max(...lines.map(l => l.reduce((s, w) => s + w[0].length + 1, -1)));
    lt.forEach((t, i) => { t.innerHTML = (lines[i] || []).map(([w, on]) => `<tspan${on ? ' class="new"' : ''}>${rpmEsc(w)}</tspan>`).join(' '); t.setAttribute('font-size', long > 25 ? 58 : 64); if (lines.length === 1) t.setAttribute('y', RPM.GY - RPM.LH + 212); else t.setAttribute('y', RPM.GY - RPM.LH + (i ? 246 : 168)); });
    who.textContent = k === 4 ? 'Пересказ готов' : k ? `Шаг ${k} из 4` : `${ride[2]}:`; cond.textContent = k ? '' : ride[4]; el.classList.toggle('is-done', k === 4);
    st.forEach((s, i) => { s.classList.toggle('is-on', i === k - 1); s.classList.toggle('is-past', i < k - 1); const t = ride[5][i][0] || 'без изменений'; scr[i].textContent = i < k ? t : ''; scr[i].setAttribute('font-size', t.length > 25 ? 48 : t.length > 18 ? 56 : 66); s.classList.toggle('is-same', i < k && !ride[5][i][0]); });
    onStep?.(k, ride);
  };
  const slide = (to, ms, onFrame, end) => {
    cancelAnimationFrame(raf); const from = x, t0 = performance.now();
    if (calm() || Math.abs(to - from) < 2) { at(to); onFrame?.(to); end?.(); return; }
    const tick = t => { const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; at(from + (to - from) * e); onFrame?.(x); if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; end?.(); } };
    raf = requestAnimationFrame(tick);
  };
  const visit = (k, onFrame, next) => slide(RPM.stops[k], 1000, onFrame, () => {
    if (!k) { draw(0); return; }
    st[k - 1].classList.add('is-press'); later(() => draw(k), calm() ? 0 : 320); later(() => st[k - 1].classList.remove('is-press'), 700); if (next) later(next, 3400);
  });
  return {
    load(i) { stop(); ride = RPM_RIDES[i]; at(RPM.stops[0]); draw(0); svg.querySelectorAll('.rpm-ticket').forEach((t, j) => t.classList.toggle('is-on', j === i)); },
    run(onFrame, onEnd) { stop(); const go = k => visit(k, onFrame, k < 4 ? () => go(k + 1) : onEnd); later(() => go(1), 1500); },
    // шаг по нажатию на станцию: письмо сразу едет к ней со всеми прежними изменениями
    go(k, onFrame) { stop(); if (k > 1 && n < k - 1) draw(k - 1); else if (n > k) draw(Math.max(0, k - 1)); visit(k, onFrame); },
    stop, x: () => x, n: () => n,
  };
}

/* ---------- запуск ---------- */
let reportedMapAbort = null;
function initialiseReportedMap(root) {
  const box = root.querySelector('#rpm-canvas'); if (!box) return;
  reportedMapAbort?.abort(); reportedMapAbort = new AbortController(); const signal = reportedMapAbort.signal;
  window.addEventListener('hashchange', () => { if (!box.isConnected) reportedMapAbort?.abort(); }, { signal });
  const world = box.querySelector('.nc-world'); world.innerHTML = reportedMapSvg();
  box.querySelector('.nc-mini-art').innerHTML = `<svg viewBox="0 0 ${RPM.W} ${RPM.H}"><rect class="rpm-mini rpm-mini-wall" x="40" y="${RPM.SY}" width="${RPM.W - 80}" height="${RPM.SB - RPM.SY}" rx="60"/>${RPM.zones.map(z => `<rect class="rpm-mini rpm-z-${z.key}" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="50"/>`).join('')}</svg>`;
  const panel = document.createElement('aside'); panel.className = 'nc-panel rpm-panel'; panel.hidden = true; panel.setAttribute('aria-live', 'polite'); box.append(panel);
  const game = document.createElement('div'); game.className = 'nc-ui rpm-game'; game.hidden = true; box.append(game);
  const guide = document.createElement('div'); guide.className = 'nc-ui rpm-guide'; guide.setAttribute('role', 'region'); guide.setAttribute('aria-label', 'Пример по шагам'); box.append(guide);
  guide.innerHTML = `<div class="rpm-gd-top"><b class="rpm-gd-n"></b><button type="button" class="rpm-gd-x" aria-label="Скрыть пояснение">✕</button></div><p class="rpm-gd-s" lang="en"></p><p class="rpm-gd-t" aria-live="polite"></p>
    <div class="rpm-gd-steps" role="group" aria-label="Шаги пересказа">${RPM_STATIONS.map(([t], i) => `<button type="button" data-step="${i + 1}"><i>${i + 1}</i>${t}</button>`).join('')}</div>
    <div class="rpm-gd-b"><button type="button" class="rpm-gd-again">▶ Показать</button><button type="button" class="rpm-gd-next">Следующее письмо →</button><button type="button" class="rpm-gd-all">Все правила ↓</button></div>`;
  const gd = k => guide.querySelector('.rpm-gd-' + k); let guideOff = false;
  const showGuide = on => { const v = on && !guideOff && !game$.on && panel.hidden; guide.hidden = !v; box.classList.toggle('rpm-guided', v); };
  const svg = world.querySelector('svg'); let rideNo = 0;
  const belt = rpmBelt(svg, (n, r) => {
    gd('n').textContent = `Письмо ${rideNo + 1} из ${RPM_RIDES.length} · ${r[0]}`;
    gd('s').innerHTML = n ? rpmMarked(rpmStepText(r, n)) : `<span class="rpm-gd-who">${rpmEsc(r[2])}:</span> ${rpmEsc(rpmStepText(r, 0))}`; gd('s').classList.toggle('is-final', n === 4);
    gd('t').textContent = n ? r[5][n - 1][2] : `${r[4]}.`;
    guide.querySelectorAll('[data-step]').forEach((b, i) => { b.classList.toggle('on', i < n); if (i === n - 1) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    gd('again').textContent = n === 4 ? '↻ Ещё раз' : '▶ Показать';
  });
  const game$ = { on: false, kind: null, answered: false };
  belt.load(0);
  signal.addEventListener('abort', () => belt.stop());
  const mobile = () => box.clientWidth < 700;
  const panelSpace = () => panel.hidden ? {} : mobile() ? { bottom: panel.offsetHeight } : { right: panel.offsetWidth + 16 };
  const obj = id => id[0] === 'f' ? RPM.cells[+id.slice(1)] : RPM.items[+id.slice(1)];
  const bump = el => { if (!el) return; el.classList.remove('rpm-jump'); void el.getBBox(); el.classList.add('rpm-jump'); };
  const off = () => svg.querySelectorAll('.rpm-chip.is-on,.rpm-cell.is-on').forEach(n => n.classList.remove('is-on'));
  const open = (id, fly = true) => {
    off(); const el = svg.querySelector(`[data-st="${id}"]`); el?.classList.add('is-on'); bump(el);
    panel.innerHTML = `<button type="button" class="rpm-close" aria-label="Закрыть">✕</button>${rpmPanelHtml(id)}`; panel.hidden = false; panel.scrollTop = 0; showGuide(false);
    if (box.classList.contains('rpm-mode-self')) panel.querySelectorAll('.rpm-pair').forEach(p => p.classList.add('is-hid'));
    if (fly) { const it = obj(id); api.flyTo(it.x + it.w / 2, it.y + it.h / 2, Math.min(Math.max(api.v.k, mobile() ? 0.5 : 0.6), (box.clientWidth - 16) / (it.w + 60)), panelSpace()); }
  };
  const close = () => { panel.hidden = true; off(); inScene(); };
  // Вид на ленту: камера едет за письмом. Снизу место занимает пояснение.
  const sceneView = x => {
    const bw = box.clientWidth, bh = box.clientHeight, gh = guide.hidden ? 0 : guide.offsetHeight + 14, room = bh - 64 - gh, y0 = RPM.MY - 20, y1 = RPM.GY + 70, k = Math.min(0.46, room / (y1 - y0), bw / (RPM.LW + 40));
    const half = bw / 2 / k, c = half * 2 > RPM.W ? RPM.W / 2 : Math.max(half, Math.min(RPM.W - half, x));
    return { k, x: bw / 2 - c * k, y: 64 + room / 2 - (y0 + y1) / 2 * k };
  };
  let api = null, follow = false, sceneT = 0;
  const inScene = () => { if (!api) return; showGuide((box.clientHeight / 2 - api.v.y) / api.v.k < RPM.SB + 120); };
  const track = x => { if (!follow) return; const c = sceneView(x); api.v.k = c.k; api.v.x = c.x; api.v.y = c.y; api.apply(); };
  const toScene = () => { close(); guideOff = false; showGuide(true); const t = sceneView(belt.x()); api.animateTo(t.x, t.y, t.k, 400); follow = true; clearTimeout(ride.t); };
  const ride = i => { belt.stop(); rideNo = i; belt.load(i); toScene(); ride.t = setTimeout(() => { if (!signal.aborted) belt.run(track); }, 450); };
  const step = n => { autoplay = false; belt.stop(); toScene(); ride.t = setTimeout(() => { if (!signal.aborted) belt.go(n, track); }, 420); };
  const settle = () => { clearTimeout(sceneT); sceneT = setTimeout(() => { if (!signal.aborted && !follow) inScene(); }, 350); };
  box.addEventListener('pointerdown', e => { if (!e.target.closest('.nc-ui,.nc-panel')) follow = false; autoplay = false; }, { signal, capture: true });
  box.addEventListener('pointerup', settle, { signal }); box.addEventListener('wheel', () => { follow = false; autoplay = false; settle(); }, { signal, passive: true });
  guide.addEventListener('click', e => {
    if (e.target.closest('.rpm-gd-x')) { guideOff = true; showGuide(false); return; }
    if (e.target.closest('.rpm-gd-again')) { ride(rideNo); return; }
    if (e.target.closest('.rpm-gd-next')) { ride((rideNo + 1) % RPM_RIDES.length); return; }
    const sb = e.target.closest('[data-step]'); if (sb) { step(+sb.dataset.step); return; }
    if (e.target.closest('.rpm-gd-all')) { follow = false; autoplay = false; belt.stop(); showGuide(false); const m = mobile(), z = RPM.zones[0], k = m ? (box.clientWidth - 16) / (z.w + 40) : box.clientWidth / (RPM.W - 40), y = m ? z.y - 40 : RPM.BY - 30; api.animateTo(m ? 8 - (z.x - 20) * k : (box.clientWidth - RPM.W * k) / 2, 64 - y * k, k, 600); }
  }, { signal });
  // Первое письмо отправляем сами, когда пояснение под лентой видно целиком и карту ещё не трогали.
  let autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) { seen.disconnect(); setTimeout(() => { if (autoplay && !signal.aborted && box.isConnected && panel.hidden && !game$.on) ride(0); }, 700); } }, { threshold: 0.9 });
  seen.observe(guide); signal.addEventListener('abort', () => seen.disconnect());
  let lodT = 0, lodT0 = 0;
  api = initialiseNoeonCanvas(box, {
    W: RPM.W, H: RPM.H, signal, minK: 0.05, maxK: 1.6,
    onZoom: k => { clearTimeout(lodT); lodT = setTimeout(() => { const lo = k < 0.22, ti = k < 0.12; if (box.classList.contains('lod-low') !== lo) box.classList.toggle('lod-low', lo); if (box.classList.contains('lod-tiny') !== ti) box.classList.toggle('lod-tiny', ti); }, lodT0 ? 220 : 0); lodT0 = 1; },
    onTap: e => { const st = e.target?.closest?.('[data-st]'); if (st) { if (game$.on) { if (!game$.kind || game$.answered) { if (/^[cf]/.test(st.dataset.st)) open(st.dataset.st); } return; } const id = st.dataset.st; if (id === 'ride') ride(rideNo); else if (id[0] === 'r') ride(+id.slice(1)); else if (id[0] === 's') step(+id.slice(1)); else open(id); } else if (!panel.hidden) close(); },
    start: ({ v, apply }) => { showGuide(true); const c = sceneView(RPM.stops[0]); v.k = c.k; v.x = c.x; v.y = c.y; apply(); },
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('.rpm-close')) { close(); return; }
    const show = e.target.closest('.rpm-show'); if (show) { show.closest('.rpm-pair').classList.remove('is-hid'); return; }
    const opt = e.target.closest('.rpm-ch-o button');
    if (opt) { const c = opt.closest('.rpm-check'); if (c.classList.contains('done')) return; const ok = opt.hasAttribute('data-ok'); c.classList.add('done', ok ? 'ok' : 'bad');
      c.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.hasAttribute('data-ok')) b.classList.add('right'); }); if (!ok) opt.classList.add('wrong');
      c.querySelector('.rpm-gap').textContent = c.querySelector('[data-ok]').textContent; return; }
    const rule = e.target.closest('[data-rpm-rule]');
    if (rule && typeof revealReportedAnchor === 'function') { e.preventDefault(); if (api.isFull()) box.querySelector('[data-nc-full]').click(); revealReportedAnchor(document.querySelector('.theory-content'), rule.dataset.rpmRule); return; }
    if (e.target.closest('.rpm-practice') && api.isFull()) box.querySelector('[data-nc-full]').click();
  }, { signal });
  // поиск
  const input = box.querySelector('.rpm-search input'), results = box.querySelector('.rpm-results');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’']/g, '\'').replace(/[«»“”✗✓…—]/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [...RPM.cells.map(c => ({ id: c.id, name: `${c.from} → ${c.to}`, sub: 'Время: шаг назад · ' + c.name, words: [c.from, c.to, c.name, c.direct, ...c.ex.flat()] })),
    ...RPM.items.map(it => ({ id: it.id, name: it.name, sub: it.zoneTitle + ' · ' + it.mean, words: [it.name, it.pat, it.mean, it.zoneTitle, it.direct, ...it.ex.flat()] }))];
  input.addEventListener('input', () => {
    const q = norm(input.value); if (!q) { results.hidden = true; return; }
    const score = h => norm(h.name).startsWith(q) ? 0 : norm(h.name).includes(q) ? 1 : 2;
    const hits = all.filter(h => h.words.some(w => norm(w).includes(q))).sort((a, b) => score(a) - score(b)).slice(0, 9);
    results.innerHTML = hits.length ? hits.map(h => `<button type="button" data-go="${h.id}"><b>${rpmEsc(h.name)}</b><small>${rpmEsc(h.sub)}</small></button>`).join('') : '<span class="rpm-none">Нет на карте</span>';
    results.hidden = false;
  }, { signal });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('[data-go]')?.click(); if (e.key === 'Escape') { input.value = ''; results.hidden = true; } }, { signal });
  results.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; results.hidden = true; input.blur(); if (game$.on) setMode('all'); open(b.dataset.go); }, { signal });

  /* ---------- игры ---------- */
  const gap = s => rpmEsc(s).replace('___', '<span class="rpm-gap">___</span>');
  const cut = t => { const m = t.match(/\[([^\]]+)\]/); return { s: t.replace(m[0], '___'), o: m[1].split('|') }; };
  const repairPool = () => {
    const traps = RPM.items.filter(it => it.trap).map(it => ({ bad: it.ex[0][0].replace(/^✗\s*/, ''), good: it.ex[1][0].replace(/^✓\s*/, ''), why: it.mean, open: it.id }));
    const extra = (window.NoeonGamesData?.reported?.E || []).map(l => { const [main, why = ''] = l.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); return m && { bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), why }; }).filter(Boolean);
    return [...traps, ...extra];
  };
  const checks = [...RPM.cells, ...RPM.items].filter(it => it.check);
  // Задание: реплика (если есть), пересказ с пропуском, варианты. После ответа — верное предложение целиком и объяснение.
  const said = q => `<span class="rpm-g-said"><small>Сказали</small><span lang="en">${rpmEsc(q)}</span></span>`;
  const fill = (s, w) => `<span lang="en">${rpmEsc(s).replace('___', `<b>${rpmEsc(w)}</b>`)}</span>`;
  const task = (quote, s, note) => `${quote ? said(quote) : ''}<span class="rpm-g-said rpm-g-ret">${quote ? '<small>Пересказ</small>' : ''}<span class="rpm-g-s" lang="en">${gap(s)}</span></span>${note ? `<small>${note}</small>` : ''}`;
  const askGap = l => { const [t, why] = l.split('::'), { s, o } = cut(t), m = s.match(/^(“[^”]+”) ([A-Z].*___.*)$/); return { q: m ? task(m[1], m[2]) : task('', s), opts: rpmShuffle(o), right: o[0], full: fill(m ? m[2] : s, o[0]), why }; };
  const GAMES = {
    sort: { title: 'Начало пересказа', icon: '📬', about: 'said, asked if, told me to — что подходит', pool: () => RPM_SORT, ask: w => { const r = rpmStart(w); return { q: task(rpmQuote(r.quote), r.s), opts: rpmShuffle(r.opts), right: r.opts[0], full: fill(r.s, r.opts[0]), why: r.why }; } },
    build: { title: 'Собери пересказ', icon: '🧩', about: 'слова по порядку, одно лишнее', pool: () => RPM_BUILD, ask: w => ({ build: true, q: `<span class="rpm-g-s">${rpmEsc(w[0])}</span><small>Соберите пересказ. Одно слово лишнее.</small>`, words: w[1].split('|'), extra: w[2], full: `<span lang="en">${rpmEsc(w[1].replaceAll('|', ' '))}</span>`, why: w[3][0].toUpperCase() + w[3].slice(1) }) },
    stamp: { title: 'Какой глагол?', icon: '📮', about: 'suggest, deny, insist и другие', pool: () => RPM_STAMP, ask: askGap },
    back: { title: 'Время глагола', icon: '⏪', about: 'am → was, will → would', pool: () => RPM_TENSE, ask: askGap },
    words: { title: 'Кто, когда, где', icon: '📅', about: 'my → his, tomorrow → the next day', pool: () => RPM_WORDS, ask: askGap },
    who: { title: 'Что он сказал?', icon: '💬', about: 'от пересказа к точным словам', pool: () => RPM_WHO, ask: l => { const [s, o, why] = l.split('::'), a = o.slice(1, -1).split('|').map(rpmQuote); return { q: `<span class="rpm-g-s" lang="en">${rpmEsc(s)}</span><small>Какие слова прозвучали на самом деле?</small>`, opts: rpmShuffle(a), right: a[0], full: `<span lang="en">${rpmEsc(a[0])}</span>`, why }; } },
    repair: { title: 'Верно или ошибка?', icon: '↩️', about: 'найдите неправильные предложения', pool: () => (repairs ||= repairPool()), ask: it => { const bad = Math.random() < 0.5; return { q: `<span class="rpm-g-s" lang="en">${rpmEsc(bad ? it.bad : it.good)}</span><small>Это предложение правильное?</small>`, opts: ['✅ Правильное', '❌ Есть ошибка'], right: bad ? '❌ Есть ошибка' : '✅ Правильное', full: `<span lang="en">${rpmEsc(it.good)}</span>`, why: it.why, open: it.open }; } },
    quiz: { title: 'Викторина', icon: '❓', about: 'вопросы по всем карточкам карты', pool: () => checks, ask: it => { const { s, o } = cut(it.check); return { q: task('', s), opts: rpmShuffle(o), right: o[0], full: fill(s, o[0]), why: it.from ? `Шаг назад: ${it.from} → ${it.to}` : `${it.pat}. ${it.mean}`, open: it.id }; } },
  };
  const best = { get: k => { try { return +localStorage.getItem('rpm-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('rpm-best-' + k, v); } catch {} } };
  const hasQuick = () => !!(window.NoeonGames && window.NoeonGamesData?.reported);
  let ng = null; const quick = () => { if (ng) ng.destroy(); ng = hasQuick() ? window.NoeonGames.open(game, { topics: ['reported'], title: 'Быстрая тренировка', exitLabel: '← К играм карты', onExit: () => { ng = null; menu(); } }) : null; };
  const menu = () => { game$.kind = null; close();
    game.innerHTML = `<p class="rpm-g-h">Игры на почте</p><div class="rpm-g-menu">${Object.entries(GAMES).map(([k, g]) => `<button type="button" data-game="${k}"><span class="rpm-g-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${best.get(k) ? ` · рекорд ${best.get(k)}/10` : ''}</small></span></button>`).join('')}</div>${hasQuick() ? '<button type="button" class="ng-quick" data-ng-open><span class="ng-ic" aria-hidden="true">⚡</span><span><b>Быстрая тренировка</b><small>блиц 60 секунд, найди ошибку, пары, сортировка</small></span></button>' : ''}<button type="button" class="rpm-g-end">Выйти из игр</button>`; };
  const drawBuild = () => { const q = game$.q, line = game.querySelector('.rpm-b-line'), pool = game.querySelector('.rpm-b-pool');
    line.innerHTML = q.line.map(n => `<button type="button" data-out="${n}">${rpmEsc(q.tiles[n])}</button>`).join('') || '<span>Нажимайте на слова по порядку</span>';
    pool.innerHTML = q.tiles.map((t, n) => `<button type="button" data-in="${n}"${q.line.includes(n) ? ' disabled' : ''}>${rpmEsc(t)}</button>`).join('');
    game.querySelector('.rpm-b-go').disabled = q.line.length < 2; };
  const ask = () => { const G = GAMES[game$.kind], q = G.ask(game$.list[game$.i]); game$.q = q; game$.answered = false;
    const head = `<div class="rpm-g-top"><p class="rpm-g-h">${G.icon} ${G.title}</p><p class="rpm-g-n">${game$.i + 1} / ${game$.list.length}</p></div><div class="rpm-g-bar"><i style="width:${game$.i * 10}%"></i></div><p class="rpm-g-q">${q.q}</p>`;
    if (q.build) { q.tiles = rpmShuffle([...q.words, q.extra]); q.line = []; game.innerHTML = `${head}<div class="rpm-b-line" aria-live="polite" lang="en"></div><div class="rpm-b-pool" lang="en"></div><button type="button" class="rpm-b-go">Проверить</button>`; drawBuild(); }
    else game.innerHTML = `${head}<div class="rpm-g-o">${q.opts.map(o => `<button type="button" data-g="${rpmEsc(o)}">${rpmEsc(o)}</button>`).join('')}</div>`;
    game.classList.remove('rpm-shake', 'rpm-pop'); };
  const finish = () => { const ok = game$.log.filter(r => r.ok).length, rec = ok > best.get(game$.kind); if (rec) best.set(game$.kind, ok);
    const verdict = ok >= 9 ? 'Отлично!' : ok >= 7 ? 'Хорошо, почти без ошибок.' : ok >= 5 ? 'Уже неплохо. Попробуйте ещё раз.' : 'Загляните в карточки карты и сыграйте ещё раз.';
    game.innerHTML = `<div class="rpm-podium"><p class="rpm-medal">${ok >= 9 ? '🏆' : ok >= 7 ? '📬' : ok >= 5 ? '✉️' : '↩️'}</p><p class="rpm-score"><b>${ok}</b> из ${game$.log.length}</p><p>${rec ? 'Новый рекорд! ' : ''}${verdict}</p>${game$.log.filter(r => !r.ok).map(r => `<p class="rpm-miss">${r.full}<br>${rpmEsc(r.why)}</p>`).join('')}</div><div class="rpm-g-o"><button type="button" class="rpm-g-again">Ещё раз</button><button type="button" class="rpm-g-menu-b">Другая игра</button></div>`; };
  // Задания не повторяются, пока не пройден весь набор игры
  let repairs = null;
  const decks = {}, deal = k => { const pool = GAMES[k].pool(); if (!decks[k] || decks[k].length < Math.min(10, pool.length)) { const left = decks[k] || []; decks[k] = [...left, ...rpmShuffle(pool.filter(x => !left.includes(x)))]; } return decks[k].splice(0, 10); };
  const startGame = k => { game$.kind = k; game$.list = deal(k); game$.i = 0; game$.log = []; close(); ask(); };
  const verdict = (ok, q) => { game$.answered = true; game$.log.push({ ok, full: q.full, why: q.why }); game.classList.add(ok ? 'rpm-pop' : 'rpm-shake'); if (!ok) try { navigator.vibrate?.(30); } catch {}
    game.insertAdjacentHTML('beforeend', `<p class="rpm-g-r ${ok ? 'ok' : 'bad'}"><b>${ok ? '✓ Верно' : '✗ Неверно. Правильно так:'}</b><span class="rpm-g-full">${q.full}</span><span class="rpm-g-why">${rpmEsc(q.why)}</span></p><button type="button" class="rpm-g-next">${game$.i + 1 < game$.list.length ? 'Дальше →' : 'Итог'}</button>`); if (q.open) open(q.open, !mobile()); game.scrollTop = game.scrollHeight; };
  game.addEventListener('click', e => {
    if (e.target.closest('[data-ng-open]')) { quick(); return; }
    if (e.target.closest('.rpm-g-end')) { setMode('all'); return; }
    const pick = e.target.closest('[data-game]'); if (pick) { startGame(pick.dataset.game); return; }
    if (e.target.closest('.rpm-g-again')) { startGame(game$.kind); return; }
    if (e.target.closest('.rpm-g-menu-b')) { menu(); return; }
    if (e.target.closest('.rpm-g-next')) { game$.i++; close(); if (game$.i >= game$.list.length) finish(); else ask(); return; }
    if (!game$.kind || game$.answered) return; const q = game$.q;
    if (q.build) {
      const i = e.target.closest('[data-in]'), o = e.target.closest('[data-out]');
      if (i) { q.line.push(+i.dataset.in); drawBuild(); } else if (o) { q.line = q.line.filter(n => n !== +o.dataset.out); drawBuild(); }
      else if (e.target.closest('.rpm-b-go')) { const ok = q.line.map(n => q.tiles[n]).join('|') === q.words.join('|'); game.querySelectorAll('.rpm-b-line button,.rpm-b-pool button').forEach(b => { b.disabled = true; }); game.querySelector('.rpm-b-line').classList.add(ok ? 'ok' : 'bad'); game.querySelector('.rpm-b-pool').remove(); game.querySelector('.rpm-b-go').remove(); verdict(ok, q); }
      return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    game.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; if (x.dataset.g === q.right) x.classList.add('right'); });
    const ok = b.dataset.g === q.right; if (!ok) b.classList.add('wrong'); verdict(ok, q);
  }, { signal });
  const setMode = m => {
    box.querySelectorAll('[data-rpm-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rpmMode === m)));
    box.classList.toggle('rpm-mode-self', m === 'self'); if (m === 'self') { close(); api.say('На карточках — прямая речь. Перескажите сами, потом откройте карточку', 3200); }
    game$.on = m === 'game'; game.hidden = !game$.on; if (game$.on) { follow = false; autoplay = false; belt.stop(); showGuide(false); } if (!game$.on && ng) { ng.destroy(); ng = null; } box.classList.toggle('rpm-mode-game', game$.on);
    if (game$.on) menu(); else { game$.kind = null; game$.answered = false; inScene(); }
  };
  box.addEventListener('click', e => { const m = e.target.closest('[data-rpm-mode]'); if (m) setMode(m.dataset.rpmMode); }, { signal });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, { signal, capture: true });
  return api;
}
