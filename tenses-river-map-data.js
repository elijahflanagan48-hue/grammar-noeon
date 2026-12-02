"use strict";
/* Данные карты «Река времён» (Tenses). Сами 12 времён берутся из TENSE_MAP (app.js), TENSE_EXTRA и TENSE_EX (tense-map.js);
   здесь — берега, районы и конструкции вокруг реки. Содержание сверено с content/theory/05-contrasts-and-pitfalls.md.
   Формат конструкции: [название, схема, смысл, пример 1, перевод 1, пример 2, перевод 2, «проверьте себя» (верный вариант первый), заметка, пара времён]. */
const TRM_TIMES = [
  { key: 'Past', title: 'Прошлое', sub: 'закончилось до сейчас', arrow: '←' },
  { key: 'Present', title: 'Настоящее', sub: 'сейчас и вокруг сейчас', arrow: '' },
  { key: 'Future', title: 'Будущее', sub: 'ещё не случилось', arrow: '→' },
];
const TRM_LANES = [
  { key: 'Simple', title: 'Simple', ask: 'факт', hint: 'Что произошло?' },
  { key: 'Continuous', title: 'Continuous', ask: 'процесс', hint: 'Что шло в этот момент?' },
  { key: 'Perfect', title: 'Perfect', ask: 'итог', hint: 'Что уже готово или сколько сделано?' },
  { key: 'Perfect Continuous', title: 'Perfect Continuous', ask: 'как долго', hint: 'Сколько это продолжалось?' },
];
/* Районы: col — под каким берегом стоит район, order — порядок сверху вниз. */
const TRM_ZONES = [
  { key: 'words', title: 'Слова-ловушки', sub: 'маркер подсказывает, но не решает', icon: '🪧', col: 0, order: 0 },
  { key: 'traps', title: 'Типичные ошибки', sub: 'что чаще всего ломается у русскоязычных', icon: '⚠️', col: 2, order: 1 },
  { key: 'bridges', title: 'Мосты', sub: 'какие времена путают друг с другом', icon: '🌉', col: 1, order: 0 },
  { key: 'compass', title: 'Компас', sub: 'как разобрать любое предложение', icon: '🧭', col: 1, order: 1, special: true },
  { key: 'forms', title: 'Формы и вопросы', sub: 'do-support, краткие ответы, порядок слов', icon: '❓', col: 2, order: 0 },
  { key: 'stative', title: 'Stative verbs', sub: 'глаголы, которые редко идут в Continuous', icon: '🧠', col: 0, order: 1 },
];
const TRM_CHIPS = {
  words: [
    ['since', 'since + точка начала', 'с какого момента: Perfect', 'I’ve lived here since 2019.', 'Я живу здесь с 2019 года.', 'She has worked here since June.', 'Она работает здесь с июня.', 'I have lived here [since|for|ago] 2019.', 'Since бывает и союзом: I’ve felt better since I changed my schedule.', ''],
    ['for', 'for + длительность', 'как долго: два часа, годы', 'We have worked here for a year.', 'Мы работаем здесь уже год.', 'I worked there for a year.', 'Я проработал там год (закончено).', 'We have lived here [for|since] three years.', 'Период закончен — Past Simple; до сейчас — Perfect.', ''],
    ['by', 'by + срок', 'крайний срок: к этому моменту готово', 'Finish the report by Friday.', 'Закончи отчёт к пятнице.', 'By Friday, I’ll have finished.', 'К пятнице я закончу.', 'I will have finished the report [by|until] Friday.', 'Сам by Friday ещё не требует Future Perfect: важна перспектива.', ''],
    ['until / till', 'until + граница', 'ситуация длится до границы', 'I’ll be away until Friday.', 'Меня не будет до пятницы.', 'I didn’t finish until Friday.', 'Я закончил только в пятницу.', 'I’ll be away [until|by] Friday.', 'Not until: событие наступает позже ожидаемого.', ''],
    ['when', 'when + момент или событие', 'не выбирает форму сам', 'When I arrived, they were eating.', 'Когда я пришёл, они ели.', 'When I arrived, she had left.', 'Когда я пришёл, она уже ушла.', 'The train [had left|left] before we got to the station.', 'Важна роль события в рассказе, а не союз.', ''],
    ['while / as', 'while + параллельный процесс', 'пока шёл один процесс, случилось другое', 'While I was reading, the lights went out.', 'Пока я читал, погас свет.', 'As the evening grew colder, people moved inside.', 'По мере того как холодало, люди заходили внутрь.', 'While I [was reading|read], the lights went out.', 'As — одновременное развитие или «по мере того как».', ''],
    ['already', 'already — уже, раньше ожидания', 'действие выполнено к точке отсчёта', 'I’ve already sent it.', 'Я это уже отправил.', 'She had already left when I called.', 'Она уже ушла, когда я позвонил.', 'She had [already left|already leaves] when I called.', 'В американском английском часто Past Simple: I already sent it.', ''],
    ['yet', 'yet — в вопросах и отрицаниях, в конце', 'ожидаемое ещё не случилось', 'Have you finished yet?', 'Ты уже закончил?', 'I haven’t finished yet.', 'Я ещё не закончил.', 'I haven’t finished [yet|already].', 'В формальном стиле yet бывает и «однако».', ''],
    ['still', 'still — продолжается или задержка', 'ситуация не изменилась', 'She is still working.', 'Она всё ещё работает.', 'She still hasn’t replied.', 'Она до сих пор не ответила.', 'She is [still|yet] working at nine.', '', ''],
    ['just', 'just — совсем недавно', 'недавнее событие', 'I’ve just arrived.', 'Я только что приехал.', 'I just arrived.', 'Я только что приехал (амер.).', 'I’ve [just|yet] arrived.', 'Британский вариант: Present Perfect; американский: часто Past Simple.', ''],
    ['ago', 'ago — отсчёт назад от сейчас', 'обычно с Past Simple', 'We met two years ago.', 'Мы познакомились два года назад.', 'She left ten minutes ago.', 'Она ушла десять минут назад.', 'We [met|have met] two years ago.', 'Ago несовместимо с Present Perfect.', ''],
    ['before', 'before — отсчёт от другой точки', 'раньше какого-то момента', 'I had seen it two days before.', 'Я видел это двумя днями раньше.', 'He said he had been there before.', 'Он сказал, что был там раньше.', 'I had seen the film two days [before|ago].', 'Previously — то же значение, но формальнее.', ''],
  ],
  traps: [
    ['✗ He tired', '→ He is tired', 'пропуск связки be', 'He is tired.', 'Он устал.', 'She is working.', 'Она работает.', 'He [is|—] tired after the trip.', 'В английском нужен глагол в каждом предложении.', ''],
    ['✗ I am work', '→ I work / I am working', 'лишний be перед смысловым глаголом', 'I work in a bank.', 'Я работаю в банке.', 'I am working today.', 'Сегодня я работаю.', 'I [work|am work] in a bank.', 'Be + V-ing — только вместе.', ''],
    ['✗ Are you like it?', '→ Do you like it?', 'неправильный do', 'Do you like it?', 'Тебе это нравится?', 'Are you coming?', 'Ты идёшь?', '[Do|Are] you like tea?', 'Do/does/did — когда нет другого вспомогательного.', ''],
    ['✗ Did you saw?', '→ Did you see?', 'V2 после did', 'Did you see him?', 'Ты его видел?', 'She didn’t go.', 'Она не пошла.', 'Did you [see|saw] him?', 'После did — только V1.', ''],
    ['✗ has went', '→ has gone', 'V2 вместо V3', 'She has gone home.', 'Она ушла домой.', 'He had written it.', 'Он это написал.', 'She has [gone|went] home.', 'Формы V2 и V3 нужно учить отдельно.', ''],
    ['✗ I am here since Monday', '→ I have been here since Monday', 'калька «я здесь с понедельника»', 'I have been here since Monday.', 'Я здесь с понедельника.', 'She has lived here since 2019.', 'Она живёт здесь с 2019 года.', 'I [have been|am] here since Monday.', 'Since и for требуют Perfect.', ''],
    ['✗ I have met her yesterday', '→ I met her yesterday', 'Perfect с законченным временем', 'I met her yesterday.', 'Я встретил её вчера.', 'I have met her once.', 'Я встречал её один раз.', 'I [met|have met] her yesterday.', 'Yesterday, ago, last year — Past Simple.', ''],
    ['✗ When I will finish', '→ When I finish', 'will в обеих частях', 'When I finish, I’ll call you.', 'Когда закончу, позвоню.', 'If it rains, we’ll stay in.', 'Если пойдёт дождь, останемся дома.', 'When I [finish|will finish], I will call you.', 'После when, if, as soon as — настоящее время.', ''],
    ['✗ Только по маркеру', '→ сначала смысл', 'now ≠ всегда Continuous; for ≠ всегда Perfect', 'I now understand.', 'Теперь я понимаю.', 'I worked there for a year.', 'Я проработал там год.', '', 'Маркер — подсказка. Выбирает время смысл: факт, процесс, итог или длительность.', ''],
  ],
  bridges: [
    ['Past Simple ↔ Present Perfect', 'законченное время или «до сейчас»', 'я видел фильм в понедельник / я видел фильм (опыт)', 'I saw the film on Monday.', 'Я смотрел фильм в понедельник.', 'I’ve seen the film.', 'Я видел этот фильм.', 'I [saw|have seen] her yesterday.', 'I haven’t seen her this week: неделя ещё открыта. I didn’t see her last week: период закончен.', ['Past Simple', 'Present Perfect']],
    ['Present Simple ↔ Present Continuous', 'обычный факт или временный процесс', 'она живёт у родителей / она сейчас живёт у родителей', 'She lives with her parents.', 'Она живёт с родителями.', 'She is living with her parents.', 'Она (сейчас) живёт с родителями.', 'Look! It [is raining|rains].', 'Simple — привычка и факт, Continuous — то, что идёт сейчас или временно.', ['Present Simple', 'Present Continuous']],
    ['Past Simple ↔ Past Continuous', 'событие или фон', 'законченное событие / процесс в тот момент', 'She opened the door and walked in.', 'Она открыла дверь и вошла.', 'She was cooking when I called.', 'Она готовила, когда я позвонил.', 'She [was cooking|cooked] when I called.', 'Короткое событие «падает» на процесс.', ['Past Simple', 'Past Continuous']],
    ['Past Simple ↔ Past Perfect', 'одна прошлая точка или две', 'когда я пришёл, она ушла / уже ушла', 'When I arrived, she left.', 'Когда я пришёл, она ушла.', 'When I arrived, she had left.', 'Когда я пришёл, она уже ушла.', 'The train [had left|left] before we got to the station.', 'Past Perfect нужен не «самому давнему» событию, а тому, что рассматривается из другой прошлой точки.', ['Past Simple', 'Past Perfect']],
    ['Present Perfect ↔ Present Perfect Continuous', 'итог или деятельность', 'сколько сделано / как долго идёт', 'I’ve written three reports.', 'Я написал три отчёта.', 'I’ve been writing reports all day.', 'Я весь день пишу отчёты.', 'How long have you [been waiting|waited]?', 'Не абсолют: I’ve lived here и I’ve been living here оба возможны.', ['Present Perfect', 'Present Perfect Continuous']],
    ['Past Perfect ↔ Past Perfect Continuous', 'итог или длительность до прошлой точки', 'комната готова / руки в краске', 'I had painted the room.', 'Я покрасил комнату.', 'I had been painting all day.', 'Я весь день красил.', '', 'Со stative verbs обычно нужен Past Perfect Simple.', ['Past Perfect', 'Past Perfect Continuous']],
    ['Future Simple ↔ Present Continuous', 'решение или договорённость', 'заранее принятый план — не will', 'I’ll call Mia tomorrow.', 'Я позвоню Мие завтра.', 'I’m calling Mia tomorrow.', 'Я звоню Мие завтра (договорились).', 'We [are meeting|will meet] the designer at three — it’s in my diary.', 'Нельзя выбрать форму только по tomorrow: смысл — решение, намерение, план или расписание.', ['Future Simple', 'Present Continuous']],
    ['Future Simple ↔ Future Continuous', 'просто факт или процесс в момент', 'я поработаю / в шесть я буду работать', 'I’ll work on Saturday.', 'Я поработаю в субботу.', 'I’ll be working at six.', 'В шесть я буду работать.', 'This time tomorrow we [will be flying|will fly] to Rome.', '', ['Future Simple', 'Future Continuous']],
    ['Future Simple ↔ Future Perfect', 'будет сделано или будет готово к сроку', 'обещание / итог к сроку', 'I will finish the report by Friday.', 'Я закончу отчёт к пятнице.', 'By Friday, I will have finished.', 'К пятнице я уже закончу.', 'By June she [will have lived|will live] here for ten years.', 'Оба высказывания могут описывать один план: различается перспектива.', ['Future Simple', 'Future Perfect']],
    ['Future Perfect ↔ Future Perfect Continuous', 'итог или длительность к сроку', 'сколько будет сделано / как долго идёт', 'I will have finished by six.', 'К шести я закончу.', 'By noon, she will have been driving all morning.', 'К полудню она будет за рулём всё утро.', '', 'Форма Continuous редкая: часто хватает Future Perfect.', ['Future Perfect', 'Future Perfect Continuous']],
  ],
  forms: [
    ['do-support', 'Do/does/did — только если нет другого вспомогательного', 'Do you work? Are you working? Have you worked?', 'Does she work here?', 'Она здесь работает?', 'Will you work on Sunday?', 'Ты будешь работать в воскресенье?', 'Does she [work|works] here?', 'Нельзя: Do you are working? Does she has finished?', ''],
    ['Subject questions', 'Who called you? — без do', 'who — подлежащее, вспомогательный не нужен', 'Who called you?', 'Кто тебе позвонил?', 'Who did you call?', 'Кому ты позвонил?', 'Who [called|did called] you last night?', 'Если who — дополнение, нужен did.', ''],
    ['Отрицательные вопросы', 'Aren’t you coming? Haven’t they finished?', 'удивление, ожидание, просьба подтвердить', 'Aren’t you coming?', 'Ты разве не идёшь?', 'Haven’t they finished?', 'Они что, ещё не закончили?', '', 'Это не нейтральная отрицательная форма.', ''],
    ['Краткие ответы', 'повторяется вспомогательный глагол', 'Yes, I do. · No, she isn’t. · Yes, they have.', 'Do you work here? — Yes, I do.', 'Ты здесь работаешь? — Да.', 'Will he come? — No, he won’t.', 'Он придёт? — Нет.', 'Have they left? — Yes, they [have|do].', 'Yes, I work — полное предложение, но не стандартный краткий ответ.', ''],
    ['Наречия частотности', 'перед глаголом, после be, после первого вспомогательного', 'always, usually, often, never…', 'I usually walk to work.', 'Обычно я хожу на работу пешком.', 'She is often late.', 'Она часто опаздывает.', 'I have [never seen|seen never] it.', 'Sometimes может стоять в начале, середине и конце.', ''],
    ['always + Continuous', 'You’re always changing the plan', 'раздражение, оценка', 'You’re always changing the plan.', 'Ты вечно меняешь план.', 'He is always losing his keys.', 'Он вечно теряет ключи.', '', 'Простое always + Present Simple — нейтральная привычка.', ''],
    ['Результат или деятельность', 'written ≠ been writing', 'вопрос «сколько?» или «как долго?»', 'I’ve written the report.', 'Я написал отчёт (он готов).', 'I’ve been writing the report.', 'Я пишу отчёт (идёт работа).', '', 'Дополнение меняет тип ситуации: read — деятельность; read the whole book — действие с пределом.', ''],
    ['British и American', 'Have you eaten yet? / Did you eat yet?', 'в США чаще Past Simple', 'Have you eaten yet?', 'Ты уже ел? (брит.)', 'Did you eat yet?', 'Ты уже ел? (амер.)', '', 'Это региональное различие, а не ошибка. Основная система общая.', ''],
  ],
  stative: [
    ['Знание и мнение', 'know, understand, believe, remember, mean', 'состояние, а не процесс', 'I know the answer.', 'Я знаю ответ.', 'She understands me.', 'Она меня понимает.', 'I [know|am knowing] the answer.', 'Учите значения, а не список «запрещённых» глаголов.', ''],
    ['Чувства и желания', 'love, hate, prefer, want, need', 'внутреннее отношение', 'I want some water.', 'Я хочу воды.', 'He needs help.', 'Ему нужна помощь.', 'I [want|am wanting] some water.', 'I’m loving it — рекламная форма, стилистически маркированная.', ''],
    ['Один глагол — два значения', 'weighs / is weighing', 'измерение или действие', 'The bag weighs five kilos.', 'Сумка весит пять кило.', 'The assistant is weighing the bag.', 'Продавец взвешивает сумку.', 'The sauce [tastes|is tasting] spicy.', 'Taste: tastes spicy (вкус) и is tasting the sauce (пробует).', ''],
    ['see · fit · think', 'смена значения — смена формы', 'воспринимать или заниматься', 'I see what you mean.', 'Я понимаю, что ты имеешь в виду.', 'I’m seeing a specialist.', 'Я хожу к специалисту.', 'This shirt [fits|is fitting] me perfectly.', 'The tailor is fitting me for a suit — другое значение.', ''],
  ],
};
/* Пошаговый разбор предложения (раздел «Как разбирать неоднозначное предложение»). */
const TRM_COMPASS = [
  ['Найдите глагольную группу', 'какие вспомогательные и какая форма смыслового глагола'],
  ['Определите точку отсчёта', 'сейчас, прошлый момент или будущий срок'],
  ['Проверьте границы периода', 'закончен он или ещё открыт'],
  ['Что в фокусе?', 'факт · процесс · результат · длительность'],
  ['Только потом маркеры', 'маркер подсказывает, но не решает'],
];
