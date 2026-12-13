import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Passive: правило и карта «Театр залога» — целостность данных, якорей банка и ссылок.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { document: undefined }; vm.createContext(ctx);
vm.runInContext(read('passive.js') + ';globalThis.__html = passiveRuleHtml("ref-"); globalThis.__raw = PASSIVE_RULE_CONTENT; globalThis.__quiz = PR_QUIZ; globalThis.__form = prForm; globalThis.__titles = PASSIVE_RULE_TITLES;', ctx);
vm.runInContext(read('passive-map-data.js') + ';globalThis.__z = PVM_ZONES; globalThis.__f = PVM_FORMS; globalThis.__who = PVM_WHO; globalThis.__v = PVM_VERBS;', ctx);
const raw = ctx.__raw, html = ctx.__html;
const ids = [...raw.matchAll(/id="([^"]+)"/g)].map(m => m[1]), idSet = new Set(ids);
assert.equal(idSet.size, ids.length, 'повторяющиеся id в правиле');
// якоря, на которые ссылаются задания банка, навигация, карта и заголовки справки
const manifest = JSON.parse(read('data/exercises/index.json'));
const bankAnchors = new Set();
for (const part of manifest.parts) for (const item of JSON.parse(read(part.file))) {
  if (item.topic !== 'passive' || item.retired) continue;
  for (const ref of [...(item.rule_refs || []), ...(item.blanks || []).flatMap(b => b.rule_refs || [])]) if (ref.includes('#')) bankAnchors.add(ref.split('#')[1]);
}
assert(bankAnchors.size >= 10, 'мало якорей банка: ' + bankAnchors.size);
for (const a of bankAnchors) assert(idSet.has(a), 'нет якоря правила для заданий банка: ' + a);
for (const a of Object.keys(ctx.__titles)) assert(idSet.has(a), 'заголовок без якоря: ' + a);
for (const a of ['pv-table', 'pv-focus', 'pv-modals', 'pv-russian', 'pv-traps', 'pv-check']) assert(idSet.has(a), 'нет раздела ' + a);
for (const m of raw.matchAll(/href="#(pv-[^"]+)"/g)) assert(idSet.has(m[1]), 'битая ссылка #' + m[1]);
assert(html.includes('id="ref-pv-table"') && html.includes('data-passive-id="pv-table"'), 'префикс id для справки');
assert(html.includes('href="#theory/passive/pv-table"'), 'ссылки правила ведут на маршрут темы');
// проверочные вопросы: верный ответ среди вариантов, без повторов
for (const [q, opts, why, ref] of ctx.__quiz) { assert(q.includes('___'), q); assert.equal(new Set(opts).size, opts.length, q); assert(why && idSet.has(ref), q); }
// конструктор форм
assert.equal(ctx.__form('pc', 'write', false, 0), 'is being written');
assert.equal(ctx.__form('pp', 'build', true, 1), 'have not been built');
assert.equal(ctx.__form('fp', 'send', false, 2), 'Will it have been sent?');
assert.equal(ctx.__form('md', 'choose', true, 1), 'cannot be chosen');
// карта: районы ведут в правило, у проверок верный вариант первый и без повторов
let chips = 0; const names = new Set(), targets = new Set(['pv_D1', 'pv_D2', 'pv_D3', 'pv_D4', 'pv_D5', 'pv_D6', 'pv_D7', 'pv_D8', 'pv_D9', 'pv_D10', 'pv_D11']);
const checkGap = (text, who) => {
  if (!text) return;
  const m = text.match(/\[([^\]]+)\]/); assert(m, 'проверка без пропуска: ' + who);
  const opts = m[1].split('|'); assert(opts.length >= 3, 'мало вариантов: ' + who); assert.equal(new Set(opts).size, opts.length, 'повтор вариантов: ' + who);
};
for (const z of ctx.__z) {
  assert(idSet.has(z.ref), `район ${z.key} → нет раздела ${z.ref}`);
  assert(targets.has(z.target), `район ${z.key}: неизвестная цель ${z.target}`);
  for (const c of z.chips) {
    chips++;
    assert(c.length >= 10, 'короткая строка: ' + c[0]);
    assert(!names.has(z.key + c[0]), 'повтор ' + c[0]); names.add(z.key + c[0]);
    assert(c[3], 'нет примера: ' + c[0]);
    if (z.key === 'traps') { assert(c[3].startsWith('✗ ') && c[6].startsWith('✓ '), 'ловушка без пары ✗/✓: ' + c[0]); }
    else assert(c[4], 'нет перевода: ' + c[0]);
    if (c[10]) assert(targets.has(c[10]), 'неизвестная цель ' + c[10]);
    checkGap(c[8], c[0]);
  }
}
assert(chips >= 90, 'мало конструкций на карте: ' + chips);
assert.equal(ctx.__f.length, 11, 'сцена: 9 клеток + going to + модальный');
for (const f of ctx.__f) checkGap(f[9], f[3]);
for (const w of ctx.__who) { assert(w[0].includes('___') && w[2] !== w[3] && w[4] && w[5] && w[5] !== w[2], 'Кто в луче: ' + w[0]); }
for (const v of ctx.__v) assert.equal(v.length, 6, 'глагол ' + v[0]);
// файлы зарегистрированы для сайта и офлайна
for (const f of ['passive-map.js', 'passive-map-data.js', 'passive-map.css']) {
  assert(read('index.html').includes(f), 'index.html: ' + f);
  assert(read('sw.js').includes('"' + f + '"'), 'sw.js: ' + f);
  assert(read('scripts/build_cloudflare.py').includes("'" + f + "'"), 'build_cloudflare.py: ' + f);
}
console.log(`Passive rule and map: ${idSet.size} anchors (${bankAnchors.size} from the bank), ${ctx.__quiz.length} quiz items, ${chips} map chips, ${ctx.__f.length} stage forms, ${ctx.__who.length} spotlight pairs.`);
