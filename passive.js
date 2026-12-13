"use strict";
/* Правило Passive Voice: интерактивная страница поверх токенов .mv / .sv / .ig / .cd (как Conditionals).
   Источник положений — content/theory/07-passive.md (Cambridge, British Council) и Swan, Practical English Usage (OUP).
   Якоря pv-* сохраняются: на них ссылаются задания банка (rule_refs). Ответов банка здесь нет. */
const PR_ROW = (tag, cls, id, title, sub, exs, note = '') => `<details class="sv-row ${cls}"${id ? ` id="${id}"` : ''}><summary><span class="sv-v ${cls}">${tag}</span><span class="sv-rt">${title}<small>${sub}</small></span></summary><div class="sv-rb"><ul class="sv-exs">${exs.map(e => e.startsWith('✗') ? `<li class="sv-no"><s>${e.slice(2)}</s></li>` : `<li>${e}</li>`).join('')}</ul>${note ? `<p class="sv-rn">${note}</p>` : ''}</div></details>`;
const PR_SEC = (id, n, title, lead, body) => `<section class="mv-sec" id="${id}"><h2><span class="mv-num">${n}</span>${title}</h2>${lead ? `<p class="mv-lead">${lead}</p>` : ''}${body}</section>`;
const PR_FORMULA = (parts, note = '') => `<div class="cd-formula">${parts.map(([t, c]) => `<span class="cd-fp ${c || ''}">${t}</span>`).join('<i>+</i>')}</div>${note ? `<p class="cd-fnote">${note}</p>` : ''}`;
const PR_EX = (en, ru) => `<div class="cd-ex"><p>${en}</p><small>${ru}</small></div>`;
const PR_KEY = text => `<p class="cd-key">${text}</p>`;
const PR_SWITCH = (id, name, sides) => `<div class="ig-pair cd-sw pr-sw"${id ? ` id="${id}"` : ''}><div class="ig-ph"><b>${name}</b><div class="ig-pbs" role="group" aria-label="${name}">${sides.map((s, i) => `<button type="button" class="ig-pb cd-pb ${s.cls}${i ? '' : ' on'}" data-k="${i}" aria-pressed="${!i}">${s.btn}</button>`).join('')}</div></div>${sides.map((s, i) => `<div class="ig-pp cd-pp ${s.cls}" data-k="${i}"${i ? ' hidden' : ''}><p class="ig-sense">${s.sense}</p><p class="ig-sample">${s.en}</p><p class="ig-ru">${s.ru}</p>${s.form ? `<p class="ig-order">${s.form}</p>` : ''}</div>`).join('')}</div>`;

/* ---------- 0. Прожектор: одна ситуация, два взгляда ---------- */
const PR_SPOT = [
  ['[A mechanic] repaired the bike.', 'The bike [was repaired] (by a mechanic).', 'событие в прошлом'],
  ['[Someone] has stolen my phone!', 'My phone [has been stolen]!', 'кто — неизвестно'],
  ['[They] clean the rooms every morning.', 'The rooms [are cleaned] every morning.', 'кто — и так понятно'],
  ['[Workers] are building a new school near us.', 'A new school [is being built] near us.', 'процесс сейчас'],
  ['[People] speak English all over the world.', 'English [is spoken] all over the world.', '«люди вообще»'],
];
/* ---------- 2. Сцена форм: глаголы для конструктора ---------- */
const PR_VERBS = {
  write: ['the letter', 'the letters', 'written', 'wrote'],
  build: ['the bridge', 'the bridges', 'built', 'built'],
  send: ['the parcel', 'the parcels', 'sent', 'sent'],
  clean: ['the room', 'the rooms', 'cleaned', 'cleaned'],
  choose: ['the winner', 'the winners', 'chosen', 'chose'],
  steal: ['the car', 'the cars', 'stolen', 'stole'],
};
// [ключ, строка, столбец, название, вспомогательная цепочка (ед. / мн.), когда, пример, актив, перевод]
const PR_FORMS = [
  ['ps', 'Present', 'Simple', 'Present Simple', ['is', 'are'], 'факт, правило, регулярно', 'The rooms are cleaned every day.', 'They clean the rooms every day.', 'Номера убирают каждый день.'],
  ['pc', 'Present', 'Continuous', 'Present Continuous', ['is being', 'are being'], 'идёт сейчас, в эти дни', 'The rooms are being cleaned now.', 'They are cleaning the rooms now.', 'Номера сейчас убирают.'],
  ['pp', 'Present', 'Perfect', 'Present Perfect', ['has been', 'have been'], 'уже сделано, результат к «сейчас»', 'The rooms have just been cleaned.', 'They have just cleaned the rooms.', 'Номера только что убрали.'],
  ['ss', 'Past', 'Simple', 'Past Simple', ['was', 'were'], 'событие в прошлом', 'The rooms were cleaned yesterday.', 'They cleaned the rooms yesterday.', 'Номера убрали вчера.'],
  ['sc', 'Past', 'Continuous', 'Past Continuous', ['was being', 'were being'], 'шло в момент прошлого', 'The rooms were being cleaned when we arrived.', 'They were cleaning the rooms when we arrived.', 'Когда мы приехали, номера как раз убирали.'],
  ['sp', 'Past', 'Perfect', 'Past Perfect', ['had been', 'had been'], 'раньше другого прошлого', 'The rooms had been cleaned before the guests arrived.', 'They had cleaned the rooms before the guests arrived.', 'Номера убрали до приезда гостей.'],
  ['fs', 'Future', 'Simple', 'Future Simple', ['will be', 'will be'], 'будущее', 'The rooms will be cleaned tomorrow.', 'They will clean the rooms tomorrow.', 'Номера уберут завтра.'],
  ['fc', 'Future', 'Continuous', 'Future Continuous', ['will be being', 'will be being'], 'почти не используют', 'The rooms will be being cleaned all morning. (редко)', 'They will be cleaning the rooms all morning.', 'Всё утро будут убирать номера.'],
  ['fp', 'Future', 'Perfect', 'Future Perfect', ['will have been', 'will have been'], 'будет готово к моменту в будущем', 'The rooms will have been cleaned by noon.', 'They will have cleaned the rooms by noon.', 'К полудню номера будут убраны.'],
  ['gt', 'Ещё', 'going to', 'be going to', ['is going to be', 'are going to be'], 'план, решение', 'The rooms are going to be painted.', 'They are going to paint the rooms.', 'Номера собираются покрасить.'],
  ['md', 'Ещё', 'modal', 'Модальный', ['can be', 'can be'], 'can, must, should, might…', 'The rooms can be booked online.', 'You can book the rooms online.', 'Номера можно забронировать онлайн.'],
];
function prForm(key, verb, plural, mode) {
  const f = PR_FORMS.find(x => x[0] === key), v = PR_VERBS[verb] || PR_VERBS.write;
  const chain = f[4][plural ? 1 : 0].split(' '), first = chain.shift(), rest = chain.join(' ');
  const tail = (rest ? rest + ' ' : '') + v[2];
  if (mode === 1) return (first === 'can' ? 'cannot' : first + ' not') + ' ' + tail;
  if (mode === 2) return first[0].toUpperCase() + first.slice(1) + ' ' + (plural ? 'they' : 'it') + ' ' + tail + '?';
  return first + ' ' + tail;
}
/* ---------- 16. Ловушки ---------- */
const PR_TRAPS = [
  ['The accident was happened at night.', 'The accident <b>happened</b> at night.', 'У happen нет дополнения — нет и пассива. Так же arrive, die, appear.'],
  ['The house was build in 1990.', 'The house was <b>built</b> in 1990.', 'После be нужна третья форма: built, written, chosen.'],
  ['This song was wrote in 1975.', 'This song was <b>written</b> in 1975.', 'wrote — вторая форма, а нужна третья.'],
  ['Your order has sent.', 'Your order <b>has been sent</b>.', 'Без been получился актив «заказ отправил».'],
  ['The bridge is building now.', 'The bridge <b>is being built</b> now.', 'Мост не строит сам себя: is being + V3.'],
  ['Did the car be repaired?', '<b>Was</b> the car repaired?', 'В be-пассиве do не нужен.'],
  ['I was explained the rule.', 'The rule <b>was explained to me</b>.', 'explain sth to sb: подлежащее — «что».'],
  ['It was said me to wait.', 'I <b>was told</b> to wait.', '«Мне сказали…» → I was told.'],
  ['We were made wait.', 'We were made <b>to wait</b>.', 'В пассиве после made появляется to.'],
  ['He was let to go home.', 'He was <b>allowed to</b> go home.', 'let в пассиве не употребляют, нужен allowed to.'],
  ['The pizza has been paid.', 'The pizza has been paid <b>for</b>.', 'pay for: предлог остаётся.'],
  ['It was made by I.', 'It was made by <b>me</b>.', 'После by — me, him, her, us, them.'],
  ['I am born in 1999.', 'I <b>was born</b> in 1999.', 'О своём рождении — was born.'],
  ['The test is consisted of three parts.', 'The test <b>consists</b> of three parts.', 'consist of — только актив.'],
  ['She is wanted to lead the team.', 'They <b>want her to</b> lead the team.', 'want sb to do в пассив не переходит.'],
  ['I cut my hair at the hairdresser’s.', 'I <b>had my hair cut</b> at the hairdresser’s.', 'Сделали для меня — have something done.'],
];
/* ---------- 17. Проверка ---------- */
const PR_QUIZ = [
  ['Breakfast ___ from 7 to 10 every morning.', ['is served', 'serves', 'is serving'], 'Регулярно, и завтрак никто не «подаёт сам» — Present Simple Passive.', 'pv-table'],
  ['Sorry, your room ___ at the moment.', ['is being cleaned', 'is cleaned', 'is cleaning'], 'Идёт сейчас — is being + V3.', 'pv-table'],
  ['This bridge ___ in 1932.', ['was built', 'was build', 'has been built'], 'Год в прошлом — Past Simple, built — третья форма.', 'pv-aspect'],
  ['Good news: the money has already ___.', ['been paid', 'paid', 'be paid'], 'Деньги не платят сами — has been + V3; already стоит после has.', 'pv-questions'],
  ['Who was this song written ___?', ['by', 'from', 'with'], 'Спрашиваем об исполнителе: Who … by?', 'pv-questions'],
  ['All phones ___ be switched off during the exam.', ['must', 'must to', 'are must'], 'modal + be + V3, без to.', 'pv-modals'],
  ['We were made ___ outside for an hour.', ['to wait', 'wait', 'waiting'], 'После пассивного made нужно to: be made to do.', 'pv-patterns'],
  ['The thief is believed ___ the country last week.', ['to have left', 'to leave', 'to be left'], 'Уехал раньше, чем «считают» — to have + V3, актив: уехал сам.', 'pv-reporting'],
  ['I need to ___ my eyes tested.', ['have', 'be', 'do'], 'Проверят для меня — have something done.', 'pv-causative'],
  ['The new rules ___ to all the students.', ['were explained', 'were explained them', 'explained'], 'explain sth to sb: «кому» только с to — were explained to.', 'pv-objects'],
  ['My grandmother ___ in a small village.', ['was born', 'is born', 'born'], 'О рождении конкретного человека — was born.', 'pv-boundaries'],
  ['Здесь говорят по-английски. — English ___ here.', ['is spoken', 'speaks', 'is speaking'], '«Говорят» без «кто» → подлежащее English + is spoken.', 'pv-russian'],
];

function prSections() {
  const focus = PR_SEC('pv-focus', 0, 'Прожектор: зачем нужен пассив', 'Одна и та же ситуация, но прожектор светит на разных участников. Active — на того, кто действует. Passive — на того, с кем это сделали.', `
    <div class="cd-worlds pr-stage"><div class="cd-world cd-g"><p class="cd-wt">🎬 Active — в луче исполнитель</p><p>Начинаем с того, кто действует.</p><div class="cd-ex"><p><b>A mechanic</b> repaired the bike.</p><small>Механик починил велосипед.</small></div></div>
    <div class="cd-world cd-r"><p class="cd-wt">🔦 Passive — в луче объект</p><p>Начинаем с того, с кем это сделали. Исполнитель уходит за кулисы (by…) или исчезает.</p><div class="cd-ex"><p><b>The bike</b> was repaired.</p><small>Велосипед починили.</small></div></div></div>
    ${PR_KEY('Событие то же самое, меняется только то, <b>о чём</b> мы говорим. Дополнение актива (<i>the bike</i>) становится подлежащим пассива. Пассив можно выбрать сразу, не переделывая актив.')}
    <h3 class="cd-h3">Переставьте прожектор</h3><p class="cd-sub">Нажмите кнопку: луч уйдёт с исполнителя на объект.</p>
    <ol class="cd-reflect pr-spot">${PR_SPOT.map(([a, p, t]) => `<li><span class="cd-rt">${t}</span><p class="cd-rr">${a.replace(/\[([^\]]+)\]/g, '<mark>$1</mark>')}</p><p class="cd-ru" hidden>${p.replace(/\[([^\]]+)\]/g, '<mark>$1</mark>')}</p><button type="button" class="cd-rb pr-rb" aria-pressed="false">🔦 Переставить</button></li>`).join('')}</ol>
    <h3 class="cd-h3">Когда пассив помогает</h3>
    <div class="sv-rows">
      ${PR_ROW('кто?', 'cd-r', '', 'Неизвестно, кто сделал', 'My bike was stolen.', ['My bike <b>was stolen</b> last night. — У меня ночью украли велосипед.', 'This house <b>was built</b> in 1890. — Дом построили в 1890 году.'])}
      ${PR_ROW('ясно', 'cd-r', '', 'И так понятно кто', 'полиция, врач, учитель', ['He <b>was arrested</b> at the airport. — Его арестовали в аэропорту.', 'Your ticket <b>will be checked</b> at the door. — Билет проверят на входе.'])}
      ${PR_ROW('тема', 'cd-r', '', 'Продолжаем говорить о предмете', 'тема уже названа', ['This is my grandma’s ring. It <b>was made</b> in Italy. — Это бабушкино кольцо. Его сделали в Италии.', 'The museum is huge. It <b>is visited</b> by millions every year.'], 'Пассив помогает держать в начале предложения то, о чём уже идёт речь, а новое ставить в конец.')}
      ${PR_ROW('процесс', 'cd-r', '', 'Процедуры, инструкции, рецепты', 'важно, что делают', ['First, the vegetables <b>are washed</b> and cut. — Сначала овощи моют и режут.', 'Each sample <b>was weighed</b> twice. — Каждый образец взвесили дважды.'])}
      ${PR_ROW('новости', 'cd-r', '', 'Новости, объявления, правила', 'нейтральный тон', ['The road <b>will be closed</b> until Monday.', 'Smoking <b>is not allowed</b> here.'])}
      ${PR_ROW('мягко', 'cd-r', '', 'Не называть виновного', 'вежливо, без обвинений', ['A mistake <b>was made</b> with your order. — С вашим заказом произошла ошибка.'], 'Сравните: <i>We made a mistake</i> — честно признаём, кто ошибся.')}
      ${PR_ROW('by', 'cd-g', '', 'Главная новость — исполнитель', 'by + кто в конце', ['This song <b>was written by my brother</b>! — Эту песню написал мой брат!'], 'Новое и важное в английском обычно стоит в конце предложения.')}
    </div>
    <div class="pr-flow" id="pv-flow"><p class="pr-flow-h">🧭 Как решить за 4 шага</p><ol>
      <li><b>О ком говорим?</b> Начинаем с исполнителя → active. С того, с кем это сделали → passive.</li>
      <li><b>Есть ли у глагола дополнение?</b> Нет (happen, arrive) → пассива не бывает.</li>
      <li><b>Когда и как?</b> Факт, процесс, результат, раньше другого события → выбираем время для <b>be</b>.</li>
      <li><b>Нужен ли by?</b> Только если исполнитель — важная информация.</li></ol></div>
    ${PR_KEY('Пассив не «правильнее» и не «научнее» актива. Если важно, <b>кто</b> сделал, говорите активом: <i>Sorry, I broke your cup.</i>')}`);

  const verbChips = ['written', 'taken', 'given', 'chosen', 'stolen', 'broken', 'eaten', 'seen', 'known', 'done', 'built', 'sent', 'made', 'sold', 'told', 'paid', 'found', 'bought', 'caught', 'brought', 'kept', 'left', 'held', 'shown', 'spoken', 'woken', 'forgotten', 'hidden', 'drawn', 'thrown'];
  const building = PR_SEC('pv-building', 1, 'Be + V3: как устроена форма', 'Формула всего одна. Меняется только be, а V3 остаётся.', `
    ${PR_FORMULA([['подлежащее', 'cd-r'], ['be в нужном времени', 'cd-g'], ['V3', 'cd-u']], 'V3 — третья форма глагола (past participle): cleaned, written, built.')}
    ${PR_SWITCH('', 'be согласуется с подлежащим', [
      { btn: 'один', cls: 'cd-r', sense: 'Одна посылка → is / was / has', en: 'The parcel <b>is</b> delivered every Monday.', ru: 'Посылку доставляют каждый понедельник.' },
      { btn: 'много', cls: 'cd-u', sense: 'Много посылок → are / were / have', en: 'The parcels <b>are</b> delivered every Monday.', ru: 'Посылки доставляют каждый понедельник.' },
      { btn: 'I', cls: 'cd-g', sense: 'С I — am', en: 'I <b>am</b> often asked this question.', ru: 'Меня часто спрашивают об этом.' }])}
    <h3 class="cd-h3">Три формы be, которые путают</h3>
    <div class="pr-bbb"><div class="pr-b"><b>be</b><span>после модального или to</span><i>must <u>be</u> checked</i></div><div class="pr-b"><b>being</b><span>процесс (Continuous)</span><i>is <u>being</u> checked</i></div><div class="pr-b"><b>been</b><span>после have (Perfect)</span><i>has <u>been</u> checked</i></div></div>
    ${PR_KEY('Удобный приём: возьмите активную форму и замените смысловой глагол на <b>be</b> той же формы + V3. <i>is checking → is <b>being</b> checked</i>; <i>has checked → has <b>been</b> checked</i>; <i>will check → will <b>be</b> checked</i>.')}
    <h3 class="cd-h3">Неправильные V3, которые нужны чаще всего</h3><p class="cd-sub">После be — только третья форма: was <b>written</b>, а не <s>was wrote</s>.</p>
    <div class="mv-chips pr-v3">${verbChips.map(v => `<span class="mv-chip">${v}</span>`).join('')}</div>`);

  const mode = ['＋ утверждение', '− отрицание', '? вопрос'];
  const grid = ['Present', 'Past', 'Future'].map(row => `<div class="pr-gr"><span class="pr-gh">${row}</span>${PR_FORMS.filter(f => f[1] === row).map(f => `<button type="button" class="pr-cell${f[0] === 'fc' ? ' pr-rare' : ''}" data-form="${f[0]}" aria-pressed="${f[0] === 'ps'}"><small>${f[2]}</small><b>${prForm(f[0], 'write', false, 0)}</b></button>`).join('')}</div>`).join('');
  const extra = `<div class="pr-gr pr-gx"><span class="pr-gh">Ещё</span>${PR_FORMS.filter(f => f[1] === 'Ещё').map(f => `<button type="button" class="pr-cell" data-form="${f[0]}" aria-pressed="false"><small>${f[2]}</small><b>${prForm(f[0], 'write', false, 0)}</b></button>`).join('')}</div>`;
  const table = PR_SEC('pv-table', 2, 'Сцена форм: все времена', 'Выберите глагол и число, переключите утверждение, отрицание или вопрос. Нажмите на клетку, чтобы увидеть пример и активный «двойник».', `
    <div class="pr-forms" data-verb="write" data-plural="0" data-mode="0">
      <div class="pr-ctl"><div class="pr-verbs" role="group" aria-label="Глагол">${Object.keys(PR_VERBS).map((v, i) => `<button type="button" class="cd-ax${i ? '' : ' on'}" data-verb="${v}" aria-pressed="${!i}">${v}</button>`).join('')}</div>
        <div class="pr-row2"><div class="pr-num" role="group" aria-label="Число"><button type="button" class="cd-ax on" data-plural="0" aria-pressed="true">it</button><button type="button" class="cd-ax" data-plural="1" aria-pressed="false">they</button></div>
        <div class="pr-mode" role="group" aria-label="Тип предложения">${mode.map((m, i) => `<button type="button" class="cd-ax${i ? '' : ' on'}" data-mode="${i}" aria-pressed="${!i}">${m}</button>`).join('')}</div></div></div>
      <div class="pr-grid" role="group" aria-label="Формы пассива"><div class="pr-gr pr-gt"><span></span><span>Simple<small>факт</small></span><span>Continuous<small>процесс</small></span><span>Perfect<small>раньше точки</small></span></div>${grid}${extra}</div>
      <div class="pr-out" aria-live="polite"></div>
    </div>`);

  const aspect = PR_SEC('pv-aspect', 3, 'Как выбрать время', 'Время в пассиве выбирается так же, как в активе: по смыслу, а не по одному слову-подсказке.', `<div class="sv-rows">
    ${PR_ROW('факт', 'cd-r', '', 'Факт или процесс', 'are cleaned ↔ are being cleaned', ['The instruments <b>are cleaned</b> after every lesson. — Так заведено.', 'The instruments <b>are being cleaned</b>; please wait outside. — Работа идёт.', 'At noon the instruments <b>were still being cleaned</b>. — Смотрим внутрь процесса в прошлом.'], 'Слова now или yesterday помогают, но решает смысл: привычка, процесс или событие целиком.')}
    ${PR_ROW('итог', 'cd-u', '', 'Present Perfect или Past Simple', 'has been tested ↔ was tested', ['The system <b>has been tested</b> three times since January. — Период ещё длится.', 'The system <b>was tested</b> three times in January. — Январь закончился.', '✗ The system has been tested yesterday.'], 'С yesterday, last week, in 2022 и вопросом When…? — Past Simple.')}
    ${PR_ROW('раньше', 'cd-u', '', 'Past Perfect: раньше другого прошлого', 'had been packed', ['When the curator arrived, the paintings <b>had already been packed</b>.'], 'Если порядок и так ясен (after, before), подходит и Past Simple.')}
    ${PR_ROW('к сроку', 'cd-g', '', 'Будущее и срок', 'will be repaired ↔ will have been repaired', ['The lift <b>will be repaired</b> on Tuesday. — Сообщаем о ремонте.', 'By the time the office reopens, the lift <b>will have been repaired</b>. — Взгляд назад из будущей точки.'], 'С by + срок возможны обе формы; Future Perfect сильнее подчёркивает «уже будет готово».')}
    ${PR_ROW('план', 'cd-g', '', 'be going to be + V3', 'is going to be moved', ['The noticeboard <b>is going to be moved</b> next week. — Решено, план.'], 'Согласуется первое be: is going to be / are going to be.')}
    ${PR_ROW('редко', 'cd-m', '', 'Future Continuous и Perfect Continuous', 'will be being · has been being', ['They <b>will be cleaning</b> the rooms all morning. — Вместо will be being cleaned.', 'The road <b>has been under repair</b> for months. — Вместо has been being repaired.'], 'Такие цепочки грамматически возможны, но их обычно избегают: говорят активом или перестраивают фразу.')}
  </div>`);

  const questions = PR_SEC('pv-questions', 4, 'Вопросы, отрицания и наречия', 'Первый вспомогательный глагол — главный: он идёт вперёд в вопросе, после него ставится not и наречие.', `
    ${PR_FORMULA([['Has', 'cd-g'], ['the parcel', 'cd-r'], ['been delivered?', 'cd-u']], 'Вперёд выходит только первый вспомогательный, а не вся цепочка.')}
    <div class="sv-rows">
      ${PR_ROW('да/нет', 'cd-r', '', 'Общий вопрос', 'Was / Has / Will + подлежащее + …', ['<b>Was</b> the parcel delivered? — Посылку доставили?', '<b>Has</b> the room been cleaned?', '<b>Will</b> we be told the results?', '✗ Has been the parcel delivered?'])}
      ${PR_ROW('без do', 'cd-r', '', 'В be-пассиве do не нужен', 'Was it…? а не Did it be…?', ['<b>Was</b> the car repaired?', '✗ Did the car be repaired?'], 'do появляется только в get-пассиве и have something done: <i>Did anyone get hurt? Did you have the lock replaced?</i>')}
      ${PR_ROW('wh-', 'cd-u', '', 'Вопрос с вопросительным словом', 'When / Where / How + be + подлежащее + V3', ['<b>When was</b> this bridge built?', '<b>How is</b> this word pronounced?', '<b>Where were</b> these photos taken?'])}
      ${PR_ROW('кто?', 'cd-u', '', 'Вопрос к подлежащему', 'Who / What + was + V3', ['<b>Who was invited</b> to the party? — Кого пригласили?', '<b>What was stolen</b>? — Что украли?'], 'Вопросительное слово само — подлежащее, поэтому порядок прямой.')}
      ${PR_ROW('by', 'cd-g', '', 'Вопрос об исполнителе', 'Who … by?', ['<b>Who</b> was this book written <b>by</b>? — Кем написана эта книга?', '<b>By whom</b> was the agreement signed? — официально'], 'Проще спросить активом: <i>Who wrote this book?</i>')}
      ${PR_ROW('not', 'cd-m', '', 'Отрицание', 'not — после первого вспомогательного', ['The parcel <b>has not been</b> delivered.', 'The rooms <b>aren’t</b> cleaned on Sundays.', 'This box <b>mustn’t be</b> opened.'])}
      ${PR_ROW('наречия', 'cd-m', '', 'Already, still, never, just', 'после первого вспомогательного', ['The tickets have <b>already</b> been sold.', 'The road is <b>still</b> being repaired.', 'It has <b>never</b> been done before.', 'The results haven’t been published <b>yet</b>.'], 'yet — обычно в конце.')}
      ${PR_ROW('ответ', 'cd-r', '', 'Короткие ответы', 'повторяем первый вспомогательный', ['— Was the car fixed? — Yes, it <b>was</b>.', '— Have the guests been told? — No, they <b>haven’t</b>.'])}
    </div>`);

  const modals = PR_SEC('pv-modals', 5, 'Модальные и going to', 'Модальный глагол несёт свой смысл (можно, нужно, наверное), а пассив показывает, с кем это делают.', `
    <div class="pr-two"><div>${PR_FORMULA([['modal', 'cd-g'], ['be', 'cd-r'], ['V3', 'cd-u']])}${PR_EX('The tickets <b>can be bought</b> online.', 'Билеты можно купить онлайн.')}</div>
    <div>${PR_FORMULA([['modal', 'cd-g'], ['have been', 'cd-r'], ['V3', 'cd-u']])}${PR_EX('The window <b>must have been left</b> open.', 'Должно быть, окно оставили открытым.')}</div></div>
    <div class="sv-rows">
      ${PR_ROW('can', 'cd-r', '', 'can / could be done', 'можно, возможно', ['This sofa <b>can be turned</b> into a bed.', 'The lid <b>can be removed</b> without tools.'])}
      ${PR_ROW('must', 'cd-r', '', 'must be done', 'нужно, правило', ['All forms <b>must be signed</b>.', 'Helmets <b>must be worn</b> at all times.'])}
      ${PR_ROW('should', 'cd-r', '', 'should be done', 'следует, рекомендуется', ['The plants <b>should be watered</b> twice a week.'])}
      ${PR_ROW('нельзя', 'cd-m', '', 'must not ≠ doesn’t have to', 'запрет ≠ «не обязательно»', ['This box <b>must not be opened</b>. — Открывать нельзя.', 'The form <b>doesn’t have to be printed</b>. — Распечатывать не обязательно.'])}
      ${PR_ROW('had to', 'cd-r', '', 'have to / had to be done', 'нужно; в прошлом — had to', ['The car <b>had to be towed</b> away. — Машину пришлось эвакуировать.'], 'О прошлой необходимости — had to be done, а не must have been done.')}
      ${PR_ROW('might', 'cd-r', '', 'may / might be done', 'возможно, может быть', ['The game <b>might be cancelled</b> because of the rain.'])}
      ${PR_ROW('should have', 'cd-u', '', 'should have been done', 'надо было (а не сделали)', ['The letter <b>should have been sent</b> last week.'])}
      ${PR_ROW('must have', 'cd-u', '', 'must have been done', 'наверняка (вывод о прошлом)', ['My bag is gone! It <b>must have been stolen</b>.'])}
      ${PR_ROW('can’t have', 'cd-u', '', 'can’t have been done', 'не может быть, чтобы', ['The email <b>can’t have been sent</b> — it’s still in my drafts.'])}
      ${PR_ROW('going to', 'cd-g', '', 'be going to be done', 'план, решение', ['The old cinema <b>is going to be turned</b> into a gym.'], 'Между going to и V3 обязательно be.')}
      ${PR_ROW('need', 'cd-g', '', 'need to be done', 'нужно сделать', ['The windows <b>need to be cleaned</b>. = The windows need cleaning.'], 'После модального — be без to: <s>must to be</s>, <s>can to be</s>.')}
    </div>`);

  const agent = PR_SEC('pv-agent', 6, 'By, with или никого', 'Чаще всего исполнителя в пассиве нет. Когда он нужен — by. Инструмент — with.', `<div class="sv-rows">
    ${PR_ROW('by', 'cd-g', '', 'by + исполнитель', 'кто или что сделало', ['The cake was made <b>by my sister</b>.', 'The roof was damaged <b>by the storm</b>.', 'He was woken up <b>by the noise</b>.'], 'Исполнителем может быть и вещь, и явление природы.')}
    ${PR_ROW('with', 'cd-u', '', 'with + инструмент', 'чем сделали', ['The door was opened <b>with a key</b>.', 'The bread was cut <b>with a big knife</b>.'], 'Правило «by — человек, with — предмет» неверно: <i>damaged by the storm</i>, но <i>cut with a knife</i>.')}
    ${PR_ROW('—', 'cd-r', '', 'Без исполнителя', 'чаще всего', ['English <b>is spoken</b> here.', 'The windows <b>are cleaned</b> every week.', '✗ My wallet was stolen by someone.'], 'by someone, by people, by them почти ничего не сообщают — их не пишут.')}
    ${PR_ROW('me', 'cd-g', '', 'by me, by her, by them', 'после by — объектная форма', ['This photo was taken <b>by her</b>.', '✗ It was made by I.'])}
    ${PR_ROW('слово', 'cd-m', '', 'Предлог задаёт само слово', 'filled with · made of · known for', ['The glass was filled <b>with</b> water.', 'The table is made <b>of</b> wood.', 'This café is known <b>for</b> its cakes. — known as / to: под именем / кому.'], 'Здесь with и of — не «исполнитель», а требование самого слова.')}
    ${PR_ROW('выбор', 'cd-g', '', 'Сравниваем исполнителей', 'by нужен', ['The first mural was painted <b>by the students</b>; the second — <b>by their teacher</b>.'])}
  </div>`);

  const objects = PR_SEC('pv-objects', 7, 'Два дополнения, «кем» и «каким»', 'У give, send, show, offer, tell два дополнения — и два возможных пассива.', `
    ${PR_EX('The organiser sent <b>Nina</b> <b>a timetable</b>.', 'Организатор отправил Нине расписание.')}
    ${PR_SWITCH('', 'Кто в луче?', [
      { btn: 'получатель', cls: 'cd-r', sense: 'Говорим о Нине — она подлежащее', en: '<b>Nina</b> was sent a timetable.', ru: 'Нине отправили расписание.', form: 'Так говорят чаще: I was given…, She was offered…' },
      { btn: 'предмет', cls: 'cd-u', sense: 'Говорим о расписании — кому: to', en: '<b>A timetable</b> was sent <b>to</b> Nina.', ru: 'Расписание отправили Нине.' }])}
    <div class="sv-rows">
      ${PR_ROW('to me', 'cd-m', '', 'explain, describe, suggest, say', 'только «что» + to кому', ['The rules <b>were explained to us</b>.', '✗ We were explained the rules.', 'The plan was described <b>to</b> the team.'], 'У этих глаголов нет модели explain sb sth, поэтому и пассива с человеком в начале нет.')}
      <div id="pv-complement"></div>
      ${PR_ROW('кем', 'cd-g', '', 'elect, make, name, call + кем/каким', 'be + V3 + сразу дополнение', ['She <b>was elected</b> class president.', 'The baby <b>was named</b> Leo.', 'The room <b>was painted</b> green.'])}
      ${PR_ROW('as', 'cd-g', '', 'regard, see, describe + as', 'be + V3 + as', ['He <b>is seen as</b> the best player of his time.', 'She <b>is regarded as</b> an expert.'])}
    </div>`);

  const phrasal = PR_SEC('pv-phrasal', 8, 'Глагол + предлог и фразовые глаголы', 'Предлог или частица остаются на месте — сразу после V3, даже в конце предложения.', `
    ${PR_FORMULA([['be', 'cd-g'], ['V3', 'cd-u'], ['предлог', 'cd-r']])}
    <div class="sv-rows">
      ${PR_ROW('after', 'cd-r', '', 'look after, pay for, laugh at', 'предлог не теряем', ['The kids <b>were looked after</b> by their grandma.', 'Has the pizza <b>been paid for</b>?', 'Nobody likes <b>being laughed at</b>.', '✗ The pizza has been paid.'])}
      ${PR_ROW('to', 'cd-r', '', 'speak to, listen to, sleep in', 'предлог — в конце', ['She hates <b>being spoken to</b> like a child.', 'This bed <b>has not been slept in</b>.', 'Everyone wants <b>to be listened to</b>.'])}
      ${PR_ROW('off', 'cd-u', '', 'Фразовые глаголы', 'call off, put off, turn down', ['The match <b>was called off</b>.', 'The meeting <b>has been put off</b> until Friday.', 'Her offer <b>was turned down</b>.'])}
      ${PR_ROW('нет', 'cd-m', '', 'Не у всех сочетаний есть пассив', 'agree with, walk into', ['She agreed with me. — без пассива', 'We walked into the room. — без пассива'], 'Проверяйте, употребляется ли так всё сочетание.')}
    </div>
    ${PR_KEY('По-русски предлог стоит перед словом: <i>о нём заботятся</i>. По-английски он остаётся после глагола: <i>he <b>is looked after</b></i>.')}`);

  const get = PR_SEC('pv-get', 9, 'Get-passive: разговорный пассив', 'get + V3 вместо be + V3: о событии, которое случилось с кем-то, часто неожиданно.', `
    ${PR_FORMULA([['get', 'cd-g'], ['V3', 'cd-u']], 'Время показывает get: gets, got, is getting, has got, will get.')}
    <div class="sv-rows">
      ${PR_ROW('случилось', 'cd-r', '', 'Неприятности и неожиданности', 'got stolen · got hurt', ['My bike <b>got stolen</b>. — У меня угнали велосипед.', 'My sleeve <b>got caught</b> in the door.'])}
      ${PR_ROW('успех', 'cd-r', '', 'И хорошие события', 'got promoted · got chosen', ['Leah <b>got promoted</b> last month.', 'Our team <b>got chosen</b> for the final.'])}
      ${PR_ROW('do', 'cd-u', '', 'Вопрос и отрицание — с do', 'Did … get …?', ['<b>Did</b> anyone <b>get hurt</b>?', 'Nobody got hurt. The parcel <b>didn’t get</b> damaged.'], 'Сравните с be: <i>Was anyone hurt?</i>')}
      ${PR_ROW('устойч.', 'cd-g', '', 'get married, lost, dressed', 'get = стать каким', ['They <b>got married</b> in June.', 'We <b>got lost</b> in the old town.', 'Hurry up and <b>get dressed</b>!'])}
    </div>
    ${PR_KEY('В нейтральной и официальной речи — be: <i>The parcel was damaged.</i> Get звучит разговорно и не заменяет be везде: <i>The answer is known</i>, а не <s>gets known</s>.')}`);

  const causative = PR_SEC('pv-causative', 10, 'Have / get something done', 'Сделали для меня (обычно за плату) — или со мной случилось.', `
    ${PR_FORMULA([['have', 'cd-g'], ['что', 'cd-r'], ['V3', 'cd-u']], 'Время показывает have: have, had, am having, have had, will have.')}
    ${PR_SWITCH('', 'Кто подстриг?', [
      { btn: 'сам', cls: 'cd-g', sense: 'Я сделал это сам', en: 'I <b>cut</b> my hair.', ru: 'Я сам подстригся.' },
      { btn: 'мастер', cls: 'cd-r', sense: 'Сделали для меня', en: 'I <b>had my hair cut</b>.', ru: 'Я подстригся (в парикмахерской).' },
      { btn: 'пассив', cls: 'cd-u', sense: 'Говорим о волосах', en: 'My hair <b>was cut</b> very short.', ru: 'Волосы подстригли очень коротко.' }])}
    <div class="sv-rows">
      ${PR_ROW('услуга', 'cd-r', '', 'have something done', 'заказали, сделали для нас', ['We <b>are having the kitchen painted</b>.', 'I need to <b>have my car repaired</b>.', 'Did you <b>have the lock replaced</b>?'])}
      ${PR_ROW('get', 'cd-r', '', 'get something done', 'то же, разговорно', ['I’ll <b>get the window fixed</b> tomorrow.', 'You should <b>get your eyes tested</b>.'])}
      ${PR_ROW('беда', 'cd-m', '', 'Неприятность, которую не заказывали', 'had sth stolen', ['He <b>had his wallet stolen</b> on the bus. — У него украли кошелёк.', 'She <b>had her flight cancelled</b>.'])}
      ${PR_ROW('порядок', 'cd-u', '', 'Порядок слов меняет смысл', 'had it painted ≠ had painted it', ['I <b>had it painted</b>. — Мне покрасили.', 'I <b>had painted</b> it. — Я (сам) покрасил раньше (Past Perfect).'])}
    </div>`);

  const nonfinite = PR_SEC('pv-nonfinite', 11, 'Инфинитив и -ing в пассиве', 'Когда после глагола или предлога нужна неличная форма, а действие направлено на подлежащее.', `
    <div class="pr-bbb pr-nf"><div class="pr-b"><b>to be done</b><span>сейчас / потом</span><i>I want <u>to be invited</u>.</i></div><div class="pr-b"><b>to have been done</b><span>раньше</span><i>It seems <u>to have been opened</u>.</i></div><div class="pr-b"><b>being done</b><span>после like, avoid, предлогов</span><i>I hate <u>being interrupted</u>.</i></div><div class="pr-b"><b>having been done</b><span>сначала это, потом…</span><i><u>Having been warned</u>, we left.</i></div></div>
    <div class="sv-rows">
      ${PR_ROW('to be', 'cd-r', '', 'want, hope, expect + to be done', 'чтобы со мной это сделали', ['I want <b>to be invited</b>. — Я хочу, чтобы меня пригласили.', 'She hopes <b>to be chosen</b> for the team.', 'This plant needs <b>to be watered</b> every day.'])}
      ${PR_ROW('to be', 'cd-r', '', 'Что-то, что надо сделать', 'noun + to be done', ['There are still three rooms <b>to be painted</b>.', 'This is the first bridge <b>to be built</b> here.'])}
      ${PR_ROW('to have', 'cd-u', '', 'seem, appear, be lucky + to have been done', 'раньше', ['The parcel seems <b>to have been opened</b>.', 'She was lucky <b>to have been chosen</b>.'])}
      ${PR_ROW('-ing', 'cd-g', '', 'like, hate, avoid, remember + being done', 'после глаголов на -ing', ['I hate <b>being told</b> what to do.', 'She avoided <b>being seen</b> by the reporters.', 'Kids love <b>being read</b> to.'])}
      ${PR_ROW('предлог', 'cd-g', '', 'Предлог + being done', 'after, before, without, instead of', ['He left <b>without being seen</b>.', '<b>After being checked</b>, the bags were put on the plane.'], 'После предлога — только -ing.')}
      ${PR_ROW('having', 'cd-u', '', 'Having been done, …', 'сначала с подлежащим это сделали', ['<b>Having been warned</b> about the delay, we took another road.'], 'Подразумеваемое лицо = подлежащее главной части: предупредили нас — и мы поехали.')}
      ${PR_ROW('V3', 'cd-m', '', 'V3 вместо «который был…»', 'noun + V3', ['The car <b>parked</b> outside is mine. = The car which is parked outside…', 'Most of the food <b>sold</b> here is local.'])}
    </div>`);

  const reporting = PR_SEC('pv-reporting', 12, 'It is said… / is believed to…', 'Передаём мнение или слухи, не называя источник. Типично для новостей.', `
    <div class="pr-two"><div>${PR_FORMULA([['It', 'cd-g'], ['is said', 'cd-r'], ['that + предложение', 'cd-u']])}${PR_EX('<b>It is said that</b> the castle is haunted.', 'Говорят, что в замке водятся привидения.')}</div>
    <div>${PR_FORMULA([['Подлежащее', 'cd-g'], ['is said', 'cd-r'], ['to do', 'cd-u']])}${PR_EX('The castle <b>is said to be</b> haunted.', 'Говорят, что в замке водятся привидения.')}</div></div>
    ${PR_SWITCH('', 'Какой инфинитив? Зависит от времени события', [
      { btn: 'to do', cls: 'cd-r', sense: 'Состояние, факт — одновременно с мнением', en: 'The artist is believed <b>to live</b> abroad.', ru: 'Считается, что художник живёт за границей.' },
      { btn: 'to be doing', cls: 'cd-g', sense: 'Процесс прямо сейчас', en: 'The artist is believed <b>to be working</b> on a new picture.', ru: 'Считается, что художник работает над новой картиной.' },
      { btn: 'to have done', cls: 'cd-u', sense: 'Раньше, и сделал сам (актив)', en: 'The artist is believed <b>to have left</b> the country.', ru: 'Считается, что художник уехал из страны.' },
      { btn: 'to have been done', cls: 'cd-m', sense: 'Раньше, и сделали с подлежащим', en: 'The painting is believed <b>to have been stolen</b>.', ru: 'Считается, что картину украли.' }])}
    <div class="sv-rows">
      ${PR_ROW('глаголы', 'cd-r', '', 'say, think, believe, know, report, expect, consider, understand', 'глаголы мнения и сообщения', ['The new bridge <b>is expected to open</b> in May.', 'He <b>is known to be</b> a good teacher.'])}
      ${PR_ROW('there', 'cd-u', '', 'There is said to be…', 'говорят, что есть', ['<b>There is said to be</b> a secret room in the house.', '<b>There are thought to be</b> about 200 wolves in the area.'], 'Так бывает с say, think, report, understand и некоторыми другими.')}
      ${PR_ROW('прошлое', 'cd-g', '', 'was said / was thought', 'мнение в прошлом', ['He <b>was thought to be</b> dead. — Его считали погибшим.', '<b>It was believed that</b> the Earth was flat.'], 'Прошедшее was само не требует to have done: <i>was believed to live</i> — тогда считали, что живёт.')}
      ${PR_ROW('say', 'cd-m', '', 'say + to do — только в пассиве', 'He is said to…', ['He <b>is said to be</b> very kind.', 'They say (that) he is very kind.', '✗ They say him to be kind.'])}
    </div>`);

  const patterns = PR_SEC('pv-patterns', 13, 'Make, let, see, hear, help', 'В активе после них инфинитив без to. В пассиве to возвращается.', `
    <div class="pr-pairs">${[
      ['They made us wait.', 'We were made <b>to</b> wait.', 'Нас заставили ждать.'],
      ['I saw him leave.', 'He was seen <b>to</b> leave.', 'Видели, как он ушёл.'],
      ['They helped him get up.', 'He was helped <b>to</b> get up.', 'Ему помогли встать.'],
      ['They let us leave early.', 'We were <b>allowed to</b> leave early.', 'Нам разрешили уйти пораньше.'],
    ].map(([a, p, r]) => `<div class="pr-pair"><p class="pr-pa">${a}</p><i aria-hidden="true">→</i><p class="pr-pp">${p}</p><small>${r}</small></div>`).join('')}</div>
    <div class="sv-rows">
      ${PR_ROW('made', 'cd-r', '', 'be made to do', 'заставили', ['He <b>was made to apologise</b>.', '✗ We were made wait.'])}
      ${PR_ROW('allowed', 'cd-r', '', 'let → be allowed to', 'разрешили', ['Phones <b>are not allowed</b> in the exam.', '✗ He was let to go home.'], 'В значении «разрешить» let в пассиве не употребляют.')}
      ${PR_ROW('seen to', 'cd-u', '', 'be seen / heard + to do', 'действие целиком', ['She <b>was heard to say</b> “no”.'])}
      ${PR_ROW('seen -ing', 'cd-u', '', 'be seen / heard + -ing', 'в процессе', ['She <b>was seen running</b> out of the shop.', 'They <b>were heard laughing</b> next door.'])}
      ${PR_ROW('asked', 'cd-g', '', 'be asked / told / expected to do', 'попросили, велели', ['We <b>were asked to wait</b> outside.', 'I <b>was told not to worry</b>.'])}
      ${PR_ROW('want', 'cd-m', '', 'want, like, prefer — без такого пассива', 'want sb to do', ['They want her to lead the team.', '✗ She is wanted to lead the team.'])}
    </div>`);

  const boundaries = PR_SEC('pv-boundaries', 14, 'Где пассива нет и где он обманчив', 'Пассив возможен, только если у глагола есть дополнение. И не всё, что похоже на пассив, им является.', `<div class="sv-rows">
    ${PR_ROW('нет', 'cd-m', '', 'Нет дополнения — нет пассива', 'happen, arrive, die, appear, sleep', ['What <b>happened</b>?', 'The train <b>arrived</b> late.', '✗ The accident was happened at night.'], 'Проверяйте английский глагол, а не русский перевод: «случилось», «прибыл» — актив.')}
    ${PR_ROW('состояние', 'cd-m', '', 'have, lack, resemble, suit, fit, belong, consist of', 'отношения и состояния', ['She <b>resembles</b> her mother.', 'This dress doesn’t <b>fit</b> me.', 'This bag <b>belongs</b> to me.'], 'Но не все глаголы состояния: <i>Nothing is known about him. She is loved by everyone.</i>')}
    ${PR_ROW('оба', 'cd-u', '', 'open, close, break, change: и так, и так', 'The door opened. / The door was opened.', ['The door <b>opened</b> slowly. — Дверь открылась.', 'The door <b>was opened</b> by a small boy. — Дверь открыл мальчик.'])}
    ${PR_ROW('born', 'cd-r', '', 'be born', 'родился — was born', ['I <b>was born</b> in Kazan.', 'Many babies <b>are born</b> here every year. — обобщение', '✗ I am born in 1999.'])}
    ${PR_ROW('какой', 'cd-u', '', 'is closed ≠ is being closed', 'состояние или действие', ['The shop <b>is closed</b>. — Магазин закрыт (какой?).', 'The museum <b>is being repaired</b>, so it <b>is closed</b>.'], 'be + V3 может быть просто прилагательным: closed, tired, interested.')}
    ${PR_ROW('-ing', 'cd-g', '', 'need + -ing = need to be done', 'пассивный смысл без пассивной формы', ['My car <b>needs washing</b>. = My car needs to be washed.', '✗ My car needs being washed.'])}
    ${PR_ROW('свойство', 'cd-g', '', 'washes well, sells fast', 'актив с пассивным смыслом', ['This fabric <b>washes well</b>. — Ткань хорошо стирается.', 'Her new book <b>is selling</b> fast.'])}
  </div>`);

  const russian = PR_SEC('pv-russian', 15, 'С русского на английский', 'В русском пассив часто прячется в других формах. Вот как его узнать.', `<div class="sv-rows">
    ${PR_ROW('-ся', 'cd-r', '', '«Строится», «пишется»', '-ся → is (being) + V3', ['Рядом <b>строится</b> школа. → A new school <b>is being built</b> near us.', 'Это слово <b>пишется</b> с двумя L. → This word <b>is written</b> with two Ls.', '✗ A new school is building near us.'])}
    ${PR_ROW('мне', 'cd-r', '', '«Мне сказали», «нам показали»', 'кому → подлежащее I / we', ['<b>Мне сказали</b> подождать. → <b>I was told</b> to wait.', '<b>Нам показали</b> фильм. → <b>We were shown</b> a film.', '✗ It was said me to wait.'])}
    ${PR_ROW('говорят', 'cd-u', '', '«Здесь говорят», «продают»', 'безличное → предмет + is + V3', ['<b>Здесь говорят</b> по-английски. → English <b>is spoken</b> here.', 'Хлеб <b>продают</b> здесь. → Bread <b>is sold</b> here.'])}
    ${PR_ROW('его', 'cd-u', '', '«Его видели», «её пригласили»', 'его / её → he / she', ['<b>Его видели</b> в парке. → <b>He was seen</b> in the park.', '<b>Её пригласили</b> на свадьбу. → <b>She was invited</b> to the wedding.'])}
    ${PR_ROW('-но / -то', 'cd-g', '', '«Написано», «сделано», «построен»', 'краткое причастие → время по смыслу', ['Письмо <b>написано</b>. → The letter <b>has been written</b>.', 'Дом <b>построен</b> в 1960 году. → The house <b>was built</b> in 1960.'])}
    ${PR_ROW('о нём', 'cd-g', '', '«О нём заботятся», «об этом говорят»', 'предлог уходит в конец', ['<b>О нём</b> хорошо <b>заботятся</b>. → He <b>is</b> well <b>looked after</b>.', '<b>Об этом фильме</b> много <b>говорят</b>. → This film <b>is talked about</b> a lot.'])}
    ${PR_ROW('мне сделали', 'cd-m', '', '«Мне удалили зуб», «ей делают маникюр»', 'have something done', ['Мне удалили зуб. → I <b>had my tooth taken out</b>.', 'Ей делают маникюр. → She <b>is having her nails done</b>.'])}
    ${PR_ROW('нет', 'cd-m', '', 'Русский пассив без английского', '«случилось», «состоит из»', ['Это <b>случилось</b> вчера. → It <b>happened</b> yesterday.', 'Тест <b>состоит</b> из трёх частей. → The test <b>consists</b> of three parts.'])}
  </div>`);

  const traps = PR_SEC('pv-traps', 16, 'Ловушки', 'Нажмите на карточку с ошибкой — появится верный вариант.', `
    <div class="cd-traps">${PR_TRAPS.map(([bad, good, why]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb"><s>${bad}</s></span><span class="cd-tg" hidden><span>✓ ${good}</span><small>${why}</small></span></button>`).join('')}</div>`);

  const check = PR_SEC('pv-check', 17, 'Проверьте себя', 'Двенадцать вопросов по всему правилу.', `
    <ol class="cd-quiz">${PR_QUIZ.map(([q, opts, why, ref], i) => `<li class="cd-q" data-ok="${opts[0]}"><p>${q.replace('___', '<span class="cd-gap">___</span>')}</p><div class="cd-qo">${[...opts.slice(i % 3), ...opts.slice(0, i % 3)].map(o => `<button type="button">${o}</button>`).join('')}</div><p class="cd-qw" hidden>${why} <a href="#${ref}">Правило ↑</a></p></li>`).join('')}</ol>
    <p class="cd-score" aria-live="polite"></p>
    <div class="pr-flow" id="pv-checklist"><p class="pr-flow-h">✔ Перед ответом</p><ol>
      <li>Подходит ли пассив этому глаголу и смыслу?</li><li>Какое время: факт, процесс, результат, раньше другого?</li>
      <li>Нужны be, being или been? Не потерян ли вспомогательный?</li><li>V3 правильный: written, taken, chosen?</li>
      <li>Не потерян ли предлог (paid for) и to (made to wait)?</li><li>Нужен ли by — или исполнитель лишний?</li></ol></div>`);

  return [focus, building, table, aspect, questions, modals, agent, objects, phrasal, get, causative, nonfinite, reporting, patterns, boundaries, russian, traps, check].join('\n');
}
const PASSIVE_RULE_SOURCES_LIST = [
  ['Cambridge English Grammar Today — Passive: forms', 'https://dictionary.cambridge.org/grammar/british-grammar/passive-forms'],
  ['Cambridge English Grammar Today — Passive voice', 'https://dictionary.cambridge.org/grammar/british-grammar/passive-voice'],
  ['Cambridge English Grammar Today — Passive: uses', 'https://dictionary.cambridge.org/grammar/british-grammar/passive-uses'],
  ['Cambridge — Passives with and without an agent', 'https://dictionary.cambridge.org/uk/grammar/british-grammar/passives-with-and-'],
  ['Cambridge — Get passive', 'https://dictionary.cambridge.org/grammar/british-grammar/passive'],
  ['Cambridge — Passive: typical errors', 'https://dictionary.cambridge.org/us/grammar/british-grammar/passive-typical-errors'],
  ['Cambridge — Infinitive: active or passive?', 'https://dictionary.cambridge.org/grammar/british-grammar/infinitive-active-or-passive'],
  ['Cambridge — Perfect infinitive', 'https://dictionary.cambridge.org/grammar/british-grammar/perfect-infinitive'],
  ['Cambridge — Have something done', 'https://dictionary.cambridge.org/grammar/british-grammar/have-something-'],
  ['Cambridge — Make', 'https://dictionary.cambridge.org/uk/grammar/british-grammar/make'],
  ['Cambridge — Hear, see, etc. + object + infinitive or -ing', 'https://dictionary.cambridge.org/grammar/british-grammar/hear-see-etc-object-infinitive-or-ing'],
  ['Cambridge — Explain', 'https://dictionary.cambridge.org/grammar/british-grammar/explain'],
  ['Cambridge — With and without objects', 'https://dictionary.cambridge.org/uk/grammar/british-grammar/transitive-verbs'],
  ['Cambridge — Wh-questions', 'https://dictionary.cambridge.org/grammar/british-grammar/wh-questions'],
  ['Cambridge — Yes-no questions', 'https://dictionary.cambridge.org/grammar/british-grammar/yes-no-questions/'],
  ['Cambridge — Must', 'https://dictionary.cambridge.org/us/grammar/british-grammar/must'],
  ['Cambridge — Should', 'https://dictionary.cambridge.org/us/grammar/british-grammar/should'],
  ['Cambridge — Future: be going to', 'https://dictionary.cambridge.org/grammar/british-grammar/future-be-going-to-i-'],
  ['Cambridge — Past perfect simple or past simple?', 'https://dictionary.cambridge.org/grammar/british-grammar/past-perfect-simple-'],
  ['Cambridge — C1 Passives review', 'https://www.cambridge.org/sites/default/files/media/documents/shining-lights-unit5-C1-advanced.pdf'],
  ['British Council — Passives (B1–B2)', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/passives'],
  ['British Council — Active and passive voice', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/active-passive-voice'],
  ['British Council — Advanced passives review (C1)', 'https://learnenglish.britishcouncil.org/free-resources/grammar/c1/advanced-passives-review'],
  ['British Council — Passive forms', 'https://learnenglishteens.britishcouncil.org/grammar/b1-b2-grammar/passive-forms'],
  ['British Council — Future continuous and future perfect', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-continuous-future-perfect'],
  ['British Council — Participle clauses', 'https://learnenglish.britishcouncil.org/free-resources/grammar/c1/participle-clauses'],
  ['British Council — -ing forms', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/ing-forms'],
  ['British Council — Verbs followed by the infinitive', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/verbs-followed-infinitive'],
  ['British Council — Still, no longer, already, yet', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/still-no-longer-already-yet'],
  ['BBC Learning English — Have something done', 'https://downloads.bbc.co.uk/worldservice/learningenglish/grammarchallenge/pdfs/9_havedone_expert.pdf'],
  ['BBC Learning English — Need + -ing', 'https://downloads.bbc.co.uk/worldservice/learningenglish/grammarchallenge/pdfs/8_need_expert.pdf'],
  ['Oxford Advanced Learner’s Dictionary — See', 'https://www.oxfordlearnersdictionaries.com/definition/english/see_1'],
  ['Oxford Advanced Learner’s Dictionary — Wash', 'https://www.oxfordlearnersdictionaries.com/definition/english/wash_1'],
  ['Cambridge Dictionary — Closed', 'https://dictionary.cambridge.org/dictionary/english/closed'],
];
const PASSIVE_RULE_SOURCES = `<details class="passive-sources pr-sources"><summary>Источники</summary><p>Положения правила сверены с Cambridge English Grammar Today, British Council LearnEnglish, BBC Learning English, словарями Oxford и Cambridge, а также с книгой M. Swan «Practical English Usage» (Oxford University Press, 4-е изд.), раздел Passives: глаголы без пассива, He is believed to be…, There was said to be…, He was considered a genius, make / see / hear / help + to-инфинитив в пассиве. Примеры составлены для Grammar NOEON.</p><ul>${PASSIVE_RULE_SOURCES_LIST.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></details>`;
const PASSIVE_RULE_CONTENT = `<div class="mv sv ig cd pr" id="pr-root" lang="ru">
<header class="mv-hero sv-hero" id="pr-top"><h1>Passive Voice</h1><p>Пассивный залог: формы во всех временах, зачем он нужен, вопросы, модальные, by и with, два дополнения, get-passive, have something done, It is said…, make / let / see, русские подсказки и ловушки. Главное — в карточках, подробности раскрываются по нажатию.</p>
<div class="mv-chips"><span class="mv-chip">be + V3</span><span class="mv-chip">is being done</span><span class="mv-chip">has been done</span><span class="mv-chip">must be done</span><span class="mv-chip">is said to</span><span class="mv-chip">had it done</span></div></header>
<nav class="mv-nav" aria-label="Разделы правила"><a href="#pv-focus">0 Прожектор</a><a href="#pv-building">1 Be + V3</a><a href="#pv-table">2 Формы</a><a href="#pv-aspect">3 Время</a><a href="#pv-questions">4 Вопросы</a><a href="#pv-modals">5 Модальные</a><a href="#pv-agent">6 By · with</a><a href="#pv-objects">7 Два дополнения</a><a href="#pv-phrasal">8 Предлоги</a><a href="#pv-get">9 Get</a><a href="#pv-causative">10 Have it done</a><a href="#pv-nonfinite">11 to be · being</a><a href="#pv-reporting">12 It is said</a><a href="#pv-patterns">13 Make · let</a><a href="#pv-boundaries">14 Границы</a><a href="#pv-russian">15 С русского</a><a href="#pv-traps">16 Ловушки</a><a href="#pv-check">17 Проверка</a></nav>
${prSections()}
</div>`;
const PASSIVE_RULE_TITLES = { 'pv-focus': 'Прожектор: зачем пассив', 'pv-flow': 'Как решить: 4 шага', 'pv-building': 'Be + V3 и согласование', 'pv-table': 'Формы пассива', 'pv-aspect': 'Выбор времени', 'pv-questions': 'Вопросы, отрицания и наречия', 'pv-modals': 'Модальные и going to', 'pv-agent': 'By, with или никого', 'pv-objects': 'Два дополнения', 'pv-complement': 'Кем и каким: elected president', 'pv-phrasal': 'Глагол + предлог и фразовые', 'pv-get': 'Get-passive', 'pv-causative': 'Have/get something done', 'pv-nonfinite': 'Пассивный инфинитив и -ing', 'pv-reporting': 'It is said… / is believed to…', 'pv-patterns': 'Make, let, see, hear, help', 'pv-boundaries': 'Где пассива нет', 'pv-russian': 'С русского на английский', 'pv-traps': 'Ловушки', 'pv-check': 'Проверьте себя', 'pv-checklist': 'Самопроверка' };

function passiveRuleHtml(prefix = '') {
  const safe = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
  return '<div class="passive-rule">' + PASSIVE_RULE_CONTENT
    .replace(/id="([^"]+)"/g, (_, id) => 'id="' + safe + id + '" data-passive-id="' + id + '"')
    .replace(/href="#(pv-[^"]+)"/g, (_, id) => 'href="#theory/passive/' + id + '" data-pv-anchor="' + id + '"') + PASSIVE_RULE_SOURCES + '</div>';
}
function prPick(group, selector, el) { group.querySelectorAll(selector).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); }
function prFormsPaint(box) {
  const verb = box.dataset.verb, plural = box.dataset.plural === '1', mode = +box.dataset.mode;
  box.querySelectorAll('.pr-cell').forEach(c => { c.querySelector('b').textContent = prForm(c.dataset.form, verb, plural, mode); });
  const sel = box.querySelector('.pr-cell[aria-pressed="true"]')?.dataset.form || 'ps', f = PR_FORMS.find(x => x[0] === sel), v = PR_VERBS[verb];
  const subj = v[plural ? 1 : 0], cap = s => s[0].toUpperCase() + s.slice(1);
  const line = mode === 2 ? prForm(sel, verb, plural, 2).replace(plural ? ' they ' : ' it ', ' ' + subj + ' ') : cap(subj) + ' ' + prForm(sel, verb, plural, mode) + '.';
  const out = box.querySelector('.pr-out');
  out.innerHTML = `<p class="pr-o-h">${f[3]}<span>${f[5]}</span></p><p class="pr-o-f">${f[4][plural ? 1 : 0]} + ${v[2]}</p><p class="pr-o-s">${line}</p>
    <div class="pr-o-ex"><p><span class="pr-tag pr-tp">passive</span>${f[6]}</p><p><span class="pr-tag pr-ta">active</span>${f[7]}</p><small>${f[8]}</small></div>${sel === 'fc' ? '<p class="pr-o-n">Форму will be being + V3 почти не используют: говорят активом (пример выше).</p>' : ''}`;
  out.classList.remove('cd-pop'); void out.offsetWidth; out.classList.add('cd-pop');
}
function initialisePassiveRule(container) {
  const root = container?.matches?.('.passive-rule') ? container : container?.querySelector?.('.passive-rule');
  if (!root || root.dataset.initialised) return;
  root.dataset.initialised = 'true';
  root.querySelectorAll('.pr-forms').forEach(prFormsPaint);
  let score = 0, answered = 0;
  root.addEventListener('click', event => {
    const t = event.target;
    const link = t.closest?.('[data-pv-anchor]');
    if (link && root.contains(link) && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
      event.preventDefault(); event.stopPropagation(); revealPassiveAnchor(root, link.dataset.pvAnchor); return;
    }
    const forms = t.closest?.('.pr-forms');
    if (forms) {
      const b = t.closest('button'); if (!b) return;
      if (b.dataset.verb) { prPick(b.parentElement, '.cd-ax', b); forms.dataset.verb = b.dataset.verb; }
      else if (b.dataset.plural) { prPick(b.parentElement, '.cd-ax', b); forms.dataset.plural = b.dataset.plural; }
      else if (b.dataset.mode) { prPick(b.parentElement, '.cd-ax', b); forms.dataset.mode = b.dataset.mode; }
      else if (b.dataset.form) forms.querySelectorAll('.pr-cell').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      else return;
      prFormsPaint(forms); return;
    }
    const pb = t.closest?.('.cd-pb');
    if (pb && root.contains(pb)) { const pair = pb.closest('.ig-pair'); prPick(pb.parentElement, '.cd-pb', pb); pair.querySelectorAll('.cd-pp').forEach(p => { p.hidden = p.dataset.k !== pb.dataset.k; }); return; }
    const rb = t.closest?.('.cd-rb');
    if (rb && root.contains(rb)) { const li = rb.closest('li'), on = rb.getAttribute('aria-pressed') !== 'true'; rb.setAttribute('aria-pressed', String(on)); li.classList.toggle('on', on); li.querySelector('.cd-rr').hidden = on; li.querySelector('.cd-ru').hidden = !on; rb.textContent = on ? '🎬 Вернуть' : '🔦 Переставить'; return; }
    const trap = t.closest?.('.cd-trap');
    if (trap && root.contains(trap)) { const on = trap.getAttribute('aria-expanded') !== 'true'; trap.setAttribute('aria-expanded', String(on)); trap.querySelector('.cd-tg').hidden = !on; return; }
    const qo = t.closest?.('.cd-qo button');
    if (qo && root.contains(qo)) {
      const q = qo.closest('.cd-q'); if (q.classList.contains('done')) return;
      const ok = qo.textContent === q.dataset.ok; q.classList.add('done', ok ? 'ok' : 'bad'); answered++; if (ok) score++;
      q.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.dataset.ok) b.classList.add('right'); }); if (!ok) qo.classList.add('wrong');
      q.querySelector('.cd-gap').textContent = q.dataset.ok; q.querySelector('.cd-qw').hidden = false;
      const total = root.querySelectorAll('.cd-q').length; root.querySelector('.cd-score').textContent = answered === total ? `Итог: ${score} из ${total}` : `Верно: ${score} из ${answered}`;
    }
  });
}
function revealPassiveAnchor(container, anchor) {
  const root = container?.matches?.('.passive-rule') ? container : container?.querySelector?.('.passive-rule');
  const id = String(anchor || '').replace(/^#?(?:theory\/passive\/)?/, '');
  if (!id) return;
  if (!root) { document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
  const target = [...root.querySelectorAll('[data-passive-id]')].find(n => n.dataset.passiveId === id);
  if (!target) { document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details')) node.open = true;
  const spot = target.closest('details') || target;
  const scrollArea = root.closest('.reference-reader,.rule-dialog-content');
  if (scrollArea) {
    const nav = root.querySelector('.mv-nav');
    scrollArea.scrollTop += spot.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top - (nav?.getBoundingClientRect().height || 0) - 16;
  } else spot.scrollIntoView({ block: 'start', behavior: 'instant' });
}
