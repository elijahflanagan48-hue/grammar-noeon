import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Say · Tell · Speak · Talk: карта «Городская площадь» — данные, ссылки на правило, табло и игры.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ru = /[а-яё]/i;
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('speaking-map-data.js') + ';globalThis.d = { Z: SPM_ZONES, F: SPM_BOARD, R: SPM_NEWS, V: SPM_VERB, N: SPM_NEXT, T: SPM_STREET, P: SPM_PHR, M: SPM_MEAN, B: SPM_BUILD, U: SPM_RU };', ctx);
vm.runInContext(read('speaking-map.js') + ';globalThis.m = { SPM, svg: speakingMapSvg(), panel: spmPanelHtml, lines: spmLines, fact: spmFact, verb: spmVerbTask };', ctx);
const { Z, F, R, V, N, T, P, M, B, U } = ctx.d, { SPM, svg, panel, lines, fact, verb } = ctx.m;
const rule = read('content/theory/10-speaking-verbs-rule.html'), app = read('app.js'), css = read('speaking-map.css');
const targets = new Set([...app.matchAll(/\{id:'(sp_\w+)'/g)].map(x => x[1])); assert.equal(targets.size, 12);
const gap = (t, who) => { const m = t.match(/\[([^\]]+)\]/); assert(m, 'нет пропуска: ' + who); const o = m[1].split('|'); assert(o.length >= 3 && o.every(Boolean) && new Set(o).size === o.length, 'варианты: ' + who); return o; };
const VERBS = ['say', 'tell', 'speak', 'talk'], FORM = { say: 0, says: 0, said: 0, saying: 0, tell: 1, tells: 1, told: 1, telling: 1, speak: 2, speaks: 2, spoke: 2, spoken: 2, speaking: 2, talk: 3, talks: 3, talked: 3, talking: 3 };
let chips = 0; const names = new Set(), used = new Set(F.map(s => s[5])), examples = new Set();
for (const z of Z) { assert(css.includes(`.spm-z-${z.key}{`), 'нет цвета района ' + z.key); for (const c of z.chips) {
  chips++; const who = z.key + ' / ' + c[0], ref = c[9] || z.ref, target = c[10] || z.target;
  assert(!names.has(who), 'повтор ' + who); names.add(who); used.add(target);
  assert(rule.includes(`id="${ref}"`), `${who}: нет раздела ${ref}`); assert(targets.has(target), `${who}: нет цели ${target}`);
  if (z.key === 'traps') assert(c[3].startsWith('✗ ') && c[5].startsWith('✓ ') && c[3].slice(2) !== c[5].slice(2), who); else assert(c[3] && ru.test(c[4]) && c[5] && ru.test(c[6]) && c[7], 'неполная карточка: ' + who);
  for (const e of [c[3], c[5]]) { assert(!examples.has(e), 'повтор примера: ' + e); examples.add(e); }
  if (c[7]) gap(c[7], who);
} }
assert(chips >= 240, 'мало конструкций: ' + chips);
for (const t of targets) assert(used.has(t), 'на карте нет темы ' + t);
// под каждым местом площади — улица его глагола
VERBS.forEach((v, i) => Z.filter(z => z.row < 5 && z.col === i).forEach(z => assert(z.chips.flat().some(x => new RegExp(`\\b(${v}|${Object.keys(FORM).filter(f => FORM[f] === i).join('|')})`, 'i').test(x)), z.key)));
// табло: 21 продолжение, у каждого есть верный глагол, и глагол в примере совпадает с лампой
assert.equal(F.length, 21); for (const [name, hint, verbs, note, check, target, ref] of F) { gap(check, name); assert(ru.test(hint) && ru.test(note) && targets.has(target) && rule.includes(`id="${ref}"`), name); const k = Object.keys(verbs); assert(k.length && k.every(v => VERBS.includes(v)), name); for (const v of k) assert((verbs[v].toLowerCase().match(/[a-z]+/g) || []).some(w => FORM[w] === VERBS.indexOf(v)), `${name}: ${v}`); assert(k.includes(VERBS[FORM[gap(check, name)[0].toLowerCase()]]), 'проверка табло: ' + name); }
// новости: четыре места по порядку, фраза помещается в две строки
for (const r of R) { assert.equal(r[2].length, 4, r[0]); r[2].forEach(([v, f, t, tr, why], i) => { assert.equal(FORM[v], i, r[0] + ' ' + v); assert(new RegExp(`\\b${v}\\b`).test(t) && /\[[^\]]+\]/.test(t) && [f, tr, why].every(x => ru.test(x)), t); const l = lines(t, 24); assert(l.length <= 2 && l.every(x => x.reduce((n, w) => n + w[0].length + 1, -1) <= 28), 'длинная строка: ' + t); assert(fact(f).every(x => x.length <= 34), f); }); }
// игры
const all = [...V, ...N, ...T, ...P, ...M, ...U]; assert.equal(new Set(all.map(v => v.split('::')[0])).size, all.length, 'повтор в играх');
for (const v of [...V, ...T]) { const [t, why] = v.split('::'), { o } = verb(t); assert(ru.test(why) && o.length >= 3 && new Set(o).size === o.length && o.every(x => FORM[x.toLowerCase()] >= 0) && new Set(o.map(x => FORM[x.toLowerCase()])).size === o.length, v); }
for (const v of T) assert(VERBS.includes(v.match(/<([^>]+)>/)[1]), v);
for (const v of [...N, ...P]) { gap(v, v); assert(ru.test(v.split('::')[1]), v); }
for (const w of [...M, ...U]) { const [s, o, why] = w.split('::'); assert(s && why && new Set(o.slice(1, -1).split('|')).size === 3, w); }
for (const b of B) { const w = b[1].split('|'); assert(w.length >= 3 && /[.!?”]$/.test(w.at(-1)) && b[2] && b[3] && !w.includes(b[2]), b[0]); } assert.equal(new Set(B.map(b => b[0])).size, B.length);
const tasks = all.length + B.length; assert(tasks >= 350, 'мало заданий: ' + tasks);
// разметка
for (const p of [[...SPM.zones, ...SPM.streets, SPM.legend], SPM.items, SPM.cells, SPM.tickets]) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const a = p[i], b = p[j]; assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `наложение: ${a.name || a.title || a.v} / ${b.name || b.title || b.v}`); }
assert(!/undefined|NaN/.test(svg), 'служебные значения в SVG');
for (const { id } of [...SPM.items, ...SPM.cells]) for (const self of [false, true]) assert(!/undefined|NaN/.test(panel(id, self)), id);
for (const f of ['speaking-map.js', 'speaking-map-data.js', 'speaking-map.css']) { assert(read('index.html').includes(f)); assert(read('sw.js').includes('"' + f + '"')); assert(read('scripts/build_cloudflare.py').includes("'" + f + "'")); }
assert(!/\.lod-/.test(css), 'надписи зависят от масштаба');
// пункт «Карта правила» есть в меню каждой темы с картой, и якорь существует
for (const [id, f] of Object.entries({ 'sv-square': 'speaking', 'iv-park': 'inversion', 'nouns-market': 'nouns', 'rs-post': 'reported', 'comparison-stadium': 'comparison', 'pv-theatre': 'passive', 'mv-desk': 'modals', 'pt-kitchen': 'participles' })) { assert(read(f + '-map.js').includes(`id="${id}"`), id); assert(new RegExp(`Карта правила['"],['"]${f}['"],['"]${id}`).test(app), 'меню ' + f); }
console.log(`Speaking map: ${chips} constructions, ${F.length} board rows, ${R.length} news, games ${tasks} (verb ${V.length}, next ${N.length}, street ${T.length}, phrases ${P.length}, meaning ${M.length}, Russian ${U.length}, build ${B.length}).`);
