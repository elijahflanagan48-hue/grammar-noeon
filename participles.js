"use strict";
/* Правило «Причастия» (Participle I и II): интерактивная страница поверх токенов .mv / .sv / .ig / .cd. Без ответов банка и данных проверки.
   Сверка: British Council LearnEnglish (C1 participle clauses и ответы команды; -ing forms; adjectives with -ing and -ed; noun phrases; have something done),
   Cambridge Grammar (hear, see + object + -ing / infinitive), Purdue OWL (participles, dangling modifiers, запятые),
   ERIC ED608205 «The Use of Participles and Gerunds», Dictionary.com (dangling participle), American University Writing Lab;
   Swan «Practical English Usage» и Eastwood «Oxford Guide to English Grammar» сверены только по фрагментам из поиска. */
const PT_LV = { b: ['Базовый', 'pt-lb'], m: ['Средний', 'pt-lm'], a: ['Продвинутый', 'pt-la'] };
const PT_SEC = (id, n, lv, title, lead, body) => `<section class="mv-sec" id="${id}"><h2><span class="mv-num">${n}</span>${title}${lv ? `<span class="pt-lv ${PT_LV[lv][1]}">${PT_LV[lv][0]}</span>` : ''}</h2>${lead ? `<p class="mv-lead">${lead}</p>` : ''}${body}</section>`;
const PT_ROW = (tag, cls, id, title, sub, exs, note = '') => `<details class="sv-row ${cls}" id="${id}"><summary><span class="sv-v ${cls}">${tag}</span><span class="sv-rt">${title}<small>${sub}</small></span></summary><div class="sv-rb"><ul class="sv-exs">${exs.map(e => e.startsWith('✗') ? `<li class="sv-no"><s>${e.slice(2)}</s></li>` : `<li>${e}</li>`).join('')}</ul>${note ? `<p class="sv-rn">${note}</p>` : ''}</div></details>`;
const PT_ROWS = (...rows) => `<div class="sv-rows">${rows.map(r => PT_ROW(...r)).join('')}</div>`;
/* Цвета форм: i — V-ing, d — V3, h — having V3, p — being V3, n — существительное, v — остальное. */
const PT_LINE = (...parts) => `<p class="pt-line" lang="en">${parts.map(([k, t]) => `<span class="pt-${k}">${t}</span>`).join(' ')}</p>`;
const PT_CHIPS = list => `<div class="pt-chipset" lang="en">${list.map(([a, b]) => `<span><b>${a}</b><small lang="ru">${b}</small></span>`).join('')}</div>`;
const PT_DUO = (a, b) => `<div class="pt-duo"><div>${a}</div><div>${b}</div></div>`;
const PT_MARK = s => s.replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');

/* ---- Подбор формы: смысл → форма ---- */
const PT_MEAN = [
  ['делает сам, сейчас или в то же время', 'V-ing', 'i'], ['сделал сам, раньше', 'having + V3', 'h'], ['с ним это делают сейчас', 'being + V3', 'p'], ['с ним это сделали раньше', 'having been + V3', 'h'], ['уже готово, результат', 'V3', 'd'],
];
const PT_VERBS = [
  ['write', [['Writing the letter, Anna smiled.', 'Анна писала письмо и улыбалась.'], ['Having written the letter, Anna went to bed.', 'Написав письмо, Анна легла спать.'], ['The letter being written now is for Tom.', 'Письмо, которое сейчас пишут, — для Тома.'], ['Having been written in a hurry, the letter was full of mistakes.', 'Письмо написали в спешке, и в нём было полно ошибок.'], ['The letter written by Anna was very long.', 'Письмо, написанное Анной, было очень длинным.']]],
  ['repair', [['The man repairing our roof is my uncle.', 'Человек, который чинит нам крышу, — мой дядя.'], ['Having repaired the roof, he asked for tea.', 'Починив крышу, он попросил чаю.'], ['The bridge being repaired is closed to cars.', 'Мост, который ремонтируют, закрыт для машин.'], ['Having been repaired twice, the bike broke again.', 'Велосипед чинили дважды, и он снова сломался.'], ['The repaired bike looks new.', 'Отремонтированный велосипед выглядит как новый.']]],
  ['ask', [['Asking for help, he looked at the floor.', 'Прося о помощи, он смотрел в пол.'], ['Having asked everyone, she still had no answer.', 'Она спросила всех, но ответа так и не получила.'], ['The question being asked now is simple.', 'Вопрос, который сейчас задают, простой.'], ['Having been asked to wait, we sat down.', 'Нас попросили подождать, и мы сели.'], ['Asked about his plans, he only smiled.', 'Когда его спросили о планах, он только улыбнулся.']]],
  ['paint', [['The girl painting the fence is Kate.', 'Девочка, которая красит забор, — Кейт.'], ['Having painted the door, Dad washed his hands.', 'Покрасив дверь, папа вымыл руки.'], ['Don’t touch the wall being painted.', 'Не трогайте стену, которую красят.'], ['Having been painted white, the room looked bigger.', 'Комнату покрасили в белый, и она стала казаться больше.'], ['I like painted furniture.', 'Мне нравится крашеная мебель.']]],
];
function ptPickOut(v, m) {
  const [en, ru] = PT_VERBS[v][1][m], [, form, k] = PT_MEAN[m];
  return `<p class="pt-line"><span class="pt-${k}">${form}</span></p><p class="pt-big" lang="en">${en}</p><small>${ru}</small>`;
}

/* ---- Сокращение по шагам: [ярлык, полная фраза, [[что делаем, что получилось]…], якорь] ---- */
const PT_STEPS = [
  ['who is …', 'The girl who is waving at us is my cousin.', [['Убираем <b>who</b> и <b>is</b>.', 'The girl [waving at us] is my cousin.'], ['Глагол был с -ing — таким и остаётся.', 'The girl [waving] at us is my cousin.']], 'pt-after'],
  ['which was …', 'The song which was written in 1965 is still popular.', [['Убираем <b>which</b> и <b>was</b>.', 'The song [written in 1965] is still popular.'], ['Осталось V3: песню написали.', 'The song [written] in 1965 is still popular.']], 'pt-after'],
  ['while', 'While I was looking for my keys, I found your ring.', [['Подлежащее одно и то же: I и I. Первое убираем вместе с <b>was</b>.', '[While looking] for my keys, I found your ring.'], ['While можно оставить или тоже убрать.', '[Looking] for my keys, I found your ring.']], 'pt-time'],
  ['because', 'Because he didn’t have any money, he walked home.', [['Убираем <b>because</b> и первое <b>he</b>.', '… didn’t have any money, he walked home.'], ['Didn’t have → <b>not having</b>.', '[Not having] any money, he walked home.']], 'pt-reason'],
  ['after', 'After she had finished the book, she gave it to me.', [['Убираем <b>after</b> и первое <b>she</b>.', '… had finished the book, she gave it to me.'], ['Had finished → <b>having finished</b>: книга дочитана раньше.', '[Having finished] the book, she gave it to me.']], 'pt-having'],
  ['if … is', 'If it is kept in the fridge, the sauce lasts a week.', [['Убираем <b>if</b>, <b>it</b> и <b>is</b>.', '[Kept] in the fridge, the sauce lasts a week.'], ['V3: соус хранят. If можно и оставить.', '[If kept] in the fridge, the sauce lasts a week.']], 'pt-cond'],
  ['and', 'He sat by the window and read a magazine.', [['Убираем <b>and</b>, ставим запятую.', 'He sat by the window, … a magazine.'], ['Второе действие → <b>-ing</b>.', 'He sat by the window, [reading] a magazine.']], 'pt-time'],
  ['разные подлежащие', 'When the lesson ended, we went home.', [['Подлежащие разные: the lesson и we. Просто убрать первое нельзя.', '✗ Ending, we went home.'], ['Оставляем его перед причастием.', '[The lesson having ended], we went home.']], 'pt-own'],
];
function ptStepOut(i) {
  const [, full, steps, ref] = PT_STEPS[i];
  return `<ol class="pt-steps"><li><b>Полная фраза</b><p lang="en">${full}</p></li>${steps.map(([a, b]) => `<li>${a}<p lang="en"${b.startsWith('✗') ? ' class="pt-bad"' : ''}>${b.startsWith('✗') ? `<s>${b.slice(2)}</s>` : PT_MARK(b)}</p></li>`).join('')}</ol><a href="#${ref}">Подробно ↓</a>`;
}

/* ---- Чьё действие: нелепый смысл и исправление ---- */
const PT_DANGLE = [
  ['Walking down the street, a dog bit me.', 'По улице шла собака.', 'Walking down the street, <b>I was bitten</b> by a dog.'],
  ['Fried in butter, Mum served the fish.', 'В масле жарили маму.', 'Mum served the fish <b>fried in butter</b>.'],
  ['Looking out of the window, the mountains were beautiful.', 'Горы смотрели в окно.', 'Looking out of the window, <b>we saw</b> beautiful mountains.'],
  ['Having finished dinner, the TV was turned on.', 'Поужинал телевизор.', 'Having finished dinner, <b>they turned on</b> the TV.'],
  ['Being very hungry, the pizza disappeared in a minute.', 'Проголодалась пицца.', 'Being very hungry, <b>the boys ate</b> the pizza in a minute.'],
  ['Hidden under the bed, I found my old diary.', 'Под кроватью спрятали меня.', 'I found my old diary <b>hidden under the bed</b>.'],
];

const PT_TRAPS = [
  ['I’m very interesting in history.', 'I’m very <b>interested</b> in history.', 'Чувство человека — V3.'],
  ['The film was so bored that I left.', 'The film was so <b>boring</b> that I left.', 'Фильм вызывает скуку — -ing.'],
  ['The questioned people gave different answers.', 'The people <b>questioned</b> gave different answers.', '«Те, кого опросили» — причастие после существительного.'],
  ['The house building in our street is a school.', 'The house <b>being built</b> in our street is a school.', 'Дом не строит — его строят сейчас.'],
  ['The boy broken the window ran away.', 'The boy <b>who broke</b> the window ran away.', 'V3 после существительного — пассив, а мальчик сам разбил окно.'],
  ['The man stealing my bike yesterday was caught.', 'The man <b>who stole</b> my bike yesterday was caught.', 'Одно законченное действие в прошлом — who + глагол.'],
  ['The student having won the prize is Ann.', 'The student <b>who won</b> the prize is Ann.', 'Having + V3 не определяет, о ком речь.'],
  ['Knowing not the way, we got lost.', '<b>Not knowing</b> the way, we got lost.', 'Not стоит перед причастием.'],
  ['Because being tired, I went to bed.', '<b>Being tired</b>, I went to bed.', 'После because — полная фраза: because I was tired.'],
  ['Having ate lunch, we left.', 'Having <b>eaten</b> lunch, we left.', 'После having — третья форма.'],
  ['Built in 1900, but the house looks new.', '<b>Although built</b> in 1900, the house looks new.', 'Причастный оборот и главная часть не соединяются союзом but.'],
  ['Walking home, it started to rain.', '<b>As I was walking</b> home, it started to rain.', 'It не шло домой: подлежащие разные.'],
  ['I had cut my hair at the new salon.', 'I <b>had my hair cut</b> at the new salon.', 'Стриг мастер: have + что + V3.'],
  ['I heard my name calling.', 'I heard my name <b>called</b>.', 'Имя не зовёт — его называют.'],
  ['Sorry to keep you wait.', 'Sorry to keep you <b>waiting</b>.', 'Keep + кого + -ing.'],
  ['The only left ticket was very expensive.', 'The only ticket <b>left</b> was very expensive.', 'Left «оставшийся» — после существительного.'],
  ['Comparing with last year, prices are lower.', '<b>Compared</b> with last year, prices are lower.', 'Цены сравнивают: compared with.'],
  ['With my computer breaking, I can’t work.', 'With my computer <b>broken</b>, I can’t work.', 'Компьютер уже сломан — результат, V3.'],
];
const PT_QUIZ = [
  ['Look at the bubbles! Don’t touch that ___ water.', ['boiling', 'boiled', 'boil'], 'Вода кипит сейчас — процесс, -ing.', 'pt-before'],
  ['The police are looking for two ___ prisoners.', ['escaped', 'escaping from', 'being escaped'], 'Escaped = которые сбежали. V3 без пассива.', 'pt-active-v3'],
  ['The trip was long, and we were all ___.', ['tired', 'tiring', 'tire'], 'Что чувствуем — V3.', 'pt-feelings'],
  ['The woman ___ next to Paul is his boss.', ['sitting', 'sat', 'is sitting'], 'Полностью: who is sitting. Сидит сама — V-ing.', 'pt-after'],
  ['Most of the goods ___ in this factory go abroad.', ['made', 'making', 'are made'], 'Полностью: which are made. Товары делают — V3.', 'pt-after'],
  ['The road ___ at the moment will be open in May.', ['being repaired', 'repairing', 'having repaired'], 'Ремонтируют прямо сейчас — being + V3.', 'pt-being'],
  ['___ what to say, she kept silent.', ['Not knowing', 'Knowing not', 'Not known'], 'Not + причастие.', 'pt-reason'],
  ['___ the film twice, I didn’t want to watch it again.', ['Having seen', 'Being seen', 'Having been seen'], 'Посмотрел раньше и сам — having + V3.', 'pt-having'],
  ['___ by a dog as a child, he is afraid of them.', ['Having been bitten', 'Having bitten', 'Biting'], 'Укусили его, и давно — having been + V3.', 'pt-having-been'],
  ['When ___ about the money, he turned red.', ['asked', 'asking', 'he asking'], 'Его спросили: when asked.', 'pt-conj'],
  ['Opening an old box, ___.', ['she found a letter', 'a letter was inside', 'there was a letter'], 'Открывала она — она и подлежащее.', 'pt-subject'],
  ['He fell asleep with the light ___.', ['left on', 'leaving on', 'leave on'], 'Свет оставили включённым: with + что + V3.', 'pt-with'],
  ['I could feel the ground ___ under my feet.', ['shaking', 'shaken', 'to shake'], 'Feel + что + -ing: чувствую процесс.', 'pt-senses'],
  ['We’re going to have the windows ___ on Friday.', ['cleaned', 'cleaning', 'to clean'], 'Моют нам: have + что + V3.', 'pt-have-done'],
  ['The lorry turned over, ___ the road for hours.', ['blocking', 'blocked', 'to be blocked'], 'Результат всей первой части — запятая и -ing.', 'pt-result'],
  ['___ the weather, the match went well.', ['Considering', 'Considered', 'To considering'], 'Considering — готовое выражение: «учитывая».', 'pt-phrases'],
];

function ptSections() {
  const core = PT_SEC('pt-core', 0, '', 'Два причастия', 'Причастие — это глагол, который работает как прилагательное или наречие. Чтобы выбрать форму, ответьте на один вопрос: делает сам или уже сделано?', `
    <div class="cd-worlds"><div class="cd-world cd-r"><p class="cd-wt">Participle I · V-ing</p><p><b>Делает сам</b> или процесс идёт.</p>${PT_LINE(['i', 'boiling'], ['n', 'water'])}<small>вода кипит</small>${PT_LINE(['i', 'boring'], ['n', 'film'])}<small>фильм вызывает скуку</small></div>
    <div class="cd-world cd-u"><p class="cd-wt">Participle II · V3</p><p><b>С ним сделали</b> или уже готово.</p>${PT_LINE(['d', 'boiled'], ['n', 'water'])}<small>воду вскипятили</small>${PT_LINE(['d', 'bored'], ['n', 'children'])}<small>дети скучают: им скучно</small></div></div>
    <p class="cd-key"><b>Зачем?</b> Чтобы сказать короче. <i>The man who is standing there</i> → <i>the man <b>standing</b> there</i>. Перед существительным и в словах <i>bored, boring</i> причастия нужны каждый день. Обороты вроде <i>Having finished…</i> — чаще в текстах, чем в разговоре.</p>
    <p class="cd-key"><b>Времени у причастия нет.</b> Его показывает главный глагол: <i>Living alone, she <b>cooks</b> little. Living alone, she <b>cooked</b> little.</i></p>
    <h3 class="cd-h3" id="pt-picker">Подберите форму по смыслу</h3><p class="cd-sub">Выберите глагол и смысл.</p>
    <div class="cd-builder pt-picker" data-v="0" data-m="0"><div class="cd-axis"><span>Глагол</span>${PT_VERBS.map((v, i) => `<button type="button" class="cd-ax pt-vb${i ? '' : ' on'}" data-v="${i}" aria-pressed="${!i}" lang="en">${v[0]}</button>`).join('')}</div>
      <div class="cd-axis"><span>Смысл</span>${PT_MEAN.map((m, i) => `<button type="button" class="cd-ax pt-mb${i ? '' : ' on'}" data-m="${i}" aria-pressed="${!i}">${m[0]}</button>`).join('')}</div><div class="cd-bout" aria-live="polite">${ptPickOut(0, 0)}</div></div>
    <h3 class="cd-h3" id="pt-reduce">Сократите фразу</h3><p class="cd-sub">Нажмите на начало полной фразы и посмотрите шаги.</p>
    <div class="cd-builder pt-reduce"><div class="cd-axis">${PT_STEPS.map((s, i) => `<button type="button" class="cd-ax pt-sb${i ? '' : ' on'}" data-s="${i}" aria-pressed="${!i}">${s[0]}</button>`).join('')}</div><div class="cd-bout" aria-live="polite">${ptStepOut(0)}</div></div>`);

  const forms = PT_SEC('pt-forms', 1, 'b', 'Пять форм', 'Две главные формы и три составные. Всё решают два вопроса: кто действует и когда.', `
    <div class="pt-forms">${[
      ['i', 'cooking', 'V-ing', 'сам готовит, сейчас или в то же время'], ['p', 'being cooked', 'being + V3', 'это готовят прямо сейчас'], ['d', 'cooked', 'V3', 'уже приготовлено'], ['h', 'having cooked', 'having + V3', 'сам приготовил, раньше'], ['h', 'having been cooked', 'having been + V3', 'было приготовлено, раньше'],
    ].map(([k, a, b, c]) => `<div class="pt-form pt-f-${k}"><b lang="en">${a}</b><span>${b}</span><small>${c}</small></div>`).join('')}</div>
    ${PT_ROWS(
      ['-ing', 'cd-r', 'pt-spell-ing', 'Как писать -ing', 'удвоение, -e, -ie', ['make → making · write → writing', 'run → running · stop → stopping · begin → beginning', 'lie → lying · die → dying · tie → tying', 'study → studying · play → playing', 'see → seeing · agree → agreeing', '✗ writting · studing · comeing'], 'Удваиваем последнюю согласную после одной ударной гласной: be<b>gin</b> → beginning, но <b>vi</b>sit → visiting. Буквы w, x, y не удваиваются: showing, fixing, playing. В британском варианте -l после одной гласной удваивается и без ударения: travel → travelling, но feel → feeling.'],
      ['V3', 'cd-u', 'pt-spell-ed', 'Как образовать V3', '-ed или третья форма', ['cook → cooked · bake → baked · fry → fried · stop → stopped', 'break → broken · write → written · make → made · cut → cut'], 'Не путайте вторую и третью форму: <i>He <b>broke</b> it</i>, но <i>a <b>broken</b> cup</i>.'],
      ['not', 'cd-g', 'pt-not-form', 'Отрицание', 'not и never — перед причастием', ['Not knowing the answer, I said nothing.', 'Not having slept, he looked awful.', 'Never having been abroad, she was excited.', '✗ Knowing not the answer, I said nothing.']],
      ['be + …', 'cd-g', 'pt-in-tenses', 'Причастия внутри времён и пассива', 'здесь это часть сказуемого', ['She is <b>cooking</b>. — Continuous', 'She has <b>cooked</b> dinner. — Perfect', 'Dinner is <b>cooked</b> at six. — Passive'], 'Об этих формах — в разделах <a href="#theory/foundations">Tenses</a> и <a href="#theory/passive">Passive Voice</a>. Здесь речь о причастиях без be и have.'],
      ['know', 'cd-r', 'pt-stative', 'Глаголы состояния', 'в Continuous нельзя, а причастие можно', ['Knowing him well, I wasn’t surprised.', 'Anyone wanting a ticket should call today.', 'a box containing old photos'], 'Know, want, have, belong, contain, be: в обороте -ing у них обычное дело, хотя <i>I am knowing</i> — ошибка.'],
      ['дубли', 'cd-g', 'pt-double', 'Особые формы перед существительным', 'у нескольких глаголов их две', ['The ship has sunk. — a <b>sunken</b> ship', 'The butter has melted. — melted butter, но <b>molten</b> metal', 'My jumper has shrunk. — a <b>shrunken</b> jumper', 'Мужчина пьян: He is drunk. — <b>drunken</b> shouting'], 'Learned [ˈlɜːnɪd] — «учёный»: <i>a learned professor</i>. Learned [lɜːnd] — «выученный».'],
    )}`);

  const before = PT_SEC('pt-before', 2, 'b', 'Перед существительным', 'Одно слово-причастие стоит перед существительным, как прилагательное.', `
    ${PT_DUO(`${PT_LINE(['i', 'falling'], ['n', 'leaves'])}<small>листья падают</small>${PT_LINE(['i', 'crying'], ['n', 'baby'])}<small>малыш плачет</small>`, `${PT_LINE(['d', 'fallen'], ['n', 'leaves'])}<small>листья уже упали</small>${PT_LINE(['d', 'stolen'], ['n', 'car'])}<small>машину украли</small>`)}
    ${PT_ROWS(
      ['процесс', 'cd-r', 'pt-before-ing', 'V-ing: сам действует', '= который делает', ['a smiling child — ребёнок, который улыбается', 'running water · rising prices · a growing city', 'melting ice — лёд тает']],
      ['готово', 'cd-u', 'pt-before-v3', 'V3: с ним сделали', '= который сделали', ['a broken window — окно разбили', 'fried eggs · frozen fish · grated cheese', 'a used car · a closed door · written permission']],
      ['fallen', 'cd-m', 'pt-active-v3', 'V3 без пассива', '= который уже сделал сам', ['a fallen tree — дерево упало', 'an escaped prisoner · a retired teacher', 'a grown-up son · faded jeans · a collapsed roof', 'developed countries — developing countries'], 'Так ведут себя немногие глаголы без дополнения. С остальными нужен оборот who: <i>the guests who have come</i>, а не <s>the come guests</s>. С наречием список шире: <i>a recently arrived guest</i>.'],
      ['well-', 'cd-g', 'pt-compound', 'Сложные слова', 'наречие, существительное или прилагательное + причастие', ['a well-known actor · freshly baked bread', 'home-made jam · hand-painted plates', 'an English-speaking guide · a good-looking man', 'a long-lasting friendship · a time-saving idea'], 'После -ly дефис не ставят: <i>freshly baked</i>. Порядок слов особый: guide speaks English → <i>English-speaking guide</i>.'],
      ['very', 'cd-g', 'pt-very', 'Very или другое слово?', 'чувство — very; действие — much, badly, widely', ['very tired · very worried · very boring', 'a badly damaged car · a widely used method · a much-loved teacher', '✗ a very stolen car · a very broken window']],
      ['длинно', 'cd-g', 'pt-long', 'Есть зависимые слова — ставим после', 'в русском можно и до, и после', ['a sleeping cat — a cat <b>sleeping on my jacket</b>', 'a broken cup — a cup <b>broken by the children</b>', '✗ a sleeping on my jacket cat']],
    )}`);

  const feelings = PT_SEC('pt-feelings', 3, 'b', 'Boring или bored?', '-ing — какое оно, что вызывает чувство. -ed — что человек чувствует.', `
    ${PT_LINE(['n', 'The lesson is'], ['i', 'boring.'], ['n', 'The pupils are'], ['d', 'bored.'])}
    <div class="pt-pairs" lang="en">${[['boring', 'bored', 'скучный — скучающий'], ['interesting', 'interested', 'интересный — заинтересованный'], ['tiring', 'tired', 'утомительный — усталый'], ['exciting', 'excited', 'захватывающий — взволнованный'], ['surprising', 'surprised', 'удивительный — удивлённый'], ['frightening', 'frightened', 'пугающий — испуганный'], ['worrying', 'worried', 'тревожный — встревоженный'], ['disappointing', 'disappointed', 'разочаровывающий — разочарованный'], ['annoying', 'annoyed', 'раздражающий — раздражённый'], ['confusing', 'confused', 'запутанный — сбитый с толку'], ['embarrassing', 'embarrassed', 'неловкий — смущённый'], ['amazing', 'amazed', 'поразительный — поражённый'], ['relaxing', 'relaxed', 'расслабляющий — спокойный'], ['satisfying', 'satisfied', 'приносящий удовлетворение — довольный'], ['shocking', 'shocked', 'шокирующий — потрясённый'], ['depressing', 'depressed', 'удручающий — подавленный']].map(([a, b, c]) => `<p><span class="pt-i">${a}</span><span class="pt-d">${b}</span><small lang="ru">${c}</small></p>`).join('')}</div>
    ${PT_ROWS(
      ['человек', 'cd-r', 'pt-people-ing', 'Человек тоже бывает boring', 'если скуку вызывает он сам', ['My uncle is boring. — с ним скучно', 'My uncle is bored. — ему скучно', 'She is an interesting person who is interested in everything.']],
      ['предлог', 'cd-u', 'pt-feel-prep', 'Какой предлог после -ed', 'запоминаем парой', ['interested <b>in</b> · bored <b>with</b> · tired <b>of</b>', 'worried <b>about</b> · excited <b>about</b> · frightened <b>of</b>', 'surprised <b>at / by</b> · disappointed <b>with</b> · satisfied <b>with</b>']],
      ['нет пары', 'cd-g', 'pt-no-pair', 'Слова без пары', 'похожи на причастия, но живут отдельно', ['delighted — delightful (не <s>delighting</s>)', 'scared — scary · impressed — impressive', 'stressed — stressful']],
    )}`);

  const after = PT_SEC('pt-after', 4, 'm', 'После существительного', 'Вместо who, which, that + глагол. Убираем местоимение и be.', `
    ${PT_LINE(['n', 'the man'], ['i', 'talking'], ['v', 'to Anna'])}<p class="cd-sub">= the man who is talking to Anna</p>
    ${PT_LINE(['n', 'the car'], ['d', 'parked'], ['v', 'outside'])}<p class="cd-sub">= the car which is parked outside</p>
    ${PT_ROWS(
      ['-ing', 'cd-r', 'pt-after-ing', 'Сам делает', 'сейчас или постоянно', ['Who is the girl dancing with Tom?', 'a road leading to the sea · a box containing old photos', 'People living near the airport complain about the noise.']],
      ['V3', 'cd-u', 'pt-after-v3', 'С ним сделали', 'любое время пассива', ['The jewels stolen last night were found today.', 'food sold in the street · a film based on a true story', 'Half of the people invited didn’t come.']],
      ['being', 'cd-m', 'pt-being', 'Делают прямо сейчас', 'being + V3', ['The house being built next door is huge.', 'Can you hear the song being played?', '✗ The house building next door is huge.'], 'Сравните: <i>the house <b>built</b> next door</i> — уже построен.'],
      ['одно V3', 'cd-g', 'pt-one-after', 'Одно слово, но после', 'речь о том, что с ними сделали или что осталось', ['The people questioned gave different answers.', 'the only ticket left · all the money spent · the problems discussed', '✗ the left ticket']],
      ['смысл', 'cd-g', 'pt-position', 'Место меняет смысл', 'concerned, involved, adopted', ['a concerned look — встревоженный взгляд', 'the people concerned — те, кого это касается', 'an involved story — запутанная · the people involved — участники', 'an adopted child — приёмный · the plan adopted — принятый']],
      ['нельзя', 'cd-g', 'pt-after-limits', 'Когда нужно who или which', 'четыре случая', ['✗ The boy breaking the window ran away.', 'The boy <b>who broke</b> the window ran away. — одно законченное действие', '✗ The student having won is Ann.', 'The student <b>who won</b> is Ann. — having не определяет, о ком речь', 'the book <b>I’m reading</b> — у глагола своё подлежащее', 'the woman <b>whose bag was stolen</b>'], 'Having + V3 после существительного возможно только между запятыми: <i>The man, <b>having read</b> the letter, left the room.</i>'],
      ['those', 'cd-g', 'pt-those', 'Those, anyone, there is', 'частые начала', ['Those living alone need more help.', 'Anyone wishing to leave may do so now.', 'There is someone waiting for you.', 'There’s nothing left to eat.']],
    )}`);

  const time = PT_SEC('pt-time', 5, 'm', 'Два действия вместе', 'Один человек, два действия. Второстепенное ставим в -ing.', `
    ${PT_LINE(['i', 'Walking'], ['v', 'home,'], ['n', 'I'], ['v', 'met an old friend.'])}
    ${PT_ROWS(
      ['вместе', 'cd-r', 'pt-same-time', 'Одновременно', 'как деепричастие «делая»', ['She sat by the fire, reading a letter.', 'Waiting for the bus, we talked about films.', 'He came in singing.']],
      ['сразу', 'cd-r', 'pt-at-once', 'Одно сразу за другим', 'короткие действия: -ing тоже подходит', ['Opening the door, he saw a stranger.', 'Taking off his shoes, he walked into the water.'], 'Если первое действие долгое или важно, что оно закончено, берите <b>having + V3</b>.'],
      ['when', 'cd-g', 'pt-conj', 'Союз + причастие', 'when, while, once, until, if, unless, although, as', ['While cooking, she listens to the radio.', 'When asked about it, he laughed.', 'Once opened, the juice keeps for three days.', 'As shown in the picture, the door is on the left.', '✗ Because being late, he ran.', '✗ As soon as arriving, she called.'], 'После because, as soon as, so that нужна полная фраза.'],
      ['on', 'cd-g', 'pt-prep', 'Предлог + -ing', 'before, after, since, on, by, without, instead of', ['Before leaving, turn off the light.', 'On hearing the news, she sat down. — услышав', 'You learn by making mistakes. — делая', 'He left without saying goodbye. — не попрощавшись'], 'По-русски это часто деепричастие. По-английски после предлога стоит герундий, внешне он такой же.'],
    )}`);

  const having = PT_SEC('pt-having', 6, 'm', 'Having done: раньше', 'Первое действие закончилось до второго. Как «сделав».', `
    ${PT_LINE(['h', 'Having locked'], ['v', 'the door,'], ['n', 'she'], ['v', 'went to bed.'])}
    ${PT_ROWS(
      ['active', 'cd-u', 'pt-having-active', 'Having + V3', 'сам сделал раньше', ['Having lost his key, he had to wait outside.', 'Having lived in Rome for years, she speaks good Italian.', 'Having said goodbye, we left.', '✗ Having wrote the email, I sent it.']],
      ['passive', 'cd-m', 'pt-having-been', 'Having been + V3', 'с ним это сделали раньше', ['Having been told the truth, she calmed down.', 'Having been closed for a year, the museum is open again.', 'Having been warned about the road, we drove slowly.'], 'Часто хватает одного V3: <i><b>Warned</b> about the road, we drove slowly.</i>'],
      ['not', 'cd-g', 'pt-having-not', 'Не сделав', 'not having + V3', ['Not having read the book, I can’t judge it.', 'Never having met him, I was nervous.']],
      ['выбор', 'cd-g', 'pt-having-choice', 'Doing или having done?', 'важно, что первое закончено', ['<b>Having done</b> my homework, I went out. — сначала сделал', '<b>Doing</b> my homework, I listened to music. — вместе', 'After doing my homework, I went out. — проще, для разговора']],
    )}`);

  const reason = PT_SEC('pt-reason', 7, 'm', 'Причина', 'Вместо because, since, as. Обычно стоит в начале.', `
    ${PT_LINE(['i', 'Not knowing'], ['v', 'the way,'], ['n', 'we'], ['v', 'asked a policeman.'])}
    ${PT_ROWS(
      ['being', 'cd-r', 'pt-reason-being', 'Being, having, knowing, wanting', 'состояние — причина', ['Being the youngest, he got the smallest room.', 'Having no money, I stayed at home.', 'Wanting to help, she stayed late.', 'Not being a doctor, I can’t advise you.'], '<i>Having no money</i> — «не имея денег». Это have в форме -ing, а не having + V3.'],
      ['V3', 'cd-u', 'pt-reason-v3', 'V3: что почувствовал, что с ним сделали', '= because he was …', ['Tired of waiting, we left.', 'Worried about the exam, he couldn’t sleep.', 'Surrounded by the sea, the town is cool in summer.']],
      ['having', 'cd-m', 'pt-reason-having', 'Причина в прошлом', 'having + V3', ['Having eaten too much, I felt sleepy.', 'Having been ill for a week, she missed the test.']],
    )}`);

  const cond = PT_SEC('pt-cond', 8, 'a', 'Условие и уступка', '«Если» и «хотя» без полной фразы. Почти всегда V3.', `
    ${PT_LINE(['d', 'Used'], ['v', 'carefully,'], ['n', 'the knife'], ['v', 'will last for years.'])}<p class="cd-sub">= If it is used carefully, …</p>
    ${PT_ROWS(
      ['если', 'cd-u', 'pt-if', 'V3 вместо if … is', 'if и unless можно оставить', ['Seen from space, the Earth is blue.', 'If asked, say you know nothing.', 'Unless told otherwise, stay here.', 'If necessary, call me. — be уходит и перед прилагательным']],
      ['if -ing', 'cd-r', 'pt-if-ing', '-ing с условием', 'реже; часто «двигаясь, глядя»', ['Turning left, you will see the bank.', 'When travelling alone, keep your phone charged.']],
      ['хотя', 'cd-m', 'pt-although', 'Although, though, even if + причастие', 'союз обязателен, иначе смысл теряется', ['Although built in 1890, the lift still works.', 'Though feeling ill, she went to work.', 'Even if invited, I won’t go.'], 'Без причастия: <i>Though tired, he kept running.</i> С предлогом: <i>Despite being tired, he kept running.</i>'],
    )}`);

  const result = PT_SEC('pt-result', 9, 'a', 'Результат и способ', 'После главной части, через запятую.', `
    ${PT_LINE(['v', 'A tree fell on the line,'], ['i', 'leaving'], ['v', 'the village without power.'])}
    ${PT_ROWS(
      ['итог', 'cd-r', 'pt-result-ing', 'Запятая + -ing', '= and this … ; относится ко всей первой части', ['The boiler exploded, destroying the kitchen.', 'It rained for a week, causing floods.', 'Prices rose, making life harder.'], 'Здесь -ing может относиться не к подлежащему, а ко всему событию.'],
      ['thus', 'cd-g', 'pt-thus', 'Thus, thereby + -ing', 'официально: «тем самым»', ['They closed two offices, thereby saving a lot of money.', 'The new road is shorter, thus cutting travel time.']],
      ['как', 'cd-r', 'pt-manner', 'Как именно', 'каким образом, в какой позе', ['She came running to meet us.', 'He spent the day lying on the sofa.', 'I cut my finger opening a tin.']],
      ['followed', 'cd-u', 'pt-followed', 'Followed by, accompanied by', 'что идёт следом или вместе', ['Dinner was served, followed by coffee.', 'Children accompanied by an adult pay nothing.']],
    )}`);

  const subject = PT_SEC('pt-subject', 10, 'm', 'Чьё это действие?', 'Главное правило оборотов: действие причастия совершает подлежащее главной части.', `
    ${PT_LINE(['i', 'Reading'], ['v', 'the letter,'], ['n', 'Kate'], ['v', 'began to cry.'])}<p class="cd-sub">Кто читал? Kate. Кто заплакал? Kate. Всё верно.</p>
    <h3 class="cd-h3">Что получилось на самом деле?</h3><p class="cd-sub">Нажмите на фразу — узнаете, что в ней сказано.</p>
    <div class="cd-traps pt-dangle">${PT_DANGLE.map(([bad, sense, good]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb" lang="en"><s>${bad}</s></span><span class="cd-tg" hidden><small>😮 ${sense}</small><span lang="en">✓ ${good}</span></span></button>`).join('')}</div>
    ${PT_ROWS(
      ['починить', 'cd-g', 'pt-fix', 'Три способа исправить', 'выберите самый простой', ['Поменять подлежащее: Reading the letter, <b>she</b> began to cry.', 'Вернуть полную фразу: <b>While she was</b> reading the letter, the phone rang.', 'Дать обороту своё подлежащее: <b>With the children</b> sleeping, we could talk.']],
      ['it / there', 'cd-g', 'pt-it-there', 'It и there в главной части', 'почти всегда ошибка', ['✗ Coming home, it was dark.', 'When I came home, it was dark.', '✗ Entering the room, there was a strange smell.', 'Entering the room, I noticed a strange smell.']],
      ['рядом', 'cd-g', 'pt-near', 'Ставьте причастие рядом со своим словом', 'иначе смысл сдвигается', ['I saw a dog running to school. — в школу бежала собака', 'Running to school, I saw a dog. — бежал я']],
    )}`);

  const own = PT_SEC('pt-own', 11, 'a', 'Оборот со своим подлежащим', 'Подлежащие разные, но сказать коротко всё же можно.', `
    ${PT_LINE(['v', 'With'], ['n', 'the children'], ['i', 'sleeping,'], ['v', 'we could talk.'])}
    ${PT_ROWS(
      ['with', 'cd-r', 'pt-with', 'With + кто / что + причастие', 'живая речь и тексты', ['With exams coming, the library is full. — процесс', 'With my leg broken, I can’t drive. — результат', 'She sat with her eyes closed.', 'Without anyone noticing, he left the room.']],
      ['без with', 'cd-m', 'pt-absolute', 'Существительное + причастие', 'книжный стиль', ['The sun having set, we made a fire.', 'The meeting being over, everyone left.', 'There being no bus, we had to walk.', 'He stood there, arms folded.']],
      ['готово', 'cd-g', 'pt-absolute-set', 'Готовые выражения', 'их знают все', ['Weather permitting, we’ll eat outside. — если погода позволит', 'All things considered, it was a good year. — в общем и целом', 'That said, I still like him. — и всё же']],
    )}`);

  const object = PT_SEC('pt-object', 12, 'm', 'Глагол + кого / что + причастие', 'Вижу, как он идёт. Держу дверь открытой. Чиню машину в сервисе.', `
    ${PT_LINE(['v', 'I saw'], ['n', 'him'], ['i', 'crossing'], ['v', 'the road.'])}${PT_LINE(['v', 'I had'], ['n', 'my car'], ['d', 'repaired.'])}
    ${PT_ROWS(
      ['see', 'cd-r', 'pt-senses', 'See, hear, watch, feel, notice, smell', '-ing — застал процесс', ['I heard someone crying.', 'Can you smell something burning?', 'I felt my hands shaking.'], '<i>I saw him <b>cross</b> the road</i> — видел всё от начала до конца. <i>I saw him <b>crossing</b></i> — увидел в процессе. После can see, can hear, can smell — только -ing: <i>I can hear her singing</i>.'],
      ['see + V3', 'cd-u', 'pt-senses-v3', 'Увидел или услышал, как что-то сделали', 'V3', ['I heard my name called.', 'We saw the old tower destroyed.', 'I’ve never seen him beaten.']],
      ['find', 'cd-r', 'pt-find', 'Find, catch, leave, keep', 'в каком состоянии', ['I found him sleeping on the floor.', 'They caught a boy stealing apples.', 'Don’t leave the engine running.', 'Sorry to keep you waiting.', 'Keep the door locked. · We found the window broken.']],
      ['have', 'cd-u', 'pt-have-done', 'Have / get something done', 'делает мастер или случилась неприятность', ['I’m having my hair cut at three.', 'We need to get the roof repaired.', 'She had her bag stolen.', '✗ I cut my hair at the salon. — если стриг мастер'], 'Порядок важен: <i>I <b>had</b> my car <b>washed</b></i> — помыли мне. <i>I <b>had washed</b> my car</i> — помыл сам, раньше.'],
      ['want', 'cd-u', 'pt-want-done', 'Want, need, like + что + V3', 'хочу, чтобы было сделано', ['I want this room cleaned by five.', 'I’d like my steak well done.', 'He couldn’t make himself heard.']],
      ['have -ing', 'cd-r', 'pt-have-ing', 'Have / get + кого + -ing', 'довёл до того, что…', ['Her story had us all laughing.', 'Can you get this old radio working?']],
    )}<p class="cd-sub">Выбор между to do, do и doing после глаголов — в разделе <a href="#theory/infinitive/ig-senses">Infinitive · -ing</a>.</p>`);

  const phrases = PT_SEC('pt-phrases', 13, 'm', 'Готовые выражения', 'Эти причастия стали предлогами, союзами и вводными словами. Правило о подлежащем на них не действует.', `
    ${PT_CHIPS([['considering', 'учитывая, если учесть'], ['given', 'учитывая, при'], ['including', 'включая'], ['excluding', 'исключая, не считая'], ['regarding · concerning', 'относительно, по поводу'], ['following', 'после, вслед за'], ['according to', 'согласно, по словам'], ['owing to', 'из-за'], ['depending on', 'в зависимости от'], ['judging by / from', 'судя по'], ['compared with / to', 'по сравнению с'], ['provided (that) · providing', 'при условии что'], ['supposing · assuming', 'предположим, если'], ['seeing (that)', 'раз уж'], ['generally speaking', 'вообще говоря'], ['strictly speaking', 'строго говоря'], ['frankly speaking', 'откровенно говоря'], ['speaking of', 'кстати о'], ['taking everything into account', 'принимая всё во внимание'], ['having said that', 'и всё же, при этом']])}
    ${PT_ROWS(
      ['пример', 'cd-g', 'pt-phrases-ex', 'В предложениях', 'подлежащее может быть любым', ['Considering his age, he runs very fast.', 'Judging by the smell, dinner is ready.', 'Given the price, the room was terrible.', 'You can go provided you are back by ten.', 'Speaking of holidays, where are you going this year?']],
      ['-ing / V3', 'cd-g', 'pt-phrases-pair', 'Не перепутайте форму', 'русское слово не подскажет', ['<b>compared</b> with last year (не comparing)', '<b>judging</b> by his face (не judged)', '<b>given</b> the weather (не giving)', '<b>according</b> to Tom (не accorded)']],
    )}`);

  const confuse = PT_SEC('pt-confuse', 14, 'm', 'Не перепутайте', 'Одинаковый вид, разная работа.', `
    ${PT_DUO(`${PT_LINE(['i', 'a sleeping child'])}<small>причастие: ребёнок спит</small>`, `${PT_LINE(['v', 'a sleeping bag'])}<small>герундий: мешок для сна, сам он не спит</small>`)}
    ${PT_ROWS(
      ['-ing', 'cd-g', 'pt-gerund', 'Причастие или герундий?', 'герундий отвечает на вопрос «что?»', ['<b>Cooking</b> is fun. — что? герундий', 'The man <b>cooking</b> dinner is Dad. — какой? причастие', '<b>Using</b> this map is easy. — герундий', '<b>Using</b> this map, we found the hotel. — причастие'], 'Подсказка: после оборота-причастия идёт запятая и новое подлежащее, после герундия — сразу глагол.'],
      ['-ed', 'cd-g', 'pt-past-v3', 'V3 или Past Simple?', 'ищите второй глагол', ['The people <b>invited</b> to the party came late. — invited: V3, главный глагол came', 'The people <b>invited</b> us to the party. — Past Simple']],
      ['сущ.', 'cd-g', 'pt-ing-noun', '-ing давно стало существительным', 'есть артикль и множественное число', ['a tall building · two meetings · a good beginning', 'my belongings · the following']],
      ['прил.', 'cd-g', 'pt-ed-noun', '-ed от существительного', 'глагола здесь нет', ['a talented girl · a long-haired dog · a three-legged table']],
    )}`);

  const ru = PT_SEC('pt-ru', 15, 'm', 'С русского на английский', 'Русских причастий и деепричастий больше, поэтому дословный перевод часто подводит.', `
    <div class="cd-inv">${[
      ['читающий', 'the boy <b>reading</b> a book'], ['читавший вчера, прочитавший', 'the boy <b>who read / has read</b> the book'], ['прочитанный', 'the book <b>read</b> by everyone'], ['строящийся (его строят)', 'the house <b>being built</b>'], ['улыбающийся (сам)', 'a <b>smiling</b> girl'], ['читая', '<b>Reading</b> the book, he laughed.'], ['прочитав', '<b>Having read</b> the book, he returned it.'], ['не зная', '<b>Not knowing</b> the answer, …'], ['будучи', '<b>Being</b> a doctor, she knew what to do.'], ['когда его спросили', '<b>When asked</b>, he smiled.'],
    ].map(([a, b]) => `<div class="cd-invr"><p class="pt-from">${a}</p><p class="cd-invb" lang="en">${b}</p></div>`).join('')}</div>
    ${PT_ROWS(
      ['-вший', 'cd-g', 'pt-ru-vsh', 'Причастия на -вший', 'обычно who + глагол', ['человек, позвонивший вчера — the man <b>who called</b> yesterday', 'опоздавшие ученики — the pupils <b>who were late</b>', '✗ the man calling yesterday']],
      ['-ся', 'cd-g', 'pt-ru-sya', 'Причастия на -ся', 'смотрите, кто действует', ['смеющийся ребёнок — a <b>laughing</b> child: сам', 'обсуждающийся вопрос — the question <b>being discussed</b>: его обсуждают', 'открывающаяся дверь — an <b>opening</b> door: сама']],
      ['место', 'cd-g', 'pt-ru-place', 'Длинный оборот — после слова', 'по-русски он может стоять и до', ['стоящая у окна девушка — the girl <b>standing by the window</b>', 'написанное в 1900 году письмо — a letter <b>written in 1900</b>']],
    )}`);

  const comma = PT_SEC('pt-comma', 16, 'm', 'Запятые и стиль', 'Запятая зависит от места и смысла.', PT_ROWS(
      ['начало', 'cd-g', 'pt-comma-start', 'Оборот впереди', 'запятая нужна', ['Arriving at the hotel, we went straight to bed.', 'Built in 1880, the bridge is still strong.']],
      ['после сущ.', 'cd-g', 'pt-comma-noun', 'Оборот после существительного', 'запятых нет, если он объясняет, о ком речь', ['The boy <b>sitting next to me</b> is Leo. — какой именно мальчик', 'Leo, <b>sitting next to me</b>, was very quiet. — и так ясно, кто: две запятые']],
      ['конец', 'cd-g', 'pt-comma-end', 'Оборот в конце', 'запятая, если он относится к подлежащему или ко всей фразе', ['Tom watched the boys, <b>smiling</b>. — улыбался Том', 'Tom watched the boys <b>smiling</b>. — улыбались мальчики']],
      ['стиль', 'cd-g', 'pt-style', 'Где это уместно', 'разговор, текст, экзамен', ['Разговор: a broken chair, the man standing there, have it done.', 'Рассказ: Closing her eyes, she counted to ten.', 'Официально: Having considered your letter, we agree.', 'В обычной речи вместо Having… говорят: After I’d finished…']],
    ));

  const exams = PT_SEC('pt-exams', 17, '', 'Причастия на экзаменах', 'Где чаще всего проверяют эту тему.', PT_ROWS(
      ['ЕГЭ', 'cd-u', 'pt-ege', 'Грамматика и словообразование', 'из начальной формы получить причастие или прилагательное', ['a cup ___ (MAKE) in China → <b>made</b>', 'the girl ___ (STAND) by the door → <b>standing</b>', 'a very ___ (INTEREST) story → <b>interesting</b>'], 'Сначала проверьте, есть ли в предложении главный глагол. Если есть и нет союза, в пропуске, скорее всего, причастие.'],
      ['IELTS', 'cd-u', 'pt-ielts', 'Описание графика', 'второе действие — через -ing', ['Sales rose sharply, <b>reaching</b> two million in 2010.', 'The number fell, <b>followed</b> by a slow recovery.', '<b>Compared</b> with 2005, the figure was twice as high.']],
      ['эссе', 'cd-u', 'pt-essay', 'Эссе', 'одного-двух оборотов достаточно', ['<b>Given</b> these facts, the answer is clear.', 'Many people work from home, <b>saving</b> time and money.', '<b>All things considered</b>, the plan has more advantages.']],
      ['C1 · C2', 'cd-u', 'pt-c1', 'Преобразование предложений', 'закончить фразу с ключевым словом', ['HAVING · After he had lost his job, he moved. → <b>Having lost his job</b>, he moved.', 'WITH · My arm was broken, so I couldn’t write. → I couldn’t write <b>with my arm broken</b>.']],
    ));

  const traps = PT_SEC('pt-traps', 18, '', 'Ловушки', 'Нажмите на ошибку — увидите, как правильно.', `
    <div class="cd-traps">${PT_TRAPS.map(([bad, good, why]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb" lang="en"><s>${bad}</s></span><span class="cd-tg" hidden><span lang="en">✓ ${good}</span><small>${why}</small></span></button>`).join('')}</div>`);

  const quiz = PT_SEC('pt-check', 19, '', 'Проверьте себя', 'Шестнадцать вопросов по всему правилу.', `
    <ol class="cd-quiz">${PT_QUIZ.map(([q, opts, why, ref], i) => `<li class="cd-q" data-ok="${opts[0].replace(/"/g, '&quot;')}"><p lang="en">${q.replace('___', '<span class="cd-gap">___</span>')}</p><div class="cd-qo">${[...opts.slice(i % 3), ...opts.slice(0, i % 3)].map(o => `<button type="button" lang="en">${o}</button>`).join('')}</div><p class="cd-qw" hidden>${why} <a href="#${ref}">Правило ↑</a></p></li>`).join('')}</ol>
    <p class="cd-score" aria-live="polite"></p>`);

  return [core, forms, before, feelings, after, time, having, reason, cond, result, subject, own, object, phrases, confuse, ru, comma, exams, traps, quiz].join('\n');
}

const PARTICIPLES_RULE_CONTENT = `<div class="mv sv ig cd pt" id="pt-root" lang="ru">
<header class="mv-hero sv-hero" id="pt-top"><h1>Participles</h1><p>Причастия: Participle I (doing) и Participle II (done). От boring и bored до Having finished и Weather permitting. Главное — в карточках, подробности раскрываются по нажатию.</p>
<div class="mv-chips"><span class="mv-chip">boiling water</span><span class="mv-chip">a broken cup</span><span class="mv-chip">the man standing there</span><span class="mv-chip">Having finished…</span><span class="mv-chip">have it done</span><span class="mv-chip">with her eyes closed</span></div>
<p class="pt-legend" aria-label="Цвета форм"><span class="pt-i">V-ing</span><span class="pt-d">V3</span><span class="pt-h">having + V3</span><span class="pt-p">being + V3</span><span class="pt-n">кто или что</span></p></header>
<nav class="mv-nav" aria-label="Разделы правила"><a href="#pt-core">0 Суть</a><a href="#pt-forms">1 Формы</a><a href="#pt-before">2 Перед сущ.</a><a href="#pt-feelings">3 Boring · bored</a><a href="#pt-after">4 После сущ.</a><a href="#pt-time">5 Вместе</a><a href="#pt-having">6 Having done</a><a href="#pt-reason">7 Причина</a><a href="#pt-cond">8 Если · хотя</a><a href="#pt-result">9 Результат</a><a href="#pt-subject">10 Чьё действие</a><a href="#pt-own">11 With…</a><a href="#pt-object">12 See · have</a><a href="#pt-phrases">13 Выражения</a><a href="#pt-confuse">14 Не путать</a><a href="#pt-ru">15 С русского</a><a href="#pt-comma">16 Запятые</a><a href="#pt-exams">17 Экзамены</a><a href="#pt-traps">18 Ловушки</a><a href="#pt-check">19 Проверка</a></nav>
${ptSections()}
</div>`;

const ptLinks = html => html.replace(/href="#(pt-[^"]+)"/g, (_, id) => 'href="#theory/participles/' + id + '" data-pt-anchor="' + id + '"');
function participlesRuleHtml(prefix = '') {
  const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
  return ptLinks(PARTICIPLES_RULE_CONTENT.replace(/ id="([^"]+)"/g, (_, id) => ' id="' + safePrefix + id + '" data-pt-id="' + id + '"'));
}
function revealParticiplesAnchor(container, anchor) {
  const root = container?.matches?.('.pt') ? container : container?.querySelector?.('.pt');
  const id = String(anchor || '').replace(/^#?(?:theory\/participles\/)?/, '');
  if (!id || !root) return;
  if (id === 'pt-kitchen') { document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
  const target = root.dataset.ptId === id ? root : root.querySelector(`[data-pt-id="${CSS.escape(id)}"]`);
  if (!target) return;
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details')) node.open = true;
  const spot = target.closest('details') || target;
  const scrollArea = root.closest('.reference-reader,.rule-dialog-content');
  if (scrollArea) {
    const nav = root.querySelector('.mv-nav');
    scrollArea.scrollTop += spot.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top - (nav?.getBoundingClientRect().height || 0) - 16;
  } else spot.scrollIntoView({ block: 'start', behavior: 'instant' });
}
function initialiseParticiplesRule(container) {
  const root = container?.matches?.('.pt') ? container : container?.querySelector?.('.pt');
  if (!root || root.dataset.initialised) return;
  root.dataset.initialised = 'true';
  let score = 0, answered = 0;
  const pick = (selector, el) => el.parentElement.querySelectorAll(selector).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const pop = (out, html) => { out.innerHTML = ptLinks(html); out.classList.remove('cd-pop'); void out.offsetWidth; out.classList.add('cd-pop'); };
  root.addEventListener('click', event => {
    const t = event.target;
    const link = t.closest?.('[data-pt-anchor]');
    if (link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { event.preventDefault(); event.stopPropagation(); revealParticiplesAnchor(root, link.dataset.ptAnchor); return; }
    const vb = t.closest?.('.pt-vb'), mb = t.closest?.('.pt-mb');
    if (vb || mb) { const box = t.closest('.pt-picker'); if (vb) { box.dataset.v = vb.dataset.v; pick('.pt-vb', vb); } else { box.dataset.m = mb.dataset.m; pick('.pt-mb', mb); } pop(box.querySelector('.cd-bout'), ptPickOut(Number(box.dataset.v), Number(box.dataset.m))); return; }
    const sb = t.closest?.('.pt-sb');
    if (sb) { pick('.pt-sb', sb); pop(sb.closest('.pt-reduce').querySelector('.cd-bout'), ptStepOut(Number(sb.dataset.s))); return; }
    const trap = t.closest?.('.cd-trap');
    if (trap) { const on = trap.getAttribute('aria-expanded') !== 'true'; trap.setAttribute('aria-expanded', String(on)); trap.querySelector('.cd-tg').hidden = !on; return; }
    const qo = t.closest?.('.cd-qo button');
    if (qo) {
      const q = qo.closest('.cd-q'); if (q.classList.contains('done')) return;
      const ok = qo.textContent === q.dataset.ok; q.classList.add('done', ok ? 'ok' : 'bad'); answered++; if (ok) score++;
      q.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.dataset.ok) b.classList.add('right'); }); if (!ok) qo.classList.add('wrong');
      q.querySelector('.cd-gap').textContent = q.dataset.ok; q.querySelector('.cd-qw').hidden = false;
      const total = root.querySelectorAll('.cd-q').length; root.querySelector('.cd-score').textContent = answered === total ? `Итог: ${score} из ${total}` : `Верно: ${score} из ${answered}`;
    }
  });
}
