import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Participles: правило и карта «Кухня причастий» — целостность данных, ссылок и игр.
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('participles.js') + ';globalThis.rule = PARTICIPLES_RULE_CONTENT; globalThis.quiz = PT_QUIZ; globalThis.verbs = PT_VERBS; globalThis.mean = PT_MEAN; globalThis.steps = PT_STEPS; globalThis.pick = ptPickOut; globalThis.stepOut = ptStepOut;', ctx);
vm.runInContext(read('participles-map-data.js') + ';globalThis.d = { Z: PTM_ZONES, D: PTM_DISHES, K: PTM_POTS, J: PTM_JARS, T: PTM_TRACKS, pick: PTM_PICK, who: PTM_WHO, short: PTM_SHORT, form: PTM_FORM, end: PTM_END, ru: PTM_RU, W: PTM_WRONG };', ctx);
vm.runInContext(read('participles-map.js') + ';globalThis.m = { PTM, art: PTM_ART, svg: participlesMapSvg(), panel: ptmPanelHtml, stage: ptmStage, final: ptmFinal };', ctx);
const { Z, D, K, J, T, W } = ctx.d, { PTM, art, svg, panel, stage, final } = ctx.m, cyr = /[а-яё]/i;
// правило
assert.equal(read('content/theory/14-participles-rule.html').trim(), ctx.rule.trim(), 'запустите scripts/build_participles_rule.mjs');
const list = [...ctx.rule.matchAll(/ id="([^"]+)"/g)].map(x => x[1]), ids = new Set(list);
assert.equal(list.length, ids.size, 'повтор якоря');
const dyn = ctx.steps.map((_, i) => ctx.stepOut(i)).join('');
for (const [, a] of (ctx.rule + dyn).matchAll(/href="#(pt-[^"]+)"/g)) assert(ids.has(a), 'нет якоря ' + a);
for (const v of ctx.verbs) assert.equal(v[1].length, ctx.mean.length, v[0]);
for (const q of ctx.quiz) { assert(ids.has(q[3]), q[3]); assert.equal(new Set(q[1]).size, 3, q[0]); }
for (const f of ['infinitive/ig-senses']) assert(read('content/theory/11-infinitive-gerund-rule.html').includes(`id="${f.split('/')[1]}"`), f);
// карта
const gap = (t, who) => { const m = t.match(/\[([^\]]+)\]/); assert(m && (t.match(/\[/g).length === 1), 'пропуск: ' + who); const o = m[1].split('|'); assert(o.length === 3 && new Set(o.map(x => x.toLowerCase())).size === 3, 'варианты: ' + who); return t.replace(m[0], '___').toLowerCase(); };
let chips = 0; const names = new Set(), examples = new Set(), prompts = new Set();
const uniq = (t, who) => { assert(!prompts.has(t), 'повтор задания: ' + who); prompts.add(t); };
for (const z of Z) { assert(ids.has(z.ref), z.ref); assert(/^pt_/.test(z.target)); for (const c of z.chips) {
  chips++; const who = z.key + ' / ' + c[0]; assert(!names.has(c[0]), 'повтор ' + who); names.add(c[0]);
  if (z.key === 'traps') assert(c[3].startsWith('✗ ') && c[6].startsWith('✓ '), who); else { assert(c[4] && c[6] && c[7], 'пример без перевода: ' + who); assert(cyr.test(c[4]) && cyr.test(c[7]), who); assert(ids.has(c[10]), `${who}: нет якоря ${c[10]}`); }
  for (const e of [c[3], c[6]]) { assert(!examples.has(e), 'повтор примера: ' + e); examples.add(e); }
  uniq(gap(c[8], who), who);
} }
assert(chips >= 140, 'мало конструкций: ' + chips);
for (const j of J) { uniq(gap(j[6], j[0]), j[0]); assert(ids.has(j[7])); }
for (const t of T) assert(ids.has(t[6]) && t[7].length >= 4, t[2]);
for (const d of D) { assert(typeof art[d[1]] === 'function', d[0]); for (const s of [true, false]) assert(!/undefined|NaN/.test(art[d[1]](s)), d[0]); for (const s of [d[2], d[3]]) assert.equal(s.length, 4); for (const x of [d[2], d[3]]) assert(x[2].toLowerCase().includes(x[0].toLowerCase().replace(/^(?:a|an|the) /, '')), d[0]); }
const short = ['The boy sitting by the window is my son.', 'The cake made by Anna was great.', 'Anyone wanting to help can come in.', 'Not knowing the recipe, she called her mum.', 'Having washed the rice, he cooked it.', 'Cooked slowly, the meat gets soft.', 'Leo stood by the oven, singing a song.', 'The guests having left, we washed the plates.'];
K.forEach((k, i) => { assert.equal(final(k), short[i]); assert(ids.has(k[4])); const roles = k[2].map(s => s[0]).join(''); for (const w of k[1]) if (w[1]) assert(roles.includes(w[1]), k[0] + ': шаг для «' + w[0] + '»'); assert.equal(stage(k, 0).filter(w => w.out).length, 0); });
// форма и схема на каждой карточке согласованы с подписью
const scenes = new Set(vm.runInContext('Object.keys(PTM_SCENES)', ctx)), count = {};
for (const it of PTM.items) {
  assert(/^(i|d|p|h|b|id|x)$/.test(it.form), it.name); for (const f of it.form) count[f] = (count[f] || 0) + 1;
  assert(!it.scene || scenes.has(it.scene), it.name + ': ' + it.scene); assert(!/undefined|NaN/.test(panel(it.id)), it.name); assert(panel(it.id).includes(`${it.n} из ${it.of}`));
  if (it.trap || it.form === 'x') continue;
  const must = /having been/.test(it.pat) ? 'b' : /having \+ V3/.test(it.pat) ? 'h' : /being \+ V3/.test(it.pat) ? 'p' : /V-ing/.test(it.pat) ? 'i' : /V3/.test(it.pat) && !/Past Simple/.test(it.pat) ? 'd' : '';
  if (must) assert(it.form.includes(must), `${it.name}: ${it.pat} отмечено как ${it.form}`);
}
for (const f of 'idphb') assert(count[f] >= 1, f);
for (const j of PTM.jars) assert(/data-form="[ipdhb]"/.test(panel(j.id)));
// игры
for (const [k, l] of [['pick', ctx.d.pick], ['form', ctx.d.form]]) { assert(l.length >= 36, k); for (const x of l) { const [t, why] = x.split('::'); uniq(gap(t, x), x); assert(cyr.test(why), x); } }
for (const w of ctx.d.who) { assert(w[2].length === 3 && w[2].includes(W) && new Set(w[2]).size === 3 && cyr.test(w[3]), w[0]); uniq((w[0] + w[1]).toLowerCase(), w[0]); if (w[2][0] === W) assert(/Верно: /.test(w[3]), 'нет исправления: ' + w[0]); }
assert(ctx.d.who.filter(w => w[2][0] === W).length >= 10);
for (const s of ctx.d.short) { const w = s[1].split('|'); assert(w.length >= 4 && /[.!?]$/.test(w.at(-1)) && s[2] && !w.includes(s[2]) && new Set(w).size === w.length, s[0]); uniq(s[1].toLowerCase(), s[0]); }
for (const l of [ctx.d.end, ctx.d.ru]) { assert(l.length >= 36); for (const e of l) { assert(e[1].length === 3 && new Set(e[1]).size === 3 && cyr.test(e[2]), e[0]); uniq(e[0].toLowerCase(), e[0]); } }
// разметка
const rects = [...PTM.zones, ...PTM.boards.map(b => ({ ...b, title: b.t[2] }))];
for (const p of [rects, PTM.items, PTM.tickets, PTM.jars]) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const a = p[i], b = p[j]; assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `наложение: ${a.name || a.title || a.label} / ${b.name || b.title || b.label}`); }
assert(!/undefined|NaN/.test(svg), 'служебные значения в SVG');
for (const id of [...PTM.items, ...PTM.jars, ...PTM.boards].map(x => x.id)) assert(!/undefined|NaN/.test(panel(id)), id);
for (const f of ['participles.js', 'participles.css', 'participles-map.js', 'participles-map-data.js', 'participles-map.css']) { assert(read('index.html').includes(f), 'index.html: ' + f); assert(read('sw.js').includes('"' + f + '"'), 'sw.js: ' + f); assert(read('scripts/build_cloudflare.py').includes("'" + f + "'"), 'build_cloudflare.py: ' + f); }
// надписи карты видны при любом масштабе (решение владельца 31.12.2026)
assert(!/\.lod-[a-z]+ [^{}]*(?:text|-tn|-tp|-zs|-zt)[^{}]*\{/.test(fs.readFileSync(new URL('../participles-map.css', import.meta.url), 'utf8')), 'надписи зависят от масштаба');
console.log(`Participles: rule ${ids.size} anchors, map ${chips} constructions, games ${[ctx.d.pick, ctx.d.who, ctx.d.short, ctx.d.form, ctx.d.end, ctx.d.ru].map(x => x.length).join('/')}.`);
