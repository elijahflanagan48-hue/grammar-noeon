"use strict";
/* Правило Modal Verbs: интерактивная страница поверх токенов .mv / .sv / .ig / .cd (стили .md — в modal-verbs.css). Без ответов банка и данных проверки.
   Якоря mv-r1…mv-r11 закреплены за банком заданий: их нельзя переименовывать, порядок разделов на странице другой.
   Сверка: British Council LearnEnglish (modal verbs, ability, past ability, modals with have, deductions about the past, suggestions and obligations),
   Oxford Learner’s Dictionaries (must, have to, need, shall), Cambridge «English Grammar Today» (had better, would rather), Swan «Practical English Usage», Murphy «English Grammar in Use» (had better).
   Cambridge, Swan и Murphy сверены по фрагментам из поиска. Сборка content/theory/08-modals.html: node scripts/build_modals_rule.mjs */
const MODAL_RULE_TITLES = {"mv-r1": "Главное о форме", "mv-r2": "Что стоит после модального", "mv-r3": "Один глагол — разные значения", "mv-r4": "Насколько вы уверены", "mv-r5": "Модальные о прошлом", "mv-r6": "Обязанность и совет", "mv-r7": "Нельзя или не обязательно", "mv-r8": "Have to, be able to и другие", "mv-r9": "Will, would, shall", "mv-r10": "Ловушки", "mv-r11": "Как выбрать модальный глагол", "mv-ask": "Просим, разрешаем, предлагаем", "mv-pairs": "Одно слово — два смысла", "mv-phrases": "Готовые фразы", "mv-ru": "С русского", "mv-exams": "На экзамене", "mv-check": "Проверьте себя", "mv-src": "Источники"};
const MD_LV = { b: ['Базовый', 'md-lb'], m: ['Средний', 'md-lm'], a: ['Продвинутый', 'md-la'] };
const MD_SEC = (id, n, lv, lead, body) => `<section class="mv-sec" id="${id}"><h2><span class="mv-num">${n}</span>${MODAL_RULE_TITLES[id]}${lv ? `<span class="md-lv ${MD_LV[lv][1]}">${MD_LV[lv][0]}</span>` : ''}</h2>${lead ? `<p class="mv-lead">${lead}</p>` : ''}${body}</section>`;
// Строка: [ярлык, цвет, якорь, заголовок, подпись, примеры, заметка]
const MD_ROWS = (...rows) => `<div class="sv-rows">${rows.map(([tag, k, id, title, sub, exs, note = '']) => `<details class="sv-row md-${k}" id="${id}"><summary><span class="sv-v md-${k}">${tag}</span><span class="sv-rt">${title}<small>${sub}</small></span></summary><div class="sv-rb"><ul class="sv-exs">${exs.map(e => e.startsWith('✗') ? `<li class="sv-no"><s>${e.slice(2)}</s></li>` : `<li>${e}</li>`).join('')}</ul>${note ? `<p class="sv-rn">${note}</p>` : ''}</div></details>`).join('')}</div>`;
/* Цвета по смыслу, те же, что на карте: ab — умение, pe — разрешение, du — обязанность и запрет, of — свобода, ad — совет, pr — догадка, rs — «бы». */
const MD_LINE = (...parts) => `<p class="md-line" lang="en">${parts.map(([k, t]) => `<span class="md-p md-${k}">${t}</span>`).join(' ')}</p>`;
const MD_B = s => s.replace(/\[([^\]]+)\]/g, '<b>$1</b>');
// Подбор: одна или две оси кнопок и ответ под ними
const mdAxis = (name, cap, list, lang = '') => `<div class="cd-axis" role="group" aria-label="${cap}"><span>${cap}</span>${list.map((t, i) => `<button type="button" class="cd-ax md-ax${i ? '' : ' on'}" data-ax="${name}" data-i="${i}" aria-pressed="${!i}"${lang ? ` lang="${lang}"` : ''}>${t}</button>`).join('')}</div>`;
const mdPicker = (w, axA, axB = '') => `<div class="cd-builder md-picker" data-w="${w}" data-a="0" data-b="0">${axA}${axB}<div class="cd-bout" aria-live="polite">${MD_OUT[w](0, 0)}</div></div>`;
const mdAnswer = (k, form, en, ru, note = '') => `<p class="md-line"><span class="md-p md-${k}" lang="en">${form}</span></p><p class="md-big md-${k}" lang="en">${MD_B(en)}</p><small>${ru}</small>${note ? `<p class="md-tip">${note}</p>` : ''}`;

/* ---- Что вы хотите сказать: смысл × время ---- */
const MD_TIMES = ['сейчас', 'в прошлом', 'в будущем'];
const MD_MEAN = [
  ['умею', 'ab', [['can', 'Leo [can cook] for ten people.', 'Лео умеет готовить на десятерых.'], ['could', 'As a boy, Leo [could climb] any tree.', 'Мальчиком Лео мог залезть на любое дерево.', 'Это умение вообще. Если удалось один раз — <b>was able to</b> или <b>managed to</b>.'], ['will be able to', 'After this course Leo [will be able to cook] fish.', 'После этого курса Лео сможет готовить рыбу.', 'Will can сказать нельзя.']]],
  ['можно', 'pe', [['can · may', 'You [can sit] here.', 'Можете сесть здесь.', 'May официальнее.'], ['was / were allowed to', 'Yesterday we [were allowed to stay] up late.', 'Вчера нам разрешили лечь поздно.', 'О правиле «вообще» подходит и could: At my gran’s I could eat anything.'], ['will be allowed to', 'On Friday you [will be allowed to go] home.', 'В пятницу вам разрешат пойти домой.']]],
  ['нельзя', 'du', [['mustn’t · can’t', 'You [mustn’t touch] that wire.', 'Этот провод нельзя трогать.'], ['couldn’t · wasn’t allowed to', 'At my old school we [couldn’t use] phones.', 'В моей старой школе нельзя было пользоваться телефонами.', 'Mustn’t о прошлом не говорят.'], ['won’t be allowed to', 'You [won’t be allowed to take] that knife on the plane.', 'Вам не разрешат взять этот нож в самолёт.']]],
  ['обязательно', 'du', [['must · have to', 'You [must stop] at a red light.', 'На красный свет нужно остановиться.'], ['had to', 'The lift was broken, so we [had to walk] up.', 'Лифт сломался, и нам пришлось идти пешком.', 'У must нет прошедшего времени.'], ['will have to', 'The last bus has gone. We [will have to walk].', 'Последний автобус ушёл. Придётся идти пешком.', 'Will must сказать нельзя.']]],
  ['не обязательно', 'of', [['don’t have to · needn’t', 'You [don’t have to pay]. It’s free.', 'Платить не нужно. Это бесплатно.', 'Это не запрет: можно, но не обязательно.'], ['didn’t have to', 'It was a holiday, so I [didn’t have to get up] early.', 'Был выходной, и мне не пришлось рано вставать.'], ['won’t have to', 'Dad will drive us, so we [won’t have to take] a taxi.', 'Папа нас отвезёт, так что такси брать не придётся.']]],
  ['советую', 'ad', [['should · ought to', 'You look ill. You [should see] a doctor.', 'Ты плохо выглядишь. Тебе стоит сходить к врачу.'], ['should have + V3', 'You [should have asked] me first.', 'Тебе надо было сначала спросить меня.', 'Но ты не спросил: это упрёк.'], ['should', 'You [should book] a table for tomorrow.', 'Тебе стоит забронировать столик на завтра.', 'Для будущего форма та же.']]],
  ['возможно', 'pr', [['may · might · could', 'Don’t ring now. They [might be] asleep.', 'Не звони сейчас. Они, возможно, спят.'], ['may / might / could have + V3', 'I can’t find my purse. I [might have left] it on the bus.', 'Не могу найти кошелёк. Возможно, я забыл его в автобусе.', 'Can have здесь не подходит.'], ['may · might', 'Take a hat. It [might snow] tonight.', 'Возьми шапку. Ночью может пойти снег.']]],
  ['уверен, что да', 'pr', [['must be', 'She has three houses. She [must be] rich.', 'У неё три дома. Она наверняка богата.'], ['must have + V3', 'The street is wet. It [must have rained].', 'Улица мокрая. Наверняка шёл дождь.', 'Had to — это «пришлось», а не догадка.'], ['will · be bound to', 'He never looks where he’s going. He[’s bound to fall].', 'Он никогда не смотрит под ноги. Он обязательно упадёт.', 'О будущем догадку с must обычно не строят.']]],
  ['уверен, что нет', 'pr', [['can’t be', 'He [can’t be] hungry. He has just eaten.', 'Он не может быть голоден. Он только что поел.', 'Не mustn’t: это запрет.'], ['can’t have + V3', 'You [can’t have seen] Paul. He’s in Peru.', 'Ты не мог видеть Пола. Он в Перу.'], ['won’t', 'Don’t worry, he [won’t be] angry.', 'Не волнуйся, он не рассердится.']]],
];

/* ---- Конструктор формы: модальный × что после ---- */
const MD_FORMS = [['+ V1', 'делает'], ['+ be + V-ing', 'делает прямо сейчас'], ['+ have + V3', 'сделал раньше'], ['+ have been + V-ing', 'делал какое-то время'], ['+ be + V3', 'с этим делают'], ['+ have been + V3', 'с этим сделали']];
const MD_MODALS = [
  ['must', [['Anna [must write] to her aunt today.', 'Анна должна сегодня написать тёте.'], ['Anna is quiet. She [must be writing] a letter.', 'Анны не слышно. Она, наверное, пишет письмо.'], ['There’s a note on the door. Anna [must have written] it.', 'На двери записка. Её, наверное, написала Анна.'], ['Her light was on all night. She [must have been writing].', 'У неё всю ночь горел свет. Она, наверное, писала.'], ['The form [must be written] in black ink.', 'Анкету нужно заполнять чёрными чернилами.'], ['The paper is yellow. This letter [must have been written] long ago.', 'Бумага пожелтела. Это письмо, наверное, написали давно.']]],
  ['might', [['Tom [might call] tonight.', 'Том, возможно, позвонит вечером.'], ['The line is busy. Tom [might be calling] his mum.', 'Линия занята. Том, возможно, звонит маме.'], ['I was in the shower. Tom [might have called].', 'Я был в душе. Том, возможно, звонил.'], ['His phone is dead. He [might have been calling] us all day.', 'У него сел телефон. Возможно, он звонил нам весь день.'], ['Stay near the desk. You [might be called] next.', 'Не отходите. Возможно, следующими вызовут вас.'], ['Check your phone. You [might have been called] by the bank.', 'Проверь телефон. Возможно, тебе звонили из банка.']]],
  ['should', [['You [should clean] your bike.', 'Тебе стоит помыть велосипед.'], ['Why are you on the sofa? You [should be cleaning] your room!', 'Почему ты на диване? Ты сейчас должен убирать комнату!'], ['You [should have cleaned] the brush. Now it’s hard.', 'Надо было помыть кисть. Теперь она засохла.'], ['We [should have been cleaning], but we were watching TV.', 'Мы должны были убираться, а смотрели телевизор.'], ['This rug [should be cleaned] once a year.', 'Этот ковёр стоит чистить раз в год.'], ['The kitchen [should have been cleaned] yesterday.', 'Кухню надо было убрать ещё вчера.']]],
  ['can’t', [['I [can’t open] this jar.', 'Я не могу открыть эту банку.'], ['It’s midnight. They [can’t be opening] the shop now.', 'Полночь. Не могут они сейчас открывать магазин.'], ['The box is still tied up. He [can’t have opened] it.', 'Коробка всё ещё завязана. Он не мог её открыть.'], ['It took him a second. He [can’t have been opening] it for an hour.', 'У него это заняло секунду. Не мог он открывать её целый час.'], ['This window [can’t be opened].', 'Это окно не открывается: его нельзя открыть.'], ['The bottle is full to the top. It [can’t have been opened].', 'Бутылка полная до самого верха. Её не могли открывать.']]],
];

/* ---- Глагол → его значения: [ярлык, цвет, пример, перевод] ---- */
const MD_LENS = [
  ['can', [['умею', 'ab', 'My gran [can ride] a motorbike.', 'Моя бабушка умеет водить мотоцикл.'], ['можно', 'pe', 'You [can park] behind the shop.', 'Можно припарковаться за магазином.'], ['просьба', 'ad', '[Can you pass] the salt?', 'Передашь соль?'], ['бывает', 'pr', 'Winters here [can be] very cold.', 'Зимы здесь бывают очень холодными.']], 'Can = «бывает» говорит о типичном. О конкретном «возможно, сейчас» нужно <b>may, might, could</b>.'],
  ['can’t', [['не умею', 'ab', 'Penguins [can’t fly].', 'Пингвины не летают.'], ['нельзя', 'du', 'Sorry, you [can’t bring] dogs in.', 'Извините, с собаками нельзя.'], ['не может быть', 'pr', 'That [can’t be] the right house.', 'Это не может быть тот дом.']], 'Cannot пишется слитно.'],
  ['could', [['умел', 'ab', 'At six, Ada [could read] well.', 'В шесть лет Ада хорошо читала.'], ['вежливо', 'pe', '[Could I borrow] your umbrella?', 'Можно одолжить ваш зонт?'], ['идея', 'ad', 'We [could go] by boat.', 'Можно поплыть на лодке.'], ['возможно', 'pr', 'It [could be] a wrong number.', 'Возможно, ошиблись номером.'], ['мог бы', 'rs', 'I [could do] it if I had more time.', 'Я мог бы это сделать, будь у меня больше времени.']], 'Прошедшее время — только одно из пяти значений could.'],
  ['may', [['можно', 'pe', '[May I come] in?', 'Разрешите войти?'], ['возможно', 'pr', 'The road [may be] closed.', 'Дорога, возможно, закрыта.'], ['пожелание', 'rs', '[May] you both [be] happy!', 'Будьте оба счастливы!']], 'В официальных правилах <b>may not</b> = «запрещено».'],
  ['might', [['возможно', 'pr', 'I [might be] late tonight.', 'Я, возможно, сегодня опоздаю.'], ['мягкий совет', 'ad', 'You [might want to take] a coat.', 'Возможно, стоит взять пальто.'], ['могло случиться', 'rs', 'Careful! You [might have fallen]!', 'Осторожнее! Ты мог упасть!']], 'May и might в догадке почти равны. В упражнениях обычно верны оба.'],
  ['must', [['обязательно', 'du', 'I [must phone] my mother tonight.', 'Мне обязательно надо вечером позвонить маме.'], ['наверняка', 'pr', 'You [must be] tired after the trip.', 'Ты, наверное, устал после поездки.'], ['очень советую', 'ad', 'You [must try] this cake!', 'Обязательно попробуй этот торт!']], 'Mustn’t — запрет. Для «не может быть» нужно <b>can’t</b>.'],
  ['should', [['стоит', 'ad', 'You [should drink] more water.', 'Тебе стоит пить больше воды.'], ['по идее', 'pr', 'The keys [should be] on the shelf.', 'Ключи должны быть на полке.'], ['если вдруг', 'rs', '[Should] you [need] help, call me.', 'Если вам понадобится помощь, звоните.']], 'Should = «по идее» — о том, чего ждём. О плохом прогнозе говорим <b>will probably</b>.'],
  ['will', [['решил сейчас', 'ab', 'It’s hot here. I[’ll open] a window.', 'Здесь жарко. Открою окно.'], ['прогноз', 'pr', 'You[’ll love] this place.', 'Тебе здесь понравится.'], ['обещание', 'du', 'I [won’t tell] anyone.', 'Я никому не скажу.'], ['не слушается', 'of', 'The car [won’t start].', 'Машина не заводится.']], 'Will not → <b>won’t</b>.'],
  ['would', [['вежливо', 'pe', 'I[’d like] a room with a view.', 'Я хотел бы номер с видом.'], ['бы', 'rs', 'In your place, I [would wait].', 'На твоём месте я бы подождал.'], ['бывало', 'ab', 'Every summer we [would go] to the lake.', 'Каждое лето мы ездили на озеро.'], ['отказывался', 'of', 'The key [wouldn’t turn].', 'Ключ не поворачивался.']], '’d — это или would, или had: <b>I’d go</b> (would), <b>I’d better go</b> (had).'],
  ['shall', [['предлагаю помощь', 'pe', '[Shall I carry] that for you?', 'Давайте я понесу?'], ['предлагаю идею', 'ad', '[Shall we start]?', 'Начнём?'], ['в договоре', 'du', 'The tenant [shall pay] on the first of each month.', 'Арендатор обязан платить первого числа.']], 'В обычной речи shall живёт только в вопросах с I и we.'],
];

/* ---- Просьбы: кого просим × о чём ---- */
const MD_WHO = ['брата', 'коллегу', 'незнакомца', 'начальника'], MD_WANT = ['открыть окно', 'одолжить зарядку', 'повторить', 'уйти пораньше'];
const MD_ASK = [
  [['[Can you open] the window?', 'Откроешь окно?'], ['[Can I borrow] your charger?', 'Можно твою зарядку?'], ['[Can you say] that again?', 'Повторишь?'], ['[Can I go] early? I’m tired.', 'Можно я пойду пораньше? Я устал.']],
  [['[Could you open] the window, please?', 'Не могли бы вы открыть окно?'], ['[Could I borrow] your charger?', 'Можно одолжить вашу зарядку?'], ['[Could you say] that again, please?', 'Не могли бы вы повторить?'], ['I need to leave early. [Could you finish] this for me?', 'Мне нужно уйти пораньше. Вы не могли бы закончить это за меня?']],
  [['Excuse me, [would you mind opening] the window?', 'Извините, вас не затруднит открыть окно?'], ['Excuse me, [could I possibly borrow] your charger?', 'Извините, нельзя ли одолжить у вас зарядку?'], ['Sorry, [would you mind saying] that again?', 'Простите, вас не затруднит повторить?'], ['Excuse me, [would you mind letting] me past? I need to leave early.', 'Извините, вы меня не пропустите? Мне нужно уйти пораньше.']],
  [['[Do you mind if I open] the window?', 'Вы не против, если я открою окно?'], ['[I was wondering if I could borrow] your charger.', 'Я хотел спросить, нельзя ли одолжить вашу зарядку.'], ['I’m sorry, [could you possibly repeat] that?', 'Простите, не могли бы вы это повторить?'], ['[Would it be all right if I left] early today?', 'Ничего, если я сегодня уйду пораньше?']],
];
const MD_ASK_TIP = ['Со своими хватает can.', 'Could мягче, чем can. Это просьба сейчас, а не прошлое.', 'После would you mind — глагол с -ing.', 'Чем длиннее начало, тем вежливее. После would it be all right if — прошедшая форма.'];

/* ---- Насколько уверены: шкала × время ---- */
const MD_SURE = [
  ['must', 96, [['Его куртка на стуле, и слышен его голос.', 'Max [must be] here.', 'Макс наверняка здесь.'], ['На столе его чашка, и чай ещё тёплый.', 'Max [must have been] here.', 'Макс наверняка здесь был.']]],
  ['should', 76, [['Он выехал час назад, а ехать сорок минут.', 'Max [should be] here.', 'По идее, Макс уже должен быть здесь.'], ['Его поезд пришёл в шесть, а сейчас семь.', 'Max [should have arrived] by now.', 'По идее, Макс уже должен был приехать.']]],
  ['may · might · could', 48, [['Дверь открыта, но в доме тихо.', 'Max [might be] here.', 'Возможно, Макс здесь.'], ['Кто-то забыл шарф. У Макса такой же, но и у Лео тоже.', 'Max [might have been] here.', 'Возможно, Макс здесь был.']]],
  ['may not · might not', 28, [['По пятницам он иногда работает из дома.', 'Max [might not be] here.', 'Возможно, Макса здесь нет.'], ['Он жаловался, что не слышит будильник.', 'Max [might not have got] up in time.', 'Возможно, Макс не встал вовремя.']]],
  ['can’t', 4, [['Он только что звонил из Рима.', 'Max [can’t be] here.', 'Макс не может быть здесь.'], ['Вчера он весь день был в Риме.', 'Max [can’t have been] here yesterday.', 'Макс не мог быть здесь вчера.']]],
];

/* ---- О прошлом: что было на самом деле → форма ---- */
const MD_PAST = [
  ['сделали', [['пришлось', 'du', 'had to + V1', 'There were no buses, so we [had to walk] home.', 'Автобусов не было, и нам пришлось идти пешком.', ''], ['удалось', 'ab', 'managed to · was able to', 'The door was stuck, but we [managed to open] it.', 'Дверь заело, но нам удалось её открыть.', 'Один успешный раз: could здесь нельзя.'], ['зря: ошибка', 'ad', 'shouldn’t have + V3', 'I [shouldn’t have eaten] so much.', 'Зря я так много съел.', 'Съел, и это плохо.'], ['зря: не было нужды', 'of', 'needn’t have + V3', 'You [needn’t have cooked]. We’ve eaten.', 'Зря ты готовила. Мы уже поели.', 'Приготовила, но было не нужно.']]],
  ['не сделали', [['надо было', 'ad', 'should have + V3', 'I [should have gone] to bed earlier.', 'Мне надо было лечь раньше.', 'Не лёг и жалею. Ought to have — то же самое.'], ['могли, но не стали', 'rs', 'could have + V3', 'We [could have taken] a taxi, but we walked.', 'Мы могли взять такси, но пошли пешком.', ''], ['сделали бы, но…', 'rs', 'would have + V3', 'I [would have helped], but I was away.', 'Я бы помог, но меня не было.', ''], ['не удалось', 'ab', 'couldn’t + V1', 'We looked everywhere, but we [couldn’t find] the key.', 'Мы искали везде, но не смогли найти ключ.', 'В отрицании could подходит и для одного раза.']]],
  ['не знаем', [['уверены, что да', 'pr', 'must have + V3', 'His coat isn’t here. He [must have gone] home.', 'Его пальто нет. Он, наверное, ушёл домой.', ''], ['возможно', 'pr', 'may / might / could have + V3', 'She’s late. She [might have missed] the train.', 'Она опаздывает. Возможно, она не успела на поезд.', ''], ['уверены, что нет', 'pr', 'can’t / couldn’t have + V3', 'She [can’t have read] it so quickly.', 'Не могла она так быстро это прочитать.', '']]],
];
const MD_PAST_FLAT = MD_PAST.flatMap(([fact, list]) => list.map(x => [fact, ...x]));

/* ---- Have to и другие: выражение × форма ---- */
const MD_SEMI_COL = ['утверждение', 'отрицание', 'вопрос', 'прошлое'];
const MD_SEMI = [
  ['have to', 'du', 'надо: правило или обстоятельства', ['She [has to work] on Saturday.', 'She [doesn’t have to work] today.', '[Does] she [have to work] tomorrow?', 'She [had to work] last night.']],
  ['need to', 'du', 'нужно', ['He [needs to rest].', 'He [doesn’t need to come].', '[Does] he [need to know]?', 'He [needed to be] alone.']],
  ['be able to', 'ab', 'мочь, уметь', ['I[’m able to help].', 'I[’m not able to help].', '[Are] you [able to come]?', 'I [was able to get] a ticket.']],
  ['be allowed to', 'pe', 'разрешено', ['We[’re allowed to eat] here.', 'We [aren’t allowed to eat] here.', '[Are] we [allowed to eat] here?', 'We [were allowed to touch] the snake.']],
  ['be supposed to', 'ad', 'положено, договорились', ['You[’re supposed to be] in bed.', 'You[’re not supposed to park] here.', 'What [am] I [supposed to do]?', 'We [were supposed to meet] at six, but he forgot.']],
  ['had better', 'ad', 'лучше бы, а то…', ['You[’d better hurry].', 'You[’d better not be] late.', '[Hadn’t] we [better ask] first?', '']],
  ['would rather', 'of', 'я лучше…', ['I[’d rather stay] in.', 'I[’d rather not say].', '[Would] you [rather go] by car?', 'I[’d rather have stayed] in last night.']],
];
const MD_SEMI_TIP = ['Обычный глагол: have / has, do / does / did.', 'Обычный глагол. Но <b>needn’t</b> — модальный: he needn’t come, без to.', 'Меняется только be.', 'Меняется только be. Без to нельзя: allowed <b>to</b> eat.', 'Меняется только be. Не забывайте d: suppose<b>d</b>.', 'Had не меняется, глагол без to. Not стоит после better. О прошлом так не говорят.', 'Глагол без to. Сравнение — с than: I’d rather walk <b>than</b> wait.'];

/* ---- Одно слово — два смысла ---- */
const MD_PAIRS = [
  ['must', [['обязан', 'du', 'You [must be] home by ten.', 'Ты должен быть дома к десяти.', 'Прошлое: had to be.'], ['наверняка', 'pr', 'You [must be] Ella’s brother.', 'Ты, наверное, брат Эллы.', 'Прошлое: must have been.']]],
  ['can’t', [['запрещено', 'du', 'You [can’t smoke] here.', 'Здесь нельзя курить.', 'Прошлое: couldn’t.'], ['не может быть', 'pr', 'It [can’t be] true.', 'Не может быть, чтобы это была правда.', 'Прошлое: can’t have been.']]],
  ['should', [['стоит', 'ad', 'You [should call] her.', 'Тебе стоит ей позвонить.', 'Прошлое: should have called — но не позвонил.'], ['по идее', 'pr', 'She [should be] home by now.', 'По идее, она уже дома.', 'Прошлое: should have got home by now.']]],
  ['could', [['умел', 'ab', 'He [could swim] at five.', 'В пять лет он умел плавать.', 'Речь о прошлом.'], ['возможно', 'pr', 'He [could be] at the pool.', 'Он, возможно, в бассейне.', 'Речь о настоящем.']]],
  ['may not', [['запрещено', 'du', 'You [may not leave] the room during the test.', 'Во время теста выходить нельзя.', 'Официальный запрет.'], ['возможно, не', 'pr', 'She [may not know] about it.', 'Возможно, она об этом не знает.', 'Догадка.']]],
  ['would', [['бы', 'rs', 'With a map, we [would find] it.', 'С картой мы бы его нашли.', 'Воображаемая ситуация.'], ['бывало', 'ab', 'Grandad [would tell] us stories.', 'Дедушка, бывало, рассказывал нам истории.', 'Только о действиях. О состоянии — used to: I used to be shy.']]],
  ['’d', [['had', 'ad', 'You[’d better go].', 'Тебе лучше уйти.', 'Смотрите на better.'], ['would', 'rs', 'I[’d rather go].', 'Я бы лучше ушёл.', 'Смотрите на rather, like, love.']]],
  ['need', [['нужно (мне)', 'du', 'I [need to wash] the car.', 'Мне нужно помыть машину.', 'Need to + глагол.'], ['нужно (её)', 'of', 'The car [needs washing].', 'Машину нужно помыть.', 'Need + -ing = needs to be washed.']]],
];

/* ---- С русского: слово → варианты ---- */
const MD_RU = [
  ['должен', [['обязан', 'must · have to', 'I [have to call] my boss.', 'Я должен позвонить начальнику.', 'du'], ['по идее', 'should', 'The shop [should be] open now.', 'Магазин сейчас должен быть открыт.', 'pr'], ['договорились', 'be supposed to', 'He [was supposed to bring] the food.', 'Он должен был принести еду.', 'ad'], ['по расписанию', 'be due to', 'The train [is due to leave] at five.', 'Поезд должен отойти в пять.', 'pr'], ['деньги', 'owe', 'You [owe] me ten euros.', 'Ты должен мне десять евро.', 'of']]],
  ['можно', [['мне?', 'can I · could I · may I', '[Can I try] it on?', 'Можно примерить?', 'pe'], ['людям вообще', 'you can', 'You [can buy] stamps here.', 'Здесь можно купить марки.', 'pe'], ['есть идея', 'we could', 'We [could ask] Nina.', 'Можно спросить Нину.', 'ad'], ['почему бы и нет', 'might as well', 'We [might as well walk].', 'Можно и пешком дойти.', 'of']]],
  ['нельзя', [['запрещено', 'mustn’t · can’t', 'You [can’t take] photos here.', 'Здесь нельзя фотографировать.', 'du'], ['было нельзя', 'couldn’t', 'We [couldn’t wear] jeans at school.', 'В школе нельзя было носить джинсы.', 'du'], ['не стоит', 'shouldn’t', 'You [shouldn’t eat] so fast.', 'Нельзя есть так быстро: это вредно.', 'ad'], ['невозможно', 'can’t', 'You [can’t learn] a language in a week.', 'Нельзя выучить язык за неделю.', 'ab']]],
  ['мог', [['умел', 'could', 'My uncle [could repair] any clock.', 'Мой дядя мог починить любые часы.', 'ab'], ['смог один раз', 'managed to · was able to', 'I [managed to fix] the lamp.', 'Я смог починить лампу.', 'ab'], ['мог бы, но не стал', 'could have + V3', 'You [could have told] me!', 'Ты мог бы мне и сказать!', 'rs'], ['возможно, так и было', 'might have + V3', 'He [might have forgotten].', 'Он мог и забыть.', 'pr'], ['не мог: уверен', 'can’t have + V3', 'He [can’t have done] it alone.', 'Он не мог сделать это один.', 'pr']]],
  ['не надо', [['не обязательно', 'don’t have to · needn’t', 'You [don’t have to bring] anything.', 'Ничего не надо приносить.', 'of'], ['просьба', 'don’t', '[Don’t cry].', 'Не надо плакать.', 'ad'], ['не надо было', 'shouldn’t have + V3', 'You [shouldn’t have told] her.', 'Не надо было ей говорить.', 'ad'], ['можно было и не', 'needn’t have + V3', 'You [needn’t have waited].', 'Можно было и не ждать.', 'of']]],
  ['бы', [['на твоём месте', 'would + V1', 'I [would take] the job.', 'Я бы согласился на эту работу.', 'rs'], ['тогда, в прошлом', 'would have + V3', 'I [would have come], but I was ill.', 'Я бы пришёл, но болел.', 'rs'], ['хотел бы', 'would like', 'I[’d like] some tea.', 'Я хотел бы чаю.', 'pe'], ['лучше бы ты', 'would rather + Past', 'I’d rather you [came] on Sunday.', 'Лучше бы ты пришёл в воскресенье.', 'of'], ['вот бы', 'wish … could / would', 'I wish I [could stay].', 'Вот бы мне можно было остаться.', 'rs']]],
];

const MD_SIGNS = [
  ['🔥', 'Плита ещё горячая.', 'You <b>mustn’t</b> touch it.', 'Опасно — нельзя.', 'du'], ['🎟️', 'Вход свободный.', 'You <b>don’t have to</b> pay.', 'Можно не платить.', 'of'],
  ['🤫', 'Это секрет.', 'You <b>mustn’t</b> tell anyone.', 'Рассказывать нельзя.', 'du'], ['👔', 'Вечеринка простая, без галстуков.', 'You <b>don’t have to</b> dress up.', 'Наряжаться не нужно, но можно.', 'of'],
  ['🍄', 'Эти грибы ядовитые.', 'You <b>mustn’t</b> eat them.', 'Есть нельзя.', 'du'], ['🍽️', 'Посуду уже помыли.', 'You <b>needn’t</b> wash up.', 'Нет нужды.', 'of'],
  ['🚭', 'На стене знак: не курить.', 'You <b>can’t</b> smoke here.', 'Не разрешено.', 'du'], ['📚', 'Последнее задание по желанию.', 'You <b>don’t have to</b> do it.', 'По желанию — значит не обязательно.', 'of'],
];

const MD_TRAPS = [
  ['You must to wait here.', 'You <b>must wait</b> here.', 'После модального глагол без to.'],
  ['My brother cans ski.', 'My brother <b>can</b> ski.', 'У модального нет -s.'],
  ['Amy can plays the drums.', 'Amy can <b>play</b> the drums.', 'После модального глагол тоже без -s.'],
  ['Do you can wait a little?', '<b>Can you</b> wait a little?', 'Вопрос без do.'],
  ['We don’t must be late.', 'We <b>mustn’t</b> be late.', 'Отрицание без do.'],
  ['Tomorrow I will can rest.', 'Tomorrow I <b>will be able to</b> rest.', 'Два модальных подряд нельзя.'],
  ['Have I to pay now?', '<b>Do I have to</b> pay now?', 'Have to — обычный глагол, ему нужен do.'],
  ['Yesterday I must work late.', 'Yesterday I <b>had to</b> work late.', 'У must нет прошедшего времени.'],
  ['You ought go home.', 'You ought <b>to go</b> home.', 'Ought — единственный с to.'],
  ['You needn’t to call a taxi.', 'You <b>needn’t call</b> a taxi.', 'Needn’t — модальный, поэтому без to.'],
  ['He mustn’t be hungry. He has just had lunch.', 'He <b>can’t</b> be hungry. He has just had lunch.', 'Уверены, что нет, — can’t. Mustn’t — это запрет.'],
  ['They can have missed the bus.', 'They <b>might</b> have missed the bus.', '«Возможно» не строится с can.'],
  ['After two hours we could open the safe.', 'After two hours we <b>managed to</b> open the safe.', 'Один успешный раз — не could.'],
  ['I should of stayed at home.', 'I should <b>have</b> stayed at home.', 'На слух похоже, но пишется have.'],
  ['You should told me yesterday.', 'You should <b>have told</b> me yesterday.', 'О прошлом: have + V3.'],
  ['She must had forgotten.', 'She must <b>have</b> forgotten.', 'После модального have не меняется.'],
  ['You’d better to see a doctor.', 'You’d better <b>see</b> a doctor.', 'После had better глагол без to.'],
  ['You don’t better touch it.', 'You’d <b>better not</b> touch it.', 'Not стоит после better.'],
  ['I’d rather to go on foot.', 'I’d rather <b>go</b> on foot.', 'После would rather глагол без to.'],
  ['You are suppose to help me.', 'You are <b>supposed</b> to help me.', 'Буква d обязательна.'],
  ['Will I open the door for you?', '<b>Shall</b> I open the door for you?', 'Предлагаете помощь — shall I.'],
  ['He maybe at the office.', 'He <b>may be</b> at the office.', 'Глагол — в два слова. Maybe — наречие: Maybe he is at the office.'],
];
const MD_QUIZ = [
  ['My uncle is a pilot, so he ___ wear a uniform at work.', ['has to', 'have to', 'must to'], 'После he, she, it — has to.', 'mv-r8'],
  ['The museum is free on Sundays. You ___ buy a ticket.', ['don’t have to', 'mustn’t', 'haven’t to'], 'Не нужно, но не запрещено.', 'mv-r7'],
  ['Shh! The baby is asleep. We ___ wake her.', ['mustn’t', 'don’t have to', 'needn’t'], 'Будить нельзя — запрет.', 'mv-r7'],
  ['There’s nobody in the street and all the lights are off. It ___ be very late.', ['must', 'can’t', 'shall'], 'Ясные признаки — уверенный вывод.', 'mv-r4'],
  ['That ___ be Sue’s car. Hers is red, and this one is blue.', ['can’t', 'mustn’t', 'must'], 'Уверены, что нет, — can’t.', 'mv-r4'],
  ['Someone rang, but I don’t know who. It ___ have been Dad.', ['might', 'must', 'can'], 'Точно не знаем: might have been.', 'mv-r4'],
  ['The boat turned over, but luckily everyone ___ swim to the shore.', ['was able to', 'could', 'can'], 'Один успешный раз — was able to.', 'mv-r5'],
  ['I feel sick. I ___ all those sweets.', ['shouldn’t have eaten', 'should have eaten', 'mustn’t have eaten'], 'Съел и жалеет.', 'mv-r5'],
  ['We ___ hurried. The film started twenty minutes late.', ['needn’t have', 'can’t have', 'must have'], 'Спешили зря: не было нужды.', 'mv-r5'],
  ['When I’m eighteen, I ___ vote.', ['will be able to', 'will can', 'can to'], 'После will — be able to.', 'mv-r1'],
  ['The roads are icy. You ___ drive slowly, or you’ll have an accident.', ['had better', 'would rather', 'had better to'], 'Совет с предупреждением.', 'mv-r8'],
  ['“Coffee?” “I ___ have tea, if that’s all right.”', ['would rather', 'would prefer', 'had better'], 'Предпочтение + глагол без to. После prefer нужно to.', 'mv-r8'],
  ['It’s very hot in here. ___ I open a window for you?', ['Shall', 'Will', 'Do'], 'Предлагаем помощь.', 'mv-r9'],
  ['I’ve asked him three times, but he ___ tell me the truth.', ['won’t', 'isn’t', 'doesn’t will'], 'Отказывается — won’t.', 'mv-r9'],
  ['Would you mind ___ your bag? I’d like to sit down.', ['moving', 'to move', 'move'], 'После mind — -ing.', 'mv-ask'],
  ['The parcel ___ sent yesterday. Why is it still here?', ['should have been', 'should be', 'should have'], 'Пассив о прошлом: should have been + V3.', 'mv-r2'],
  ['What a noise! They must ___ furniture upstairs.', ['be moving', 'moving', 'to move'], 'Прямо сейчас: must be + V-ing.', 'mv-r2'],
  ['We ___ meet at six, but nobody came.', ['were supposed to', 'supposed to', 'were suppose to'], 'Договорились, но не вышло.', 'mv-r8'],
];

/* ---- Ответы под кнопками ---- */
const MD_OUT = {
  mean: (a, b) => { const [, k, t] = MD_MEAN[a]; return mdAnswer(k, ...t[b]); },
  form: (a, b) => { const [m, t] = MD_MODALS[a], [f] = MD_FORMS[b], [en, ru] = t[b]; return `<p class="md-line" lang="en"><span class="md-p md-ad">${m}</span> <span class="md-p md-pr">${f}</span></p><p class="md-big md-pr" lang="en">${MD_B(en)}</p><small>${ru}</small>`; },
  lens: a => { const [v, list, tip] = MD_LENS[a]; return `<p class="md-word" lang="en">${v}</p><div class="md-senses">${list.map(([t, k, en, ru]) => `<div class="md-sense md-${k}"><span class="md-tag">${t}</span><p lang="en">${MD_B(en)}</p><small>${ru}</small></div>`).join('')}</div><p class="md-tip">${tip}</p>`; },
  ask: (a, b) => { const [en, ru] = MD_ASK[a][b]; return `<p class="md-meter" aria-hidden="true">${MD_WHO.map((_, i) => `<i${i <= a ? ' class="on"' : ''}></i>`).join('')}<span>вежливость</span></p><p class="md-big md-pe" lang="en">${MD_B(en)}</p><small>${ru}</small><p class="md-tip">${MD_ASK_TIP[a]}</p>`; },
  sure: (a, b) => { const [v, pc, t] = MD_SURE[a], [fact, en, ru] = t[b]; return `<p class="md-fact"><b>Факт.</b> ${fact}</p><p class="md-big md-pr" lang="en">${MD_B(en)}</p><small>${ru}</small><div class="md-gauge" role="img" aria-label="${v}: уверенность, что да, примерно ${pc < 10 ? 'нулевая' : pc < 40 ? 'ниже половины' : pc < 60 ? 'половина' : pc < 90 ? 'высокая' : 'почти полная'}"><i style="left:${pc}%"></i></div><p class="md-ends"><span>точно нет</span><span>точно да</span></p>`; },
  past: a => { const [fact, , k, form, en, ru, tip] = MD_PAST_FLAT[a]; return `<p class="md-line"><span class="md-p md-n">${fact}</span> <span class="md-p md-${k}" lang="en">${form}</span></p><p class="md-big md-${k}" lang="en">${MD_B(en)}</p><small>${ru}</small>${tip ? `<p class="md-tip">${tip}</p>` : ''}`; },
  semi: (a, b) => { const [v, k, ru, t] = MD_SEMI[a]; return `<p class="md-line"><span class="md-p md-${k}" lang="en">${v}</span> <small>${ru}</small></p>${t[b] ? `<p class="md-big md-${k}" lang="en">${MD_B(t[b])}</p>` : '<p class="md-big">Такой формы нет</p>'}<p class="md-tip">${MD_SEMI_TIP[a]}</p>`; },
  ru: a => `<div class="md-senses">${MD_RU[a][1].map(([t, form, en, ru, k]) => `<div class="md-sense md-${k}"><span class="md-tag">${t}</span><b class="md-f" lang="en">${form}</b><p lang="en">${MD_B(en)}</p><small>${ru}</small></div>`).join('')}</div>`,
};
const mdPair = ([w, list]) => `<div class="ig-pair"><div class="ig-ph"><b lang="en">${w}</b><span class="ig-pbs">${list.map(([t, k], i) => `<button type="button" class="ig-pb md-${k}${i ? '' : ' on'}" data-i="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</span></div>${list.map(([, k, en, ru, note], i) => `<div class="ig-pp md-${k}"${i ? ' hidden' : ''}><p class="ig-sample" lang="en">${MD_B(en)}</p><p class="ig-ru">${ru}</p><p class="md-small">${note}</p></div>`).join('')}</div>`;

function mdSections() {
  const core = MD_SEC('mv-r11', 0, '', 'Модальный глагол не называет действие. Он показывает, как вы к нему относитесь: можно, нужно, нельзя, возможно, наверняка.', `
    <div class="cd-worlds md-worlds"><div class="cd-world md-du"><p class="cd-wt">Что делать</p><p>Можно, нужно или нельзя?</p>${MD_LINE(['x', 'must go'], ['n', 'обязан'])}${MD_LINE(['x', 'can go'], ['n', 'можно'])}${MD_LINE(['x', 'mustn’t go'], ['n', 'нельзя'])}${MD_LINE(['x', 'should go'], ['n', 'стоит'])}</div>
    <div class="cd-world md-pr"><p class="cd-wt">Правда ли это</p><p>Насколько вы уверены?</p>${MD_LINE(['x', 'must be here'], ['n', 'наверняка'])}${MD_LINE(['x', 'should be here'], ['n', 'по идее'])}${MD_LINE(['x', 'might be here'], ['n', 'возможно'])}${MD_LINE(['x', 'can’t be here'], ['n', 'не может быть'])}</div></div>
    <p class="cd-key"><b>Глаголы одни и те же.</b> Какой из двух смыслов нужен, подсказывает контекст: <i>You <b>must</b> go now</i> — приказ, <i>You <b>must</b> be tired</i> — догадка.</p>
    <h3 class="cd-h3" id="mv-picker">Что вы хотите сказать?</h3><p class="cd-sub">Выберите смысл и время.</p>
    ${mdPicker('mean', mdAxis('a', 'Смысл', MD_MEAN.map(m => m[0])), mdAxis('b', 'Время', MD_TIMES))}`);

  const form = MD_SEC('mv-r1', 1, 'b', 'Пять правил, и они одинаковы для всех: can, could, may, might, must, shall, should, will, would.', `
    <div class="md-rules">${[
      ['Без -s', 'She <b>can</b> swim.', 'She cans swim.'], ['Дальше глагол без to', 'You must <b>wait</b>.', 'You must to wait.'], ['Вопрос без do', '<b>Can you</b> drive?', 'Do you can drive?'], ['Отрицание без do', 'I <b>can’t</b> cook.', 'I don’t can cook.'], ['Только один', 'I will <b>be able to</b> come.', 'I will can come.'],
    ].map(([t, ok, bad], i) => `<div class="md-rulec"><span>${i + 1}</span><b>${t}</b><p class="md-ok" lang="en">${ok}</p><p class="md-no" lang="en"><s>${bad}</s></p></div>`).join('')}</div>
    ${MD_ROWS(
      ['to', 'ad', 'mv-to', 'Кому to всё-таки нужно', 'ought to и выражения из раздела 10', ['You ought <b>to</b> thank her.', 'have <b>to</b> · need <b>to</b> · be able <b>to</b> · be allowed <b>to</b>', 'Без to: had better · would rather · needn’t'], 'Подробно — в разделе <a href="#mv-r8">Have to, be able to и другие</a>.'],
      ['will can', 'du', 'mv-two', 'Два модальных подряд', 'второй заменяем', ['will can → will <b>be able to</b>', 'will must → will <b>have to</b>', 'may must → may <b>have to</b>', 'might can → might <b>be able to</b>']],
      ['can → ?', 'ab', 'mv-missing', 'Каких форм у них нет', 'после to, -ing и в Perfect нужна замена', ['I want <b>to be able to</b> dance.', 'I love <b>being able to</b> work at home.', 'I’ve never <b>been able to</b> whistle.', 'He hates <b>having to</b> get up early.', '✗ I want to can dance.']],
      ['Yes, I can', 'pe', 'mv-short', 'Краткие ответы и хвостики', 'повторяем сам модальный', ['“Can he sing?” “Yes, he <b>can</b>.”', 'You can swim, <b>can’t you</b>?', '“I can’t whistle.” “<b>Neither can</b> I.”', '“I’ll be there.” “<b>So will</b> I.”']],
      ['can’t', 'of', 'mv-contract', 'Сокращения', 'и как их писать', ['cannot → can’t (слитно!) · will not → <b>won’t</b> · shall not → shan’t', '’ll = will: I’ll wait.', '’d = would или had: I’d like… · I’d better…', '✗ willn’t · mayn’t · amn’t']],
      ['never', 'pr', 'mv-adverb', 'Куда поставить always, never, probably', 'сразу после модального', ['You should <b>always</b> lock the door.', 'I will <b>never</b> understand him.', 'He must <b>still</b> be asleep.']],
    )}`);

  const after = MD_SEC('mv-r2', 2, 'm', 'Сам модальный не меняется. О процессе, прошлом и пассиве рассказывает то, что стоит после него.', `
    ${mdPicker('form', mdAxis('a', 'Модальный', MD_MODALS.map(m => m[0]), 'en'), mdAxis('b', 'Что происходит', MD_FORMS.map(f => f[1])))}
    <p class="cd-key"><b>Have не меняется.</b> Даже после he и she: <i>She must <b>have</b> left</i>, а не <s>must has left</s>. И пишется have, а не of, хотя в речи звучит похоже.</p>
    <h3 class="cd-h3">Отрицание и вопрос</h3>
    <div class="md-duo"><div><p class="cd-wt">not — после первого слова</p>${MD_LINE(['ad', 'should'], ['du', 'not'], ['n', 'have told'])}<small>You shouldn’t have told her.</small></div><div><p class="cd-wt">вопрос — модальный вперёд</p>${MD_LINE(['ad', 'Could'], ['n', 'he'], ['pr', 'have forgotten?'])}<small>Мог ли он забыть?</small></div></div>`);

  const senses = MD_SEC('mv-r3', 3, 'b', 'Нажмите на глагол, и увидите все его значения.', `
    ${mdPicker('lens', mdAxis('a', 'Глагол', MD_LENS.map(l => l[0]), 'en'))}
    <h3 class="cd-h3">Подробнее об умении и разрешении</h3>
    ${MD_ROWS(
      ['can', 'ab', 'mv-able-now', 'Умею сейчас', 'can или be able to', ['She can speak Turkish.', 'I can hear music. — я слышу музыку', 'The patient is able to walk. — официальнее'], 'С see, hear, smell can часто не переводится: <i>I can’t see anything</i> — «Я ничего не вижу».'],
      ['could', 'ab', 'mv-able-past', 'Умел вообще или удалось один раз', 'could и was able to', ['My gran could sing beautifully. — умела всегда', 'The firemen <b>were able to</b> stop the fire. — удалось', 'I <b>couldn’t</b> find my keys. — в отрицании можно', 'From the hill we <b>could see</b> the sea. — с see, hear можно', '✗ In the end we could open the door.']],
      ['may', 'pe', 'mv-permit', 'Просим и даём разрешение', 'просим: can, could, may; разрешаем: can, may', ['“Could I open the door?” “Yes, of course you <b>can</b>.”', 'Do you mind if I sit here? — Not at all.', 'Children are allowed to play here. — такое правило', '✗ “Could I sit here?” “Yes, you could.”']],
      ['can be', 'pr', 'mv-can-be', 'Бывает или возможно?', 'can — о типичном, could — о конкретном', ['It <b>can</b> be cold here in May. — бывает', 'It <b>could</b> be cold tonight. — возможно, сегодня']],
      ['so that', 'rs', 'mv-so-that', 'Чтобы', 'so that + can / could', ['Speak up so that we can hear you.', 'I left a key so that she could get in.']],
    )}`);

  const ask = MD_SEC('mv-ask', 4, 'b', 'Просьба одна, а слова зависят от того, к кому вы обращаетесь.', `
    ${mdPicker('ask', mdAxis('a', 'Просим', MD_WHO), mdAxis('b', 'О чём', MD_WANT))}
    <div class="cd-ru-tip"><b>You must в просьбе звучит как приказ.</b> Официанту, соседу, врачу говорим <i>Could you…?</i></div>
    ${MD_ROWS(
      ['Shall I?', 'pe', 'mv-offer', 'Предлагаем помощь', 'shall I, can I, I’ll, would you like me to', ['Shall I carry that for you?', 'I’ll answer the door. — решил сейчас', 'Would you like <b>me to</b> call a taxi?', '✗ Will I help you?'], 'Отвечаем: <i>Yes, please. / No, thank you.</i> В США вместо shall I чаще говорят <i>Do you want me to…? Should I…?</i>'],
      ['Would you', 'pe', 'mv-invite', 'Угощаем и приглашаем', 'would you like + что / to do', ['Would you like some soup?', 'Would you like <b>to join</b> us?', 'Won’t you sit down?'], '<i>Do you like tea?</i> — вопрос о вкусе. <i>Would you like some tea?</i> — предложение.'],
      ['could', 'ad', 'mv-idea', 'Предлагаем идею', 'shall we, we could, let’s', ['Shall we go for a walk?', 'We could go by boat.', 'Let’s take a break, <b>shall we</b>?', 'Why don’t we ask Nina?', 'How about <b>ordering</b> a pizza?']],
      ['ответ', 'of', 'mv-replies', 'Как ответить', 'чтобы вас поняли верно', ['“Could you help me?” “Of course.” / “I’m afraid I can’t.”', '“Would you mind waiting?” “Not at all.” — да, подожду', '✗ “Would you mind waiting?” “Yes, of course.”'], 'Would you mind буквально «Вы против?», поэтому согласие — это <b>no, not at all</b>.'],
    )}`);

  const duty = MD_SEC('mv-r6', 5, 'b', 'От идеи до «выбора нет». Чем выше ступенька, тем меньше свободы.', `
    <div class="md-stairs">${[['could', 'идея', 'You could take the train.', 'of'], ['should · ought to', 'совет', 'You should take the train.', 'ad'], ['had better', 'совет, а то будет плохо', 'You’d better take the train.', 'pr'], ['must · have to', 'выбора нет', 'You have to take the train.', 'du']].map(([v, t, e, k], i) => `<div class="md-stair md-${k}" style="--h:${i}"><b lang="en">${v}</b><span>${t}</span><small lang="en">${e}</small></div>`).join('')}</div>
    <h3 class="cd-h3">Must или have to?</h3>
    <div class="md-duo"><div><p class="cd-wt">must — так считаю я</p><p class="md-ex" lang="en">I <b>must</b> stop eating sweets.</p><small>Сам решил.</small></div><div><p class="cd-wt">have to — так сложилось</p><p class="md-ex" lang="en">I <b>have to</b> stop eating sweets.</p><small>Врач велел.</small></div></div>
    <p class="cd-key">Это ориентир, а не закон: часто подходят оба. В вопросах и в разговоре обычно говорят <b>have to</b>: <i>Do I have to sign this?</i> Must любят правила и инструкции.</p>
    ${MD_ROWS(
      ['had to', 'du', 'mv-must-time', 'Must в прошлом и будущем', 'had to и will have to', ['I had to sell my car.', 'You will have to change trains.', 'We may have to move.', '✗ I musted work. · We will must wait.'], 'Had to не всегда значит «сделал»: <i>I had to call her, but I forgot.</i>'],
      ['need', 'du', 'mv-need', 'Need to', 'личная необходимость', ['I need to buy some stamps.', 'She needs to sleep more.', 'The grass needs <b>cutting</b>. — её нужно подстричь']],
      ['got to', 'du', 'mv-have-got', 'Have got to', 'have to в разговоре', ['I’ve got to go.', 'She’s got to finish it today.'], 'Только о настоящем и ближайшем будущем. В прошлом — had to.'],
      ['should', 'ad', 'mv-should', 'Should и ought to', 'совет и «так правильно»', ['You should be more careful.', 'We ought to leave soon.', 'I <b>don’t think you should</b> sell it.', 'Tickets should be cheaper.'], 'Отрицание ставим к think: не <s>I think you shouldn’t</s>, а <i>I don’t think you should</i>. Так звучит естественнее.'],
      ['better', 'pr', 'mv-better', 'Had better', 'о конкретном случае, сейчас', ['You’d better take a coat. It’s freezing.', 'We’d better not wake him.', '✗ People had better read more.'], 'Об общих советах говорим should: <i>People should read more.</i> О правилах и законах — must или have to.'],
      ['time', 'ad', 'mv-its-time', 'It’s time', 'пора', ['It’s time to go to bed.', 'It’s time we <b>went</b> home. — прошедшая форма, а смысл «сейчас»']],
      ['If I were', 'rs', 'mv-if-i-were', 'На твоём месте', 'if I were you, I’d…', ['If I were you, I’d take the job.', 'I’d wait if I were you.']],
    )}`);

  const ban = MD_SEC('mv-r7', 6, 'b', 'Самая частая ошибка темы. Mustn’t и don’t have to почти противоположны.', `
    <div class="cd-worlds md-worlds"><div class="cd-world md-du"><p class="cd-wt">mustn’t</p><p><b>Нельзя.</b> Не делай этого.</p>${MD_LINE(['x', 'You mustn’t drink it.'])}<small>Вода грязная.</small></div><div class="cd-world md-of"><p class="cd-wt">don’t have to · needn’t</p><p><b>Не обязательно.</b> Хочешь — делай.</p>${MD_LINE(['x', 'You don’t have to drink it.'])}<small>Есть ещё сок.</small></div></div>
    <h3 class="cd-h3" id="mv-signs">Что вы скажете?</h3><p class="cd-sub">Прочитайте ситуацию, скажите сами и нажмите.</p>
    <div class="md-signs">${MD_SIGNS.map(([ic, s, a, w, k]) => `<button type="button" class="md-sign md-${k}" aria-expanded="false"><span class="md-si">${ic}</span><span class="md-ss">${s}</span><span class="md-sa" hidden><span lang="en">${a}</span><small>${w}</small></span></button>`).join('')}</div>
    ${MD_ROWS(
      ['can’t', 'du', 'mv-ban-forms', 'Чем ещё запретить', 'от разговора до таблички', ['You can’t park here. — в разговоре', 'You’re not allowed to eat in class. — не разрешают', 'Visitors must not feed the lions. — правила', 'Students may not leave the room. — официально', 'You’re not supposed to be here. — вообще-то нельзя']],
      ['couldn’t', 'du', 'mv-ban-past', 'Было нельзя', 'couldn’t или wasn’t allowed to', ['We couldn’t talk at dinner.', 'I wasn’t allowed to watch TV after eight.', '✗ When I was ten, I mustn’t watch TV.']],
      ['needn’t', 'of', 'mv-neednt', 'Needn’t', 'британский вариант don’t have to', ['You needn’t hurry. — без to!', '“Must I go?” “No, you <b>needn’t</b>.”', 'There’s no need to shout.', '✗ You needn’t to hurry.'], 'На вопрос Must I…? «нет» — это needn’t или don’t have to. <i>No, you mustn’t</i> уже запрещает.'],
      ['could not', 'ab', 'mv-not-scope', 'Не мог или мог не?', 'где стоит not по смыслу', ['I couldn’t come. I was ill. — не мог', 'You don’t have to come. — можешь не приходить', 'I can’t not tell her. — не могу не сказать']],
    )}`);

  const sure = MD_SEC('mv-r4', 7, 'm', 'Мы не видим, но делаем вывод по фактам. Чем сильнее факт, тем сильнее глагол.', `
    <h3 class="cd-h3">Макс дома?</h3><p class="cd-sub">Меняйте глагол и смотрите, какой факт за ним стоит.</p>
    ${mdPicker('sure', mdAxis('a', 'Глагол', MD_SURE.map(s => s[0]), 'en'), mdAxis('b', 'О чём говорим', ['о настоящем', 'о прошлом']))}
    <div class="cd-ru-tip"><b>Противоположность must здесь — can’t, а не mustn’t.</b> <i>It must be Tom. — It can’t be Tom.</i></div>
    ${MD_ROWS(
      ['be doing', 'pr', 'mv-guess-now', 'Догадка о том, что происходит', 'must / might / can’t + be + V-ing', ['I can hear water. Dad must be having a shower.', 'Speak quietly. The children might be sleeping.', 'He can’t be working. It’s two in the morning.']],
      ['might not', 'pr', 'mv-might-not', 'Возможно, не… или не может быть?', 'might not и can’t', ['She <b>might not</b> know yet. — возможно, не знает', 'She <b>can’t</b> know yet. — точно не знает'], 'Couldn’t be в догадке — то же, что can’t be. Для «возможно, не» оно не подходит.'],
      ['Who can', 'pr', 'mv-guess-q', 'Вопрос-догадка', 'can или could, но не must', ['Who can it be at this hour?', 'Could it be a mistake?', 'What could have happened?', '✗ Must it be a mistake?']],
      ['That’ll be', 'pr', 'mv-will-guess', 'Will о настоящем', 'уверены без проверки', ['“The phone!” “That’ll be Mum.”', 'Don’t call now. He’ll be asleep.', 'They’ll have landed by now.']],
      ['should', 'pr', 'mv-should-guess', 'Should: ждём хорошего', 'о плохом прогнозе — will probably, might', ['We should win easily.', 'It shouldn’t be difficult.', '✗ I haven’t studied, so I should fail.']],
      ['likely', 'of', 'mv-likely', 'Без модального', 'be likely to, be bound to, maybe', ['It’s <b>likely to</b> be hot.', 'She’s <b>unlikely to</b> agree.', 'She’s <b>bound to</b> pass. — точно сдаст', '<b>Maybe</b> she is ill. = She <b>may be</b> ill.']],
    )}`);

  const past = MD_SEC('mv-r5', 8, 'm', 'Сначала ответьте: это произошло на самом деле? Потом выбирайте форму.', `
    <div class="cd-builder md-picker" data-w="past" data-a="0" data-b="0">${(() => { let n = 0; return MD_PAST.map(([t, list]) => `<div class="cd-axis" role="group" aria-label="${t}"><span>${t}</span>${list.map(x => { const i = n++; return `<button type="button" class="cd-ax md-ax${i ? '' : ' on'}" data-ax="a" data-i="${i}" aria-pressed="${!i}">${x[0]}</button>`; }).join('')}</div>`).join(''); })()}<div class="cd-bout" aria-live="polite">${MD_OUT.past(0)}</div></div>
    ${MD_ROWS(
      ['needn’t have', 'of', 'mv-neednt-have', 'Needn’t have или didn’t need to?', 'сделали зря или просто не было нужды', ['I <b>needn’t have got up</b> early. — встал, но зря', 'I <b>didn’t need to get up</b> early, so I slept in. — не нужно было'], 'Didn’t need to само не говорит, сделали вы это или нет. Это видно из контекста.'],
      ['must have', 'pr', 'mv-must-have', 'Must have или had to?', 'догадка или обязанность', ['He <b>must have gone</b> home. — наверное, ушёл', 'He <b>had to go</b> home. — ему пришлось уйти']],
      ['could', 'ab', 'mv-could-have', 'Could, was able to, could have', 'умел — удалось — мог, но не стал', ['He <b>could</b> swim well.', 'He <b>was able to</b> swim to the boat.', 'He <b>could have</b> swum to the boat, but he waited.']],
      ['risk', 'rs', 'mv-risk', 'Чуть не случилось', 'could / might have + V3', ['You could have been killed!', 'We might have missed the plane.']],
      ['doing', 'ad', 'mv-have-been', 'Длилось в прошлом', 'have been + V-ing', ['You should have been listening.', 'They must have been waiting for hours.']],
      ['If …', 'rs', 'mv-if-past', 'Если бы тогда…', 'would / could / might have + V3', ['If I had known, I would have come.', 'If we had left earlier, we could have seen the show.', 'Without your map, we wouldn’t have found it.'], 'Подробно — в правиле <a href="#theory/conditionals">Conditionals</a>.'],
      ['ожидали', 'pr', 'mv-should-arrived', 'Should have: не упрёк, а ожидание', 'должен был уже…', ['The parcel should have arrived yesterday.', 'They should have finished by now.']],
      ['идиомы', 'of', 'mv-have-idioms', 'Запомнить целиком', 'could / might have', ['You could have told me! — мог бы и сказать', 'I might have known. — так я и знал', 'I couldn’t have done it without you.', 'The weather couldn’t have been better. — лучше не бывает']],
    )}`);

  const will = MD_SEC('mv-r9', 9, 'm', 'Will — решение и уверенность. Would — «бы» и вежливость. Shall — предложение с I и we.', `
    <div class="md-three"><div class="md-ab"><b lang="en">will</b><p lang="en">I’ll open the door.</p><small>решил сейчас, обещаю, уверен</small></div><div class="md-rs"><b lang="en">would</b><p lang="en">I’d open it, but I can’t.</p><small>бы, вежливо, бывало</small></div><div class="md-pe"><b lang="en">shall</b><p lang="en">Shall I open it?</p><small>предлагаю</small></div></div>
    ${MD_ROWS(
      ['won’t', 'of', 'mv-wont', 'Не хочет и не слушается', 'won’t сейчас, wouldn’t тогда', ['She won’t listen to anyone.', 'This window won’t close. — как будто не хочет', 'The car wouldn’t start this morning.', 'He refused to answer.']],
      ['will', 'ab', 'mv-will', 'Will: решение, прогноз, характер', 'а план — be going to', ['I’ll have the soup, please. — решил сейчас', 'I’m going to paint this door. — уже решил раньше', 'He’ll talk for hours if you let him. — такой характер', 'Stop, or you’ll break it!'], 'О временах — в правиле <a href="#theory/future">Future</a>.'],
      ['I’d like', 'pe', 'mv-would-like', 'Would like', 'хочу сейчас, вежливо', ['I’d like a room with a view.', 'I’d like <b>to speak</b> to the manager.', 'I’d like <b>you to meet</b> my wife. — без that', 'I like swimming. ≠ I’d like to swim now.']],
      ['would', 'rs', 'mv-would', 'Would: «бы»', 'воображаем', ['What would you do in my place?', 'If I lived by the sea, I would swim every day.', 'I would say it costs about fifty.']],
      ['бывало', 'ab', 'mv-would-past', 'Would или used to', 'привычка в прошлом', ['Every summer we <b>would</b> go to the lake.', 'I <b>used to</b> be shy. — состояние: только used to', 'I’m <b>used to getting</b> up early. — привык'], 'С be, have, know, like would в этом значении не ставим.'],
      ['wish', 'rs', 'mv-wish', 'Wish + could / would', 'жаль и «вот бы»', ['I wish I could stay. — жаль, не могу', 'I wish you would listen! — раздражает', 'I wish I could have met him.'], 'О себе — I wish I <b>could</b>, а не <s>I wish I would</s>.'],
      ['shall', 'du', 'mv-shall', 'Shall в официальных текстах', 'договоры, торжественные обещания', ['The buyer shall pay in full.', 'We shall never forget you.', 'I shan’t be long. — британский, редко', '<b>Should you</b> need help, call this number. — вместо if']],
      ['said', 'pr', 'mv-reported', 'В пересказе', 'will → would, can → could, may → might', ['She said she would be late.', 'He said he could help.', 'He promised he would write, but he never did.'], 'Подробно — в правиле <a href="#theory/reported">Reported Speech</a>.'],
    )}`);

  const semi = MD_SEC('mv-r8', 10, 'm', 'По смыслу они модальные, а строятся по-своему. Выберите выражение и форму.', `
    ${mdPicker('semi', mdAxis('a', 'Выражение', MD_SEMI.map(s => s[0]), 'en'), mdAxis('b', 'Форма', MD_SEMI_COL))}
    <p class="cd-key"><b>Зачем они нужны?</b> У can и must нет прошлого, будущего и формы с to. Тогда выручают <b>be able to</b> и <b>have to</b>: <i>I’ll <b>be able to</b> help. We <b>had to</b> wait.</i></p>
    ${MD_ROWS(
      ['supposed', 'ad', 'mv-supposed', 'Be supposed to', 'положено · договорились · говорят', ['You’re supposed to take your shoes off. — так принято', 'It was supposed to be a surprise. — но не вышло', 'The food there is supposed to be great. — говорят']],
      ['rather', 'of', 'mv-rather', 'Would rather', 'о себе — без to, о другом — Past', ['I’d rather walk <b>than</b> wait.', 'I’d rather you <b>came</b> on Sunday.', 'I’d rather you <b>didn’t</b> smoke here.', 'I’d prefer <b>to wait</b> outside. — после prefer нужно to']],
      ['prefer', 'of', 'mv-prefer', 'Would rather и prefer', 'не смешивайте схемы', ['I’d rather have tea <b>than</b> coffee.', 'I prefer tea <b>to</b> coffee. — вообще', '✗ I prefer tea than coffee.']],
      ['need', 'du', 'mv-need-two', 'Need: обычный и модальный', 'модальный — только в отрицании и вопросе', ['He doesn’t need to come. = He needn’t come.', 'I need to go to the bank.', '✗ I need go to the bank.']],
      ['dare', 'du', 'mv-dare', 'Dare', 'осмелиться', ['I daren’t look down.', 'She didn’t dare to speak.', 'How dare you say that!']],
      ['be to', 'du', 'mv-be-to', 'Be to', 'приказы и официальные планы', ['You are to stay in your room.', 'The president is to visit Rome in May.', 'The wedding was to be in June.'], 'Язык новостей и распоряжений.'],
      ['used to', 'ab', 'mv-used-to', 'Used to', 'раньше, а теперь нет', ['There used to be a park here.', 'Did you use to live here? — в вопросе без d', '✗ I was used to live here.']],
    )}`);

  const pairs = MD_SEC('mv-pairs', 11, 'm', 'Переключайте смысл и смотрите, что меняется в прошлом.', `<div class="ig-pairs">${MD_PAIRS.map(mdPair).join('')}</div>`);

  const phrases = MD_SEC('mv-phrases', 12, 'a', 'Их не собирают по схеме, а учат целиком.', `
    <h3 class="cd-h3">Что случится</h3>
    <div class="md-chipset" lang="en">${[['She’s bound to pass.', 'точно сдаст'], ['You’re sure to like her.', 'точно понравится'], ['We’re about to leave.', 'вот-вот уходим'], ['The train is due to leave at five.', 'по расписанию'], ['Prices are likely to rise.', 'скорее всего вырастут'], ['I tend to wake up early.', 'обычно просыпаюсь рано']].map(([a, b]) => `<span class="md-pr"><b>${a}</b><small lang="ru">${b}</small></span>`).join('')}</div>
    <h3 class="cd-h3">Can’t, could, might</h3>
    <div class="md-chipset" lang="en">${[['I can’t help laughing.', 'не могу удержаться'], ['I can’t stand the noise.', 'терпеть не могу'], ['I can’t wait to see you!', 'жду не дождусь'], ['We can’t afford a car.', 'не по карману'], ['I could do with a cup of tea.', 'не помешала бы'], ['We might as well walk.', 'можно и пешком'], ['You may well be right.', 'вполне возможно'], ['I couldn’t agree more.', 'полностью согласен'], ['He couldn’t care less.', 'ему всё равно']].map(([a, b]) => `<span class="md-ab"><b>${a}</b><small lang="ru">${b}</small></span>`).join('')}</div>
    <h3 class="cd-h3">Вежливость и стиль</h3>
    <div class="md-chipset" lang="en">${[['I must admit I was wrong.', 'должен признать'], ['How can I help?', 'чем могу помочь'], ['Are you willing to travel?', 'готовы ли вы'], ['Do you happen to know his name?', 'случайно не знаете'], ['Why should I pay?', 'с какой стати'], ['How should I know?', 'откуда мне знать'], ['May the best team win!', 'пусть победит сильнейший'], ['Whatever may happen, I’ll be here.', 'что бы ни случилось']].map(([a, b]) => `<span class="md-pe"><b>${a}</b><small lang="ru">${b}</small></span>`).join('')}</div>`);

  const ru = MD_SEC('mv-ru', 13, 'm', 'По-русски слово одно, а по-английски глаголы разные. Выберите слово.', `
    ${mdPicker('ru', mdAxis('a', 'Русское слово', MD_RU.map(r => r[0])))}`);

  const exams = MD_SEC('mv-exams', 14, 'a', 'Где модальные приносят баллы.', `
    ${MD_ROWS(
      ['Essay', 'ad', 'mv-hedge', 'IELTS и TOEFL: осторожные выводы', 'may, might, could вместо категоричного will', ['This <b>may lead to</b> higher prices.', 'It <b>could be argued</b> that…', 'The results <b>might suggest</b> that…', 'Governments <b>should</b> invest more in schools.'], 'В эссе редко бываем уверены на сто процентов, поэтому <i>may</i> и <i>could</i> звучат точнее, чем <i>will</i> и <i>must</i>.'],
      ['Task 1', 'pe', 'mv-letter', 'Письмо', 'тон зависит от адресата', ['I <b>would be grateful if you could</b> send me the details. — официально', '<b>Could you</b> tell me about your plans? — полуофициально', '<b>Can you</b> bring your guitar? — другу']],
      ['Rephrase', 'pr', 'mv-rephrase', 'Cambridge: преобразование', 'одна мысль, другой глагол', ['I’m sure she left. → She <b>must have left</b>.', 'It wasn’t necessary for you to wait. → You <b>needn’t have waited</b>.', 'It’s a pity you didn’t tell me. → You <b>should have told</b> me.', 'I’m certain it isn’t true. → It <b>can’t be</b> true.', 'Perhaps they got lost. → They <b>might have got</b> lost.']],
      ['ЕГЭ', 'du', 'mv-ege', 'ЕГЭ', 'форма после модального', ['The problem must <b>be solved</b> soon. — пассив', 'She said she <b>would</b> come. — пересказ', 'He <b>could not</b> find the key. — прошлое']],
    )}`);

  const traps = MD_SEC('mv-r10', 15, '', 'Попробуйте исправить сами, потом нажмите.', `
    <div class="cd-traps">${MD_TRAPS.map(([bad, good, why]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb" lang="en"><s>${bad}</s></span><span class="cd-tg" hidden><span lang="en">✓ ${good}</span><small>${why}</small></span></button>`).join('')}</div>`);

  const quiz = MD_SEC('mv-check', 16, '', 'Восемнадцать вопросов по всему правилу.', `
    <ol class="cd-quiz">${MD_QUIZ.map(([q, opts, why, ref], i) => `<li class="cd-q" data-ok="${opts[0]}"><p lang="en">${q.replace('___', '<span class="cd-gap">___</span>')}</p><div class="cd-qo">${[...opts.slice(i % 3), ...opts.slice(0, i % 3)].map(o => `<button type="button" lang="en">${o}</button>`).join('')}</div><p class="cd-qw" hidden>${why} <a href="#${ref}">Правило ↑</a></p></li>`).join('')}</ol>
    <p class="cd-score" aria-live="polite"></p>`);

  const src = `<details class="mv-sec md-src" id="mv-src"><summary>Источники</summary><ul class="mv-sources">${[
    ['British Council LearnEnglish: Modal verbs', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/modal-verbs'], ['Suggestions and obligations', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/suggestions-obligations'], ['Modals with have', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/modals-have'], ['Ability', 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/ability'], ['Past ability', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/past-ability'], ['Deductions about the past', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/modals-deductions-about-past'],
    ['Oxford Learner’s Dictionaries: must', 'https://www.oxfordlearnersdictionaries.com/definition/english/must'], ['have to', 'https://www.oxfordlearnersdictionaries.com/definition/english/have-to'], ['need', 'https://www.oxfordlearnersdictionaries.com/definition/english/need_3'], ['shall', 'https://www.oxfordlearnersdictionaries.com/definition/english/shall'],
  ].map(([t, u]) => `<li><a href="${u}" rel="noopener">${t}</a></li>`).join('')}<li>Cambridge, English Grammar Today: had better, would rather</li><li>M. Swan, Practical English Usage; R. Murphy, English Grammar in Use</li></ul></details>`;

  return [core, form, after, senses, ask, duty, ban, sure, past, will, semi, pairs, phrases, ru, exams, traps, quiz, src].join('\n');
}

const MODAL_RULE_CONTENT = `<div class="mv sv ig cd md" id="mv-root" lang="ru">
<header class="mv-hero sv-hero"><h1>Modal Verbs</h1><p>Can, must, should, might и другие: что они значат, как строятся и как выбрать нужный. Главное — в карточках, подробности раскрываются по нажатию.</p>
<p class="md-legend" aria-label="Цвета значений"><span class="md-ab">умею</span><span class="md-pe">можно</span><span class="md-du">нужно · нельзя</span><span class="md-of">не обязательно</span><span class="md-ad">стоит</span><span class="md-pr">возможно · наверняка</span><span class="md-rs">бы</span></p></header>
<nav class="mv-nav" aria-label="Разделы правила"><a href="#mv-r11">0 Как выбрать</a><a href="#mv-r1">1 Форма</a><a href="#mv-r2">2 Что после</a><a href="#mv-r3">3 Значения</a><a href="#mv-ask">4 Просьбы</a><a href="#mv-r6">5 Must · should</a><a href="#mv-r7">6 Нельзя</a><a href="#mv-r4">7 Уверенность</a><a href="#mv-r5">8 Прошлое</a><a href="#mv-r9">9 Will · would</a><a href="#mv-r8">10 Have to…</a><a href="#mv-pairs">11 Два смысла</a><a href="#mv-phrases">12 Фразы</a><a href="#mv-ru">13 С русского</a><a href="#mv-exams">14 Экзамены</a><a href="#mv-r10">15 Ловушки</a><a href="#mv-check">16 Проверка</a></nav>
${mdSections()}
</div>`;

const mdLinks = html => html.replace(/href="#(mv-[^"]+)"/g, (_, id) => 'href="#theory/modals/' + id + '" data-modal-anchor="' + id + '"');
function modalRuleHtml(prefix = '') {
  const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
  return mdLinks(MODAL_RULE_CONTENT.replace(/ id="([^"]+)"/g, (_, id) => ' id="' + safePrefix + id + '" data-modal-id="' + id + '"'));
}
function revealModalAnchor(container, anchor) {
  const root = container?.matches?.('.md') ? container : container?.querySelector?.('.md');
  const id = String(anchor || '').replace(/^#?(?:theory\/modals\/)?/, '');
  if (!root || !id) return;
  if (id === 'mv-desk') { document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
  const target = root.dataset.modalId === id ? root : root.querySelector(`[data-modal-id="${CSS.escape(id)}"]`);
  if (!target) return;
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details')) node.open = true;
  const scrollArea = root.closest('.reference-reader,.rule-dialog-content');
  if (scrollArea) {
    const nav = root.querySelector('.mv-nav');
    scrollArea.scrollTop += target.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top - (nav?.getBoundingClientRect().height || 0) - 16;
  } else target.scrollIntoView({ block: 'start', behavior: 'instant' });
}
function initialiseModalRule(container) {
  const root = container?.matches?.('.md') ? container : container?.querySelector?.('.md');
  if (!root || root.dataset.initialised) return;
  root.dataset.initialised = 'true';
  let score = 0, answered = 0;
  const press = (list, el) => list.forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  root.addEventListener('click', event => {
    const t = event.target, link = t.closest?.('[data-modal-anchor]');
    if (link && root.contains(link)) {
      // на странице темы адрес раздела остаётся в строке браузера; в справочнике и диалоге — только прокрутка
      if (root.id === 'mv-root' || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault(); event.stopPropagation(); revealModalAnchor(root, link.dataset.modalAnchor); return;
    }
    const ax = t.closest?.('.md-ax');
    if (ax) {
      const box = ax.closest('.md-picker'), out = box.querySelector('.cd-bout'), name = ax.dataset.ax;
      box.dataset[name] = ax.dataset.i; press(box.querySelectorAll(`.md-ax[data-ax="${name}"]`), ax);
      out.innerHTML = mdLinks(MD_OUT[box.dataset.w](Number(box.dataset.a), Number(box.dataset.b))); out.classList.remove('cd-pop'); void out.offsetWidth; out.classList.add('cd-pop'); return;
    }
    const pb = t.closest?.('.ig-pb');
    if (pb) { const pair = pb.closest('.ig-pair'); press(pair.querySelectorAll('.ig-pb'), pb); pair.querySelectorAll('.ig-pp').forEach((p, i) => { p.hidden = i !== Number(pb.dataset.i); }); return; }
    const flip = t.closest?.('.cd-trap,.md-sign');
    if (flip) { const on = flip.getAttribute('aria-expanded') !== 'true'; flip.setAttribute('aria-expanded', String(on)); flip.querySelector('.cd-tg,.md-sa').hidden = !on; return; }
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
