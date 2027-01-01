import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Relative Clauses: карта «Детектив» — целостность данных, ссылок и игр (правило проверяет rule-pages.mjs).
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(read('relative-map-data.js') + ';globalThis.d = { Z: RLM_ZONES, S: RLM_SHELF, J: RLM_JOIN, T: RLM_TAGS, A: RLM_ASK, pick: RLM_PICK, cut: RLM_CUT, commas: RLM_COMMAS, build: RLM_BUILD, ru: RLM_RU, clues: RLM_CLUES };', ctx);
vm.runInContext(read('relative-map.js') + ';globalThis.m = { RLM, svg: relativeMapSvg(), panel: rlmPanelHtml, art: rlmShelfArt, final: rlmFinal, forms: RLM_FORMS_ALL, look: rlmLook, lineup: rlmLineup, fits: rlmFits };', ctx);
const { Z, S, J, T, A } = ctx.d, { RLM, svg, panel, art, final, forms } = ctx.m, cyr = /[а-яё]/i;
const ids = new Set([...read('content/theory/15-relative-clauses-rule.html').matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
const gap = (t, who) => { const m = t.match(/\[([^\]]+)\]/); assert(m && t.match(/\[/g).length === 1, 'пропуск: ' + who); const o = m[1].split('|'); assert(o.length === 3 && new Set(o).size === 3, 'варианты: ' + who); return t.replace(m[0], '___').toLowerCase(); };
const names = new Set(), examples = new Set(), prompts = new Set(), count = {}; let chips = 0;
const uniq = (t, who) => { assert(!prompts.has(t), 'повтор задания: ' + who); prompts.add(t); };
for (const z of Z) { assert(ids.has(z.ref), z.ref); assert(/^rc_/.test(z.target)); for (const c of z.chips) {
  chips++; const who = z.key + ' / ' + c[1]; assert(!names.has(c[1]), 'повтор ' + who); names.add(c[1]); assert(c[0] === 'x' || forms.includes(c[0]), who); count[c[0]] = (count[c[0]] || 0) + 1;
  if (z.key === 'traps') assert(c[4].startsWith('✗ ') && c[7].startsWith('✓ '), who); else assert(cyr.test(c[5]) && cyr.test(c[8]), 'перевод: ' + who);
  if (c[11]) assert(ids.has(c[11]), who + ': ' + c[11]);
  for (const e of [c[4], c[7]]) { assert(!examples.has(e), 'повтор примера: ' + e); examples.add(e); }
  uniq(gap(c[9], who), who);
} }
assert(chips >= 90); for (const f of forms) assert(count[f] >= 1, f);
for (const t of T) { uniq(gap(t[6], t[0]), t[0]); assert(ids.has(t[7]) && forms.includes(t[8])); }
for (const a of A) assert(ids.has(a[6]) && a[7].length >= 4);
for (const s of S) { for (const v of [s[1], s[2]]) { assert(v.hit.every(i => i < v.items.length)); assert(!/undefined|NaN/.test(art(v))); } assert(!/,/.test(s[1].en) && /, (?:who|which|when|where)/.test(s[2].en), s[0]); assert(s[2].hit.length === s[2].items.length, s[0]); }
assert(ctx.d.clues.length >= 20);
for (const w of ctx.d.clues) { const need = ctx.m.look(w[1]); assert(cyr.test(w[2])); uniq(w[0].toLowerCase(), w[0]); for (let i = 0; i < 60; i++) { const l = ctx.m.lineup(need); assert.equal(l.length, 4); assert(ctx.m.fits(l[0], need) && l.slice(1).every(p => !ctx.m.fits(p, need)), 'подходит не один: ' + w[0]); } }
const ends = ['I saw a man who took the ring.', 'The key I hid is missing.', 'That’s the woman whose ring was stolen.', 'This is the room where we found the bag.', 'The guard to whom I spoke was nervous.', 'He left early, which surprised everyone.', 'We have two suspects, both of whom were at home.', 'I know the man standing by the door.'];
J.forEach((j, i) => { assert.equal(final(j), ends[i]); assert(ids.has(j[1])); for (const [words, text] of j[2]) { assert(cyr.test(text)); assert.equal(new Set(words.map(w => w[0])).size, words.length); } });
assert(ctx.d.pick.length >= 48); for (const x of ctx.d.pick) { const [t, why] = x.split('::'); uniq(gap(t, x), x); assert(cyr.test(why) || /→/.test(why), x); }
for (const w of ctx.d.cut) { assert(w.length === 5 && cyr.test(w[4])); uniq(w.slice(0, 3).join(' ').toLowerCase(), w[0]); if (/,$/.test(w[0]) || w[1] === 'whose') assert.equal(w[3], 0, w[0]); }
for (const w of ctx.d.commas) { uniq(w[0].toLowerCase(), w[0]); assert.equal(/, (?:who|which|whose|where|when|both)/.test(w[2]), !!w[1], w[0]); assert.equal(w[2].replace(/,/g, ''), w[0]); }
for (const w of ctx.d.build) { const t = w[1].split('|'); assert(/[.!?]$/.test(t.at(-1)) && !t.includes(w[2]) && new Set(t).size === t.length, w[0]); uniq(w[1].toLowerCase(), w[0]); }
for (const e of ctx.d.ru) { assert(new Set(e[1]).size === 3 && cyr.test(e[2]), e[0]); uniq(e[0].toLowerCase(), e[0]); }
for (const p of [[...RLM.zones, ...RLM.boards], RLM.items, RLM.tickets, RLM.jars]) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const a = p[i], b = p[j]; assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `наложение: ${a.name || a.title || a.label || a.id} / ${b.name || b.title || b.label || b.id}`); }
assert(!/undefined|NaN/.test(svg)); for (const x of [...RLM.items, ...RLM.jars, ...RLM.boards]) assert(!/undefined|NaN/.test(panel(x.id)), x.id);
for (const f of ['relative-rule.js', 'relative-map.js', 'relative-map-data.js', 'relative-map.css']) { assert(read('index.html').includes(f)); assert(read('sw.js').includes(`"${f}"`)); assert(read('scripts/build_cloudflare.py').includes(`'${f}'`)); }
assert(!/\.lod-[a-z]+ [^{}]*(?:text|-tn|-tp|-zs|-zt)[^{}]*\{/.test(read('relative-map.css')), 'надписи зависят от масштаба');
console.log(`Relative Clauses: map ${chips} cards, games ${[ctx.d.pick, ctx.d.cut, ctx.d.commas, ctx.d.build, ctx.d.ru].map(x => x.length).join('/')}.`);
