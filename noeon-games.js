/* NOEON Games: общий движок быстрых игр.
   Материал — данные в noeon-games-data.js (строки E/G/P/S, см. docs/GAMES.md), движок один на все темы.
   API: NoeonGames.open(el, { topics:[…], title, onExit }) -> { destroy }.
   Игры тренировочные: очки не идут в оценки и не уходят на сервер (оценивание остаётся на сервере в тестах). */
(() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const store = { get: k => { try { return +localStorage.getItem('ng-best-' + k) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem('ng-best-' + k, v); } catch {} } };

  /* ---------- разбор данных ---------- */
  const parseE = (line, topic) => {            // She [go>goes] to school.|почему
    const [main, why = ''] = line.split('|'), m = main.match(/\[([^>\]]+)>([^\]]+)\]/); if (!m) return null;
    const pre = main.slice(0, m.index), post = main.slice(m.index + m[0].length), tail = post.match(/^\S+/);
    const toks = pre.split(/\s+/).filter(Boolean).map(t => ({ t })), span = m[1].split(/\s+/).map(t => ({ t, bad: true }));
    if (tail) span[span.length - 1].t += tail[0];
    toks.push(...span, ...(tail ? post.slice(tail[0].length) : post).split(/\s+/).filter(Boolean).map(t => ({ t })));
    return { topic, bad: main.replace(m[0], m[1]), good: main.replace(m[0], m[2]), toks, from: m[1], fix: m[2], why };
  };
  const parseG = (line, topic) => {            // She [drinks|drink|is drinking] tea.::почему (первый вариант верный)
    const [main, why = ''] = line.split('::'), m = main.match(/\[([^\]]+)\]/); if (!m) return null;
    return { topic, s: main.replace(m[0], '___'), opts: m[1].split('|'), why };
  };
  const parseP = (line, topic) => { const [title, body] = line.split('::'); return { topic, title, pairs: (body || '').split(';').map(x => x.split('=')).filter(p => p.length === 2) }; };
  const parseS = (line, topic) => { const [title, cats, body] = line.split('::'); return { topic, title, cats: (cats || '').split('|'), items: (body || '').split(';').map(x => { const k = x.lastIndexOf('='); return [x.slice(0, k), +x.slice(k + 1)]; }) }; };

  const pools = {};
  const load = topic => {
    if (pools[topic] !== undefined) return pools[topic];
    const d = (window.NoeonGamesData || {})[topic];
    return pools[topic] = !d ? null : { title: d.title, icon: d.icon,
      E: (d.E || []).map(l => parseE(l, topic)).filter(Boolean),
      G: (d.G || []).map(l => parseG(l, topic)).filter(Boolean),
      P: (d.P || []).map(l => parseP(l, topic)), S: (d.S || []).map(l => parseS(l, topic)) };
  };

  /* ---------- описания игр ---------- */
  const GAMES = [
    { id: 'blitz', icon: '⚡', title: 'Блиц 60 секунд', about: 'много быстрых вопросов, три жизни, серии', fmt: v => v + ' очк.', need: g => g('G').length + g('E').length >= 10 },
    { id: 'err', icon: '🔍', title: 'Найди ошибку', about: 'нажмите на неправильное слово', fmt: v => Math.round(v / 10) + '/10', need: g => g('E').length >= 6 },
    { id: 'tf', icon: '✅', title: 'Верно или неверно', about: 'быстрые карточки: предложение правильное?', fmt: v => Math.round(v / 10) + '/10', need: g => g('E').length >= 6 },
    { id: 'pairs', icon: '🔗', title: 'Пары', about: 'соедините форму и значение', fmt: v => Math.round(v / 10) + '/10', need: g => g('P').length >= 1 },
    { id: 'sort', icon: '🗂', title: 'Сортировка', about: 'разложите слова и формы по группам', fmt: v => Math.round(v / 10) + '/10', need: g => g('S').length >= 1 },
  ];
  const GBY = Object.fromEntries(GAMES.map(g => [g.id, g]));
  const MEDAL = r => r >= .9 ? '🏆' : r >= .7 ? '🥈' : r >= .5 ? '🥉' : '💪';
  const VERDICT = r => r >= .9 ? 'Отлично! Почти без промахов.' : r >= .7 ? 'Хороший результат.' : r >= .5 ? 'Неплохо, но есть над чем поработать.' : 'Загляните в правило и попробуйте ещё раз.';

  /* ---------- запуск ---------- */
  const open = (el, opts = {}) => {
    const ac = new AbortController(), sig = ac.signal, all = (opts.topics || Object.keys(window.NoeonGamesData || {})).filter(t => load(t));
    const sel = new Set(all); let timer = 0, nextT = 0, state = null, gone = false, lastPair = -1, lastSort = -1;
    const gather = k => [...sel].flatMap(t => pools[t][k]);
    const topicKey = () => sel.size === 1 ? [...sel][0] : 'mix';
    const stop = () => { clearInterval(timer); clearTimeout(nextT); timer = 0; nextT = 0; };
    const destroy = () => { if (gone) return; gone = true; stop(); ac.abort(); el.classList.remove('ng-host'); };
    const exit = () => { destroy(); if (opts.onExit) opts.onExit(); };
    const inner = () => el.firstElementChild;
    const put = html => { stop2(); el.innerHTML = `<div class="ng-in">${html}</div>`; };
    const stop2 = () => { clearTimeout(nextT); nextT = 0; };
    const fx = cls => { const n = inner(); if (!n) return; n.classList.remove('ng-pop', 'ng-shake'); void n.offsetWidth; n.classList.add(cls); };
    const bestKey = id => id + '-' + topicKey();
    el.classList.add('ng-host');

    const head = (g, right = '') => `<div class="ng-top"><p class="ng-h"><span aria-hidden="true">${g.icon}</span> ${g.title}</p>${right}</div>`;
    const bar = (i, n) => `<div class="ng-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${i / n * 100}%"></i></div>`;
    const tag = x => sel.size > 1 && pools[x.topic] ? `<span class="ng-tag">${pools[x.topic].icon} ${esc(pools[x.topic].title)}</span>` : '';

    /* меню */
    const menu = () => {
      stop(); state = null;
      const chips = all.length > 1 ? `<div class="ng-chips" role="group" aria-label="Темы">${all.map(t => `<button type="button" class="ng-chip${sel.has(t) ? ' on' : ''}" data-ng-topic="${t}" aria-pressed="${sel.has(t)}">${pools[t].icon} ${esc(pools[t].title)}</button>`).join('')}</div>` : '';
      const ok = GAMES.filter(g => g.need(gather));
      put(`<div class="ng-top"><p class="ng-h">${esc(opts.title || 'Быстрая тренировка')}</p></div>${chips}<div class="ng-menu">${ok.map(g => { const b = store.get(bestKey(g.id)); return `<button type="button" data-ng-game="${g.id}"><span class="ng-ic" aria-hidden="true">${g.icon}</span><span><b>${g.title}</b><small>${g.about}${b ? ` · рекорд ${g.fmt(b)}` : ''}</small></span></button>`; }).join('') || '<p class="ng-none">Для выбранных тем игр пока нет.</p>'}</div>${opts.onExit ? `<button type="button" class="ng-end" data-ng-exit>${esc(opts.exitLabel || 'Выйти из игр')}</button>` : ''}`);
    };

    /* итог */
    const result = (g, { score, ratio, lines, extra = '', miss = [] }) => {
      stop();
      const key = bestKey(g.id), prev = store.get(key), rec = score > prev; if (rec) store.set(key, score);
      put(`${head(g)}<div class="ng-podium"><p class="ng-medal">${MEDAL(ratio)}</p><p class="ng-score"><b>${esc(lines)}</b></p><p class="ng-verdict">${rec && prev ? 'Новый рекорд! ' : ''}${VERDICT(ratio)}${extra}</p>${miss.length ? `<ul class="ng-miss">${miss.slice(0, 6).map(m => `<li>${m}</li>`).join('')}</ul>` : ''}</div><div class="ng-row"><button type="button" class="ng-pri" data-ng-again>Ещё раз</button><button type="button" data-ng-menu>Другая игра</button></div>`);
      fx('ng-pop');
    };

    /* --- блиц --- */
    const blitzQ = () => {
      const s = state, it = s.q[s.i]; if (!it) { blitzEnd('queue'); return; }
      s.lock = false;
      if (it.k === 'g') { const opts2 = shuffle(it.x.opts); s.cur = { right: it.x.opts[0], opts: opts2, why: it.x.why, kind: 'g' };
        s.body = `${tag(it.x)}<p class="ng-q" lang="en">${esc(it.x.s).replace('___', '<span class="ng-gap">___</span>')}</p><div class="ng-opts">${opts2.map((o, i) => `<button type="button" data-ng-a="${i}"><kbd aria-hidden="true">${i + 1}</kbd>${esc(o)}</button>`).join('')}</div>`; }
      else { const sentence = it.show ? it.x.good : it.x.bad; s.cur = { right: it.show ? 1 : 0, why: `${it.x.bad} → ${it.x.good}. ${it.x.why}`, kind: 't' };
        s.body = `${tag(it.x)}<p class="ng-q" lang="en">${esc(sentence)}</p><div class="ng-opts ng-two"><button type="button" data-ng-a="1"><kbd aria-hidden="true">1</kbd>✓ Верно</button><button type="button" data-ng-a="0"><kbd aria-hidden="true">2</kbd>✗ Неверно</button></div>`; }
      blitzDraw();
    };
    const hud = () => `<div class="ng-hud"><span class="ng-lives" aria-label="Жизни: ${state.lives}">${'❤️'.repeat(state.lives)}${'🖤'.repeat(3 - state.lives)}</span><span class="ng-pts"><b>${state.score}</b> очк.</span>${state.streak >= 3 ? `<span class="ng-combo">🔥 ×${state.streak}</span>` : ''}</div>`;
    const blitzDraw = () => { put(`${head(GBY.blitz, hud())}<div class="ng-time" role="timer"><i style="width:${state.left / 600}%"></i><span>${Math.ceil(state.left / 1000)} с</span></div><div class="ng-card" aria-live="polite">${state.body}</div>`); };
    const blitzTick = () => {
      if (!state) return; if (!el.isConnected) { menu(); return; } if (state.lock) return; state.left -= 100;
      const i = el.querySelector('.ng-time i'), sp = el.querySelector('.ng-time span'); if (i) i.style.width = Math.max(0, state.left / 600) + '%'; if (sp) sp.textContent = Math.max(0, Math.ceil(state.left / 1000)) + ' с';
      if (state.left <= 0) blitzEnd('time');
    };
    const blitzAnswer = idx => {
      const s = state; if (!s || s.lock) return; s.lock = true;
      const c = s.cur, picked = c.kind === 'g' ? c.opts[idx] : idx, ok = picked === c.right;
      el.querySelectorAll('[data-ng-a]').forEach((b, i) => { b.disabled = true; const val = c.kind === 'g' ? c.opts[i] : +b.dataset.ngA, chosen = c.kind === 'g' ? i === idx : val === idx; if (val === c.right) b.classList.add('right'); else if (chosen) b.classList.add('wrong'); });
      const t = s.q[s.i];
      if (ok) { s.ok++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak); s.score += 10 + Math.min(s.streak - 1, 5) * 2; s.i++; s.lock = true; fx('ng-pop'); nextT = setTimeout(blitzQ, 380); const p = el.querySelector('.ng-pts b'); if (p) p.textContent = s.score; }
      else { s.streak = 0; s.lives--; s.miss.push(c.kind === 'g' ? `${esc(t.x.s.replace('___', c.right))} <small>${esc(c.why)}</small>` : `${esc(t.x.bad)} → <b>${esc(t.x.good)}</b> <small>${esc(t.x.why)}</small>`); fx('ng-shake'); try { navigator.vibrate?.(30); } catch {}
        el.querySelector('.ng-card').insertAdjacentHTML('beforeend', `<p class="ng-fb bad">${esc(c.why)}</p><button type="button" class="ng-pri ng-next" data-ng-next>Дальше →</button>`);
        el.querySelector('.ng-lives').textContent = '❤️'.repeat(Math.max(0, s.lives)) + '🖤'.repeat(3 - Math.max(0, s.lives)); s.i++;
        if (s.lives <= 0) { nextT = setTimeout(() => blitzEnd('lives'), 1500); } else nextT = setTimeout(blitzQ, 2200); }
    };
    const blitzEnd = why => { const s = state; stop(); const n = s.ok + s.miss.length; result(GBY.blitz, { score: s.score, ratio: n ? s.ok / n : 0, lines: `${s.score} очков`, extra: ` Верных ответов: ${s.ok} из ${n}${s.bestStreak >= 3 ? `, лучшая серия: ${s.bestStreak}` : ''}.${why === 'lives' ? ' Жизни закончились.' : why === 'time' ? ' Время вышло.' : ''}`, miss: s.miss }); };
    const blitz = () => {
      const gs = shuffle(gather('G')).map(x => ({ k: 'g', x })), es = shuffle(gather('E')).map(x => ({ k: 't', x, show: Math.random() < .5 }));
      const q = []; while (gs.length || es.length) { if (gs.length) q.push(gs.pop()); if (gs.length && es.length) q.push(es.pop()); else if (es.length) q.push(es.pop()); }
      state = { id: 'blitz', q, i: 0, score: 0, streak: 0, bestStreak: 0, lives: 3, left: 60000, ok: 0, miss: [], lock: false };
      blitzQ(); timer = setInterval(blitzTick, 100);
    };

    /* --- найди ошибку --- */
    const errQ = () => {
      const s = state, it = s.list[s.i]; s.done = false;
      put(`${head(GBY.err, `<p class="ng-n">${s.i + 1} / ${s.list.length}</p>`)}${bar(s.i, s.list.length)}<div class="ng-card">${tag(it)}<p class="ng-hint">Нажмите на слово с ошибкой</p><p class="ng-toks" lang="en">${it.toks.map((k, i) => `<button type="button" class="ng-tok" data-ng-a="${i}">${esc(k.t)}</button>`).join(' ')}</p></div>`);
    };
    const errAnswer = i => {
      const s = state; if (s.done) return; s.done = true; const it = s.list[s.i], ok = !!it.toks[i].bad;
      el.querySelectorAll('.ng-tok').forEach((b, j) => { b.disabled = true; if (it.toks[j].bad) b.classList.add(ok ? 'right' : 'reveal'); });
      el.querySelectorAll('.ng-tok')[i].classList.add(ok ? 'right' : 'wrong');
      if (ok) { s.ok++; fx('ng-pop'); } else { s.miss.push(`${esc(it.bad)} → <b>${esc(it.good)}</b> <small>${esc(it.why)}</small>`); fx('ng-shake'); try { navigator.vibrate?.(30); } catch {} }
      el.querySelector('.ng-card').insertAdjacentHTML('beforeend', `<p class="ng-fb ${ok ? 'ok' : 'bad'}">${ok ? '✓ Верно' : '✗ Ошибка в другом месте'}: <b lang="en">${esc(it.from)}</b> → <b lang="en">${esc(it.fix)}</b>. ${esc(it.why)}</p><button type="button" class="ng-pri ng-next" data-ng-next>${s.i + 1 < s.list.length ? 'Дальше →' : 'Итог'}</button>`);
    };
    const err = () => { state = { id: 'err', list: shuffle(gather('E')).slice(0, 10), i: 0, ok: 0, miss: [] }; errQ(); };
    const errNext = () => { state.i++; state.i >= state.list.length ? result(GBY.err, { score: state.ok / state.list.length * 100, ratio: state.ok / state.list.length, lines: `${state.ok} из ${state.list.length}`, miss: state.miss }) : errQ(); };

    /* --- верно / неверно --- */
    const tfQ = () => {
      const s = state, it = s.list[s.i], sentence = it.show ? it.x.good : it.x.bad; s.done = false;
      put(`${head(GBY.tf, `<p class="ng-n">${s.i + 1} / ${s.list.length}</p>`)}${bar(s.i, s.list.length)}<div class="ng-card">${tag(it.x)}<p class="ng-q ng-big" lang="en">${esc(sentence)}</p><div class="ng-opts ng-two"><button type="button" class="ng-yes" data-ng-a="1"><kbd aria-hidden="true">1</kbd>✓ Верно</button><button type="button" class="ng-no" data-ng-a="0"><kbd aria-hidden="true">2</kbd>✗ Неверно</button></div></div>`);
    };
    const tfAnswer = v => {
      const s = state; if (s.done) return; s.done = true; const it = s.list[s.i], truth = it.show ? 1 : 0, ok = v === truth;
      el.querySelectorAll('[data-ng-a]').forEach(b => { b.disabled = true; if (+b.dataset.ngA === truth) b.classList.add('right'); else if (+b.dataset.ngA === v) b.classList.add('wrong'); });
      if (ok) { s.ok++; fx('ng-pop'); } else { s.miss.push(`${esc(it.x.bad)} → <b>${esc(it.x.good)}</b> <small>${esc(it.x.why)}</small>`); fx('ng-shake'); try { navigator.vibrate?.(30); } catch {} }
      if (ok) { nextT = setTimeout(tfNext, 650); return; }
      el.querySelector('.ng-card').insertAdjacentHTML('beforeend', `<p class="ng-fb bad">${truth ? 'Это правильное предложение.' : `Ошибка: <b lang="en">${esc(it.x.from)}</b> → <b lang="en">${esc(it.x.fix)}</b>.`} ${esc(it.x.why)}</p><button type="button" class="ng-pri ng-next" data-ng-next>${s.i + 1 < s.list.length ? 'Дальше →' : 'Итог'}</button>`);
    };
    const tfNext = () => { state.i++; state.i >= state.list.length ? result(GBY.tf, { score: state.ok / state.list.length * 100, ratio: state.ok / state.list.length, lines: `${state.ok} из ${state.list.length}`, miss: state.miss }) : tfQ(); };
    const tf = () => { state = { id: 'tf', list: shuffle(gather('E')).slice(0, 12).map((x, i) => ({ x, show: i % 2 === 0 })), i: 0, ok: 0, miss: [] }; state.list = shuffle(state.list); tfQ(); };

    /* --- пары --- */
    const pairsDraw = () => {
      const s = state;
      put(`${head(GBY.pairs, `<p class="ng-n">${s.done.size} / ${s.pairs.length}</p>`)}${bar(s.done.size, s.pairs.length)}<div class="ng-card"><p class="ng-hint">${esc(s.set.title)}: выберите слева и справа</p><div class="ng-pairs"><div>${s.L.map(i => `<button type="button" class="ng-pb${s.done.has(i) ? ' done' : ''}${s.sel && s.sel.side === 'l' && s.sel.i === i ? ' sel' : ''}" data-ng-l="${i}" ${s.done.has(i) ? 'disabled' : ''}>${esc(s.pairs[i][0])}</button>`).join('')}</div><div>${s.R.map(i => `<button type="button" class="ng-pb${s.done.has(i) ? ' done' : ''}${s.sel && s.sel.side === 'r' && s.sel.i === i ? ' sel' : ''}" data-ng-r="${i}" ${s.done.has(i) ? 'disabled' : ''}>${esc(s.pairs[i][1])}</button>`).join('')}</div></div></div>`);
    };
    const pairs = () => {
      const sets = gather('P'); let k = Math.floor(Math.random() * sets.length); if (sets.length > 1 && k === lastPair) k = (k + 1) % sets.length; lastPair = k;
      const set = sets[k], p = shuffle(set.pairs).slice(0, 5);
      state = { id: 'pairs', set, pairs: p, L: shuffle(p.map((_, i) => i)), R: shuffle(p.map((_, i) => i)), done: new Set(), sel: null, mist: 0, miss: [], busy: false };
      pairsDraw();
    };
    const pairsPick = (side, i) => {
      const s = state; if (s.busy || s.done.has(i)) return;
      if (!s.sel || s.sel.side === side) { s.sel = s.sel && s.sel.side === side && s.sel.i === i ? null : { side, i }; pairsDraw(); return; }
      const l = side === 'l' ? i : s.sel.i, r = side === 'r' ? i : s.sel.i;
      if (l === r) { s.done.add(l); s.sel = null; if (s.done.size === s.pairs.length) { const ratio = s.pairs.length / (s.pairs.length + s.mist); result(GBY.pairs, { score: ratio * 100, ratio, lines: s.mist ? `${s.mist} ${s.mist === 1 ? 'ошибка' : s.mist < 5 ? 'ошибки' : 'ошибок'}` : 'Без ошибок', miss: s.miss }); } else { pairsDraw(); fx('ng-pop'); } return; }
      s.mist++; s.miss.push(`${esc(s.pairs[l][0])} — <b>${esc(s.pairs[l][1])}</b>`); s.busy = true; fx('ng-shake'); try { navigator.vibrate?.(30); } catch {}
      const a = el.querySelector(`[data-ng-l="${l}"]`), b = el.querySelector(`[data-ng-r="${r}"]`); a && a.classList.add('wrong'); b && b.classList.add('wrong');
      nextT = setTimeout(() => { s.sel = null; s.busy = false; pairsDraw(); }, 650);
    };

    /* --- сортировка --- */
    const sortQ = () => {
      const s = state, it = s.list[s.i]; s.done = false;
      put(`${head(GBY.sort, `<p class="ng-n">${s.i + 1} / ${s.list.length}</p>`)}${bar(s.i, s.list.length)}<div class="ng-card"><p class="ng-hint">${esc(s.set.title)}: куда это относится?</p><p class="ng-q ng-big" lang="en">${esc(it[0])}</p><div class="ng-opts ng-cats">${s.set.cats.map((c, i) => `<button type="button" data-ng-a="${i}"><kbd aria-hidden="true">${i + 1}</kbd>${esc(c)}</button>`).join('')}</div></div>`);
    };
    const sortAnswer = i => {
      const s = state; if (s.done) return; s.done = true; const it = s.list[s.i], ok = i === it[1];
      el.querySelectorAll('[data-ng-a]').forEach((b, j) => { b.disabled = true; if (j === it[1]) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
      if (ok) { s.ok++; fx('ng-pop'); nextT = setTimeout(sortNext, 520); return; }
      s.miss.push(`${esc(it[0])} → <b>${esc(s.set.cats[it[1]])}</b>`); fx('ng-shake'); try { navigator.vibrate?.(30); } catch {}
      el.querySelector('.ng-card').insertAdjacentHTML('beforeend', `<p class="ng-fb bad"><b lang="en">${esc(it[0])}</b> относится к группе «${esc(s.set.cats[it[1]])}».</p><button type="button" class="ng-pri ng-next" data-ng-next>${s.i + 1 < s.list.length ? 'Дальше →' : 'Итог'}</button>`);
    };
    const sortNext = () => { state.i++; state.i >= state.list.length ? result(GBY.sort, { score: state.ok / state.list.length * 100, ratio: state.ok / state.list.length, lines: `${state.ok} из ${state.list.length}`, miss: state.miss }) : sortQ(); };
    const sort = () => {
      const sets = gather('S'); let k = Math.floor(Math.random() * sets.length); if (sets.length > 1 && k === lastSort) k = (k + 1) % sets.length; lastSort = k;
      const set = sets[k]; state = { id: 'sort', set, list: shuffle(set.items).slice(0, 9), i: 0, ok: 0, miss: [] }; sortQ();
    };

    const START = { blitz, err, tf, pairs, sort };
    const start = id => { stop(); (START[id] || menu)(); };
    const NEXT = { err: errNext, tf: tfNext, sort: sortNext, blitz: () => { stop2(); if (state.lives <= 0) blitzEnd('lives'); else blitzQ(); } };
    const ANS = { blitz: blitzAnswer, err: errAnswer, tf: tfAnswer, sort: sortAnswer };

    el.addEventListener('click', e => {
      const b = e.target.closest('[data-ng-game],[data-ng-topic],[data-ng-exit],[data-ng-menu],[data-ng-again],[data-ng-next],[data-ng-a],[data-ng-l],[data-ng-r]'); if (!b || !el.contains(b)) return;
      const d = b.dataset;
      if (d.ngExit !== undefined) return exit();
      if (d.ngMenu !== undefined) return menu();
      if (d.ngGame) return start(d.ngGame);
      if (d.ngAgain !== undefined) return start(state.id);
      if (d.ngTopic) { if (sel.has(d.ngTopic)) { if (sel.size > 1) sel.delete(d.ngTopic); } else sel.add(d.ngTopic); return menu(); }
      if (!state) return;
      if (d.ngNext !== undefined) { stop2(); return NEXT[state.id]?.(); }
      if (d.ngA !== undefined) { const i = +d.ngA; if (state.id === 'tf') return tfAnswer(i); return ANS[state.id]?.(i); }
      if (d.ngL !== undefined) return pairsPick('l', +d.ngL);
      if (d.ngR !== undefined) return pairsPick('r', +d.ngR);
    }, { signal: sig });

    document.addEventListener('keydown', e => {
      if (el.hidden || !el.isConnected || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (/^[1-4]$/.test(e.key)) { const b = el.querySelectorAll('[data-ng-a]:not(:disabled)')[+e.key - 1]; if (b && state && state.id !== 'err') { e.preventDefault(); b.click(); } }
    }, { signal: sig });

    menu();
    return { destroy, menu, topics: () => [...sel] };
  };

  /* сведения для разделов и тестов */
  const topics = () => Object.keys(window.NoeonGamesData || {}).map(t => { const p = load(t); return p && { id: t, title: p.title, icon: p.icon, E: p.E.length, G: p.G.length, P: p.P.length, S: p.S.length }; }).filter(Boolean);
  window.NoeonGames = { open, topics, parse: { E: parseE, G: parseG, P: parseP, S: parseS } };
})();
