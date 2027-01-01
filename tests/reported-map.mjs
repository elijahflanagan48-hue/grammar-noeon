import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Reported Speech: карта «Почта чужих слов» — целостность данных, ссылок на правило и игр.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('reported-map-data.js') + ';globalThis.d = { Z: RPM_ZONES, S: RPM_SHIFT, R: RPM_RIDES, Q: RPM_SORT, B: RPM_BUILD, V: [...RPM_STAMP, ...RPM_TENSE, ...RPM_WORDS], W: RPM_WHO, start: rpmStart };', ctx);
vm.runInContext(read('reported-map.js') + ';globalThis.m = { RPM, svg: reportedMapSvg(), panel: rpmPanelHtml, lines: rpmLines };', ctx);
const { Z, S, R, Q, B, V, W, start } = ctx.d, { RPM, svg, panel, lines } = ctx.m;
const ids = new Set([...read('content/theory/08-reported.md').matchAll(/ id="([^"]+)"/g)].map(x => x[1])), full = read('content/theory/reported-full.html');
const targets = new Set(JSON.parse(read('app.js').match(/const REPORTED_TARGETS = (\[.*?\]);/)[1]).map(t => t.id));
const gap = (t, who) => { const m = t.match(/\[([^\]]+)\]/); assert(m, 'нет пропуска: ' + who); const o = m[1].split('|'); assert(o.length >= 3 && new Set(o).size === o.length, 'варианты: ' + who); };
const css = read('reported-map.css'); for (const z of Z) assert(css.includes(`.rpm-z-${z.key}{`), 'нет цвета района ' + z.key);
let chips = 0; const names = new Set(), used = new Set(S.map(s => s[9])), examples = new Set();
for (const z of Z) for (const c of z.chips) {
  chips++; const who = z.key + ' / ' + c[0], ref = c[10] || z.ref, target = c[11] || z.target;
  assert(!names.has(who), 'повтор ' + who); names.add(who); used.add(target);
  assert(ids.has(ref) && full.includes(`id="${ref}"`), `${who}: нет раздела ${ref}`); assert(targets.has(target), `${who}: нет цели ${target}`);
  if (z.key === 'traps') assert(c[3].startsWith('✗ ') && c[6].startsWith('✓ '), who); else assert(c[4] && c[6] && c[7], 'пример без перевода: ' + who);
  for (const e of [c[3], c[6]]) { assert(!examples.has(e), 'повтор примера: ' + e); examples.add(e); }
  if (c[8]) gap(c[8], who);
}
assert(chips >= 300, 'мало конструкций: ' + chips);
for (const t of targets) assert(used.has(t) || t === 'rp_backshift_modal', 'на карте нет темы ' + t);
assert.equal(S.length, 21); for (const s of S) { gap(s[7], s[1]); assert(targets.has(s[9]), s[1]); }
// письма: на каждой станции меняется только то, что показано на экране; без изменений — фраза та же
const plain = t => t.replace(/[[\]]/g, '');
for (const r of R) { assert.equal(r[5].length, 4, r[0]);
  r[5].forEach(([scr, t, why], i) => { assert(/[а-яё]/i.test(why), r[0]); assert.equal(!!scr, t.includes('['), `${r[0]} ${i + 1}`); if (i) assert.equal(plain(t) === plain(r[5][i - 1][1]), !scr, `${r[0]} ${i + 1}`); const l = lines(t); assert(l.length <= 2 && l.every(x => x.reduce((n, w) => n + w[0].length + 1, -1) <= 31), 'длинная строка: ' + t); }); }
// игры
for (const q of Q) assert([0, 1, 2, 3].includes(q[1]) && /[а-яё]/i.test(q[3]), q[0]);
for (const k of [0, 1, 2, 3]) assert(Q.filter(q => q[1] === k).length >= 8, 'мало писем ' + k);
for (const b of B) { const w = b[1].split('|'); assert(w.length >= 3 && /[.!?]$/.test(w.at(-1)) && b[2] && !w.includes(b[2]), b[0]); }
assert.equal(new Set(B.map(b => b[0])).size, B.length);
for (const v of V) { gap(v, v); assert(/[а-яё]/i.test(v.split('::')[1]), v); }
assert.equal(new Set(Q.map(q => q[0])).size, Q.length); assert.equal(new Set(V.map(v => v.split('::')[0])).size, V.length);
assert(Q.length >= 120 && B.length >= 120 && V.length >= 280 && W.length >= 40);
// «Начало пересказа»: пропуск с верным вариантом даёт ровно пересказ из данных; четыре разных варианта
for (const q of Q) { const r = start(q); assert.equal(r.s.replace('___', r.opts[0]), q[2], q[0]); assert(r.opts.length === 4 && new Set(r.opts).size === 4, q[0]); }
for (const w of W) { const [s, o, why] = w.split('::'); assert(s && /[а-яё]/i.test(why), w); gap(o, w); }
// разметка
for (const p of [[...RPM.zones, RPM.legend], RPM.items, RPM.cells, RPM.tickets]) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const a = p[i], b = p[j]; assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `наложение: ${a.name || a.title} / ${b.name || b.title}`); }
assert(!/undefined|NaN/.test(svg), 'служебные значения в SVG');
for (const { id } of [...RPM.items, ...RPM.cells]) assert(!/undefined|NaN/.test(panel(id)), id);
for (const f of ['reported-map.js', 'reported-map-data.js', 'reported-map.css']) { assert(read('index.html').includes(f)); assert(read('sw.js').includes('"' + f + '"')); assert(read('scripts/build_cloudflare.py').includes("'" + f + "'")); }
// надписи карты видны при любом масштабе (решение владельца 31.12.2026)
assert(!/\.lod-[a-z]+ [^{}]*(?:text|-tn|-tp|-zs|-zt)[^{}]*\{/.test(fs.readFileSync(new URL('../reported-map.css', import.meta.url), 'utf8')), 'надписи зависят от масштаба');
console.log(`Reported map: ${chips} constructions, ${S.length} shifts, ${R.length} letters, games ${Q.length}/${B.length}/${V.length}/${W.length}.`);
