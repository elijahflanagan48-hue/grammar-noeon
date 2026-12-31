import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Правило Say · Tell · Speak · Talk: якоря, ссылки, ответы под кнопками, ловушки и проверка.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), cyr = /[а-яё]/i;
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('speaking-verbs.js') + ';globalThis.d = { html: SPEAKING_VERBS_RULE_CONTENT, out: SVR_OUT, want: SVR_WANT, kind: SVR_KIND, after: SVR_AFTER, prep: SVR_PREP, report: SVR_REPORT, near: SVR_NEAR, ru: SVR_RU, phr: SVR_PHR, traps: SVR_TRAPS, quiz: SVR_QUIZ, signs: SVR_SIGNS };', ctx);
const d = ctx.d, app = read('app.js');
assert.equal(read('content/theory/10-speaking-verbs-rule.html').trim(), d.html.trim(), 'запустите scripts/build_speaking_rule.mjs');
const list = [...d.html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]), ids = new Set(list);
assert.equal(list.length, ids.size, 'повтор якоря: ' + list.filter((x, i) => list.indexOf(x) !== i));
assert(ids.has('sv-root'));
for (const [, a] of d.html.matchAll(/href="#(sv-[^"]+)"/g)) assert(ids.has(a), 'нет якоря ' + a);
for (const [, a] of app.matchAll(/['"](sv-[a-z][a-z-]*)['"]/g)) if (a !== 'sv-square') assert(ids.has(a), 'app.js: ' + a);
for (const [, a] of read('speaking-map-data.js').matchAll(/'(sv-[a-z][a-z-]*)'/g)) assert(ids.has(a), 'карта: ' + a);
assert(d.html.includes('#theory/reported"') && app.includes('"10-speaking-verbs-rule.html"'));
const size = { want: [d.want.length, d.kind.length], after: [d.after.length, 1], prep: [d.prep.length, 1], report: [d.report.length, 1], near: [d.near.length, 1], ru: [d.ru.length, 1] };
assert.deepEqual(Object.keys(size).sort(), Object.keys(d.out).sort());
const seen = new Set();
for (const [w, [a, b]] of Object.entries(size)) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const h = d.out[w](i, j); assert(!/undefined|NaN|[[\]]/.test(h) && cyr.test(h), `${w} ${i} ${j}: ${h}`); assert(!seen.has(h), 'повтор ответа ' + w); seen.add(h); }
assert(!/undefined|NaN|[[\]]/.test(d.html), 'служебные значения');
assert.equal(new Set(d.phr.map(p => p[1])).size, d.phr.length);
for (const s of d.signs) assert.equal(s.length, 5);
for (const t of d.traps) assert(t[0] !== t[1].replace(/<[^>]+>/g, '') && cyr.test(t[2]), t[0]);
for (const q of d.quiz) assert(q[0].includes('___') && q[1].length >= 3 && new Set(q[1]).size === q[1].length && cyr.test(q[2]) && ids.has(q[3]), q[0]);
console.log(`Speaking rule: ${ids.size} anchors, ${seen.size} button answers, phrases ${d.phr.length}, traps ${d.traps.length}, quiz ${d.quiz.length}.`);
