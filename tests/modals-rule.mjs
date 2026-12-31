import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Правило Modal Verbs: якоря банка и карты, ссылки, ответы под кнопками, проверка.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), cyr = /[а-яё]/i;
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('modal-verbs.js') + ';globalThis.d = { html: MODAL_RULE_CONTENT, titles: MODAL_RULE_TITLES, out: MD_OUT, mean: MD_MEAN, times: MD_TIMES, forms: MD_FORMS, modals: MD_MODALS, lens: MD_LENS, ask: MD_ASK, who: MD_WHO, want: MD_WANT, sure: MD_SURE, past: MD_PAST_FLAT, semi: MD_SEMI, col: MD_SEMI_COL, tip: MD_SEMI_TIP, ru: MD_RU, pairs: MD_PAIRS, signs: MD_SIGNS, traps: MD_TRAPS, quiz: MD_QUIZ };', ctx);
const d = ctx.d;
assert.equal(read('content/theory/08-modals.html').trim(), d.html.trim(), 'запустите scripts/build_modals_rule.mjs');
const list = [...d.html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]), ids = new Set(list);
assert.equal(list.length, ids.size, 'повтор якоря');
for (let n = 1; n <= 11; n++) assert(ids.has('mv-r' + n), 'якорь банка mv-r' + n);
for (const id of Object.keys(d.titles)) assert(ids.has(id), id);
for (const [, a] of d.html.matchAll(/href="#(mv-[^"]+)"/g)) assert(ids.has(a), 'нет якоря ' + a);
for (const [, id] of read('app.js').matchAll(/'modals','(mv-[^']+)'/g)) assert(ids.has(id) || id === 'mv-desk', 'меню: ' + id);
for (const s of ['conditionals', 'reported', 'future']) assert(d.html.includes(`#theory/${s}"`), s);
// каждая кнопка даёт полный ответ
const size = { mean: [d.mean.length, d.times.length], form: [d.modals.length, d.forms.length], lens: [d.lens.length, 1], ask: [d.who.length, d.want.length], sure: [d.sure.length, 2], past: [d.past.length, 1], semi: [d.semi.length, d.col.length], ru: [d.ru.length, 1] };
assert.deepEqual(Object.keys(size).sort(), Object.keys(d.out).sort());
const seen = new Set();
for (const [w, [a, b]] of Object.entries(size)) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const h = d.out[w](i, j); assert(!/undefined|NaN|\[|\]/.test(h) && cyr.test(h), `${w} ${i} ${j}: ${h}`); assert(!seen.has(h), 'повтор ответа ' + w); seen.add(h); }
assert(!/undefined|NaN/.test(d.html)); assert.equal(d.tip.length, d.semi.length);
for (const [w, l] of d.pairs) assert(l.length === 2 && l.every(x => x.length === 5), w);
for (const s of d.signs) assert.equal(s.length, 5);
for (const t of d.traps) assert(t[0] !== t[1].replace(/<[^>]+>/g, '') && cyr.test(t[2]), t[0]);
for (const q of d.quiz) { assert(q[0].includes('___') && new Set(q[1]).size === 3 && cyr.test(q[2]) && ids.has(q[3]), q[0]); assert(!q[1].some(o => /["<]/.test(o))); }
console.log(`Modals rule: ${ids.size} anchors, ${seen.size} button answers, traps ${d.traps.length}, quiz ${d.quiz.length}.`);
