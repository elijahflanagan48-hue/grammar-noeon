"use strict";
/* Общий набор для страниц правил: разделы, строки, подборы, пары, ситуации, ловушки, проверка.
   Стили — .mv / .sv / .ig / .cd / .md (modal-verbs.css и др.) и .rk (rule-kit.css). Страница добавляется через RK.page(slug, {...}).
   Цвета: ab зелёный, pe бирюзовый, du красный, of жёлтый, ad синий, pr фиолетовый, rs розовый. В примерах [скобки] — выделение. */
const RK = (() => {
  const pages = {}, out = {};
  const LV = { b: ['Базовый', 'md-lb'], m: ['Средний', 'md-lm'], a: ['Продвинутый', 'md-la'] };
  const B = s => String(s).replace(/\[([^\]]+)\]/g, '<b>$1</b>');
  const sec = (id, title, nav, lv, lead, body, also = []) => ({ id, title, nav, lv, lead, body, also });
  // строка: [ярлык, цвет, якорь, заголовок, подпись, примеры, заметка]; пример с «✗ » — ошибка
  const rows = (...list) => `<div class="sv-rows">${list.map(([tag, k, id, title, sub, exs, note = '']) => `<details class="sv-row md-${k}" id="${id}"><summary><span class="sv-v md-${k}">${tag}</span><span class="sv-rt">${title}<small>${sub}</small></span></summary><div class="sv-rb"><ul class="sv-exs">${exs.map(e => e.startsWith('✗') ? `<li class="sv-no"><s>${B(e.slice(2))}</s></li>` : `<li>${B(e)}</li>`).join('')}</ul>${note ? `<p class="sv-rn">${B(note)}</p>` : ''}</div></details>`).join('')}</div>`;
  const line = (...parts) => `<p class="md-line" lang="en">${parts.map(([k, t]) => `<span class="md-p md-${k}">${t}</span>`).join(' ')}</p>`;
  const axis = (name, [cap, list, lang = '']) => `<div class="cd-axis" role="group" aria-label="${cap}"><span>${cap}</span>${list.map((t, i) => `<button type="button" class="cd-ax md-ax${i ? '' : ' on'}" data-ax="${name}" data-i="${i}" aria-pressed="${!i}"${lang ? ` lang="${lang}"` : ''}>${t}</button>`).join('')}</div>`;
  const box = (w, inner, n) => `<div class="cd-builder md-picker" data-w="${w}" data-n="${n}" data-a="0" data-b="0" data-c="0">${inner}<div class="cd-bout" aria-live="polite">${out[w](0, 0, 0)}</div></div>`;
  const pick = (w, axes, fn) => { out[w] = fn; out[w].size = axes.map(a => a[1].length); return box(w, axes.map((a, i) => axis('abc'[i], a)).join(''), axes.length); };
  // подбор с одной осью, разбитой на подписанные группы: groups = [[подпись, [элементы]]]
  const pickGroups = (w, groups, label, fn) => {
    const flat = groups.flatMap(g => g[1]); out[w] = i => fn(flat[i], i); out[w].size = [flat.length]; let n = 0;
    return box(w, groups.map(([cap, list]) => `<div class="cd-axis" role="group" aria-label="${cap}"><span>${cap}</span>${list.map(x => { const i = n++; return `<button type="button" class="cd-ax md-ax${i ? '' : ' on'}" data-ax="a" data-i="${i}" aria-pressed="${!i}">${label(x)}</button>`; }).join('')}</div>`).join(''), 1);
  };
  const ans = (k, form, en, ru, note = '') => `<p class="md-line"><span class="md-p md-${k}" lang="en">${form}</span></p><p class="md-big md-${k}" lang="en">${B(en)}</p><small>${ru}</small>${note ? `<p class="md-tip">${B(note)}</p>` : ''}`;
  const pairs = list => `<div class="ig-pairs">${list.map(([w, ps]) => `<div class="ig-pair"><div class="ig-ph"><b lang="en">${w}</b><span class="ig-pbs">${ps.map(([t, k], i) => `<button type="button" class="ig-pb md-${k}${i ? '' : ' on'}" data-i="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</span></div>${ps.map(([, k, en, ru, note], i) => `<div class="ig-pp md-${k}"${i ? ' hidden' : ''}><p class="ig-sample" lang="en">${B(en)}</p><p class="ig-ru">${ru}</p><p class="md-small">${B(note)}</p></div>`).join('')}</div>`).join('')}</div>`;
  const worlds = (...list) => `<div class="cd-worlds md-worlds">${list.map(([k, t, text, lines, small = '']) => `<div class="cd-world md-${k}"><p class="cd-wt">${t}</p><p>${B(text)}</p>${lines.map(([a, b]) => line(['x', B(a)], ...(b ? [['n', b]] : []))).join('')}${small ? `<small>${B(small)}</small>` : ''}</div>`).join('')}</div>`;
  const duo = (...list) => `<div class="md-duo">${list.map(([t, en, ru]) => `<div><p class="cd-wt">${t}</p>${[].concat(en).map(e => `<p class="md-ex" lang="en">${B(e)}</p>`).join('')}<small>${B(ru)}</small></div>`).join('')}</div>`;
  const chips = (k, list) => `<div class="md-chipset" lang="en">${list.map(([a, b]) => `<span class="md-${k}"><b>${B(a)}</b><small lang="ru">${b}</small></span>`).join('')}</div>`;
  const cards = list => `<div class="rk-cards">${list.map(([k, t, sub, en, ru]) => `<div class="md-${k}"><b>${t}</b>${sub ? `<span>${B(sub)}</span>` : ''}${[].concat(en).map(e => `<p lang="en">${B(e)}</p>`).join('')}${ru ? `<small>${B(ru)}</small>` : ''}</div>`).join('')}</div>`;
  const formula = (...list) => `<div class="rk-forms">${list.map(([k, t, parts, ex]) => `<div class="md-${k}"><span>${t}</span><b lang="en">${B(parts)}</b><small lang="en">${B(ex)}</small></div>`).join('')}</div>`;
  const signs = list => `<div class="md-signs">${list.map(([ic, s, a, w, k]) => `<button type="button" class="md-sign md-${k}" aria-expanded="false"><span class="md-si" aria-hidden="true">${ic}</span><span class="md-ss">${s}</span><span class="md-sa" hidden><span lang="en">${B(a)}</span><small>${w}</small></span></button>`).join('')}</div>`;
  const steps = list => `<ol class="rk-steps">${list.map(([t, d]) => `<li><b>${t}</b><span>${B(d)}</span></li>`).join('')}</ol>`;
  const traps = list => `<div class="cd-traps">${list.map(([bad, good, why]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb" lang="en"><s>${bad}</s></span><span class="cd-tg" hidden><span lang="en">✓ ${B(good)}</span><small>${why}</small></span></button>`).join('')}</div>`;
  // вопрос: [предложение с ___, варианты (первый верный), объяснение, якорь]
  const quiz = list => `<ol class="cd-quiz">${list.map(([q, o, why, ref], i) => `<li class="cd-q" data-ok="${o[0]}"><p lang="en">${q.replace('___', '<span class="cd-gap">___</span>')}</p><div class="cd-qo">${[...o.slice(i % 3), ...o.slice(0, i % 3)].map(x => `<button type="button" lang="en">${x}</button>`).join('')}</div><p class="cd-qw" hidden>${why} <a href="#${ref}">Правило ↑</a></p></li>`).join('')}</ol><p class="cd-score" aria-live="polite"></p>`;
  const key = s => `<p class="cd-key">${B(s)}</p>`, tip = s => `<div class="cd-ru-tip">${B(s)}</div>`, h3 = (s, sub = '', id = '') => `<h3 class="cd-h3"${id ? ` id="${id}"` : ''}>${s}</h3>${sub ? `<p class="cd-sub">${sub}</p>` : ''}`;
  const sources = list => `<details class="mv-sec md-src"><summary>Источники</summary><ul class="mv-sources">${list.map(x => Array.isArray(x) ? `<li><a href="${x[1]}" rel="noopener">${x[0]}</a></li>` : `<li>${x}</li>`).join('')}</ul></details>`;

  // page: { title, lead, legend: [[цвет, подпись]], secs: [sec…], src, quiz, traps, extra (html после вступления), nav (порядок меню) }
  const page = (slug, p) => {
    const body = p.secs.map((s, i) => `<section class="mv-sec" id="${s.id}">${s.also.map(a => `<span class="rk-a" id="${a}"></span>`).join('')}<h2><span class="mv-num">${i}</span>${s.title}${s.lv ? `<span class="md-lv ${LV[s.lv][1]}">${LV[s.lv][0]}</span>` : ''}</h2>${s.lead ? `<p class="mv-lead">${B(s.lead)}</p>` : ''}${s.body}</section>`).join('\n');
    pages[slug] = { ...p, html: `<div class="mv sv ig cd md rk" id="rk-${slug}" data-rk="${slug}" lang="ru">
<header class="mv-hero sv-hero"><h1>${p.title}</h1><p>${p.lead}</p>${p.legend ? `<p class="md-legend" aria-label="Цвета">${p.legend.map(([k, t]) => `<span class="md-${k}">${t}</span>`).join('')}</p>` : ''}${p.extra || ''}</header>
<nav class="mv-nav" aria-label="Разделы правила">${p.secs.map((s, i) => `<a href="#${s.id}">${i} ${s.nav}</a>`).join('')}</nav>
${body}
${sources(p.src)}
</div>` };
  };
  const links = (slug, html) => html.replace(/href="#(?!theory\/|practice\/)([^"]+)"/g, (_, id) => `href="#theory/${slug}/${id}" data-rk-anchor="${id}"`);
  const html = (slug, prefix = '') => {
    const safe = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
    return links(slug, pages[slug].html.replace(/ id="([^"]+)"/g, (_, id) => ` id="${safe}${id}" data-rk-id="${id}"`));
  };
  const rootOf = (container, slug) => { const q = slug ? `.rk[data-rk="${slug}"]` : '.rk'; return container?.matches?.(q) ? container : container?.querySelector?.(q); };
  const find = (root, id) => root && [...root.querySelectorAll('[data-rk-id]')].find(n => n.dataset.rkId === id);
  const reveal = (container, slug, anchor) => {
    const root = rootOf(container, slug), id = String(anchor || ''); if (!root || !id) return false;
    let t = find(root, id); if (!t) return false;
    if (t.classList.contains('rk-a')) t = t.closest('.mv-sec');
    for (let n = t.closest('details'); n; n = n.parentElement?.closest('details')) n.open = true;
    const area = root.closest('.reference-reader,.rule-dialog-content');
    if (area) area.scrollTop += t.getBoundingClientRect().top - area.getBoundingClientRect().top - (root.querySelector('.mv-nav')?.getBoundingClientRect().height || 0) - 16;
    else t.scrollIntoView({ block: 'start', behavior: 'instant' });
    return true;
  };
  // номер раздела страницы, в котором лежит якорь (для меню сверху)
  const sectionOf = (slug, anchor) => {
    const p = pages[slug]; if (!p || !anchor) return 0;
    const needle = ` id="${anchor}"`; let i = p.secs.findIndex(s => s.id === anchor || s.also.includes(anchor) || s.body.includes(needle));
    return i < 0 ? 0 : i;
  };
  const init = container => {
    const roots = container?.matches?.('.rk') ? [container] : [...(container?.querySelectorAll?.('.rk') || [])];
    for (const root of roots) {
      if (root.dataset.initialised) continue; root.dataset.initialised = 'true';
      let score = 0, answered = 0; const slug = root.dataset.rk, live = root.id === 'rk-' + slug;
      const press = (list, el) => list.forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      root.addEventListener('click', e => {
        const t = e.target, link = t.closest?.('[data-rk-anchor]');
        if (link) { if (live || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); reveal(root, slug, link.dataset.rkAnchor); return; }
        const ax = t.closest?.('.md-ax');
        if (ax) {
          const bx = ax.closest('.md-picker'), o = bx.querySelector('.cd-bout'), name = ax.dataset.ax; bx.dataset[name] = ax.dataset.i;
          press(bx.querySelectorAll(`.md-ax[data-ax="${name}"]`), ax); o.innerHTML = links(slug, out[bx.dataset.w](+bx.dataset.a, +bx.dataset.b, +bx.dataset.c));
          o.classList.remove('cd-pop'); void o.offsetWidth; o.classList.add('cd-pop'); return;
        }
        const pb = t.closest?.('.ig-pb');
        if (pb) { const pr = pb.closest('.ig-pair'); press(pr.querySelectorAll('.ig-pb'), pb); pr.querySelectorAll('.ig-pp').forEach((p, i) => { p.hidden = i !== +pb.dataset.i; }); return; }
        const flip = t.closest?.('.cd-trap,.md-sign');
        if (flip) { const on = flip.getAttribute('aria-expanded') !== 'true'; flip.setAttribute('aria-expanded', String(on)); flip.querySelector('.cd-tg,.md-sa').hidden = !on; return; }
        const again = t.closest?.('.rk-again');
        if (again) { const old = root.querySelector('.cd-quiz').parentElement, fresh = document.createElement('div'); fresh.innerHTML = links(slug, pages[slug].secs.find(s => s.body.includes('cd-quiz')).body); score = answered = 0; old.querySelector('.cd-quiz').replaceWith(fresh.querySelector('.cd-quiz')); old.querySelector('.cd-score').textContent = ''; old.querySelector('.cd-quiz button')?.focus({ preventScroll: true }); old.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
        const qo = t.closest?.('.cd-qo button');
        if (qo) {
          const q = qo.closest('.cd-q'); if (q.classList.contains('done')) return;
          const ok = qo.textContent === q.dataset.ok; q.classList.add('done', ok ? 'ok' : 'bad'); answered++; if (ok) score++;
          q.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.dataset.ok) b.classList.add('right'); }); if (!ok) qo.classList.add('wrong');
          q.querySelector('.cd-gap').textContent = q.dataset.ok; q.querySelector('.cd-qw').hidden = false;
          const total = root.querySelectorAll('.cd-q').length, sc = root.querySelector('.cd-score');
          sc.innerHTML = answered === total ? `Итог: ${score} из ${total} <button type="button" class="rk-again">Пройти ещё раз</button>` : `Верно: ${score} из ${answered}`;
        }
      });
    }
  };
  return { B, sec, rows, line, pick, pickGroups, ans, pairs, worlds, duo, chips, cards, formula, signs, steps, traps, quiz, key, tip, h3, page, html, init, reveal, sectionOf, pages, out, has: slug => Boolean(pages[slug]) };
})();
