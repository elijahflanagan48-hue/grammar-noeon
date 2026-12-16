"use strict";
/* Правило «Инверсия»: интерактивная страница поверх токенов .mv / .sv / .ig / .cd. Без ответов банка и данных проверки.
   Сверка: British Council LearnEnglish (C1: inversion after negative adverbials, inversion and conditionals), Swan «Practical English Usage» (270–272),
   Bruening «Subject Auxiliary Inversion» (University of Delaware), Longman Preparation Course for the TOEFL Test (Skills 15–19), материалы ETS. */
const IV_LV = { b: ['Базовый', 'iv-b'], m: ['Средний', 'iv-m'], a: ['Продвинутый', 'iv-a'] };
const IV_SEC = (id, n, lv, title, lead, body) => `<section class="mv-sec" id="${id}"><h2><span class="mv-num">${n}</span>${title}${lv ? `<span class="iv-lv ${IV_LV[lv][1]}">${IV_LV[lv][0]}</span>` : ''}</h2>${lead ? `<p class="mv-lead">${lead}</p>` : ''}${body}</section>`;
const IV_ROW = (tag, cls, id, title, sub, exs, note = '') => `<details class="sv-row ${cls}" id="${id}"><summary><span class="sv-v ${cls}">${tag}</span><span class="sv-rt">${title}<small>${sub}</small></span></summary><div class="sv-rb"><ul class="sv-exs">${exs.map(e => e.startsWith('✗') ? `<li class="sv-no"><s>${e.slice(2)}</s></li>` : `<li>${e}</li>`).join('')}</ul>${note ? `<p class="sv-rn">${note}</p>` : ''}</div></details>`;
/* Схема порядка слов: t — триггер, a — вспомогательный или весь глагол, s — подлежащее, v — остальное. */
const IV_LINE = (...parts) => `<p class="iv-line" lang="en">${parts.map(([k, t]) => `<span class="iv-${k}">${t}</span>`).join(' ')}</p>`;
const IV_EX = (en, ru) => `<div class="cd-ex"><p lang="en">${en}</p><small>${ru}</small></div>`;

/* ---- Станок: любую фразу превращаем в инверсию по шагам ---- */
const IV_BASE = [
  { n: 'I have seen such a storm.', s: 'I', S: 'I', a: 'have', r: 'seen such a storm', had: 'have уже есть в предложении', tr: ['Never', 'Rarely', 'Nowhere'] },
  { n: 'She works at weekends.', s: 'she', S: 'She', a: 'does', r: 'work at weekends', had: 'вспомогательного нет: works = does + work', tr: ['Rarely', 'Seldom', 'Only in winter'] },
  { n: 'They knew the truth.', s: 'they', S: 'They', a: 'did', r: 'know the truth', had: 'вспомогательного нет: knew = did + know', tr: ['Little', 'At no time', 'Only later'] },
  { n: 'You can leave the door open.', s: 'you', S: 'You', a: 'can', r: 'leave the door open', had: 'can уже есть в предложении', tr: ['Under no circumstances', 'On no account', 'Only in summer'] },
  { n: 'He was late.', s: 'he', S: 'He', a: 'was', r: 'late', had: 'be сам встаёт вперёд, did не нужен', tr: ['Never', 'Not once', 'Rarely'] },
  { n: 'We had closed our eyes.', s: 'we', S: 'We', a: 'had', r: 'closed our eyes', had: 'had уже есть в предложении', tr: ['Hardly', 'No sooner', 'Scarcely'], tail: { Hardly: 'when the phone rang', 'No sooner': 'than the phone rang', Scarcely: 'when the phone rang' } },
];
function ivMachineOut(b, t) {
  const d = IV_BASE[b], trig = d.tr[t] || d.tr[0], tail = d.tail?.[trig] ? ' ' + d.tail[trig] : '';
  return `<ol class="iv-steps"><li><b>Обычная фраза:</b> <i lang="en">${d.n}</i></li><li><b>Вспомогательный глагол:</b> <span class="iv-a">${d.a}</span> — ${d.had}.</li><li><b>Ставим его перед подлежащим:</b></li></ol>${IV_LINE(['t', trig], ['a', d.a], ['s', d.s], ['v', d.r + tail + '.'])}`;
}

/* ---- Определитель: что вынесено вперёд и что происходит с порядком слов ---- */
const IV_FIND = [
  ['never', 1, 'Never have I seen such a mess.', 'iv-never'], ['rarely · seldom', 1, 'Seldom does he smile.', 'iv-never'], ['little', 1, 'Little did we know.', 'iv-little'],
  ['often', 0, 'Often we have lunch outside.', 'iv-false'], ['here', 2, 'Here comes the bus. Но: Here it comes.', 'iv-here'], ['hardly … when', 1, 'Hardly had I sat down when he called.', 'iv-hardly'],
  ['hardly anyone', 0, 'Hardly anyone came.', 'iv-false'], ['not only', 1, 'Not only is it cheap, but it also works.', 'iv-not-only'], ['only then', 1, 'Only then did I understand.', 'iv-only'],
  ['only Tom', 0, 'Only Tom knew.', 'iv-false'], ['only when + фраза', 3, 'Only when he left did I relax.', 'iv-only'], ['not until + фраза', 3, 'Not until he left did I relax.', 'iv-not-until'],
  ['it was not until', 0, 'It was not until he left that I relaxed.', 'iv-cleft'], ['at no time', 1, 'At no time was I afraid.', 'iv-no'], ['in no time', 0, 'In no time we were home.', 'iv-false'],
  ['under no circumstances', 1, 'Under no circumstances should you pay.', 'iv-no'], ['so + прилагательное', 1, 'So cold was it that we left.', 'iv-so-such'], ['so / neither', 1, 'So do I. Neither can she.', 'iv-so'],
  ['on the wall', 2, 'On the wall hung a map.', 'iv-place'], ['yesterday', 0, 'Yesterday we stayed at home.', 'iv-false'], ['I wonder where', 0, 'I wonder where she is.', 'iv-embedded'], ['had / were / should', 1, 'Had I known, I would have called.', 'iv-cond'],
];
const IV_KIND = [['Инверсии нет', 'n'], ['Вспомогательный глагол перед подлежащим', 'y'], ['Весь глагол перед существительным', 'w'], ['Инверсия в главной части', 'y']];
function ivFindOut(i) {
  const [name, k, ex, ref] = IV_FIND[i];
  return `<p class="iv-fk iv-k-${IV_KIND[k][1]}">${IV_KIND[k][0]}</p><p class="iv-fx"><b lang="en">${name}</b> <i lang="en">${ex}</i></p><a href="#${ref}">Подробно ↓</a>`;
}

const IV_FLIP = [
  ['We have [never] seen such a sunset.', '[Never have we] seen such a sunset.', 'never'],
  ['I understood the joke [only later].', '[Only later did I] understand the joke.', 'only later'],
  ['You should [on no account] open it.', '[On no account should you] open it.', 'запрет'],
  ['The wind was [so strong] that we stayed in.', '[So strong was the wind] that we stayed in.', 'so … that'],
  ['[If] I had known, I would have come.', '[Had I] known, I would have come.', 'без if'],
  ['A small church stood [on the hill].', '[On the hill stood] a small church.', 'место'],
];
const IV_TRAPS = [
  ['Never I have seen it.', 'Never <b>have I</b> seen it.', 'Отрицание впереди требует инверсии.'],
  ['Rarely does she makes mistakes.', 'Rarely does she <b>make</b> mistakes.', 'Окончание ушло в does, глагол — в начальной форме.'],
  ['Only when did he leave I relaxed.', 'Only when he left <b>did I relax</b>.', 'Переворачивается главная часть, а не придаточная.'],
  ['Hardly had I sat down than he called.', 'Hardly had I sat down <b>when</b> he called.', 'Пара к hardly — when, к no sooner — than.'],
  ['Not only she sings, but she also dances.', 'Not only <b>does she sing</b>, but she also dances.', 'Инверсия нужна в первой части.'],
  ['Not only does she sing, but does she also dance.', 'Not only does she sing, but <b>she also dances</b>.', 'После but порядок прямой.'],
  ['Under no circumstances you shouldn’t pay.', 'Under no circumstances <b>should you</b> pay.', 'Второе not не нужно.'],
  ['Could you tell me where is the exit?', 'Could you tell me where the exit <b>is</b>?', 'В косвенном вопросе порядок прямой.'],
  ['I like tea. — So I do. (= я тоже)', 'I like tea. — <b>So do I.</b>', 'So I do значит «и правда, люблю».'],
  ['I don’t smoke. — Neither I do.', 'I don’t smoke. — <b>Neither do I.</b>', 'После neither сначала глагол.'],
  ['Here is coming the bus!', 'Here <b>comes</b> the bus!', 'После here и there — Present Simple.'],
  ['Here comes he!', 'Here <b>he comes</b>!', 'С местоимением порядок прямой.'],
  ['On the wall did hang a map.', 'On the wall <b>hung</b> a map.', 'После места впереди do, does, did не нужны.'],
  ['Hadn’t I known, I would have gone.', '<b>Had I not</b> known, I would have gone.', 'В условии без if not не сокращается.'],
  ['Should she calls, tell me.', 'Should she <b>call</b>, tell me.', 'После should — начальная форма.'],
  ['It was only then that did I understand.', 'It was only then that <b>I understood</b>.', 'В обороте It was… that инверсии нет.'],
];
const IV_QUIZ = [
  ['Do you know what time ___?', ['the shop opens', 'does the shop open', 'opens the shop'], 'Косвенный вопрос — порядок прямой.', 'iv-embedded'],
  ['Who ___ this cake? It’s delicious!', ['made', 'did make', 'did he make'], 'Who — подлежащее, did не нужен.', 'iv-subject-q'],
  ['My sister can’t drive, and ___.', ['neither can I', 'neither I can', 'so can I'], 'Neither + can + подлежащее.', 'iv-so'],
  ['Where are my gloves? — ___!', ['Here they are', 'Here are they', 'Here do they be'], 'С местоимением порядок прямой.', 'iv-pronoun'],
  ['Never before ___ such a clear sky.', ['had they seen', 'they had seen', 'had seen they'], 'Never before впереди: had перед подлежащим.', 'iv-never'],
  ['No sooner had we sat down ___ the bell rang.', ['than', 'when', 'that'], 'Пара к no sooner — than.', 'iv-hardly'],
  ['Not only ___ the guitar, but he also writes songs.', ['does he play', 'he plays', 'plays he'], 'Not only + does + подлежащее.', 'iv-not-only'],
  ['Only after the film ended ___ his phone.', ['did Mark check', 'Mark checked', 'checked Mark'], 'Инверсия — в главной части.', 'iv-only'],
  ['It was not until Friday that ___ the answer.', ['we got', 'did we get', 'got we'], 'It was… that — порядок прямой.', 'iv-cleft'],
  ['On no account ___ this button.', ['must you press', 'you must press', 'you mustn’t press'], 'On no account + must + подлежащее, без not.', 'iv-no'],
  ['___ the noise that I couldn’t sleep.', ['Such was', 'So was', 'Such it was'], 'Без прилагательного — such + be.', 'iv-so-such'],
  ['___ any problems, please call this number.', ['Should you have', 'Would you have', 'Had you have'], 'Should заменяет if.', 'iv-cond'],
  ['Behind the curtain ___ two small children.', ['were', 'was', 'did be'], 'Глагол согласуется с two small children.', 'iv-place'],
  ['She is very tall, as ___.', ['are both her brothers', 'do both her brothers', 'have both her brothers'], 'As повторяет be первой части.', 'iv-compare'],
];
const IV_MARK = s => s.replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');

function ivSections() {
  const core = IV_SEC('iv-core', 0, '', 'Что такое инверсия', 'Обычно сначала подлежащее, потом глагол. Инверсия ставит глагол вперёд. Есть два вида.', `
    <div class="cd-worlds"><div class="cd-world cd-u"><p class="cd-wt">1 · Вспомогательный глагол впереди</p><p>Как в вопросе, но часто это не вопрос. Нет вспомогательного — добавляем <b>do, does, did</b>.</p>${IV_LINE(['t', 'Never'], ['a', 'have'], ['s', 'I'], ['v', 'felt so happy.'])}${IV_LINE(['t', 'Rarely'], ['a', 'does'], ['s', 'he'], ['v', 'smile.'])}</div>
    <div class="cd-world cd-r"><p class="cd-wt">2 · Весь глагол впереди</p><p>После места, направления, here и there. <b>Do, does, did не нужны.</b></p>${IV_LINE(['t', 'Here'], ['a', 'comes'], ['s', 'the bus.'])}${IV_LINE(['t', 'On the hill'], ['a', 'stood'], ['s', 'a church.'])}</div></div>
    <p class="cd-key"><b>Зачем?</b> Чтобы спросить, коротко ответить «я тоже», усилить мысль или оставить новое и важное на конец. Вопросы и <i>So do I</i> — обычная речь. <i>Never have I…</i>, <i>Had I known…</i> — книги, речи, официальные письма, экзамены.</p>
    <h3 class="cd-h3">Переверните фразу</h3><p class="cd-sub">Нажмите кнопку: вынесенное слово встаёт вперёд, и порядок меняется.</p>
    <ol class="cd-reflect iv-flip">${IV_FLIP.map(([r, u, t]) => `<li><span class="cd-rt">${t}</span><p class="cd-rr" lang="en">${IV_MARK(r)}</p><p class="cd-ru" lang="en" hidden>${IV_MARK(u)}</p><button type="button" class="cd-rb iv-rb" aria-pressed="false">⇄ Перевернуть</button></li>`).join('')}</ol>
    <h3 class="cd-h3" id="iv-machine">Станок инверсии</h3><p class="cd-sub">Выберите фразу и слово, которое хотите вынести вперёд.</p>
    <div class="cd-builder iv-machine" data-b="0" data-t="0"><div class="cd-axis"><span>Фраза</span>${IV_BASE.map((d, i) => `<button type="button" class="cd-ax iv-mb${i ? '' : ' on'}" data-mb="${i}" aria-pressed="${!i}" lang="en">${d.n}</button>`).join('')}</div>
      <div class="cd-axis iv-mts"><span>Что впереди</span>${ivTriggers(0, 0)}</div><div class="cd-bout" aria-live="polite">${ivMachineOut(0, 0)}</div></div>
    <h3 class="cd-h3" id="iv-finder">Нужна ли здесь инверсия?</h3><p class="cd-sub">Нажмите на начало фразы.</p>
    <div class="cd-builder iv-finder"><div class="cd-axis">${IV_FIND.map((f, i) => `<button type="button" class="cd-ax iv-fb${i ? '' : ' on'}" data-fb="${i}" aria-pressed="${!i}" lang="en">${f[0]}</button>`).join('')}</div><div class="cd-bout" aria-live="polite">${ivFindOut(0)}</div></div>`);

  const questions = IV_SEC('iv-questions', 1, 'b', 'Вопросы', 'Самая частая инверсия: первый вспомогательный глагол — перед подлежащим.', `
    ${IV_LINE(['t', 'Where'], ['a', 'did'], ['s', 'you'], ['v', 'buy it?'])}${IV_LINE(['a', 'Has'], ['s', 'the film'], ['v', 'started?'])}
    <div class="sv-rows">
      ${IV_ROW('be', 'cd-u', 'iv-q-be', 'Be, have, can, will… просто меняются местами', 'вперёд идёт только первый глагол', ['Is she at home? · Were they late?', 'Can we sit here? · Will it hurt?', 'How long have you been waiting?', '✗ How long have been you waiting?'])}
      ${IV_ROW('do', 'cd-u', 'iv-q-do', 'Нет вспомогательного — добавьте do, does, did', 'глагол возвращается в начальную форму', ['She works here. → Does she work here?', 'They left early. → Did they leave early?', '✗ Did they left early?'])}
      ${IV_ROW('who?', 'cd-g', 'iv-subject-q', 'Who, what, which как подлежащее', 'спрашиваем «кто сделал?» — инверсии нет', ['Who called? — Tom called.', 'What happened? · Which bus goes to the airport?', '✗ Who did call?'], 'Сравните: <i>Who called you?</i> — кто звонил; <i>Who did you call?</i> — кому звонил ты.')}
      ${IV_ROW('not', 'cd-u', 'iv-neg-q', 'Вопрос с отрицанием', 'удивление или «разве не…?»', ['Don’t you like it? · Haven’t we met before?', 'Do you not like it? — официально, без сокращения'])}
      ${IV_ROW('tag', 'cd-u', 'iv-tags', 'Хвостики и короткие вопросы', 'та же инверсия', ['You know Ann, don’t you? · He isn’t here, is he?', 'I’ve sold the car. — Have you?'])}
    </div>`);

  const none = IV_SEC('iv-none', 2, 'b', 'Где инверсии нет', 'Частая ошибка — ставить инверсию там, где она не нужна.', `
    <h3 class="cd-h3" id="iv-embedded">Вопрос внутри фразы</h3><p class="cd-sub">После <i>Do you know, Could you tell me, I wonder, She asked</i> порядок прямой. Do, does, did уходят.</p>
    <div class="cd-inv">${[
      ['Where is the station?', 'Could you tell me where <b>the station is</b>?'],
      ['What time does it open?', 'Do you know what time <b>it opens</b>?'],
      ['Did they call?', 'She asked if <b>they had called</b>.'],
      ['Why are you here?', 'How come <b>you are</b> here?'],
    ].map(([a, b]) => `<div class="cd-invr iv-pairr"><p class="iv-from" lang="en">${a}</p><p class="cd-invb" lang="en">${b}</p></div>`).join('')}</div>
    <h3 class="cd-h3" id="iv-false">Ложные сигналы</h3><p class="cd-sub">Слово похоже на отрицательное, но инверсии нет.</p>
    <div class="sv-rows">
      ${IV_ROW('кто', 'cd-g', 'iv-f-subject', 'Слово относится к подлежащему', 'only, hardly, not only + существительное', ['Only Tom knew the code.', 'Hardly anyone came.', 'Not only the children but also their parents were tired.', 'No one answered.'])}
      ${IV_ROW('no…', 'cd-g', 'iv-f-phrase', 'Выражение не отрицает действие', 'in no time, no doubt, not long ago, not surprisingly', ['In no time we were home. — мгновенно', 'No doubt she will call. — наверняка', 'Not long ago I lived here. — недавно', 'Not surprisingly, he was late. — неудивительно'], 'Сравните: <b>In no time</b> he finished. — очень быстро закончил. <b>At no time</b> did he finish. — ни разу не закончил.')}
      ${IV_ROW('it was', 'cd-g', 'iv-cleft', 'It was not until … that · It was only … that', 'важное уже выделено оборотом', ['It was not until midnight that <b>we left</b>.', 'Not until midnight <b>did we leave</b>.', '✗ It was not until midnight that did we leave.'])}
      ${IV_ROW('время', 'cd-g', 'iv-f-adverb', 'Обычные обстоятельства впереди', 'yesterday, sometimes, in summer, usually', ['Yesterday we stayed at home.', 'Sometimes she works late.', '✗ Yesterday did we stay at home.'], 'После often и утвердительных слов инверсия бывает редко, в основном в старой и поэтической речи.')}
      ${IV_ROW('внутри', 'cd-g', 'iv-f-middle', 'Отрицательное слово стоит на своём месте', 'не в начале — инверсии нет', ['I have never seen it.', 'She rarely complains.', 'We didn’t leave until midnight.'])}
    </div>`);

  const so = IV_SEC('iv-so', 3, 'b', 'So do I · Neither do I', '«Я тоже» и «я тоже не». Повторяем вспомогательный глагол первой фразы.', `
    ${IV_LINE(['t', 'So'], ['a', 'do'], ['s', 'I.'])}${IV_LINE(['t', 'Neither / Nor'], ['a', 'can'], ['s', 'Kate.'])}
    <div class="sv-rows">
      ${IV_ROW('so', 'cd-r', 'iv-so-plus', 'So — после утверждения', 'глагол из первой фразы или do, does, did', ['I’m tired. — So am I.', 'She plays chess, and so does her brother.', 'We’ve finished. — So have we.'])}
      ${IV_ROW('neither', 'cd-m', 'iv-so-minus', 'Neither, nor — после отрицания', 'сами уже отрицательные, not не нужен', ['I don’t smoke. — Neither do I.', 'He can’t drive, and neither can she.', 'I haven’t seen it, nor do I want to.', '✗ Neither don’t I.'], 'Вариант без инверсии: <i>I don’t smoke either.</i> В разговоре: <i>Me too. · Me neither.</i>')}
      ${IV_ROW('so I do', 'cd-g', 'iv-so-agree', 'So I do — «и правда!»', 'соглашаемся с тем, что только что заметили: порядок прямой', ['You’ve got paint on your nose. — So I have!', 'It’s snowing. — So it is!'], 'Сравните: <i>So have I</i> — у меня тоже. <i>So I have</i> — и точно, есть.')}
    </div>`);

  const here = IV_SEC('iv-here', 4, 'b', 'Here comes… There goes…', 'Весь глагол — перед существительным. Время — Present Simple, даже если всё происходит сейчас.', `
    ${IV_LINE(['t', 'Here'], ['a', 'comes'], ['s', 'the bus!'])}${IV_LINE(['t', 'There'], ['a', 'goes'], ['s', 'the phone.'])}
    <div class="sv-rows">
      ${IV_ROW('here', 'cd-r', 'iv-here-be', 'Here is, here are, here comes', 'показываем, подаём, встречаем', ['Here’s your coffee.', 'Here are the keys.', 'Here comes our train.', '✗ Here is coming our train.'])}
      ${IV_ROW('there', 'cd-r', 'iv-there-goes', 'There goes', 'уходит, звонит или пропало', ['There goes the doorbell.', 'There goes our holiday! — плакал наш отпуск'])}
      ${IV_ROW('he / it', 'cd-g', 'iv-pronoun', 'С местоимением порядок прямой', 'I, you, he, she, it, we, they', ['Here it comes! · There he goes!', 'Here you are. · Here they are.', '✗ Here comes it!'])}
      ${IV_ROW('there is', 'cd-r', 'iv-there', 'There is, there are и книжные варианты', 'глагол согласуется со словом после него', ['There is a letter for you. · There are two letters for you.', 'There seems to be a mistake.', 'Once upon a time there lived a king.', 'There remains one question.'])}
    </div>`);

  const never = IV_SEC('iv-never', 5, 'm', 'Never, rarely, seldom, little', 'Отрицательное или «почти отрицательное» слово в начале фразы.', `
    ${IV_LINE(['t', 'Never before'], ['a', 'had'], ['s', 'we'], ['v', 'been so far from home.'])}
    <div class="sv-rows">
      ${IV_ROW('never', 'cd-u', 'iv-never-row', 'Never, never before, not once', 'часто с Perfect и can, could', ['Never have I been so angry.', 'Never in my life had I felt so small.', 'Not once did he apologise.'])}
      ${IV_ROW('rarely', 'cd-u', 'iv-rarely', 'Rarely, seldom, hardly ever', 'редко, почти никогда', ['Rarely do we eat out.', 'Seldom has a film made me cry.', 'Hardly ever does it rain here.'])}
      ${IV_ROW('little', 'cd-u', 'iv-little', 'Little did I know…', '= «и не подозревал»: know, realise, think, imagine, suspect', ['Little did I know that he was listening.', 'Little does she realise how lucky she is.'])}
      ${IV_ROW('nowhere', 'cd-u', 'iv-nowhere', 'Nowhere, nowhere else', 'нигде', ['Nowhere could I find my glasses.', 'Nowhere else will you see such colours.'])}
      ${IV_ROW('no longer', 'cd-u', 'iv-no-longer', 'No longer, never again', '«больше не», «никогда больше»', ['No longer do people write long letters.', 'Never again will I trust him.'])}
    </div>`);

  const hardly = IV_SEC('iv-hardly', 6, 'm', 'Hardly… when · No sooner… than', '«Едва… как». Одно событие сразу за другим. Первое — обычно с had.', `
    <div class="iv-duo"><div>${IV_LINE(['t', 'Hardly'], ['a', 'had'], ['s', 'I'], ['v', 'sat down <b>when</b> the phone rang.'])}<small>Так же: scarcely, barely. Реже вместо when — before.</small></div>
    <div>${IV_LINE(['t', 'No sooner'], ['a', 'had'], ['s', 'I'], ['v', 'sat down <b>than</b> the phone rang.'])}<small>No sooner — сравнительная форма, поэтому than.</small></div></div>
    <div class="sv-rows">
      ${IV_ROW('2-я часть', 'cd-g', 'iv-hardly-second', 'Вторая часть — без инверсии', 'обычно Past Simple', ['No sooner had we left than it started to rain.', '✗ No sooner had we left than did it start to rain.'])}
      ${IV_ROW('did', 'cd-u', 'iv-hardly-did', 'No sooner did…', 'после no sooner встречается и Past Simple', ['No sooner did she open the door than the cat ran out.'])}
      ${IV_ROW('просто', 'cd-g', 'iv-hardly-plain', 'То же без инверсии', 'обычная речь', ['I had hardly sat down when the phone rang.', 'As soon as I sat down, the phone rang.'])}
    </div>`);

  const notOnly = IV_SEC('iv-not-only', 7, 'm', 'Not only… but also', 'Инверсия — только в первой части.', `
    ${IV_LINE(['t', 'Not only'], ['a', 'did'], ['s', 'he'], ['v', 'forget my name, but he <b>also</b> called me Kate.'])}
    <div class="sv-rows">
      ${IV_ROW('be', 'cd-u', 'iv-not-only-be', 'С be — без did', 'be сам идёт вперёд', ['Not only was the room cold, but it was also dirty.'])}
      ${IV_ROW('but', 'cd-u', 'iv-not-only-but', 'Вторая часть бывает разной', 'but… also, but… too, but… as well', ['Not only is it cheap, but it also works well.', 'Not only is it cheap, but it works well too.'], 'But иногда опускают: <i>Not only is it cheap, it also works well.</i>')}
      ${IV_ROW('кто', 'cd-g', 'iv-not-only-subject', 'Not only + подлежащее', 'инверсии нет', ['Not only Anna but also her parents came.'])}
    </div>`);

  const only = IV_SEC('iv-only', 8, 'm', 'Only… и Not until…', '«Только тогда, только после, лишь когда». Инверсия нужна, если only относится ко времени, месту или способу.', `
    ${IV_LINE(['t', 'Only then'], ['a', 'did'], ['s', 'I'], ['v', 'understand.'])}
    <div class="cd-ru-tip"><b>Есть придаточное? Переворачиваем главную часть.</b><br><i lang="en">Only when <u>he left</u> <b>did I relax</b>.</i> Внутри придаточного порядок прямой.</div>
    <div class="sv-rows">
      ${IV_ROW('когда', 'cd-u', 'iv-only-time', 'Only then, only later, only once', 'только тогда, лишь позже', ['Only later did we learn the truth.', 'Only once have I missed a flight.', 'Only yesterday did I get your letter.'])}
      ${IV_ROW('after', 'cd-u', 'iv-only-after', 'Only after, only when, only if', 'с существительным или с целой фразой', ['Only after lunch did we start.', 'Only after we had eaten did we start.', 'Only if you ask will they help.', '✗ Only if will you ask they help.'])}
      ${IV_ROW('как', 'cd-u', 'iv-only-by', 'Only by, only in this way, only with', 'только так, только с помощью', ['Only by working hard can you win.', 'Only in this way will we save time.', 'Only with your help could I finish it.'])}
      ${IV_ROW('until', 'cd-m', 'iv-not-until', 'Not until', '= only after, only when', ['Not until Friday did they reply.', 'Not until I saw her face did I realise my mistake.', 'Not since childhood have I laughed so much. — с тех пор как'])}
    </div>`);

  const no = IV_SEC('iv-no', 9, 'a', 'Under no circumstances, at no time', 'Выражения с no и not. Часто в запретах, инструкциях и официальной речи.', `
    ${IV_LINE(['t', 'Under no circumstances'], ['a', 'should'], ['s', 'you'], ['v', 'open this door.'])}
    <div class="iv-chipset" lang="en">${[['under no circumstances', 'ни при каких обстоятельствах'], ['on no account', 'ни в коем случае'], ['on no condition', 'ни при каком условии'], ['at no time', 'ни разу, никогда'], ['at no point', 'ни в какой момент'], ['in no way', 'никоим образом'], ['by no means', 'вовсе не'], ['in no case', 'ни в одном случае']].map(([a, b]) => `<span><b>${a}</b><small lang="ru">${b}</small></span>`).join('')}</div>
    <div class="sv-rows">
      ${IV_ROW('без not', 'cd-g', 'iv-no-double', 'Второе отрицание не нужно', 'no уже всё отрицает', ['On no account must you touch it.', 'At no time did anyone complain.', '✗ On no account mustn’t you touch it.'])}
      ${IV_ROW('not a', 'cd-u', 'iv-not-a', 'Not a word, not a single… (дополнение)', 'вперёд вынесено «что?», а не «кто?»', ['Not a word did he say.', 'Not a single mistake did she make.', 'Not for a moment did I doubt her. — ни на миг', 'Not a single guest came. — подлежащее, инверсии нет'])}
    </div>`);

  const soSuch = IV_SEC('iv-so-such', 10, 'a', 'So… that · Such… that', '«Настолько… что». Сильный книжный акцент.', `
    <div class="iv-duo"><div>${IV_LINE(['t', 'So strong'], ['a', 'was'], ['s', 'the wind'], ['v', 'that we stayed in.'])}<small>So + прилагательное или наречие</small></div>
    <div>${IV_LINE(['t', 'Such'], ['a', 'was'], ['s', 'the wind'], ['v', 'that we stayed in.'])}<small>Such + be, без прилагательного</small></div></div>
    <div class="sv-rows">
      ${IV_ROW('did', 'cd-u', 'iv-so-did', 'Не be — нужен do, does, did', 'so + наречие', ['So quickly did she speak that I missed half of it.', 'So little do we know about the sea!'])}
      ${IV_ROW('such', 'cd-u', 'iv-such', 'Such is, such was', 'такова, таков был', ['Such is life.', 'Such was his anger that he couldn’t speak.'])}
    </div>`);

  const cond = IV_SEC('iv-cond', 11, 'a', 'Условие без if', 'If исчезает, вперёд выходят только should, were или had.', `
    <div class="cd-inv">${[
      ['Реально', 'If you need help, …', 'Should you need help, call me.'],
      ['Сейчас · be', 'If I were you, …', 'Were I you, I would wait.'],
      ['Сейчас · глагол', 'If they raised the price, …', 'Were they to raise the price, we would leave.'],
      ['Прошлое', 'If I had known, …', 'Had I known, I would have come.'],
      ['если бы не', 'If it hadn’t been for the rain, …', 'Had it not been for the rain, we would have won.'],
    ].map(([t, a, b]) => `<div class="cd-invr"><span class="cd-invt">${t}</span><p class="cd-inva" lang="en">${a}</p><p class="cd-invb" lang="en">${b}</p></div>`).join('')}</div>
    <ul class="cd-rules"><li>После should — начальная форма: <i>Should she <b>call</b></i>.</li><li>Всегда were, даже с I, he, it: <i>Were he here…</i></li><li>Not — после подлежащего, полностью: <b>Had I not</b> seen it…</li><li>Условие может стоять и второй частью: <i>I would have come <b>had I known</b>.</i></li></ul>
    <p class="cd-sub">Подробнее о самих условиях — в разделе <a href="#theory/conditionals/cd-inversion">Conditionals</a>.</p>`);

  const place = IV_SEC('iv-place', 12, 'a', 'Место и направление впереди', 'Рассказ, описание, репортаж. Сначала — где, в конце — новое действующее лицо.', `
    ${IV_LINE(['t', 'On the hill'], ['a', 'stands'], ['s', 'an old castle.'])}${IV_LINE(['t', 'Into the room'], ['a', 'ran'], ['s', 'a small dog.'])}
    <div class="sv-rows">
      ${IV_ROW('где', 'cd-r', 'iv-place-where', 'Место + глагол положения', 'be, stand, lie, sit, hang, live', ['Next to the sofa stood a tall lamp.', 'In the box were three old letters.', '✗ In the box did three letters lie.'], 'Глагол согласуется со словом <b>после</b> него: <i>In the box <b>was a letter</b>. In the box <b>were letters</b>.</i>')}
      ${IV_ROW('куда', 'cd-r', 'iv-place-dir', 'Направление + глагол движения', 'in, out, up, down, off, away + come, go, run, walk, fly', ['Up went the prices.', 'Round the corner came a police car.'])}
      ${IV_ROW('he / it', 'cd-g', 'iv-place-pronoun', 'С местоимением порядок прямой', '', ['Off he went. · In she came.', '✗ Off went he.'])}
      ${IV_ROW('нельзя', 'cd-g', 'iv-place-limits', 'Когда так нельзя', 'есть дополнение или место не главное', ['In the kitchen Tom made lunch. — есть дополнение', '✗ In the kitchen made Tom lunch.'])}
      ${IV_ROW('then', 'cd-r', 'iv-then', 'Then came, next comes, now is', 'порядок событий', ['Then came the bad news.', 'First came the soup, then came the fish.', 'Now is the time to act.'])}
      ${IV_ROW('V3 / -ing', 'cd-r', 'iv-participle', 'Attached is… Gone are… Sitting there was…', 'вперёд вынесена часть сказуемого', ['Attached are the photos you asked for.', 'Gone are the days when letters took a month.', 'Sitting by the window was an old man.', 'More important is the question of time.'])}
    </div>`);

  const other = IV_SEC('iv-other', 13, 'a', 'As, than, said, may и восклицания', 'Остальные случаи. Встречаются в текстах, в речи нужны реже.', `
    <div class="sv-rows">
      ${IV_ROW('as · than', 'cd-u', 'iv-compare', 'Как и… · чем…', 'по желанию, официально, перед существительным', ['She was a doctor, as was her mother.', 'Cats sleep more than do dogs. = than dogs do', '✗ He knows more than do I. → than I do'], 'С местоимением — только прямой порядок.')}
      ${IV_ROW('said', 'cd-r', 'iv-said', 'Слова автора при прямой речи', 'по желанию, перед существительным', ['“Come in,” said the teacher. = the teacher said', '“Come in,” she said.', '✗ “Come in,” told Anna me.'], '<i>Said he</i> — устаревшее. Если есть дополнение, порядок прямой: <i>“Come in,” Anna told me.</i>')}
      ${IV_ROW('may', 'cd-u', 'iv-may', 'May — торжественное пожелание', 'may + подлежащее + начальная форма', ['May all your dreams come true!', 'May you both be happy!', 'Long live the King! — застывшее выражение'])}
      ${IV_ROW('!', 'cd-u', 'iv-excl', 'Восклицания', 'вопрос по форме, восторг по смыслу', ['Isn’t it cold! · Wasn’t that fun!', 'Am I hungry! · Boy, was he angry!'])}
      ${IV_ROW('don’t you', 'cd-u', 'iv-imper', 'Приказ с you', 'эмоционально', ['Don’t you dare! · Don’t you worry.'])}
      ${IV_ROW('не путать', 'cd-g', 'iv-fronting', 'Вынос без инверсии', 'вперёд вышло слово, а подлежащее и глагол на месте', ['Tired as she was, she kept walking.', 'Try as he might, he couldn’t open it.', 'What a lovely day it is!', 'That film I have never seen.'])}
    </div>`);

  const toefl = IV_SEC('iv-toefl', 14, '', 'Инверсия на экзаменах', 'Где именно проверяют порядок слов.', `
    <div class="sv-rows">
      ${IV_ROW('TOEFL', 'cd-u', 'iv-toefl-build', 'TOEFL iBT с 2026 года: Build a Sentence', 'собрать ответную реплику из плиток', ['Why <b>have you</b> decided to move? — прямой вопрос: инверсия', 'She asked when <b>it ended</b>. — косвенный вопрос: прямой порядок'], 'Смотрите на конец фразы. Знак вопроса — ищите вспомогательный глагол для начала. Точка и слово вроде where, if, when внутри — порядок прямой. Лишняя плитка — часто второй вариант глагола.')}
      ${IV_ROW('письмо', 'cd-u', 'iv-toefl-writing', 'Эссе и официальное письмо', 'одной-двух инверсий достаточно', ['Not only does this save money, but it also saves time.', 'Only by changing our habits can we solve this problem.', 'Should you have any questions, please contact me.'])}
      ${IV_ROW('C1 · C2', 'cd-u', 'iv-c1', 'Преобразование предложений', 'Cambridge C1 Advanced и C2 Proficiency: закончить второе предложение с ключевым словом', ['HAD · I had never been so cold. → Never <b>had I been so cold</b>.', 'SOONER · As soon as we left, it rained. → No <b>sooner had we left than</b> it rained.'])}
    </div>`);

  const traps = IV_SEC('iv-traps', 15, '', 'Ловушки', 'Нажмите на ошибку — увидите, как правильно.', `
    <div class="cd-traps">${IV_TRAPS.map(([bad, good, why]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb" lang="en"><s>${bad}</s></span><span class="cd-tg" hidden><span>✓ ${good}</span><small>${why}</small></span></button>`).join('')}</div>`);

  const quiz = IV_SEC('iv-check', 16, '', 'Проверьте себя', 'Четырнадцать вопросов по всему правилу.', `
    <ol class="cd-quiz">${IV_QUIZ.map(([q, opts, why, ref], i) => `<li class="cd-q" data-ok="${opts[0].replace(/"/g, '&quot;')}"><p lang="en">${q.replace('___', '<span class="cd-gap">___</span>')}</p><div class="cd-qo">${[...opts.slice(i % 3), ...opts.slice(0, i % 3)].map(o => `<button type="button" lang="en">${o}</button>`).join('')}</div><p class="cd-qw" hidden>${why} <a href="#${ref}">Правило ↑</a></p></li>`).join('')}</ol>
    <p class="cd-score" aria-live="polite"></p>`);

  return [core, questions, none, so, here, never, hardly, notOnly, only, no, soSuch, cond, place, other, toefl, traps, quiz].join('\n');
}
function ivTriggers(b, t) { return IV_BASE[b].tr.map((x, i) => `<button type="button" class="cd-ax iv-mt${i === t ? ' on' : ''}" data-mt="${i}" aria-pressed="${i === t}" lang="en">${x}</button>`).join(''); }

const INVERSION_RULE_CONTENT = `<div class="mv sv ig cd iv" id="iv-root" lang="ru">
<header class="mv-hero sv-hero" id="iv-top"><h1>Inversion</h1><p>Инверсия — глагол встаёт перед подлежащим. От простых вопросов и So do I до Never have I seen и Had I known. Главное — в карточках, подробности раскрываются по нажатию.</p>
<div class="mv-chips"><span class="mv-chip">Do you…?</span><span class="mv-chip">So do I</span><span class="mv-chip">Here comes</span><span class="mv-chip">Never have I</span><span class="mv-chip">Only then did</span><span class="mv-chip">Had I known</span></div>
<p class="iv-legend" aria-label="Цвета схемы"><span class="iv-t">что впереди</span><span class="iv-a">глагол</span><span class="iv-s">подлежащее</span><span class="iv-v">остальное</span></p></header>
<nav class="mv-nav" aria-label="Разделы правила"><a href="#iv-core">0 Суть</a><a href="#iv-questions">1 Вопросы</a><a href="#iv-none">2 Где её нет</a><a href="#iv-so">3 So do I</a><a href="#iv-here">4 Here comes</a><a href="#iv-never">5 Never</a><a href="#iv-hardly">6 Hardly</a><a href="#iv-not-only">7 Not only</a><a href="#iv-only">8 Only · until</a><a href="#iv-no">9 At no time</a><a href="#iv-so-such">10 So · such</a><a href="#iv-cond">11 Без if</a><a href="#iv-place">12 Место</a><a href="#iv-other">13 As · may</a><a href="#iv-toefl">14 Экзамены</a><a href="#iv-traps">15 Ловушки</a><a href="#iv-check">16 Проверка</a></nav>
${ivSections()}
</div>`;

const ivLinks = html => html.replace(/href="#(iv-[^"]+)"/g, (_, id) => 'href="#theory/inversion/' + id + '" data-iv-anchor="' + id + '"');
function inversionRuleHtml(prefix = '') {
  const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
  return ivLinks(INVERSION_RULE_CONTENT.replace(/ id="([^"]+)"/g, (_, id) => ' id="' + safePrefix + id + '" data-iv-id="' + id + '"'));
}
function revealInversionAnchor(container, anchor) {
  const root = container?.matches?.('.iv') ? container : container?.querySelector?.('.iv');
  const id = String(anchor || '').replace(/^#?(?:theory\/inversion\/)?/, '');
  if (!id || !root) return;
  const target = root.dataset.ivId === id ? root : root.querySelector(`[data-iv-id="${CSS.escape(id)}"]`);
  if (!target) return;
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details')) node.open = true;
  const spot = target.closest('details') || target;
  const scrollArea = root.closest('.reference-reader,.rule-dialog-content');
  if (scrollArea) {
    const nav = root.querySelector('.mv-nav');
    scrollArea.scrollTop += spot.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top - (nav?.getBoundingClientRect().height || 0) - 16;
  } else spot.scrollIntoView({ block: 'start', behavior: 'instant' });
}
function initialiseInversionRule(container) {
  const root = container?.matches?.('.iv') ? container : container?.querySelector?.('.iv');
  if (!root || root.dataset.initialised) return;
  root.dataset.initialised = 'true';
  let score = 0, answered = 0;
  const pick = (group, selector, el) => group.querySelectorAll(selector).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const pop = (out, html) => { out.innerHTML = ivLinks(html); out.classList.remove('cd-pop'); void out.offsetWidth; out.classList.add('cd-pop'); };
  root.addEventListener('click', event => {
    const t = event.target;
    const link = t.closest?.('[data-iv-anchor]');
    if (link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { event.preventDefault(); event.stopPropagation(); revealInversionAnchor(root, link.dataset.ivAnchor); return; }
    const mb = t.closest?.('.iv-mb'), mt = t.closest?.('.iv-mt');
    if (mb || mt) {
      const box = t.closest('.iv-machine');
      if (mb) { box.dataset.b = mb.dataset.mb; box.dataset.t = '0'; pick(mb.parentElement, '.iv-mb', mb); box.querySelector('.iv-mts').innerHTML = '<span>Что впереди</span>' + ivTriggers(Number(mb.dataset.mb), 0); }
      else { box.dataset.t = mt.dataset.mt; pick(mt.parentElement, '.iv-mt', mt); }
      pop(box.querySelector('.cd-bout'), ivMachineOut(Number(box.dataset.b), Number(box.dataset.t))); return;
    }
    const fb = t.closest?.('.iv-fb');
    if (fb) { pick(fb.parentElement, '.iv-fb', fb); pop(fb.closest('.iv-finder').querySelector('.cd-bout'), ivFindOut(Number(fb.dataset.fb))); return; }
    const rb = t.closest?.('.iv-rb');
    if (rb) { const li = rb.closest('li'), on = rb.getAttribute('aria-pressed') !== 'true'; rb.setAttribute('aria-pressed', String(on)); li.classList.toggle('on', on); li.querySelector('.cd-rr').hidden = on; li.querySelector('.cd-ru').hidden = !on; rb.textContent = on ? '⇄ Вернуть' : '⇄ Перевернуть'; return; }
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
