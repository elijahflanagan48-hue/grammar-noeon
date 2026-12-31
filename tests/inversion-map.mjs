import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Inversion: карта «Парк инверсий» — целостность данных, ссылок на правило и игр.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('inversion-map-data.js') + ';globalThis.d = { Z: IVM_ZONES, C: IVM_CABINS, T: IVM_TRACKS, L: IVM_LOOP, B: IVM_TRAIN, A: IVM_AUX };', ctx);
vm.runInContext(read('inversion-map.js') + ';globalThis.m = { IVM, IVM_RIDES, svg: inversionMapSvg(), panel: ivmPanelHtml };', ctx);
const { Z, C, T, L, B, A } = ctx.d, { IVM, IVM_RIDES, svg, panel } = ctx.m;
const ids = new Set([...read('content/theory/13-inversion-rule.html').matchAll(/id="([^"]+)"/g)].map(x => x[1]));
const targets = new Set(JSON.parse(read('app.js').match(/const INVERSION_TARGETS = (\[.*?\]);/)[1]).map(t => t.id));
const gap = (t, who) => { const m = t.match(/\[([^\]]+)\]/); assert(m, 'нет пропуска: ' + who); const o = m[1].split('|'); assert(o.length >= 3 && new Set(o).size === o.length, 'варианты: ' + who); };
let chips = 0; const names = new Set(), used = new Set(), examples = new Set();
for (const z of Z) {
  assert(ids.has(z.ref), `${z.key}: нет раздела ${z.ref}`); assert(targets.has(z.target), `${z.key}: нет цели ${z.target}`); used.add(z.target);
  for (const c of z.chips) {
    chips++; const who = z.key + ' / ' + c[0];
    assert(!names.has(who), 'повтор ' + who); names.add(who);
    if (z.key === 'traps') assert(c[3].startsWith('✗ ') && c[6].startsWith('✓ '), who);
    else { assert(c[4] && c[6] && c[7], 'пример без перевода: ' + who); assert(ids.has(c[10]), `${who}: нет якоря ${c[10]}`); }
    for (const e of [c[3], c[6]]) { assert(!examples.has(e), 'повтор примера: ' + e); examples.add(e); }
    if (c[8]) gap(c[8], who);
  }
}
assert(chips >= 140, 'мало конструкций: ' + chips);
for (const t of targets) assert(used.has(t), 'на карте нет темы ' + t);
for (const c of C) gap(c[6], c[1]);
for (const t of T) assert(ids.has(t[6]) && t[7].length >= 4, t[2]);
// поезда: вагоны «было» и «стало» — одни и те же, кроме добавленного помощника и отцепленного if
for (const [name, kind, a, b] of IVM_RIDES) {
  const A1 = a.map(x => x[0]), B1 = b.map(x => x[0]), add = B1.filter(x => !A1.includes(x)), gone = A1.filter(x => !B1.includes(x));
  assert(add.every(x => x === 'v') && gone.every(x => x === 'w'), name);
  const order = x => x.indexOf('s') - Math.min(...['v', 'm'].map(k => x.indexOf(k)).filter(i => i >= 0));
  assert(order(A1) < 0, name + ': было — прямой порядок'); assert(kind === 'line' ? order(B1) < 0 : order(B1) > 0, name + ': стало');
}
// игры
for (const l of L) assert([0, 1, 2].includes(l[1]) && /[а-яё]/i.test(l[3]), l[0]);
for (const k of [0, 1, 2]) assert(L.filter(l => l[1] === k).length >= 6, 'мало фраз пути ' + k);
for (const b of B) { const w = b[1].split('|'); assert(w.length >= 3 && /[.!?]$/.test(w.at(-1)), b[0]); assert(b[2] && !w.includes(b[2]), 'лишний вагон: ' + b[0]); }
for (const a of A) { gap(a, a); assert(/[а-яё]/i.test(a.split('::')[1]), a); }
assert(L.length >= 30 && B.length >= 30 && A.length >= 30);
// разметка: без наложений карточек, карточки открываются, служебных значений нет
const rects = [...IVM.zones.map(z => ({ ...z, n: z.title })), ...IVM.boards.map(b => ({ ...b, n: b.t[2] }))];
for (const p of [rects, IVM.items, IVM.tickets, IVM.cabins]) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
  const a = p[i], b = p[j]; assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `наложение: ${a.name || a.n || a.label} / ${b.name || b.n || b.label}`);
}
assert(!/undefined|NaN/.test(svg), 'служебные значения в SVG');
for (const id of [...IVM.items, ...IVM.cabins, ...IVM.boards].map(x => x.id)) assert(!/undefined|NaN/.test(panel(id)), id);
for (const f of ['inversion-map.js', 'inversion-map-data.js', 'inversion-map.css']) {
  assert(read('index.html').includes(f), 'index.html: ' + f); assert(read('sw.js').includes('"' + f + '"'), 'sw.js: ' + f); assert(read('scripts/build_cloudflare.py').includes("'" + f + "'"), 'build_cloudflare.py: ' + f);
}
// надписи карты видны при любом масштабе (решение владельца 31.12.2026)
assert(!/\.lod-[a-z]+ [^{}]*(?:text|-tn|-tp|-zs|-zt)[^{}]*\{/.test(fs.readFileSync(new URL('../inversion-map.css', import.meta.url), 'utf8')), 'надписи зависят от масштаба');
console.log(`Inversion map: ${chips} constructions, ${C.length} cabins, ${IVM_RIDES.length} rides, games ${L.length}/${B.length}/${A.length}.`);
