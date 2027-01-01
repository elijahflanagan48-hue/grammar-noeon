"use strict";
/* Правило Relative Clauses на блоках rule-kit.js. Без ответов банка и данных проверки.
   Якоря rc-… используют карта, меню и практика: не переименовывать.
   Сверка: British Council LearnEnglish (defining, non-defining), Purdue OWL, UNC Writing Center — страницы открыты; British Council (relative pronouns), Swan, UC Davis — фрагменты из поиска. Cambridge не открылся.
   Сборка content/theory/15-relative-clauses-rule.html: node scripts/build_rule_pages.mjs
   Цвета: ad — who, ab — which, pe — that, pr — whose, of — where / when / why, rs — whom и предлоги, du — ошибка или «нельзя». */
// кто или что → роль слова внутри придаточного: [ярлык, [подлежащее], [дополнение], [владелец]]
const RC_NOUN = ['человек', 'вещь', 'место', 'время', 'причина'];
const RC_ROLE = ['само делает', 'с ним делают', 'чьё?', 'где? когда? почему?'];
const RC_PICK = [
  [['ad', 'who · that', 'The man [who] lives upstairs is a pilot.', 'Мужчина, который живёт этажом выше, — лётчик.', 'После who сразу глагол lives: убрать who нельзя.'], ['ad', 'who · that · ничего', 'The man [who] we met is a pilot.', 'Мужчина, с которым мы познакомились, — лётчик.', 'Познакомились мы, а не он. Можно сказать короче: The man we met is a pilot.'], ['pr', 'whose', 'The man [whose] car was stolen is a pilot.', 'Мужчина, у которого угнали машину, — лётчик.', 'His car → whose car.'], null],
  [['ab', 'which · that', 'This is the key [that] opens the gate.', 'Это ключ, который открывает ворота.', 'После that сразу глагол opens: убрать that нельзя.'], ['ab', 'which · that · ничего', 'This is the key [that] I lost.', 'Это ключ, который я потерял.', 'Потерял я. Можно короче: This is the key I lost.'], ['pr', 'whose', 'It’s a word [whose] meaning has changed.', 'Это слово, значение которого изменилось.', 'Whose подходит и для вещей.'], null],
  [['ab', 'which · that', 'We chose a hotel [which] has a pool.', 'Мы выбрали отель, в котором есть бассейн.', 'Отель «имеет» бассейн: нужно подлежащее, а не where.'], ['ab', 'which · that · ничего', 'It’s a city [that] I love.', 'Это город, который я люблю.', 'Love what? — the city. Поэтому не where.'], ['pr', 'whose', 'It’s a town [whose] streets are very narrow.', 'Это город с очень узкими улицами.', 'Its streets → whose streets.'], ['of', 'where', 'It’s the town [where] I grew up.', 'Это город, в котором я вырос.', 'I grew up there → where.']],
  [['ab', 'which · that', 'I remember the summer [that] changed my life.', 'Я помню лето, которое изменило мою жизнь.', 'Лето само изменило жизнь: that, а не when.'], ['ab', 'which · that · ничего', 'It’s a day [that] I’ll never forget.', 'Это день, который я никогда не забуду.', 'Forget what? — the day. Поэтому не when.'], null, ['of', 'when · that · ничего', 'I remember the day [when] we met.', 'Я помню день, когда мы познакомились.', 'We met then → when. Можно короче: the day we met.']],
  [['ab', 'which · that', 'Give me one reason [that] makes sense.', 'Назови мне одну причину, которая имеет смысл.', 'Причина сама «имеет смысл»: that.'], ['ab', 'which · that · ничего', 'The reason [that] he gave was strange.', 'Причина, которую он назвал, была странной.', 'Gave what? — the reason.'], null, ['of', 'why · that · ничего', 'That’s the reason [why] I called.', 'Вот почему я позвонил.', 'Можно короче: That’s the reason I called.']],
];
const rcPick = (n, r) => { const x = RC_PICK[n][r]; return x ? RK.ans(...x) : `<p class="md-line"><span class="md-p md-du">нет</span></p><small>${['У человека', 'У вещи', 'У места', 'У времени', 'У причины'][n]} такой пары нет: ${r === 2 ? 'whose здесь почти не встречается.' : n === 1 ? 'для вещей берут which с предлогом: the box in which I keep photos.' : 'where, when и why стоят после места, времени и причины.'}</small>`; };
// соединяем по шагам: [повтор, два предложения, что делаем, итог, перевод, цвет]
const RC_JOIN = [
  ['она → who', 'I have a friend. [She] makes films.', 'She — подлежащее. Ставим [who], а she убираем.', 'I have a friend [who] makes films.', 'У меня есть подруга, которая снимает кино.', 'ad'],
  ['его → that', 'The phone is broken. I bought [it] yesterday.', 'It — дополнение. Ставим [that] сразу после phone, а it убираем.', 'The phone [(that)] I bought yesterday is broken.', 'Телефон, который я купил вчера, сломан.', 'pe'],
  ['его дочь → whose', 'That’s the actor. [His] daughter is in my class.', 'His показывает, чья дочь. Ставим [whose], а his убираем.', 'That’s the actor [whose] daughter is in my class.', 'Это актёр, дочь которого учится в моём классе.', 'pr'],
  ['там → where', 'This is the café. We had breakfast [there].', 'There — место. Ставим [where], а there убираем.', 'This is the café [where] we had breakfast.', 'Это кафе, в котором мы завтракали.', 'of'],
  ['с ним → whom', 'The doctor was very kind. I spoke [to him].', 'Предлог остаётся. В разговоре он в конце, в официальном тексте — впереди.', 'The doctor I spoke [to] was very kind.', 'Врач, с которым я говорил, был очень добр.', 'rs'],
];
// можно ли убрать: [фраза, можно, фраза без слова, почему]
const RC_DROP = [
  ['the book that you lent me', 1, 'the book you lent me', 'После that стоит you — новое подлежащее. Дал ты, а не книга.'], ['the man who lives next door', 0, '', 'После who сразу глагол. Без who у lives нет подлежащего.'], ['the people who we invited', 1, 'the people we invited', 'После who стоит we. Пригласили мы.'], ['the bus that goes to the station', 0, '', 'После that сразу глагол goes.'],
  ['the girl that Tom is talking to', 1, 'the girl Tom is talking to', 'Говорит Том. Предлог to остаётся в конце.'], ['Kazan, which I visited in May,', 0, '', 'Есть запятые. В такой фразе which остаётся всегда.'], ['the house in which he was born', 0, '', 'Перед which стоит предлог. Но можно иначе: the house he was born in.'], ['the boy whose bike I took', 0, '', 'Whose не убирают никогда.'],
];
const RC_COMMA = [
  ['My sister …', 'My sister [who lives in Rome] is a doctor.', 'Сестёр несколько. Фраза объясняет, какая именно.', 'My sister[, who lives in Rome,] is a doctor.', 'Сестра одна. О Риме сказано попутно.'],
  ['The students …', 'The students [who passed the test] got a prize.', 'Приз получили только те, кто сдал.', 'The students[, who passed the test,] got a prize.', 'Сдали все, и приз получили все.'],
  ['The apples …', 'We threw away the apples [which were bad].', 'Выбросили только плохие.', 'We threw away the apples[, which were bad].', 'Плохими были все, и выбросили все.'],
  ['The house …', 'They sold the house [that had a garden].', 'Домов было несколько. Продали тот, что с садом.', 'They sold the house[, which had a garden].', 'Дом один. Сад — просто подробность.'],
];
const RC_PREP = [
  ['говорить с', 'speak to', 'the woman I spoke [to]', 'the woman [to whom] I spoke', 'женщина, с которой я говорил'], ['ждать', 'wait for', 'the bus we’re waiting [for]', 'the bus [for which] we are waiting', 'автобус, которого мы ждём'], ['жить в', 'live in', 'the house they live [in]', 'the house [in which] they live', 'дом, в котором они живут'], ['работать на', 'work for', 'the company she works [for]', 'the company [for which] she works', 'компания, в которой она работает'],
  ['полагаться на', 'depend on', 'a friend you can depend [on]', 'a friend [on whom] you can depend', 'друг, на которого можно положиться'], ['слушать', 'listen to', 'the song I’m listening [to]', 'the song [to which] I am listening', 'песня, которую я слушаю'], ['искать', 'look for', 'the keys I was looking [for]', '— look for не разрывают', 'ключи, которые я искал'],
];
const RC_SHORT = [
  ['who is / which is', 'the boy [who is] sitting by the door', 'the boy sitting by the door', 'Убираем who и is.'], ['which was / were', 'the photos [which were] taken in Rome', 'the photos taken in Rome', 'Убираем which и were.'], ['постоянное действие', 'people [who live] in big cities', 'people living in big cities', 'Глагол получает -ing.'], ['the first … who', 'the first person [who came]', 'the first person to come', 'После first, last, next, only и «самый» — to + глагол.'], ['что нужно сделать', 'a lot of work [that I must do]', 'a lot of work to do', 'To + глагол: «работа, которую надо сделать».'], ['который является', 'Paris, [which is] the capital of France,', 'Paris, the capital of France,', 'Which is можно убрать, запятые остаются.'],
];
const RC_QUIZ = [
  ['The woman ___ lives next door is a nurse.', ['who', 'which', 'whose'], 'Человек, и она сама живёт — who.', 'rc-who'],
  ['I can’t find the book ___ you gave me.', ['that', 'what', 'who'], 'Вещь — that или which. What после существительного не ставят.', 'rc-what'],
  ['That’s the boy ___ father is a famous singer.', ['whose', 'who', 'who’s'], 'Чей отец? His → whose.', 'rc-whose'],
  ['Is there a shop near here ___ I can buy stamps?', ['where', 'which', 'that'], 'О месте: there → where.', 'rc-where'],
  ['We loved the museum ___ we visited in Rome.', ['which', 'where', 'when'], 'Visited what? — the museum. Нужно дополнение, а не where.', 'rc-where'],
  ['My father, ___ is 70, still plays tennis.', ['who', 'that', 'which'], 'Между запятыми that не ставят.', 'rc-comma'],
  ['She passed the exam, ___ surprised everyone.', ['which', 'that', 'what'], 'Удивил весь факт — запятая и which.', 'rc-sentence'],
  ['Everything ___ he said was true.', ['that', 'what', 'who'], 'После everything — that. Можно и без него: Everything he said.', 'rc-that'],
  ['The people with ___ she works are friendly.', ['whom', 'who', 'that'], 'Сразу после предлога о людях — только whom.', 'rc-prep'],
  ['He has two brothers, both of ___ are doctors.', ['whom', 'them', 'who'], 'После both of в придаточном — whom. С them нужно and.', 'rc-quant'],
  ['I don’t trust people who ___ everything.', ['promise', 'promises', 'is promising'], 'Who относится к people: they promise.', 'rc-place'],
  ['The film ___ last night was boring.', ['we watched', 'we watched it', 'what we watched'], 'That можно убрать, но it лишнее: фильм уже назван.', 'rc-drop'],
  ['Tell me ___ you want for your birthday.', ['what', 'that', 'which that'], 'Существительного перед пропуском нет: what = the thing that.', 'rc-what'],
  ['Anna was the first person ___ at the party.', ['to arrive', 'arrived', 'which arrived'], 'После the first — to arrive или who arrived.', 'rc-short'],
  ['I don’t like the way ___ he talks to us.', ['that', 'how', 'which'], 'The way that или просто the way. How здесь лишнее.', 'rc-ever'],
  ['The room ___ we had dinner was cold.', ['in which', 'which', 'in that'], 'We had dinner in the room → in which или where.', 'rc-prep'],
];
const RC_TRAPS = [
  ['The man which called you is my boss.', 'The man [who] called you is my boss.', 'О людях — who или that.'],
  ['The book who I’m reading is great.', 'The book [that] I’m reading is great.', 'О вещах — that или which.'],
  ['The girl who she sits here is ill.', 'The girl [who sits] here is ill.', 'Who уже подлежащее: she лишнее.'],
  ['The film that I saw it was long.', 'The film [that I saw] was long.', 'Фильм уже назван: it лишнее.'],
  ['The man lives upstairs is a pilot.', 'The man [who lives] upstairs is a pilot.', 'Перед глаголом who убрать нельзя.'],
  ['All what I need is time.', '[All (that)] I need is time.', 'После all — that или ничего.'],
  ['Moscow, that is a huge city, never sleeps.', 'Moscow[, which] is a huge city, never sleeps.', 'После запятой that не ставят.'],
  ['My mum who is 50 loves rock music.', 'My mum[, who is 50,] loves rock music.', 'Мама одна: это попутная информация, нужны запятые.'],
  ['I know a boy, who can fly a plane.', 'I know a boy [who can fly] a plane.', 'Фраза объясняет, какой мальчик: запятой нет.'],
  ['This is the city where I love.', 'This is the city [that I love].', 'Love what? — the city. Where не подходит.'],
  ['This is the house where I live in.', 'This is the house [where I live].', 'Либо where, либо in в конце: the house I live in.'],
  ['a friend who’s dog bit me', 'a friend [whose dog] bit me', 'Who’s = who is. «Чья» — whose.'],
  ['a boy which his name is Tim', 'a boy [whose name] is Tim', 'Чьё имя? His → whose.'],
  ['the man to who I spoke', 'the man [to whom] I spoke', 'После предлога — whom. Или the man I spoke to.'],
  ['the chair on that she sat', 'the chair [on which] she sat', 'После предлога that не бывает.'],
  ['He was late, what made her angry.', 'He was late[, which] made her angry.', 'О всей фразе — запятая и which.'],
  ['the reason because I called', 'the reason [why] I called', 'После reason — why, that или ничего.'],
  ['I like the way how you sing.', 'I like [the way you sing].', 'The way и how вместе не ставят.'],
  ['the girls who sings well', 'the girls [who sing] well', 'Who относится к girls: they sing.'],
  ['A boy sat next to me who smelled of fish.', 'A boy [who smelled of fish] sat next to me.', 'Who ставьте сразу после слова, о котором речь.'],
];
RK.page('relative', {
  title: 'Relative Clauses',
  lead: 'Придаточные со словом «который». Они отвечают на вопрос «какой именно?» или добавляют подробность. Who, which, that, whose, where выбираются не по русскому падежу, а по тому, о ком речь и что это слово делает внутри придаточного.',
  legend: [['ad', 'who'], ['ab', 'which'], ['pe', 'that'], ['pr', 'whose'], ['of', 'where · when · why'], ['rs', 'whom · предлог'], ['du', 'нельзя']],
  secs: [
    RK.sec('rc-core', 'Какое слово выбрать', 'Суть', 'b', 'Задайте два вопроса. О ком или о чём речь? И что это слово делает внутри придаточного?', `
      ${RK.pick('rc-pick', [['О ком, о чём', RC_NOUN], ['Внутри придаточного', RC_ROLE]], rcPick)}
      ${RK.h3('Из двух предложений одно', 'Найдите повтор, замените его и поставьте придаточное сразу после слова, о котором речь.', 'rc-join')}
      ${RK.pick('rc-joiner', [['Что повторяется', RC_JOIN.map(x => x[0])]], i => { const x = RC_JOIN[i]; return `<div class="rk-out md-${x[5]}"><p><i>было</i><span lang="en">${RK.B(x[1])}</span></p><p><i>стало</i><span lang="en">${RK.B(x[3])}</span></p></div><small>${x[4]}</small><p class="md-tip">${RK.B(x[2])}</p>`; })}
      ${RK.key('Слово уже заменили — второй раз его не повторяем: the film that I saw, без it.')}`),
    RK.sec('rc-who', 'Who, which, that', 'Who · which', 'b', 'Who — о людях, which — о вещах и животных, that — обо всём.', `
      ${RK.cards([['ad', 'who', 'люди', 'the teacher [who] helped me', 'учитель, который мне помог'], ['ab', 'which', 'вещи, животные, события', 'a game [which] lasts two hours', 'игра, которая длится два часа'], ['pe', 'that', 'и люди, и вещи; только без запятых', ['the man [that] fixed our car', 'the film [that] won the prize'], 'в разговоре — чаще всего']])}
      ${RK.rows(
    ['who', 'ad', 'rc-who-people', 'Люди', 'who или that', ['Do you know anyone [who] speaks Italian?', 'The people [that] live here are very quiet.', '✗ The people which live here are very quiet.'], 'В письменном тексте о людях лучше [who].'],
    ['who', 'ad', 'rc-who-pets', 'Животное с именем', 'who, если оно «свой»', ['Our cat Milo, [who] is fifteen, sleeps all day.', 'The dog [that] bit me was small.'], 'Обычно о животных — which или that. Who звучит тепло, как о члене семьи.'],
    ['which', 'ab', 'rc-which-group', 'Группа людей', 'team, company, family', ['a company [which] makes toys', 'a family [who] love camping · a family [which] has lived here for years'], 'Группа как целое — which или that. Думаем о людях в ней — who.'],
    ['that', 'pe', 'rc-which-that', 'Which или that', 'без запятых подходят оба', ['the car [which] I bought = the car [that] I bought'], 'В американском письменном английском без запятых советуют [that]. В британском нормальны оба.'])}`),
    RK.sec('rc-drop', 'Когда слово можно убрать', 'Без who / that', 'b', 'Посмотрите, что стоит сразу после who, which или that.', `
      ${RK.worlds(['ad', 'Дальше глагол — оставляем', 'Слово само подлежащее.', [['the girl [who sings]'], ['the bus [that stops] here']], 'Без него фраза рассыплется.'], ['pe', 'Дальше новое лицо — можно убрать', 'У глагола есть своё подлежащее.', [['the girl [(who) I know]'], ['the bus [(that) we took]']], 'В разговоре обычно убирают.'])}
      ${RK.pickGroups('rc-dropper', [['Можно ли убрать?', RC_DROP]], x => `<span lang="en">${x[0]}</span>`, x => `<p class="md-line"><span class="md-p md-${x[1] ? 'pe' : 'du'}">${x[1] ? 'можно убрать' : 'нельзя убрать'}</span></p><p class="md-big" lang="en">${x[1] ? x[2] : x[0]}</p><p class="md-tip">${x[3]}</p>`)}
      ${RK.key('Запятые, whose и предлог перед which или whom: слово остаётся всегда.')}`),
    RK.sec('rc-whose', 'Whose — чей, у которого', 'Whose', 'm', 'Whose заменяет his, her, its, their. После него сразу идёт существительное без артикля.', `
      ${RK.formula(['pr', 'о человеке', 'whose + существительное', 'the girl [whose phone] rang'], ['pr', 'о вещи', 'whose + существительное', 'a house [whose windows] are broken'], ['rs', 'официально о вещи', 'the … of which', 'a house [the windows of which] are broken'])}
      ${RK.pairs([['whose / who’s', [['whose', 'pr', 'the boy [whose dog] is lost', 'мальчик, у которого потерялась собака', 'Whose + существительное.'], ['who’s', 'ad', 'the boy [who’s] looking for his dog', 'мальчик, который ищет собаку', 'Who’s = who is или who has.']]], ['whose / who has', [['whose', 'pr', 'a man [whose beard] is red', 'мужчина, у которого рыжая борода', 'Борода — подлежащее: whose beard is.'], ['who has', 'ad', 'a man [who has] a red beard', 'мужчина с рыжей бородой', 'Мужчина — подлежащее: who has.']]]])}
      <p class="md-tip" id="rc-whose-comma">С запятыми тоже можно: My neighbour, <b>whose son</b> is a chef, never cooks.</p>`),
    RK.sec('rc-where', 'Where, when, why', 'Where · when', 'm', 'Where = there, when = then. Если внутри придаточного нужно «что?», берите which или that.', `
      ${RK.cards([['of', 'where', 'место: place, town, room, shop', 'the school [where] I work', '= at which I work'], ['of', 'when', 'время: day, year, moment', 'the year [when] we moved', '= in which we moved'], ['of', 'why', 'только после reason', 'the reason [why] she left', '= the reason she left']])}
      ${RK.h3('Город: where или which?', 'Проверьте глагол внутри придаточного.', 'rc-where-which')}
      ${RK.pairs([['the town …', [['where', 'of', 'the town [where] I was born', 'город, в котором я родился', 'I was born [there].'], ['which', 'ab', 'the town [which] I visited', 'город, который я посетил', 'I visited [it].'], ['which … in', 'rs', 'the town [(which)] I was born [in]', 'город, в котором я родился', 'Предлог остался, поэтому where не нужно.']]], ['the day …', [['when', 'of', 'the day [when] it snowed', 'день, когда шёл снег', 'It snowed [then].'], ['that', 'pe', 'the day [that] changed everything', 'день, который всё изменил', 'День сам изменил всё.']]]])}
      ${RK.rows(['when', 'of', 'rc-when-drop', 'Без when и why', 'в разговоре', ['the day [(that)] we met', 'the last time [(that)] I saw him', 'the reason [(that)] I’m calling'], 'Where так просто не убрать: the café where we met или the café we met in.'],
    ['where', 'of', 'rc-where-wide', 'Не только место на карте', 'situation, stage, point, case', ['We’ve reached a point [where] we must decide.', 'It’s a situation [where] nobody is right.'], 'В официальном тексте лучше in which: a situation in which nobody is right.'],
    ['where', 'of', 'rc-where-comma', 'С запятыми', 'место или время уже названо', ['Sochi[, where] we spend every summer, is very green.', 'Come in August[, when] it’s warmer.'], 'Здесь where и when не убирают и на that не меняют.'])}`),
    RK.sec('rc-comma', 'Запятые: какой именно или попутно', 'Запятые', 'm', 'По-русски придаточное с «который» всегда выделяют запятыми. По-английски — только если оно добавляет подробность.', `
      ${RK.worlds(['pe', 'Без запятых', 'Объясняет, [какой именно].', [['The hotel [that has a pool] is full.']], 'Who, which, that. Часто слово можно убрать.'], ['ab', 'С запятыми', 'Добавляет [подробность]. Её можно выбросить.', [['The Ritz[, which has a pool,] is full.']], 'Who, which, whose, where, when. That нельзя, убирать слово нельзя.'])}
      ${RK.pick('rc-commas', [['Фраза', RC_COMMA.map(x => x[0]), 'en'], ['Запятые', ['нет', 'есть']]], (i, j) => { const x = RC_COMMA[i]; return RK.ans(j ? 'ab' : 'pe', j ? 'с запятыми' : 'без запятых', x[j ? 3 : 1], x[j ? 4 : 2]); })}
      ${RK.h3('Запятые нужны почти всегда', '', 'rc-comma-when')}
      ${RK.chips('ab', [['Anna, who …', 'имя'], ['Moscow, which …', 'название'], ['my mother, who …', 'такой человек один'], ['the sun, which …', 'такая вещь одна'], ['this book, which …', 'уже показали, какая'], ['…, which was nice', 'о всей фразе']])}
      <p class="md-tip" id="rc-comma-two">Если подробность в середине, запятых <b>две</b>: My bike, which is ten years old, still works.</p>`),
    RK.sec('rc-prep', 'Предлоги и whom', 'Предлоги', 'm', 'Предлог никуда не исчезает. В разговоре он стоит в конце, в официальном тексте — впереди.', `
      ${RK.pick('rc-preps', [['Глагол', RC_PREP.map(x => x[1]), 'en'], ['Стиль', ['разговор', 'официально']]], (i, j) => { const x = RC_PREP[i], no = j && x[3].startsWith('—'); return no ? `<p class="md-line"><span class="md-p md-du">не разрывают</span></p><p class="md-big" lang="en">the keys I was looking for</p><small>Look for, look after, put up with, get on with — одно целое: предлог остаётся у глагола.</small>` : RK.ans('rs', j ? 'предлог впереди' : 'предлог в конце', x[j ? 3 : 2], x[4]); })}
      ${RK.rows(['whom', 'rs', 'rc-whom', 'Whom', 'о людях: официально или после предлога', ['the person [to whom] I wrote', 'the candidate [whom] they chose', 'the candidate [(who)] they chose — так говорят обычно'], 'Сразу после предлога who и that не ставят. Whom никогда не бывает подлежащим.'],
    ['which', 'rs', 'rc-prep-which', 'Предлог + which', 'о вещах', ['the chair [on which] he was sitting', 'the chair [(that)] he was sitting [on]', '✗ the chair on that he was sitting'], 'Предлог один раз: либо впереди, либо в конце.'],
    ['phrase', 'rs', 'rc-prep-fixed', 'Предлог только впереди', 'способ, степень, момент', ['the way [in which] he works', 'the extent [to which] prices have risen', 'the speed [at which] it grows'], 'После way в разговоре можно ничего не ставить: the way he works.'])}`),
    RK.sec('rc-sentence', 'Which о всей фразе', ', which', 'm', 'Запятая и which — «что», «и это». Which относится не к слову, а ко всему сказанному.', `
      ${RK.cards([['ab', ', which + глагол', '', 'He forgot my birthday[, which hurt] me.', 'Он забыл про мой день рождения, и это меня задело.'], ['ab', ', which is why', '', 'I missed the bus[, which is why] I’m late.', 'Я опоздал на автобус, поэтому и задержался.'], ['ab', ', which means', '', 'The shop is closed[, which means] no cake.', 'Магазин закрыт, а значит, торта не будет.']])}
      ${RK.rows(['in which', 'rs', 'rc-in-which-case', 'In which case, by which time', 'книжно и официально', ['It may rain[, in which case] we’ll stay at home.', 'We got there at ten[, by which time] everyone had left.', 'He started shouting[, at which point] I left.'], 'In which case — «и в этом случае», by which time — «а к тому времени».'])}
      ${RK.tip('По-русски «что меня удивило». По-английски [which], не what и не that: He came early, [which] surprised me.')}`),
    RK.sec('rc-what', 'What или that', 'What', 'm', 'What = the thing that. Перед what существительного нет.', `
      ${RK.worlds(['pe', 'Есть слово — that', 'Слово уже названо.', [['[the thing that] I want'], ['[everything that] you need']], 'Перед пропуском стоит существительное или all, everything, nothing.'], ['pr', 'Нет слова — what', 'What само и слово, и связка.', [['[what] I want'], ['[what] you need']], '«то, что».'])}
      ${RK.pairs([['то, что …', [['what', 'pr', '[What] he said was funny.', 'То, что он сказал, было смешно.', 'What he said — подлежащее.'], ['the thing that', 'pe', '[The thing that] he said was funny.', 'То же самое', 'Есть слово thing.'], [', which', 'ab', 'He laughed[, which] was strange.', 'Он засмеялся, что было странно.', 'О всей фразе.']]]])}
      <p class="md-tip" id="rc-what-is">What удобно, чтобы выделить главное: <b>What I need is</b> a holiday. <b>What I like</b> about her is her smile.</p>`),
    RK.sec('rc-that', 'После all, the only, the best', 'All that', 'm', 'После этих слов о вещах берут that или ничего. Which здесь звучит хуже.', `
      ${RK.cards([['pe', 'all, everything, nothing', 'something, anything, much, little', ['[Everything (that)] she cooks is good.', 'There’s [nothing (that)] we can do.'], ''], ['pe', 'the only, the first, the last', 'the same, the next', ['It’s [the only thing (that)] I know.', 'You’re [the first person (that)] I’ve told.'], ''], ['pe', 'the best, the most …', 'любая превосходная степень', ['It’s [the best film (that)] I’ve ever seen.'], '']])}
      ${RK.key('О людях who тоже хорошо: [the only person who] knows. Перед глаголом that не убираем: [all that matters].')}`),
    RK.sec('rc-quant', 'Some of whom, most of which', 'Some of whom', 'a', 'Количество + of + whom или which. Только с запятой.', `
      ${RK.formula(['rs', 'люди', 'число + of whom', 'six people, [two of whom] I knew'], ['ab', 'вещи', 'число + of which', 'ten books, [most of which] I’ve read'], ['pr', 'чьи', 'число + of whose', 'a writer, [some of whose] books are great'])}
      ${RK.chips('rs', [['all of', 'все'], ['both of', 'оба'], ['most of', 'большинство'], ['many of', 'многие'], ['some of', 'некоторые'], ['one of', 'один'], ['neither of', 'ни один из двух'], ['none of', 'ни один']])}
      ${RK.pairs([['whom или them?', [['whom', 'rs', 'I have two sons, [both of whom] play chess.', 'У меня двое сыновей, и оба играют в шахматы.', 'Одно предложение: whom его и связывает.'], ['and … them', 'ad', 'I have two sons, [and both of them] play chess.', 'То же самое', 'Связка — and, поэтому them.'], ['. … them', 'ad', 'I have two sons. [Both of them] play chess.', 'То же самое', 'Два предложения.']]]])}`),
    RK.sec('rc-place', 'Место и форма глагола', 'Место · глагол', 'm', 'Придаточное стоит сразу после своего слова. Глагол согласуется с этим словом.', `
      ${RK.rows(['место', 'of', 'rc-place-near', 'Сразу после слова', 'иначе меняется смысл', ['The cake [that Ann made] is on the table.', '✗ The cake is on the table that Ann made. — стол сделала Энн?'], 'Сначала слово с придаточным, потом главный глагол.'],
    ['глагол', 'ad', 'rc-agree', 'Глагол после who и which', 'как у слова перед ним', ['a friend [who lives] here · friends [who live] here', 'It’s me [who is] late. — так говорят; книжно: It is I who am late.'], 'Who, which, that сами числа не имеют.'],
    ['one of', 'ad', 'rc-one-of', 'One of the … who', 'обычно множественное число', ['She’s one of the people [who run] the club.', 'She’s the only one of them [who runs] every day.'], 'One of the people who run — клубом управляют эти люди. В разговоре слышно и runs. The only one who runs — бегает она одна.'],
    ['время', 'of', 'rc-tense', 'Время внутри придаточного', 'своё, по смыслу', ['The man [who called] yesterday [is] here.', 'Anyone [who comes] late [will] wait outside.'], 'О будущем после anyone who, the first who обычно ставят Present Simple.'])}`),
    RK.sec('rc-short', 'Как сказать короче', 'Короче', 'a', 'Придаточное можно сжать до -ing, V3, to + глагол или просто до существительного.', `
      ${RK.pickGroups('rc-shorter', [['Что сокращаем', RC_SHORT]], x => x[0], x => `<div class="rk-out md-pe"><p><i>полностью</i><span lang="en">${RK.B(x[1])}</span></p><p><i>коротко</i><span lang="en">${x[2]}</span></p></div><p class="md-tip">${x[3]}</p>`)}
      ${RK.rows(['нельзя', 'du', 'rc-short-no', 'Когда сократить нельзя', 'нужно who или which', ['The boy [who broke] the window ran away.', '✗ The boy breaking the window ran away.', 'the woman [whose bag] I found'], 'Одно законченное действие в прошлом и whose в -ing не превращаются.'],
    ['to', 'pe', 'rc-short-to', 'To + глагол', 'что нужно или можно сделать', ['I need someone [to talk to].', 'There’s nothing [to eat].', 'She was the only one [to notice].'], 'Предлог остаётся: a chair to sit on, a friend to play with.'])}
      <p class="md-tip">Подробно об -ing и V3 — в теме <a href="#theory/participles/pt-after">Participles</a>.</p>`),
    RK.sec('rc-ever', 'Whoever, the way, such … as', 'Особые', 'a', 'Конструкции, которые легко узнать и трудно вспомнить.', `
      ${RK.cards([['ad', 'whoever', 'любой, кто', '[Whoever] finds it can keep it.', 'Кто найдёт, тот может оставить себе.'], ['pr', 'whatever', 'всё, что; что угодно', 'Take [whatever] you like.', 'Бери всё, что хочешь.'], ['ab', 'whichever', 'любой из этих', 'Sit in [whichever] chair you like.', 'Садись на любой из стульев.'], ['of', 'wherever, whenever', 'где угодно, когда угодно', 'Call me [whenever] you need help.', 'Звони, когда понадобится помощь.'], ['pe', 'the way', 'то, как', 'I love [the way (that)] she laughs.', 'Мне нравится, как она смеётся.'], ['ad', 'those who', 'те, кто', '[Those who] know him trust him.', 'Те, кто его знает, ему доверяют.']])}
      ${RK.rows(['it was', 'ad', 'rc-cleft', 'It was Tom who …', 'выделяем одно слово', ['[It was Tom who] broke it, not me.', '[It’s the noise that] I hate.'], '«Именно Том». Who о людях, that обо всём.'],
    ['as', 'of', 'rc-as', 'Such … as, the same … as', 'после such и the same', ['It’s [the same] bag [as] mine.', 'We met at [the same] place [that] we met last time.', '[such] problems [as] these'], 'Перед существительным без глагола — as. Перед фразой с глаголом — that или as.'],
    ['as', 'of', 'rc-as-comment', 'As you know, as I said', 'попутное «как»', ['[As you know], we’re moving.', 'She was late, [as I expected].'], 'As может стоять в начале фразы, which — нет.'])}`),
    RK.sec('rc-ru', 'С русского', 'С русского', 'm', 'Одно «который» — много вариантов. Нажмите, чтобы увидеть.', `
      ${RK.signs([['👤', 'девушка, которая поёт', 'the girl [who] sings', 'сама поёт', 'ad'], ['👤', 'девушка, которую я знаю', 'the girl [(who)] I know', 'знаю я, можно убрать', 'ad'], ['👤', 'девушка, которой я помог', 'the girl [(who)] I helped', 'help без предлога', 'ad'], ['👤', 'девушка, с которой я живу', 'the girl I live [with]', 'предлог в конце', 'rs'], ['👤', 'девушка, у которой три кота', 'the girl [who has] three cats', 'has, а не whose', 'ad'], ['👤', 'девушка, чей кот пропал', 'the girl [whose] cat is lost', 'чей — whose', 'pr'], ['🏠', 'дом, в котором я живу', 'the house [where] I live', 'или I live in', 'of'], ['🏠', 'дом, который я купил', 'the house [(that)] I bought', 'bought what?', 'pe'], ['💬', 'всё, что он сказал', '[everything (that)] he said', 'не what', 'pe'], ['💬', 'то, что он сказал', '[what] he said', '= the thing that', 'pr'], ['💬', 'Он ушёл, что странно.', 'He left[, which] is strange.', 'о всей фразе', 'ab'], ['💬', 'тот, кто это сделал', '[the person who] did it', 'не that who', 'ad']])}`),
    RK.sec('rc-exam', 'На экзамене', 'Экзамены', 'm', 'Где эта тема помогает набрать баллы.', `
      ${RK.cards([['ad', 'ЕГЭ', 'чтение, задание 11', 'a town [which / where / whose] …', 'Части часто начинаются с who, which, whose, where. Найдите слово перед пропуском и проверьте, что стоит после.'], ['ab', 'IELTS', 'Writing и Speaking', 'Cities[, which are growing fast,] need more trains.', 'Сложные предложения без ошибок поднимают оценку за грамматику. Следите за запятыми.'], ['pe', 'TOEFL', 'порядок слов', 'The course [I wanted to take] is full.', 'Who и that часто убраны. Два подлежащих подряд — знак, что внутри придаточное.']])}
      ${RK.steps([['Найдите слово перед пропуском', 'Человек, вещь, место, время — или вся фраза после запятой?'], ['Посмотрите, что после пропуска', 'Глагол — нужно подлежащее. Новое лицо — дополнение. Существительное без артикля — часто [whose].'], ['Проверьте запятую и предлог', 'После запятой и после предлога that не ставят.'], ['Уберите лишнее', 'She, it, him, there второй раз не нужны.']])}`),
    RK.sec('rc-traps', 'Ловушки', 'Ловушки', 'm', 'Найдите ошибку, потом нажмите.', RK.traps(RC_TRAPS)),
    RK.sec('rc-check', 'Проверьте себя', 'Проверка', '', '16 вопросов. После ответа — объяснение и ссылка на правило.', RK.quiz(RC_QUIZ)),
  ],
  src: [['British Council LearnEnglish: defining relative clauses', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/relative-clauses-defining-relative-clauses'], ['British Council LearnEnglish: non-defining relative clauses', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/relative-clauses-non-defining-relative-clauses'], ['Purdue OWL: relative pronouns', 'https://owl.purdue.edu/owl/general_writing/grammar/relative_pronouns/index.html'], ['UNC Writing Center: relative clauses', 'https://writingcenter.unc.edu/handouts/relative-clauses/'], 'Michael Swan, Practical English Usage (OUP): Relative clauses — по фрагментам'],
});
