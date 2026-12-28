'use strict';
/* Быстрый поиск ученика и темы везде, где учитель что-то назначает. */
const PK_LETTERS = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'iu',я:'ia' };
const PK_ICON = '<svg class="pk-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
// One spelling for both alphabets: «Валерия» finds Valerie, "dmitr" finds Дмитрий and Dmitriy.
function foldName(text) {
  return String(text || '').toLowerCase().replace(/[а-яё]/g, letter => PK_LETTERS[letter] ?? letter).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/sch/g, 'sh').replace(/th/g, 't').replace(/kh/g, 'h').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/x/g, 'ks').replace(/w/g, 'v').replace(/[yj]/g, 'i').replace(/c(?!h)/g, 'k').replace(/q/g, 'k')
    .replace(/[^a-z0-9]+/g, ' ').replace(/([a-z])\1+/g, '$1').trim();
}
// 0 — name starts with the query, 1 — a word does, 2 — inside the name, 3 — email; -1 — no match.
function studentMatch(student, query) {
  const raw = String(query || '').trim().toLowerCase(), wanted = foldName(query), name = foldName(student.name);
  if (!raw) return 0;
  if (wanted) {
    if (name.startsWith(wanted)) return 0;
    if ((' ' + name).includes(' ' + wanted)) return 1;
    if (name.includes(wanted)) return 2;
  }
  return raw.length > 1 && String(student.email || '').toLowerCase().includes(raw) ? 3 : -1;
}
function recentStudentsKey() { return 'noeon-recent-students:' + account.user?.id; }
function recentStudents() { try { const ids = JSON.parse(localStorage.getItem(recentStudentsKey()) || '[]'); return Array.isArray(ids) ? ids : []; } catch { return []; } }
function rememberStudents(ids) { try { localStorage.setItem(recentStudentsKey(), JSON.stringify([...new Set([...ids, ...recentStudents()])].slice(0, 3))); } catch {} }
function findStudents(students, query) {
  const recent = recentStudents(), rank = student => { const at = recent.indexOf(student.id); return at < 0 ? 99 : at; };
  return students.map(student => ({ student, score: studentMatch(student, query) })).filter(hit => hit.score >= 0)
    .sort((a, b) => a.score - b.score || rank(a.student) - rank(b.student) || a.student.name.localeCompare(b.student.name, 'ru'))
    .map(({ student }) => ({ ...student, recent: !String(query || '').trim() && recent.includes(student.id) }));
}
/* Поле «начните вводить имя» вместо длинного системного списка. Сам <select> остаётся источником значения. */
function enhanceStudentSelect(select, students, onPick = () => {}) {
  const field = document.createElement('div'), id = select.id + '-search', listId = select.id + '-list';
  field.className = 'pk';
  field.innerHTML = `<div class="pk-box">${PK_ICON}<input id="${id}" class="pk-input" type="text" role="combobox" aria-expanded="false" aria-controls="${listId}" aria-autocomplete="list" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Начните вводить имя"><button type="button" class="pk-clear" aria-label="Очистить выбор" hidden>×</button></div><ul class="pk-list" id="${listId}" role="listbox" aria-label="Ученики" hidden></ul>`;
  select.after(field); select.hidden = true;
  document.querySelector(`label[for="${select.id}"]`)?.setAttribute('for', id);
  const input = field.querySelector('input'), list = field.querySelector('ul'), clear = field.querySelector('.pk-clear');
  let hits = [], active = -1, typed = false;
  const chosen = () => students.find(student => student.id === select.value);
  const paint = () => { input.value = chosen()?.name || ''; clear.hidden = !select.value; field.classList.toggle('has-value', !!select.value); typed = false; };
  const mark = index => {
    active = index;
    [...list.querySelectorAll('[role=option]')].forEach((row, n) => { row.classList.toggle('is-active', n === index); if (n === index) { row.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', row.id); } });
    if (index < 0) input.removeAttribute('aria-activedescendant');
  };
  const open = () => {
    hits = findStudents(students, typed ? input.value : '');
    list.innerHTML = hits.map((student, n) => `<li role="option" id="${listId}-${n}" data-n="${n}" aria-selected="${student.id === select.value}"><span><strong>${escapeHtml(student.name)}</strong><small>${escapeHtml(student.email || '')}</small></span>${student.recent ? '<em>недавно</em>' : ''}</li>`).join('') || `<li class="pk-none">${students.length ? 'Никого не нашлось. Попробуйте другую часть имени.' : 'Активных учеников пока нет.'}</li>`;
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    mark(typed && input.value.trim() && hits.length ? 0 : -1);
  };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); mark(-1); };
  const pick = student => {
    select.value = student?.id || ''; paint(); close();
    select.dispatchEvent(new Event('change', { bubbles: true }));
    onPick(student || null);
  };
  input.addEventListener('focus', () => { input.select(); open(); });
  input.addEventListener('click', () => { if (list.hidden) open(); });
  input.addEventListener('input', () => { typed = true; open(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (list.hidden) open(); if (hits.length) mark(event.key === 'ArrowDown' ? Math.min(hits.length - 1, active + 1) : Math.max(0, active - 1)); }
    else if (event.key === 'Enter') { event.preventDefault(); if (!list.hidden && hits[active]) { pick(hits[active]); input.blur(); } }
    else if (event.key === 'Escape' && !list.hidden) { event.preventDefault(); close(); paint(); }
  });
  // Leaving the field without a choice brings the chosen name back: a half-typed name never looks selected.
  input.addEventListener('blur', () => { close(); paint(); });
  list.addEventListener('mousedown', event => event.preventDefault());
  list.addEventListener('click', event => { const row = event.target.closest('[data-n]'); if (row) { pick(hits[Number(row.dataset.n)]); input.blur(); } });
  clear.addEventListener('mousedown', event => event.preventDefault());
  clear.addEventListener('click', () => { pick(null); input.focus(); open(); });
  paint();
  return { focus: () => input.focus() };
}
function pickerSearchBox(placeholder) {
  const box = document.createElement('div'); box.className = 'pk pk-filter';
  box.innerHTML = `<div class="pk-box">${PK_ICON}<input class="pk-input" type="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(placeholder)}"></div><p class="pk-status" role="status"></p>`;
  const input = box.querySelector('input');
  // The search is not a form answer: it neither submits the form nor counts as a changed setting.
  for (const name of ['input', 'change']) input.addEventListener(name, event => event.stopPropagation());
  input.addEventListener('keydown', event => { if (event.key === 'Enter') event.preventDefault(); if (event.key === 'Escape' && input.value) { event.preventDefault(); input.value = ''; input.dispatchEvent(new Event('input')); } });
  return { box, input, status: box.querySelector('.pk-status') };
}
/* Поиск над списком учеников с галочками. Уже отмеченные остаются на виду. */
function mountStudentFilter(list, students) {
  if (!list || students.length < 5) return;
  const { box, input, status } = pickerSearchBox('Найти ученика'), byId = new Map(students.map(student => [student.id, student]));
  const labels = [...list.querySelectorAll('label')], boxOf = label => label.querySelector('input');
  const names = students.map(student => foldName(student.name));
  for (const label of labels) { // namesakes are told apart by email
    const student = byId.get(boxOf(label).value);
    if (student?.email && names.filter(name => name === foldName(student.name)).length > 1) label.title = student.email, label.insertAdjacentHTML('beforeend', `<small class="pk-email">${escapeHtml(student.email)}</small>`);
  }
  const update = () => {
    const query = input.value.trim(); let found = 0;
    for (const label of labels) { const hit = studentMatch(byId.get(boxOf(label).value) || { name: label.textContent }, query) >= 0; if (hit) found++; label.classList.toggle('pk-hide', !hit && !boxOf(label).checked); }
    const checked = labels.filter(label => boxOf(label).checked).length;
    status.textContent = [query ? (found ? `Найдено: ${found}` : 'Никого не нашлось') : '', checked ? `Выбрано: ${checked}` : ''].filter(Boolean).join(' · ');
  };
  input.addEventListener('input', update); list.addEventListener('change', update);
  list.before(box); update();
}
/* Поиск по подтемам внутри настроек задания (раздел или смешанная практика). */
function mountTopicFilter(fieldset) {
  const boxes = [...(fieldset?.querySelectorAll('input[name="tense"]') || [])];
  if (boxes.length < 8) return;
  const { box, input, status } = pickerSearchBox('Найти подтему');
  const only = document.createElement('button'); only.type = 'button'; only.className = 'button pk-only'; only.hidden = true; box.append(only);
  const groupOf = item => item.closest('[data-mix-section], .modal-targets details, .tense-group');
  const titleOf = group => group?.querySelector('.mix-section-head, summary, legend')?.textContent || '';
  const rows = boxes.map(item => { const label = item.closest('label'), text = label.textContent + ' ' + titleOf(groupOf(item)); return { item, label, group: groupOf(item), text: tsNorm(text) + ' ' + tsRu(text) }; });
  const opened = new Set(); let matched = [];
  const update = () => {
    const words = tsNorm(input.value).split(' ').filter(Boolean);
    matched = rows.filter(row => words.every(word => row.text.includes(word)));
    const visible = new Set(matched.map(row => row.group));
    for (const row of rows) row.label.classList.toggle('pk-hide', words.length > 0 && !matched.includes(row));
    for (const group of new Set(rows.map(row => row.group))) {
      if (!group) continue;
      group.classList.toggle('pk-hide', words.length > 0 && !visible.has(group));
      const details = group.matches('details') ? group : group.querySelector('details');
      if (!details) continue;
      if (words.length && visible.has(group) && !details.open) { details.open = true; opened.add(details); }
      else if (!words.length && opened.delete(details)) details.open = false;
    }
    only.hidden = !words.length || !matched.length;
    only.textContent = `Оставить только найденные (${matched.length})`;
    const checked = boxes.filter(item => item.checked).length;
    status.textContent = words.length ? (matched.length ? `Найдено: ${matched.length}` : 'Ничего не нашлось') : `Выбрано подтем: ${checked} из ${boxes.length}`;
  };
  only.addEventListener('click', () => {
    const keep = new Set(matched.map(row => row.item)), told = new Set();
    for (const row of rows) row.item.checked = keep.has(row.item);
    input.value = ''; update();
    for (const details of new Set(matched.map(row => row.group?.matches('details') ? row.group : row.group?.querySelector('details')))) if (details) details.open = true;
    // The mixed form keeps a tick per section, so every section hears about the change once.
    for (const row of rows) { const key = row.item.dataset.mixOf || 'all'; if (!told.has(key)) { told.add(key); row.item.dispatchEvent(new Event('change', { bubbles: true })); } }
  });
  input.addEventListener('input', update);
  fieldset.addEventListener('change', () => { if (!input.value) update(); });
  fieldset.addEventListener('click', () => setTimeout(() => { if (box.isConnected && !input.value) update(); }));
  (fieldset.querySelector('.tense-actions') || fieldset.firstElementChild).after(box);
  setTimeout(update);
}
/* «Назначить задание» с главной: сначала ученик, потом тема. */
async function renderAssignStart() {
  if (account.user?.role !== 'teacher') { location.hash = 'profile'; return; }
  syncRouteNav();
  const owner = account.user.id, route = location.hash;
  app.innerHTML = '<h1>Назначить задание</h1><p role="status">Загружаем учеников…</p>';
  const { students } = await accountRequest('teacher/students');
  if (account.user?.id !== owner || location.hash !== route) return;
  const pupils = students.filter(student => student.active !== false && student.active !== 0);
  document.title = 'Назначить задание — Grammar NOEON';
  app.innerHTML = `<div class="reading"><h1>Назначить задание</h1><p class="lead">Выберите ученика, потом тему.</p><div class="field"><label for="assign-student">Ученик</label><select id="assign-student"><option value=""></option>${pupils.map(student => `<option value="${escapeHtml(student.id)}">${escapeHtml(student.name)}</option>`).join('')}</select></div><div class="pk-quick" aria-label="Ученики">${findStudents(pupils, '').map(student => `<a class="button" href="#assign/${encodeURIComponent(student.id)}">${escapeHtml(student.name)}${pupils.filter(other => foldName(other.name) === foldName(student.name)).length > 1 ? ` <small class="pk-email">${escapeHtml(student.email || '')}</small>` : ''}</a>`).join('') || '<p>Активных учеников пока нет.</p>'}</div></div>`;
  enhanceStudentSelect(app.querySelector('#assign-student'), pupils, student => { if (student) location.hash = 'assign/' + encodeURIComponent(student.id); });
}
