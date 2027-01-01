import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// Страницы правил на rule-kit.js: якоря, ссылки, ответы под кнопками, ловушки, проверка, собранные файлы.
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8'), cyr = /[а-яё]/i;
const sources = ['tenses-rule.js', 'comparison-rule.js', 'reported-speech.js', 'relative-rule.js'].filter(f => fs.existsSync(new URL(f, root)) && read(f).includes('RK.page('));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('rule-kit.js') + `;const __q=[],__t=[],__q0=RK.quiz,__t0=RK.traps;RK.quiz=l=>(__q.push(l),__q0(l));RK.traps=l=>(__t.push(l),__t0(l));` + sources.map(read).join('\n') + ';globalThis.d={RK,q:__q,t:__t};', ctx);
const { RK, q, t } = ctx.d, theory = JSON.parse(read('data/theory.json')), app = read('app.js'), html = read('index.html'), sw = read('sw.js'), build = read('scripts/build_cloudflare.py');
for (const f of ['rule-kit.js', 'rule-kit.css', ...sources]) assert(html.includes(f) && sw.includes(`"${f}"`) && build.includes(`'${f}'`), 'не подключён ' + f);
const ids = Object.fromEntries(Object.entries(RK.pages).map(([slug, p]) => [slug, new Set([...p.html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]))]));
// якоря страниц, собранных другими файлами
const other = theory.filter(e => !ids[e.id]).map(e => [e.id, read(e.file) + (fs.existsSync(new URL(({ nouns: 'nouns-rule.js', passive: 'passive.js' })[e.id] || 'x', root)) ? read(({ nouns: 'nouns-rule.js', passive: 'passive.js' })[e.id]) : '')]);
let answers = 0;
for (const [slug, p] of Object.entries(RK.pages)) {
  const list = [...p.html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]);
  assert.equal(list.length, ids[slug].size, slug + ': повтор якоря ' + list.filter((x, i) => list.indexOf(x) !== i));
  for (const [, a] of p.html.matchAll(/href="#([^"]+)"/g)) {
    if (a.startsWith('practice/')) continue;
    if (!a.startsWith('theory/')) { assert(ids[slug].has(a), `${slug}: нет якоря ${a}`); continue; }
    const [, to, ...rest] = a.split('/'), id = rest.join('/'); assert(theory.some(e => e.id === to), a);
    if (!id) continue;
    if (ids[to]) assert(ids[to].has(id), `${slug}: ссылка на ${a}`); else assert(other.find(o => o[0] === to)[1].includes(id), `${slug}: ссылка на ${a}`);
  }
  assert(!/undefined|NaN|\[object|\[[a-zа-я’]/i.test(p.html), slug + ': служебные значения');
  assert.equal(read(theory.find(e => e.id === slug).file).trim(), p.html.trim(), slug + ': запустите node scripts/build_rule_pages.mjs');
  const pre = RK.html(slug, 'x-'); assert(!/ id="(?!x-)/.test(pre), slug + ': якорь без приставки');
  for (const s of p.secs) assert.equal(RK.sectionOf(slug, s.id), p.secs.indexOf(s), s.id);
}
for (const [w, fn] of Object.entries(RK.out)) { const [a, b = 1, c = 1] = fn.size, seen = new Set(); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) { const h = fn(i, j, k); assert(h && !/undefined|NaN|[[\]]/.test(h), `${w} ${i} ${j} ${k}: ${h}`); assert(!seen.has(h), `повтор ответа ${w} ${i} ${j} ${k}`); seen.add(h); answers++; } }
const pages = Object.entries(RK.pages); assert.equal(q.length, pages.length); assert.equal(t.length, pages.length);
const all = new Set();
q.forEach((list, i) => list.forEach(([s, o, why, ref]) => { assert.equal(s.split('___').length, 2, s); assert(o.length >= 3 && new Set(o).size === o.length, s); assert(cyr.test(why), s); assert(ids[pages[i][0]].has(ref), `${s}: ${ref}`); assert(!all.has(s), 'повтор вопроса: ' + s); all.add(s); }));
for (const list of t) for (const [bad, good, why] of list) assert(bad !== good.replace(/[[\]]/g, '') && cyr.test(why), bad);
// якоря, на которые ссылаются задания банка
const files = Object.fromEntries(theory.map(e => [e.file.split('/').pop(), e.id])), index = JSON.parse(read('data/exercises/index.json'));
for (const part of index.parts) for (const [, f, a] of read(part.file).matchAll(/content\/[a-z-]+\/(\d\d-[\w-]+\.\w+)#([^"\\]+)/g)) { const slug = files[f]; if (ids[slug]) assert(ids[slug].has(a), `банк: ${f}#${a}`); }
console.log(`Rule pages: ${pages.length} pages, ${Object.values(ids).reduce((n, s) => n + s.size, 0)} anchors, ${answers} button answers, ${t.flat().length} traps, ${all.size} quiz questions.`);
