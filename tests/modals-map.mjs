import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Modal Verbs: карта «Громкость глагола» — целостность данных, ссылок на правило и игр.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('modals-map-data.js') + ';globalThis.d = { Z: MDM_ZONES, S: MDM_FORMS, R: MDM_RIDES, V: [MDM_FACTS, MDM_NEED, MDM_PAST, MDM_TALK], M: MDM_MEAN, B: MDM_BUILD };', ctx);
vm.runInContext(read('modals-map.js') + ';globalThis.m = { MDM, svg: modalsMapSvg(), panel: mdmPanelHtml, lines: mdmLines, fact: mdmFact };', ctx);
const { Z, S, R, V, M, B } = ctx.d, { MDM, svg, panel, lines, fact } = ctx.m;
const rule = read('content/theory/08-modals.html'), app = read('app.js'), css = read('modals-map.css');
const targets = new Set(JSON.parse(app.match(/const MODAL_TARGETS = (\[.*?\]);/)[1]).map(t => t.id));
const gap = (t, who) => { const m = t.match(/\[([^\]]+)\]/); assert(m, 'нет пропуска: ' + who); const o = m[1].split('|'); assert(o.length >= 3 && new Set(o).size === o.length, 'варианты: ' + who); };
// Пары, которые почти всегда верны обе: вместе в вариантах стоять не должны (кроме явно неверной формы рядом).
const TWINS = [['may', 'might', 'could'], ['may have', 'might have', 'could have'], ['can’t have', 'couldn’t have'], ['should', 'ought to'], ['needn’t', 'don’t have to', 'don’t need to'], ['mustn’t', 'can’t'], ['must', 'have to'], ['must', 'has to'], ['managed to', 'was able to', 'were able to']];
const OK = [/of course you \[/, /“Yes, of course you/, /Who \[can/, /Must I/, /I looked|get through|couldn’t|“Must|She \[may not|might not\|/, /only my opinion/, /at work\. It’s Sunday/, /(?:’ll|won’t|might|may|will|Do I) \[have to\|must/ /* после модального и do форма must невозможна */];
const twins = t => { const o = t.match(/\[([^\]]+)\]/)[1].split('|'); for (const g of TWINS) if (g.includes(o[0]) && o.slice(1).some(x => g.includes(x)) && !OK.some(r => r.test(t))) return true; return false; };
let chips = 0; const names = new Set(), used = new Set(S.map(s => s[8])), examples = new Set(), warn = [];
for (const z of Z) { assert(css.includes(`.mdm-z-${z.key}{`), 'нет цвета района ' + z.key); for (const c of z.chips) {
  chips++; const who = z.key + ' / ' + c[0], ref = c[9] || z.ref, target = c[10] || z.target;
  assert(!names.has(who), 'повтор ' + who); names.add(who); used.add(target);
  assert(rule.includes(`id="${ref}"`), `${who}: нет раздела ${ref}`); assert(targets.has(target), `${who}: нет цели ${target}`);
  if (z.key === 'traps') assert(c[3].startsWith('✗ ') && c[5].startsWith('✓ '), who); else assert(c[4] && c[5] && c[6] && c[7], 'неполная карточка: ' + who);
  for (const e of [c[3], c[5]]) { assert(!examples.has(e), 'повтор примера: ' + e); examples.add(e); }
  if (c[7]) { gap(c[7], who); if (twins(c[7])) warn.push(c[7]); }
} }
assert(chips >= 300, 'мало конструкций: ' + chips);
for (const t of targets) assert(used.has(t), 'на карте нет темы ' + t);
assert.equal(S.length, 21); for (const s of S) { gap(s[6], s[1]); assert(targets.has(s[8]) && rule.includes(`id="${s[9]}"`), s[2]); }
// пульт: четыре положения по возрастанию, глагол из положения стоит в предложении, строки помещаются
for (const r of R) { assert.equal(r[4].length, 4, r[0]); let last = -1;
  for (const [v, f, t, ru, why, lv] of r[4]) { assert(lv > last && lv <= 100, r[0] + ' сила'); last = lv; assert(/\[[^\]]+\]/.test(t) && [f, ru, why].every(x => /[а-яё]/i.test(x)), t);
    if (v !== 'факт') assert(t.replace(/[[\]]/g, '').toLowerCase().includes(v.split(' ')[0]), `${v}: ${t}`);
    assert(lines(t, 24).length <= 2 && lines(t, 24).every(l => l.reduce((n, w) => n + w[0].length + 1, -1) <= 28), 'длинная строка: ' + t); assert(fact(f).every(x => x.length <= 34), 'длинный факт: ' + f); } }
// игры
const flat = V.flat(); assert.equal(new Set(flat.map(v => v.split('::')[0])).size, flat.length, 'повтор в играх');
for (const v of flat) { gap(v, v); assert(/[а-яё]/i.test(v.split('::')[1]), v); if (twins(v)) warn.push(v); }
for (const w of M) { const [s, o, why] = w.split('::'); assert(s && why && o.slice(1, -1).split('|').length === 3, w); }
for (const b of B) { const w = b[1].split('|'); assert(w.length >= 3 && /[.!?]$/.test(w.at(-1)) && b[2] && b[3] && !w.includes(b[2]), b[0]); } assert.equal(new Set(B.map(b => b[0])).size, B.length);
assert(flat.length >= 240 && M.length >= 45 && B.length >= 60);
assert.deepEqual(warn, [], 'в вариантах два верных: ' + warn.join('\n'));
// разметка
for (const p of [[...MDM.zones, MDM.legend], MDM.items, MDM.cells, MDM.tickets]) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const a = p[i], b = p[j]; assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `наложение: ${a.name || a.title} / ${b.name || b.title}`); }
assert(!/undefined|NaN/.test(svg), 'служебные значения в SVG');
for (const { id } of [...MDM.items, ...MDM.cells]) for (const self of [false, true]) assert(!/undefined|NaN/.test(panel(id, self)), id);
for (const f of ['modals-map.js', 'modals-map-data.js', 'modals-map.css']) { assert(read('index.html').includes(f)); assert(read('sw.js').includes('"' + f + '"')); assert(read('scripts/build_cloudflare.py').includes("'" + f + "'")); }
// надписи карты видны при любом масштабе (решение владельца 31.12.2026)
assert(!/\.lod-[a-z]+ [^{}]*(?:text|-tn|-tp|-zs|-zt)[^{}]*\{/.test(fs.readFileSync(new URL('../modals-map.css', import.meta.url), 'utf8')), 'надписи зависят от масштаба');
console.log(`Modals map: ${chips} constructions, ${S.length} forms, ${R.length} scales, games ${flat.length}/${M.length}/${B.length}.`);
