// Проверка материала быстрых игр (noeon-games-data.js): структура, однозначность, дубли.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const win = {}; const ctx = vm.createContext({ window: win, document: {}, console });
for (const f of ['noeon-games-data.js', 'noeon-games.js']) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx, { filename: f });
const D = win.NoeonGamesData, P = win.NoeonGames.parse, bad = [];
const fail = (t, m) => bad.push(`${t}: ${m}`);
const cyr = /[А-Яа-яЁё]/;
const MIN = { E: 20, G: 20, P: 2, S: 2 };

for (const [topic, d] of Object.entries(D)) {
  if (!d.title || !d.icon) fail(topic, 'нет title/icon');
  for (const k of Object.keys(MIN)) if ((d[k] || []).length < MIN[k]) fail(topic, `мало строк ${k}: ${(d[k] || []).length} < ${MIN[k]}`);
  const seen = new Set();
  (d.E || []).forEach((l, i) => {
    const e = P.E(l, topic), t = `${topic} E${i + 1}`; if (!e) return fail(t, 'не разобрана: ' + l);
    if ((l.match(/\[/g) || []).length !== 1) fail(t, 'ровно одна пара [неверно>верно]');
    if (e.bad === e.good) fail(t, 'неверное = верному');
    if (!e.toks.some(k => k.bad)) fail(t, 'нет отмеченного слова');
    if (!cyr.test(e.why)) fail(t, 'нет объяснения по-русски');
    if (e.why.trim().length < 12) fail(t, 'слишком короткое объяснение');
    if (e.toks.length < 3) fail(t, 'слишком короткое предложение');
    const key = e.good.toLowerCase(); if (seen.has(key)) fail(t, 'дубль предложения'); seen.add(key);
    if (/\s{2,}/.test(l) || /^\s|\s$/.test(l)) fail(t, 'лишние пробелы');
    if (e.from.trim() !== e.from || e.fix.trim() !== e.fix) fail(t, 'пробелы вокруг исправления');
  });
  const gs = new Set();
  (d.G || []).forEach((l, i) => {
    const g = P.G(l, topic), t = `${topic} G${i + 1}`; if (!g) return fail(t, 'не разобрана: ' + l);
    if (g.opts.length < 3 || g.opts.length > 4) fail(t, 'нужно 3–4 варианта');
    if (new Set(g.opts.map(o => o.toLowerCase())).size !== g.opts.length) fail(t, 'повторяющиеся варианты');
    if (!g.s.includes('___') || (g.s.match(/___/g) || []).length !== 1) fail(t, 'ровно один пропуск');
    if (!cyr.test(g.why) || g.why.length < 12) fail(t, 'нет объяснения по-русски');
    if (g.opts.some(o => !o.trim() || o !== o.trim())) fail(t, 'пустой вариант или пробелы');
    const key = g.s.toLowerCase(); if (gs.has(key)) fail(t, 'дубль предложения'); gs.add(key);
    // верный вариант не должен совпадать с отвлекающим после подстановки
  });
  (d.P || []).forEach((l, i) => {
    const p = P.P(l, topic), t = `${topic} P${i + 1}`;
    if (p.pairs.length < 4 || p.pairs.length > 6) fail(t, 'нужно 4–6 пар: ' + p.pairs.length);
    const L = p.pairs.map(x => x[0].trim().toLowerCase()), R = p.pairs.map(x => x[1].trim().toLowerCase());
    if (new Set(L).size !== L.length || new Set(R).size !== R.length) fail(t, 'повторяются левые или правые части');
  });
  (d.S || []).forEach((l, i) => {
    const s = P.S(l, topic), t = `${topic} S${i + 1}`;
    if (s.cats.length < 2 || s.cats.length > 3) fail(t, 'нужно 2–3 группы');
    if (s.items.length < 6) fail(t, 'мало слов: ' + s.items.length);
    s.items.forEach(([w, n]) => { if (!w || !Number.isInteger(n) || n < 0 || n >= s.cats.length) fail(t, `плохой элемент «${w}=${n}»`); });
    for (let c = 0; c < s.cats.length; c++) if (s.items.filter(x => x[1] === c).length < 2) fail(t, `в группе «${s.cats[c]}» меньше двух слов`);
    if (new Set(s.items.map(x => x[0].toLowerCase())).size !== s.items.length) fail(t, 'повторяются слова');
  });
}
assert.equal(bad.length, 0, 'Найдены проблемы в материале игр:\n' + bad.join('\n'));
const total = Object.values(D).reduce((n, d) => n + d.E.length + d.G.length + d.P.length + d.S.length, 0);
console.log(`games-data: ${Object.keys(D).length} тем, ${total} строк, ошибок 0`);
