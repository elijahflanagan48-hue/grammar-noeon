"use strict";
/* Правило Say · Tell · Speak · Talk. Правится здесь; content/theory/10-speaking-verbs-rule.html собирает scripts/build_speaking_rule.mjs.
   Блоки общие с Modal Verbs (.md, .cd, .ig). Цвет закреплён за глаголом: say синий, tell фиолетовый, speak бирюзовый, talk янтарный, ask красный.
   Якоря sv-… используют карта, меню темы и практика: не переименовывать. В примерах [так] выделяется главное. */
const SVR_V = ['say', 'tell', 'speak', 'talk'];
const SVR_B = s => s.replace(/\[([^\]]+)\]/g, '<b>$1</b>');

// 0. Что вы хотите сказать: [намерение, глагол, [утверждение, отрицание, вопрос] = [англ., рус.], пояснение]
const SVR_KIND = ['утверждение', 'отрицание', 'вопрос'];
const SVR_WANT = [
  ['передать слова', 'say', [['She [said she was] tired.', 'Она сказала, что устала.'], ['She [didn’t say] why.', 'Она не сказала почему.'], ['[What did] she [say]?', 'Что она сказала?']], 'Слушатель не назван, важны слова. Это say.'],
  ['сообщить человеку', 'tell', [['He [told me] the news.', 'Он сообщил мне новость.'], ['He [didn’t tell us] the price.', 'Он не сказал нам цену.'], ['[Did] he [tell you] his name?', 'Он сказал тебе, как его зовут?']], 'Человек стоит сразу после tell, без to.'],
  ['велеть', 'tell', [['Mum [told me to wait].', 'Мама велела мне подождать.'], ['She [told us not to run].', 'Она велела нам не бегать.'], ['[Did] she [tell you to come]?', 'Она велела тебе прийти?']], 'Схема: tell + кому + (not) to do.'],
  ['рассказать историю', 'tell', [['Grandad [told a funny story].', 'Дедушка рассказал смешную историю.'], ['Don’t [tell lies].', 'Не ври.'], ['[Can] you [tell me about] Paris?', 'Расскажешь мне о Париже?']], 'Story, joke, lie, truth — с tell.'],
  ['спросить', 'ask', [['I [asked him] where he lived.', 'Я спросил, где он живёт.'], ['She [didn’t ask me] anything.', 'Она ни о чём меня не спросила.'], ['[Can] I [ask you] a question?', 'Можно задать вам вопрос?']], 'Вопрос — это ask, а не say и не tell.'],
  ['сказать о языке', 'speak', [['He [speaks] three languages.', 'Он говорит на трёх языках.'], ['I [don’t speak] German.', 'Я не говорю по-немецки.'], ['[Do] you [speak] English?', 'Вы говорите по-английски?']], 'Владеть языком — только speak.'],
  ['выступить', 'speak', [['She [spoke at] a big meeting.', 'Она выступила на большом собрании.'], ['He [didn’t speak for] long.', 'Он говорил недолго.'], ['[Who is speaking] next?', 'Кто выступает следующим?']], 'Один говорит, остальные слушают.'],
  ['поговорить по делу', 'speak', [['I [spoke to] the manager.', 'Я поговорил с менеджером.'], ['I [haven’t spoken to] her yet.', 'Я с ней ещё не говорил.'], ['[Can] I [speak to] Tom, please?', 'Можно Тома? (по телефону)']], 'Talk to тоже возможно. Speak звучит официальнее.'],
  ['поболтать', 'talk', [['We [talked for] hours.', 'Мы проговорили несколько часов.'], ['They [don’t talk] much.', 'Они мало разговаривают.'], ['What are they [talking about]?', 'О чём они говорят?']], 'Беседа, участвуют двое и больше. Это talk.'],
];

// 1. Что стоит после глагола: [продолжение, подсказка, {глагол: пример; ~ — с условием}, пояснение]
const SVR_AFTER = [
  ['me the news', 'кому и что', { tell: 'She told [me] the news.' }, 'Человек сразу после глагола стоит только у tell.'],
  ['the news to me', 'сначала «что»', { tell: 'She told the news [to me] first.' }, 'Если сначала стоит «что», перед человеком нужен to.'],
  ['to me', 'человек через to', { say: '~What did he say [to you]?', speak: 'She spoke [to me].', talk: 'She talked [to me].' }, 'У say нужно ещё «что»: <i>say something to me</i>.'],
  ['that he was ill', 'что именно', { say: 'She said [that he was ill].', tell: '~She told [me] that he was ill.' }, 'С tell обязательно назван слушатель. That можно пропустить.'],
  ['“Hello!”', 'точные слова', { say: '“Hello!” she [said].', tell: '~“I feel sick,” he [told his mum].' }, 'Tell вводит реплику, только если назван слушатель.'],
  ['me to wait', 'велеть', { tell: 'He told [me to wait].' }, 'Попросить мягче — <i>ask me to wait</i>.'],
  ['me where it is', 'где, как, что', { tell: 'Tell [me where it is].' }, 'Порядок слов обычный: <i>where it is</i>, а не <s>where is it</s>.'],
  ['English', 'владеть языком', { speak: 'Do you speak [English]?' }, 'По-русски «говорить по-английски», по-английски без предлога.'],
  ['in English', 'сейчас, на языке', { say: '~Say it [in English].', tell: '~Tell me [in English].', speak: 'They spoke [in English].', talk: 'They talked [in English].' }, 'Say и tell требуют ещё «что» или «кому».'],
  ['about the film', 'о чём', { tell: '~Tell [me] about the film.', speak: 'She spoke [about the film].', talk: 'We talked [about the film].' }, '<s>Say about</s> нельзя. Можно <i>say something about</i>.'],
  ['the truth · a lie', 'правда, ложь', { tell: 'Always tell [the truth].', speak: '~He spoke [the truth].' }, '<i>Speak the truth</i> — книжно.'],
  ['a story · a joke', 'история, шутка', { tell: 'He told [a joke].' }, 'Слушателя можно не называть.'],
  ['hello · sorry · yes', 'отдельные слова', { say: 'Say [hello] to Anna.' }, 'Ещё goodbye, thank you, no, a word, a prayer.'],
  ['nothing', 'промолчать', { say: 'He said [nothing].', tell: '~He told [me] nothing.' }, 'С tell нужен слушатель.'],
  ['politics · football', 'тема без предлога', { talk: 'They were talking [football].' }, 'Ещё <i>talk business</i> и <i>talk shop</i> — о работе.'],
  ['sense · nonsense', 'дело или чушь', { talk: 'Don’t talk [nonsense]!' }, 'По-британски ещё <i>talk rubbish</i>.'],
  ['slowly · loudly', 'как говорят', { speak: 'Please speak [slowly].', talk: 'He talks [very loudly].' }, 'О манере речи — speak и talk.'],
];

// 4. Одна мысль — два глагола
const SVR_PAIRS = [
  ['Он сказал, что занят', [['say', 'He [said] he was busy.', 'Слушатель не назван.', 'say (that) …'], ['tell', 'He [told me] he was busy.', 'Слушатель назван: me.', 'tell + кому + (that) …']]],
  ['Что она сказала?', [['say', 'What did she [say to you]?', 'Важны её слова.', 'say + to + кому'], ['tell', 'What did she [tell you]?', 'Важно, что ты узнал.', 'tell + кому']]],
  ['Она велела подождать', [['say', 'She [said to wait].', 'Разговорно, без адресата.', 'say + to do'], ['tell', 'She [told us to wait].', 'Есть адресат: us.', 'tell + кому + to do']]],
  ['Он не сказал почему', [['say', 'He [didn’t say] why.', 'Никому не сказал.', 'say + why / where / when'], ['tell', 'He [didn’t tell me] why.', 'Не сказал мне.', 'tell + кому + why']]],
  ['«Уже поздно», — сказал он', [['say', '“It’s late,” he [said].', 'Просто реплика.', '“…,” he said'], ['tell', '“It’s late,” he [told her].', 'Слушатель назван: her.', '“…,” he told + кому']]],
  ['Время', [['say', 'The clock [says] six.', 'Часы показывают.', 'вещь + says'], ['tell', 'Lucy can [tell the time].', 'Умеет определять время.', 'человек + tell the time']]],
];
// Ситуации: [значок, ситуация, фраза, почему, глагол]
const SVR_SIGNS = [
  ['🤫', 'Друг просит не выдавать его тайну.', 'Don’t [tell] anyone!', 'Есть слушатель: anyone.', 'tell'],
  ['👋', 'Передаёте привет сестре друга.', '[Say] hello to your sister!', 'Hello — с say.', 'say'],
  ['🕵️', 'Вам кажется, что он врёт.', 'He isn’t [telling] the truth.', 'Truth — с tell.', 'tell'],
  ['🪧', 'На двери висит табличка.', 'It [says] “Closed”.', '«Написано» — says.', 'say'],
  ['🧒', 'Мама просила купить хлеб.', 'Mum [told] me to buy bread.', 'Tell + кому + to do.', 'tell'],
  ['🙊', 'На собрании он промолчал.', 'He [said] nothing.', 'Слушатель не назван.', 'say'],
  ['👯', 'Близнецы на одно лицо.', 'I can’t [tell] them apart.', 'Различать — tell apart.', 'tell'],
  ['💔', 'Нужно извиниться.', 'Go and [say] sorry.', 'Sorry — с say.', 'say'],
];

// 7. Предлоги: [предлог, смысл, speak, talk, пояснение]
const SVR_PREP = [
  ['to', 'с кем', 'I need to speak [to] the doctor.', 'She was talking [to] a friend.', 'Самый частый вариант. По-русски «с», по-английски to.'],
  ['with', 'с кем', 'Can I speak [with] you for a moment?', 'I talked [with] him after class.', 'Чаще в американском английском.'],
  ['about', 'о чём', 'He spoke [about] his childhood.', 'We talked [about] the film.', 'К человеку и о теме сразу: <i>talk to Dad about the car</i>.'],
  ['of', 'о чём, книжно', 'He spoke [of] his plans.', 'He talked [of] leaving.', 'Встречается в книгах и официальной речи.'],
  ['on', 'о чём, доклад', 'She will speak [on] modern art.', 'He gave a talk [on] space.', 'Тема лекции или выступления.'],
  ['at', 'где', 'She spoke [at] the conference.', '', 'О выступлении. Talk at sb — говорить, не слушая собеседника.'],
  ['for', 'как долго', 'Speak [for] two minutes.', 'They talked [for] an hour.', 'Speak for sb — уже другое: говорить от чьего-то имени.'],
];

// 8. Пересказ: [что прозвучало, глагол, пересказ, пояснение]
const SVR_REPORT = [
  ['“I’m tired.”', 'say', 'She [said] (that) she was tired.', 'Слушатель не назван — said.'],
  ['“I’m tired, Ben.”', 'tell', 'She [told Ben] (that) she was tired.', 'Слушатель назван — told Ben.'],
  ['“Sit down!”', 'tell', 'He [told us to sit] down.', 'Приказ: told + кому + to do.'],
  ['“Don’t shout!”', 'tell', 'He [told us not to shout].', 'Запрет: not стоит перед to.'],
  ['“Could you help me?”', 'ask', 'She [asked me to help] her.', 'Вежливая просьба — asked me to do.'],
  ['“Are you ready?”', 'ask', 'He [asked (me) if] I was ready.', 'Вопрос «да или нет» — asked if.'],
  ['“Where do you live?”', 'ask', 'She [asked (me) where] I lived.', 'Порядок слов обычный, do уходит.'],
  ['“Thank you, Sam.”', 'say', 'She [said thank you to] Sam.', 'Со словами thank you, hello, sorry — say … to.'],
];

// 9. Формы
const SVR_FORMS = [
  ['say', '/seɪ/', 'said', '/sed/', 'said', '/sed/', 'he says /sez/'],
  ['tell', '/tel/', 'told', '/təʊld/', 'told', '/təʊld/', 'he tells /telz/'],
  ['speak', '/spiːk/', 'spoke', '/spəʊk/', 'spoken', '/ˈspəʊkən/', 'he speaks /spiːks/'],
  ['talk', '/tɔːk/', 'talked', '/tɔːkt/', 'talked', '/tɔːkt/', 'he talks /tɔːks/'],
];

// 10. Выражения: [глагол, выражение, перевод, пример]
const SVR_PHR = [
  ['say', 'needless to say', 'само собой', 'Needless to say, we missed the train.'], ['say', 'it goes without saying', 'само собой разумеется', 'It goes without saying that we’ll help.'],
  ['say', 'to say the least', 'мягко говоря', 'The flight was uncomfortable, to say the least.'], ['say', 'to say nothing of', 'не говоря уже о', 'He speaks French, to say nothing of Greek and Latin.'],
  ['say', 'that is to say', 'то есть', 'Come next week, that is to say, on Monday.'], ['say', 'having said that · that said', 'и всё же', 'It’s expensive. Having said that, it’s worth it.'],
  ['say', 'let’s say', 'скажем, допустим', 'Let’s meet at, let’s say, ten.'], ['say', 'you can say that again!', 'не то слово!', '“It’s cold!” “You can say that again!”'],
  ['say', 'say when', 'скажи, когда хватит', '“Milk?” “Yes, please.” “Say when.”'], ['say', 'have a say in sth', 'иметь право голоса', 'Parents should have a say in it.'],
  ['say', 'easier said than done', 'легко сказать', '“Just relax!” “That’s easier said than done.”'],
  ['tell', 'tell sb off (for)', 'отругать', 'She told me off for being late.'], ['tell', 'tell on sb', 'наябедничать', 'Promise not to tell on me!'],
  ['tell', 'to tell (you) the truth', 'по правде говоря', 'To tell the truth, I was scared.'], ['tell', 'I told you so', 'я же говорил', 'You missed the bus? I told you so.'],
  ['tell', 'tell me about it!', 'и не говори!', '“Mondays are awful.” “Tell me about it!”'], ['tell', 'there’s no telling', 'невозможно предсказать', 'There’s no telling what he’ll do next.'],
  ['tell', 'time will tell', 'время покажет', 'Is it a good idea? Time will tell.'], ['tell', 'I can’t tell you how …', 'не передать, как…', 'I can’t tell you how happy I am.'],
  ['tell', 'a little bird told me', 'сорока на хвосте принесла', 'A little bird told me it’s your birthday.'], ['tell', 'all told', 'всего, в общей сложности', 'There were twelve of us, all told.'],
  ['speak', 'speak up', 'говорить громче', 'Speak up! I can’t hear you.', 'sv-ph-up'], ['speak', 'speak up for sb', 'вступиться', 'Nobody spoke up for her.'],
  ['speak', 'speak out (against)', 'открыто выступить', 'Few people spoke out against the plan.'], ['speak', 'speak for sb', 'говорить от имени', 'I speak for the whole team.'],
  ['speak', 'speak for yourself!', 'говори за себя!', '“We’re all tired.” “Speak for yourself!”'], ['speak', 'speak one’s mind', 'говорить прямо', 'She always speaks her mind.'],
  ['speak', 'speak highly / ill of', 'хорошо, дурно отзываться', 'Everyone speaks highly of him.'], ['speak', 'speak volumes', 'говорить красноречивее слов', 'His silence speaks volumes.'],
  ['speak', 'speak for itself', 'говорить само за себя', 'Her success speaks for itself.'], ['speak', 'so to speak', 'так сказать', 'He’s our captain, so to speak.'],
  ['speak', 'generally / strictly speaking', 'вообще, строго говоря', 'Strictly speaking, that’s not allowed.'], ['speak', 'speaking of …', 'кстати о…', 'Speaking of money, did you pay the bill?'],
  ['speak', 'be on speaking terms', 'не быть в ссоре', 'They are not on speaking terms.'], ['speak', 'actions speak louder than words', 'дела важнее слов', 'Help us, then. Actions speak louder than words.'],
  ['speak', 'speak of the devil!', 'лёгок на помине', 'Speak of the devil! Here’s Tom.'],
  ['talk', 'talk sb into (doing)', 'уговорить', 'I talked her into coming.', 'sv-ph-into'], ['talk', 'talk sb out of (doing)', 'отговорить', 'They talked me out of leaving.'],
  ['talk', 'talk sth over', 'обсудить', 'Let’s talk it over.'], ['talk', 'talk sb through sth', 'объяснить по шагам', 'He talked me through the form.'],
  ['talk', 'talk sb round', 'переубедить', 'Dad said no, but we’ll talk him round.'], ['talk', 'talk back (to sb)', 'дерзить', 'Don’t talk back to your mother.'],
  ['talk', 'talk down to sb', 'говорить свысока', 'Don’t talk down to your students.'], ['talk', 'look who’s talking!', 'кто бы говорил!', '“You’re late.” “Look who’s talking!”'],
  ['talk', 'now you’re talking!', 'вот это другое дело!', '“How about pizza?” “Now you’re talking!”'], ['talk', 'money talks', 'деньги решают всё', 'He got the best table. Money talks.'],
  ['talk', 'be all talk', 'только болтать', 'He’s all talk and no action.'], ['talk', 'the talk of the town', 'все об этом говорят', 'Their wedding was the talk of the town.'],
];

// 11. Похожие глаголы: [глагол, перевод, верно, перевод примера, неверно, пояснение]
const SVR_NEAR = [
  ['explain', 'объяснить', 'He explained the rule [to me].', 'Он объяснил мне правило.', 'He explained me the rule.', 'Человек только с to.'],
  ['describe', 'описать', 'Describe the man [to us].', 'Опишите нам этого человека.', 'Describe us the man.', 'Человек только с to.'],
  ['discuss', 'обсудить', 'We [discussed the plan].', 'Мы обсудили план.', 'We discussed about the plan.', 'Без about. С about — talk.'],
  ['mention', 'упомянуть', 'She [mentioned your name].', 'Она упомянула твоё имя.', 'She mentioned about your name.', 'Удобный перевод «сказала о…».'],
  ['ask', 'спросить, попросить', '[Ask the driver].', 'Спроси водителя.', 'Ask to the driver.', 'Человек без to. Попросить что-то — ask for.'],
  ['answer', 'ответить', '[Answer me]!', 'Ответь мне!', 'Answer to me!', 'Без to. Но существительное: an answer to the question.'],
  ['inform', 'сообщить, официально', 'They [informed us of] the delay.', 'Нам сообщили о задержке.', 'They informed us the delay.', 'Как tell: сначала человек. О чём — of или about.'],
  ['let … know', 'дать знать', '[Let me know] tomorrow.', 'Дай мне знать завтра.', 'Let me to know tomorrow.', 'Мягче, чем tell me. Без to.'],
];

// 12. С русского: [слово, [[оттенок, глагол, форма, англ., рус.], …]]
const SVR_RU = [
  ['сказать', [['что-то', 'say', 'say sth', 'He [said] a few words.', 'Он сказал несколько слов.'], ['кому-то', 'tell', 'tell sb', '[Tell me] the truth.', 'Скажи мне правду.'], ['о чём-то', 'say', 'say something about', 'She [said nothing about] it.', 'Она ничего об этом не сказала.'], ['чтобы сделал', 'tell', 'tell sb to do', '[Tell him to call] me.', 'Скажи ему, чтобы позвонил мне.']]],
  ['говорить', [['на языке', 'speak', 'speak + язык', 'She [speaks] Greek.', 'Она говорит по-гречески.'], ['с кем-то', 'talk', 'talk / speak to', 'Who are you [talking to]?', 'С кем ты говоришь?'], ['громче', 'speak', 'speak up', '[Speak up], please.', 'Говорите громче.'], ['глупости', 'talk', 'talk nonsense', 'You’re [talking nonsense].', 'Ты говоришь глупости.'], ['правду', 'tell', 'tell the truth', 'I’m [telling the truth].', 'Я говорю правду.']]],
  ['говорят', [['слухи', 'say', 'they say', '[They say] he’s rich.', 'Говорят, он богат.'], ['официально', 'say', 'is said to', 'He [is said to] be rich.', 'Говорят, он богат.'], ['мне', 'tell', 'I’m told', '[I’m told] the food is good.', 'Мне говорят, что там вкусно.'], ['на языке', 'speak', 'is spoken', 'French [is spoken] here.', 'Здесь говорят по-французски.']]],
  ['рассказать', [['историю', 'tell', 'tell a story', '[Tell us a story]!', 'Расскажи нам историю!'], ['о чём-то', 'tell', 'tell sb about', '[Tell me about] your trip.', 'Расскажи мне о поездке.'], ['со сцены', 'speak', 'speak about', 'She [spoke about] her work.', 'Она рассказала о своей работе.']]],
  ['поговорить', [['по-дружески', 'talk', 'talk to sb', 'Can we [talk]?', 'Мы можем поговорить?'], ['по делу', 'speak', 'speak to sb', 'I’ll [speak to] your teacher.', 'Я поговорю с твоим учителем.'], ['и решить', 'talk', 'talk sth over', 'Let’s [talk it over].', 'Давай это обсудим.']]],
  ['спросить', [['вопрос', 'ask', 'ask sb', '[Ask your dad].', 'Спроси папу.'], ['попросить', 'ask', 'ask sb to do', 'She [asked me to help].', 'Она попросила меня помочь.'], ['что-то', 'ask', 'ask for sth', 'He [asked for] water.', 'Он попросил воды.']]],
  ['написано', [['на вещи', 'say', 'it says', 'It [says] “Open”.', 'Написано «Открыто».'], ['в правилах', 'say', 'the rules say', 'The rules [say] no phones.', 'По правилам телефоны запрещены.'], ['в книге', 'say', 'the book says', 'What does the book [say]?', 'Что написано в книге?']]],
];

// 14. Ловушки: [неверно, верно, почему]
const SVR_TRAPS = [
  ['He said me the news.', 'He <b>told</b> me the news.', 'Человек без to — только после tell.'], ['She told to me her name.', 'She told <b>me</b> her name.', 'Между tell и человеком нет to.'],
  ['Dad said me to wait.', 'Dad <b>told</b> me to wait.', 'Велеть — tell sb to do.'], ['He told, “Good morning.”', 'He <b>said</b>, “Good morning.”', 'Слушатель не назван — said.'],
  ['He said about the match.', 'He <b>talked</b> about the match.', 'Или: said something about, mentioned.'], ['Tell about your day.', 'Tell <b>me</b> about your day.', 'После tell нужен слушатель.'],
  ['To say the truth, I forgot.', 'To <b>tell</b> the truth, I forgot.', 'Truth — с tell.'], ['I was said to come at ten.', 'I was <b>told</b> to come at ten.', 'Мне сказали — I was told.'],
  ['He said me if I was ready.', 'He <b>asked</b> me if I was ready.', 'Вопрос передаёт ask.'], ['Tell me where is it.', 'Tell me where <b>it is</b>.', 'После tell me where — обычный порядок слов.'],
  ['Mum told us don’t run.', 'Mum told us <b>not to</b> run.', 'Запрет: tell sb not to do.'], ['Do you talk English?', 'Do you <b>speak</b> English?', 'О языке — speak.'],
  ['She speaks on French.', 'She speaks <b>French</b>.', 'После speak язык без предлога.'], ['He speaks well Spanish.', 'He speaks Spanish <b>well</b>.', 'Наречие стоит после языка.'],
  ['Please speak me.', 'Please speak <b>to</b> me.', 'После speak и talk перед человеком нужен to.'], ['You’re telling nonsense.', 'You’re <b>talking</b> nonsense.', 'Nonsense и sense — с talk.'],
  ['My watch tells half past ten.', 'My watch <b>says</b> half past ten.', 'Часы и таблички — says.'], ['The sign writes “No parking”.', 'The sign <b>says</b> “No parking”.', '«Написано» — says.'],
  ['Explain me this word.', 'Explain this word <b>to me</b>.', 'Схема: explain что to кому.'], ['We discussed about the price.', 'We discussed <b>the price</b>.', 'После discuss нет about.'],
  ['Ask to the teacher.', 'Ask <b>the teacher</b>.', 'После ask человек без to.'], ['He did a long speech.', 'He <b>made</b> a long speech.', 'Speech — с make или give.'],
];

// 15. Проверка: [вопрос, [верно, …], почему, раздел]
const SVR_QUIZ = [
  ['She ___ me the whole story.', ['told', 'said', 'spoke', 'talked'], 'Кому и что: told me the story.', 'sv-tell'], ['“I’m exhausted,” he ___.', ['said', 'told', 'spoke', 'talked'], 'Реплика без слушателя — said.', 'sv-direct'],
  ['“I’m exhausted,” he ___ his wife.', ['told', 'said', 'spoke', 'talked'], 'Слушатель назван без to — told.', 'sv-direct'], ['How many languages do you ___?', ['speak', 'say', 'tell', 'talk'], 'О языках — speak.', 'sv-speak-ability'],
  ['Dad and his friends were ___ football again.', ['talking', 'saying', 'telling'], 'Тема без предлога: talk football.', 'sv-talk-topic'], ['My watch ___ it’s half past six.', ['says', 'tells', 'speaks', 'talks'], 'Часы — says.', 'sv-things-say'],
  ['Don’t ___ lies to me!', ['tell', 'say', 'speak', 'talk'], 'Солгать — tell a lie, tell lies.', 'sv-tell-fixed'], ['What did he ___ to you?', ['say', 'tell', 'speak', 'talk'], 'Перед you стоит to — say.', 'sv-say'],
  ['I was ___ to wait outside.', ['told', 'said', 'spoken', 'talked'], 'Мне сказали — I was told.', 'sv-told'], ['She ___ nothing about the accident.', ['said', 'told', 'spoke', 'talked'], 'Слушателя нет: say nothing about.', 'sv-say-about'],
  ['The guide told us ___ too close.', ['not to go', 'don’t go', 'to not going'], 'Запрет: tell sb not to do.', 'sv-orders'], ['Excuse me, can you tell me ___?', ['where the bank is', 'where is the bank', 'the bank is where'], 'Порядок слов обычный.', 'sv-tell-wh'],
  ['A tourist ___ me if I spoke English.', ['asked', 'said', 'told'], 'Вопрос передаёт ask.', 'sv-ask'], ['I need to speak ___ about my son.', ['to his teacher', 'his teacher', 'at his teacher'], 'Speak to + кому.', 'sv-prep'],
  ['The twins look so alike that I can’t ___ them apart.', ['tell', 'say', 'speak', 'talk'], 'Различать — tell apart.', 'sv-tell-distinguish'], ['Could you explain ___?', ['this word to me', 'me this word', 'to me about this word'], 'Схема: explain что to кому.', 'sv-near'],
  ['They ___ me into buying a new phone.', ['talked', 'said', 'told', 'spoke'], 'Уговорить — talk sb into.', 'sv-ph-into'], ['Could you ___ up? I can’t hear you.', ['speak', 'say', 'tell', 'talk'], 'Говорить громче — speak up.', 'sv-ph-up'],
  ['She speaks ___.', ['Italian well', 'well Italian', 'good Italian well'], 'Наречие стоит после языка.', 'sv-speak-ability'], ['He left without ___ goodbye.', ['saying', 'telling', 'speaking', 'talking'], 'Goodbye — с say.', 'sv-say-objects'],
];

/* ---- Сборка блоков ---- */
const svrTag = (v, t = v) => `<span class="sv-v sv-${v}" lang="en">${t}</span>`;
const svrBig = (v, en, ru) => `<p class="md-big sv-${v}" lang="en">${SVR_B(en)}</p>${ru ? `<small>${ru}</small>` : ''}`;
const svrEx = x => { const bad = x.startsWith('✗ '), [en, ...ru] = (bad ? x.slice(2) : x).split(' — '); return bad ? `<li class="sv-no" lang="en"><s>${en}</s></li>` : `<li><span lang="en">${SVR_B(en)}</span>${ru.length ? ' — ' + ru.join(' — ') : ''}</li>`; };
const svrRows = (...list) => `<div class="sv-rows">${list.map(([v, id, title, sub, exs, note, label]) => `<details class="sv-row sv-${v}" id="${id}"><summary>${svrTag(v, label)}<span class="sv-rt">${title}<small>${sub}</small></span></summary><div class="sv-rb"><ul class="sv-exs">${exs.map(svrEx).join('')}</ul>${note ? `<p class="sv-rn">${note}</p>` : ''}</div></details>`).join('')}</div>`;
const SVR_LEVEL = { b: ['Базовый', 'md-lb'], m: ['Средний', 'md-lm'], a: ['Продвинутый', 'md-la'] };
const svrSec = (id, n, title, lv, lead, body, anchors = []) => `<section class="mv-sec" id="${id}">${anchors.map(a => `<span id="${a}"></span>`).join('')}<h2><span class="mv-num">${n}</span>${title}${lv ? `<span class="md-lv ${SVR_LEVEL[lv][1]}">${SVR_LEVEL[lv][0]}</span>` : ''}</h2><p class="mv-lead">${lead}</p>${body}</section>`;
const svrAxis = (k, label, list, lang = '') => `<div class="cd-axis" role="group" aria-label="${label}"><span>${label}</span>${list.map((t, i) => `<button type="button" class="cd-ax md-ax${i ? '' : ' on'}" data-ax="${k}" data-i="${i}" aria-pressed="${!i}"${lang ? ` lang="${lang}"` : ''}>${t}</button>`).join('')}</div>`;
const svrPicker = (w, ...axes) => `<div class="cd-builder md-picker" data-w="${w}" data-a="0" data-b="0">${axes.join('')}<div class="cd-bout" aria-live="polite">${SVR_OUT[w](0, 0)}</div></div>`;
const svrScheme = (v, list) => `<div class="svr-scheme sv-${v}" lang="en">${list.map(([f, en]) => `<div><b>${f}</b><span>${SVR_B(en)}</span></div>`).join('')}</div>`;
const svrState = x => !x ? 'n' : x[0] === '~' ? 'p' : 'y';
const SVR_OUT = {
  want: (a, b) => { const [, v, t, why] = SVR_WANT[a], [en, ru] = t[b]; return `<p class="md-line">${svrTag(v)}</p>${svrBig(v, en, ru)}<p class="md-tip">${why}</p>`; },
  after: a => { const [name, , t, why] = SVR_AFTER[a]; return `<p class="sv-sd-h">… <b lang="en">${name}</b></p><div class="sv-lamps">${SVR_V.map(v => `<div class="sv-lamp sv-${v} sv-${svrState(t[v])}"><span class="sv-lamp-v" lang="en">${v}</span><span class="sv-lamp-s"></span><span class="sv-lamp-e"${t[v] ? ' lang="en"' : ''}>${t[v] ? SVR_B(t[v].replace(/^~/, '')) : 'так не говорят'}</span></div>`).join('')}</div><p class="md-tip">${why}</p>`; },
  prep: a => { const [p, m, s, t, why] = SVR_PREP[a]; return `<p class="md-line"><span class="md-p md-n" lang="en">${p}</span> <small>${m}</small></p><div class="md-senses">${[['speak', s], ['talk', t]].map(([v, en]) => `<div class="md-sense sv-${v}"><span class="md-tag" lang="en">${v}</span><p${en ? ' lang="en"' : ''}>${en ? SVR_B(en) : 'обычно не говорят'}</p></div>`).join('')}</div><p class="md-tip">${why}</p>`; },
  report: a => { const [q, v, en, why] = SVR_REPORT[a]; return `<p class="md-line"><span class="md-p md-n" lang="en">${q}</span> <span aria-hidden="true">→</span> ${svrTag(v)}</p>${svrBig(v, en)}<p class="md-tip">${why}</p>`; },
  near: a => { const [w, m, ok, ru, bad, why] = SVR_NEAR[a]; return `<p class="md-word" lang="en">${w}</p><small>${m}</small><p class="md-big sv-speak" lang="en">${SVR_B(ok)}</p><small>${ru}</small><p class="md-no" lang="en">✗ <s>${bad}</s></p><p class="md-tip">${why}</p>`; },
  ru: a => `<div class="md-senses">${SVR_RU[a][1].map(([t, v, f, en, ru]) => `<div class="md-sense sv-${v}"><span class="md-tag">${t}</span><b class="md-f" lang="en">${f}</b><p lang="en">${SVR_B(en)}</p><small>${ru}</small></div>`).join('')}</div>`,
};

function svrSections() {
  const choose = svrSec('sv-map', 0, 'Как выбрать глагол', 'b', 'По-русски всё это «говорить», а по-английски глагол зависит от того, что для вас важно.', `
    <div class="svr-four">${[['say', 'Слова', 'что сказано', 'He [said] hello.'], ['tell', 'Слушатель', 'кому сказано', 'She [told me].'], ['speak', 'Голос и язык', 'умение, речь, выступление', 'I [speak] Greek.'], ['talk', 'Беседа', 'разговор двоих и больше', 'We [talked] a lot.']].map(([v, t, s, e]) => `<a class="sv-${v}" href="#sv-${v}"><b lang="en">${v}</b><span>${t}</span><small>${s}</small><em lang="en">${SVR_B(e)}</em></a>`).join('')}</div>
    <h3 class="cd-h3">Что вы хотите сделать?</h3><p class="cd-sub">Выберите цель и вид предложения.</p>
    ${svrPicker('want', svrAxis('a', 'Цель', SVR_WANT.map(w => w[0])), svrAxis('b', 'Предложение', SVR_KIND))}`);

  const after = svrSec('sv-after', 1, 'Что стоит после глагола', 'b', 'Главный способ не ошибиться: посмотрите на слово сразу после глагола.', `
    ${svrPicker('after', svrAxis('a', 'Дальше идёт', SVR_AFTER.map(s => s[0]), 'en'))}
    <p class="sv-legend"><span class="sv-k sv-y">так говорят</span><span class="sv-k sv-p">с условием</span><span class="sv-k sv-n">так не говорят</span></p>`);

  const say = svrSec('sv-say', 2, 'Say: важны слова', 'b', 'После say идёт то, что сказано. Человек появляется только с to.', `
    ${svrScheme('say', [['say + что', 'He [said something].'], ['say (that) …', 'She [said (that)] she’d be late.'], ['say + что + to sb', '[Say it to me].'], ['say, “…”', 'He [said], “Hi!”']])}
    ${svrRows(
      ['say', 'sv-reported', 'Пересказ', 'said (that) …', ['He [said] (that) he was busy.', 'She [says] it’s easy.', 'He [told me] he was busy. — слушатель назван', '✗ He said me that he was busy.'], 'That часто пропускают. О сдвиге времён — в правиле <a href="#theory/reported">Reported Speech</a>.'],
      ['say', 'sv-direct', 'Прямая речь', '“…,” she said', ['“I’m ready,” she [said].', 'He [said], “See you soon!”', '“Come in,” [said the old man]. — так пишут в книгах', '“We won’t give up,” she [told reporters]. — tell, если назван слушатель', '✗ He told, “Good morning.”'], 'С he и she порядок прямой: <i>he said</i>, а не <s>said he</s>. После вопроса ставим <i>asked</i>.'],
      ['say', 'sv-say-objects', 'Готовые слова', 'say hello, sorry, yes…', ['say [hello] / [goodbye] to sb', 'say [sorry] / [thank you] to sb', 'say [yes] / [no]', 'say [a word] / [a few words]', 'say [nothing] / [something]', 'say [a prayer]'], 'В США говорят и <i>tell him goodbye</i>, в британском — <i>say goodbye to him</i>.'],
      ['say', 'sv-say-about', 'Сказать о…', 'say something about', ['Did he [say anything about] the money?', 'She [said nothing about] it.', 'He [mentioned] your name.', '✗ He said about the money.'], 'Между say и about нужно слово: something, anything, nothing, a lot, a few words.'],
      ['say', 'sv-say-wh', 'Не сказал почему', 'say why / where / when · say so', ['He left but [didn’t say why].', '[Did she say where] she was going?', 'If you’re cold, just [say so].'], 'Чаще в вопросах и отрицаниях.'],
      ['say', 'sv-things-say', 'Когда «говорит» вещь', 'the sign says · it says', ['The sign [says] “No parking”.', 'My watch [says] ten thirty.', '[It says] here that the museum is free.', 'What do the rules [say]?', 'A red light [tells drivers] to stop. — назван человек, нужен tell'], 'По-русски «написано», по-английски <b>says</b>.'],
      ['say', 'sv-hearsay', 'Говорят, что…', 'they say · it is said · is said to', ['[They say] laughter is the best medicine.', '[It is said that] he was a spy. — официально', 'She [is said to be] very rich.', 'He [is said to have lived] here. — о прошлом']],
    )}`);

  const tell = svrSec('sv-tell', 3, 'Tell: важен слушатель', 'b', 'После tell почти всегда стоит человек, и без to.', `
    ${svrScheme('tell', [['tell sb sth', 'She [told me the news].'], ['tell sb (that) …', 'I [told her (that)] I was ill.'], ['tell sb about sth', '[Tell me about] it.'], ['tell sb to do', 'He [told us to wait].'], ['tell sth to sb', 'He [told the news to] everyone.'], ['tell the truth', 'Always [tell the truth].']])}
    ${svrRows(
      ['tell', 'sv-orders', 'Просьбы и приказы', 'tell sb (not) to do', ['Mum [told me to tidy] my room.', 'He [told us not to touch] the paint.', 'Do as you [are told]. — делай, что велят', 'She [asked me to help]. — попросила, мягче', '✗ She said me to wait.', '✗ He told us don’t go.'], 'Без адресата в разговоре говорят <i>She said to wait</i>.'],
      ['tell', 'sv-tell-wh', 'Сказать где, как, что', 'tell sb how / where / what', ['[Tell me what] happened.', 'Could you [tell us where] the station is?', 'Can you [tell me how to] open this?', '✗ Tell me where is it.'], 'После tell me where порядок слов обычный, do не нужен.'],
      ['tell', 'sv-told', 'Мне сказали', 'I was told · I’m told', ['I [was told] to wait here.', 'We [weren’t told] the truth.', '[I’m told] you’re leaving. — мне говорят, я слышал', 'Nobody [told me]!', '✗ I was said to wait.'], 'С say подлежащее — слова, а не человек: <i>What was said to you?</i>'],
      ['tell', 'sv-tell-fixed', 'Без слушателя', 'the truth, a lie, a story…', ['tell [the truth]', 'tell [a lie] / [lies]', 'tell [a story] / [a joke]', 'tell [a secret]', 'tell [the time] — определять время по часам', 'tell sb’s [fortune] — гадать'], 'Список короткий. Слушателя можно добавить: <i>tell me the truth</i>.'],
      ['tell', 'sv-tell-distinguish', 'Различать и понимать', 'can tell · tell apart', ['I [can tell] you’re tired. — вижу, что устал', 'How [can you tell]? — как ты понял?', 'Can you [tell the difference]?', 'I can’t [tell them apart].', 'He can’t [tell red from green].', 'It’s [hard to tell]. — трудно понять'], 'Здесь tell не о речи. Перед ним часто стоит can или could.'],
    )}`);

  const st = svrSec('sv-say-tell', 4, 'Say или tell', 'b', 'Одну мысль часто можно передать обоими глаголами. Меняется схема. Переключайте и сравнивайте.', `
    <div class="ig-pairs">${SVR_PAIRS.map(([w, list]) => `<div class="ig-pair"><div class="ig-ph"><b>${w}</b><span class="ig-pbs">${list.map(([v], i) => `<button type="button" class="ig-pb sv-${v}${i ? '' : ' on'}" data-i="${i}" aria-pressed="${!i}" lang="en">${v}</button>`).join('')}</span></div>${list.map(([v, en, ru, f], i) => `<div class="ig-pp sv-${v}"${i ? ' hidden' : ''}><p class="ig-sample" lang="en">${SVR_B(en)}</p><p class="ig-ru">${ru}</p><p class="md-small">${f}</p></div>`).join('')}</div>`).join('')}</div>
    <h3 class="cd-h3">Что вы скажете?</h3><p class="cd-sub">Прочитайте ситуацию, скажите сами и нажмите.</p>
    <div class="md-signs">${SVR_SIGNS.map(([ic, s, a, w, v]) => `<button type="button" class="md-sign sv-${v}" aria-expanded="false"><span class="md-si" aria-hidden="true">${ic}</span><span class="md-ss">${s}</span><span class="md-sa" hidden><span lang="en">${SVR_B(a)}</span><small>${w}</small></span></button>`).join('')}</div>`);

  const speak = svrSec('sv-speak', 5, 'Speak: голос, язык, речь', 'b', 'Speak — о самой речи: на каком языке, как и перед кем человек говорит.', `
    ${svrScheme('speak', [['speak + язык', 'I [speak Italian].'], ['speak + как', 'Please [speak slowly].'], ['speak to sb', '[Speak to] the manager.'], ['speak at / in', 'He [spoke at] a meeting.']])}
    ${svrRows(
      ['speak', 'sv-speak-ability', 'Язык и умение говорить', 'speak English · can’t speak', ['Do you [speak] Chinese?', 'She [speaks French well].', 'I [speak a little] Turkish.', 'He was too shocked to [speak].', 'The baby can’t [talk] yet. — о первых словах чаще talk', '✗ She speaks well French.', '✗ She talks three languages.'], 'О владении языком Continuous не ставим: <i>I speak Italian</i>, а не <s>I’m speaking Italian</s>.'],
      ['speak', 'sv-speak-in', 'Speak English и speak in English', 'владеть · говорить сейчас', ['She [speaks Greek]. — знает греческий', 'They were [speaking in Greek]. — в тот момент', 'Portuguese [is spoken] in Brazil.', 'an [English-speaking] country', 'How do you [say] “спасибо” in English? — о слове, поэтому say']],
      ['speak', 'sv-phone', 'По телефону', 'Can I speak to…? — Speaking.', ['“Can I [speak to] Tom, please?” “[Speaking].”', '“Who’s [speaking]?” “It’s Mark.”', 'She’s [talking on the phone]. — разговаривает'], '«Speaking» — «это я». В США чаще <i>speak with</i>.'],
      ['speak', 'sv-speak-public', 'Выступление и манера', 'at, in public, with an accent', ['I have to [speak at] the meeting.', 'She [spoke to] an audience of 2,000.', 'I hate [speaking in public].', 'He [speaks with] a Scottish accent.', 'Could you [speak up]? — громче'], 'Наречие, а не прилагательное: speak <b>quietly</b>, а не <s>quiet</s>.'],
    )}`);

  const talk = svrSec('sv-talk', 6, 'Talk: беседа', 'b', 'Talk — об обмене словами. Говорят двое и больше, обычно неофициально.', `
    ${svrScheme('talk', [['talk', 'We need to [talk].'], ['talk to sb', '[Talk to] your parents.'], ['talk about sth', 'Let’s [talk about] it.'], ['talk + тема', 'They [talked business].']])}
    ${svrRows(
      ['talk', 'sv-talk-chat', 'Разговаривать, болтать', 'stop talking · talk a lot', ['We [talked] for hours.', '[Stop talking] and listen!', 'You [talk too much].', 'He [talks to himself]. — сам с собой', 'She [talks in her sleep].', 'People will [talk]. — будут сплетничать']],
      ['talk', 'sv-talk-topic', 'Тема без предлога', 'talk politics · talk shop', ['The boys [talked football].', 'Let’s not [talk politics].', 'Shall we [talk business]?', 'They always [talk shop]. — о работе'], 'Так говорят с короткими словами-темами. С остальными нужен about: <i>talk about the new film</i>.'],
      ['talk', 'sv-talk-sense', 'Дело и чушь', 'talk sense · talk nonsense', ['Don’t [talk nonsense]!', 'He’s [talking rubbish]. — по-британски', 'At last someone is [talking sense].', 'Can you [talk some sense into] him? — вразумить', '✗ He is telling nonsense.']],
    )}`);

  const sk = svrSec('sv-speak-talk', 7, 'Speak или talk', 'm', 'Часто подходят оба, и ошибки не будет. Разница в тоне и в том, сколько людей говорит.', `
    <div class="sv-scale"><div class="sv-scale-bar"><span class="sv-speak" lang="en">speak</span><i></i><span class="sv-talk" lang="en">talk</span></div><div class="sv-scale-ends"><div><b>Официальнее, говорит один</b><ul lang="en"><li>speak at a conference</li><li>speak to the police</li><li>speak to your boss about pay</li></ul></div><div><b>По-дружески, говорят все</b><ul lang="en"><li>talk to a friend</li><li>talk for hours</li><li>talk about the weekend</li></ul></div></div></div>
    <div class="md-duo"><div class="sv-speak"><p class="cd-wt">только speak</p><p>языки, <span lang="en">speak up, speak your mind, so to speak</span></p></div><div class="sv-talk"><p class="cd-wt">только talk</p><p lang="en">talk nonsense, talk shop, talk sb into it</p></div></div>
    <h3 class="cd-h3" id="sv-prep">Какой предлог?</h3><p class="cd-sub">Нажмите на предлог.</p>
    ${svrPicker('prep', svrAxis('a', 'Предлог', SVR_PREP.map(p => p[0]), 'en'))}
    <p class="cd-key"><b>В вопросе предлог уходит в конец:</b> <i>Who were you talking <b>to</b>? What are they talking <b>about</b>?</i> А <i>They aren’t speaking <b>to</b> each other</i> значит «они в ссоре».</p>`);

  const ask = svrSec('sv-ask', 8, 'Пересказываем: said, told, asked', 'm', 'Глагол зависит от того, что прозвучало: сообщение, приказ, просьба или вопрос.', `
    ${svrPicker('report', svrAxis('a', 'Прозвучало', SVR_REPORT.map(r => r[0]), 'en'))}
    <div class="cd-ru-tip"><b>Вопрос — это всегда ask.</b> Не <s>He said me if…</s>, а <i>He asked me if…</i> После ask человек стоит без to.</div>`);

  const forms = svrSec('sv-forms', 9, 'Формы и произношение', 'b', 'Said и says читаются не так, как пишутся.', `
    <div class="svr-forms">${SVR_FORMS.map(([v, a, p, b, t, c, s]) => `<div class="sv-${v}"><p lang="en"><b>${v}</b><small>${a}</small></p><p lang="en"><b>${p}</b><small>${b}</small></p><p lang="en"><b>${t}</b><small>${c}</small></p><small lang="en">${s}</small></div>`).join('')}</div>
    <p class="cd-key"><b>Said — /sed/, says — /sez/.</b> Гласный короткий. В talk буква l не читается, а -ed в talked звучит как /t/. После have нужна третья форма: <i>I’ve <b>spoken</b> to him</i>, а не <s>I’ve spoke</s>.</p>`);

  const phrases = svrSec('sv-phrases', 10, 'Выражения и фразовые глаголы', 'a', 'Выберите глагол. Нажмите на выражение, чтобы увидеть пример.', `
    <div class="sv-filter" role="group" aria-label="Фильтр по глаголу">${SVR_V.map((v, i) => `<button type="button" class="sv-${v}" data-f="${v}" aria-pressed="${!i}" lang="en">${v}</button>`).join('')}<button type="button" data-f="all" aria-pressed="false">Все ${SVR_PHR.length}</button></div>
    <div class="sv-phs" id="sv-phrasal">${SVR_PHR.map(([v, e, t, x, id]) => `<details class="sv-ph sv-${v}" data-v="${v}"${id ? ` id="${id}"` : ''}${v === 'say' ? '' : ' hidden'}><summary><b lang="en">${e}</b><span>${t}</span></summary><p lang="en">${x}</p></details>`).join('')}</div>`);

  const around = svrSec('sv-around', 11, 'Похожие глаголы и слова рядом', 'm', 'Одни строятся как say, другие как tell. Нажмите на глагол.', `
    <span id="sv-near"></span>${svrPicker('near', svrAxis('a', 'Глагол', SVR_NEAR.map(n => n[0]), 'en'))}
    <h3 class="cd-h3" id="sv-nouns">Существительные и прилагательные</h3>
    <div class="md-chipset">${[['speak', 'make / give a speech', 'произнести речь'], ['talk', 'give a talk on space', 'выступить с докладом'], ['talk', 'have a talk with sb', 'поговорить'], ['talk', 'peace talks', 'мирные переговоры'], ['talk', 'small talk', 'светская беседа'], ['say', 'as the saying goes', 'как говорится'], ['tell', 'a fairy tale', 'сказка'], ['speak', 'a native speaker', 'носитель языка'], ['speak', 'outspoken', 'прямой, откровенный'], ['speak', 'speechless', 'лишившийся дара речи'], ['talk', 'talkative', 'разговорчивый'], ['say', 'have a say', 'иметь право голоса']].map(([v, a, b]) => `<span class="sv-${v}"><b lang="en">${a}</b><small>${b}</small></span>`).join('')}</div>
    <p class="cd-key"><b>A speech или a talk?</b> Speech официальнее: свадьба, политика, вручение наград. Talk — рассказ о теме, после него часто задают вопросы.</p>`);

  const ru = svrSec('sv-ru', 12, 'С русского', 'm', 'Русское слово одно, а глаголы разные. Выберите слово.', svrPicker('ru', svrAxis('a', 'Русское слово', SVR_RU.map(r => r[0]))));

  const exams = svrSec('sv-exams', 13, 'На экзамене', 'a', 'Где эти глаголы приносят баллы.', svrRows(
    ['speak', 'sv-ex-ielts', 'IELTS Speaking', 'связки для длинного ответа', ['[I’d like to talk about] a trip to Italy. — начало второй части', '[Speaking of] food, I should mention… — переход', '[Having said that], it wasn’t cheap. — другая сторона', '[To tell you the truth], I was nervous.'], 'Во второй части нужно говорить одну-две минуты, поэтому связки помогают не останавливаться.', 'IELTS'],
    ['say', 'sv-ex-essay', 'Эссе', 'вместо повтора say', ['Many people [say / believe / claim] that…', 'The report [states / shows] that…', '[It is often said that] money can’t buy happiness.'], 'В письменной речи say заменяют на claim, argue, state. Tell без слушателя нельзя: не <s>the author tells that</s>, а <i>the author says that</i>.', 'Essay'],
    ['talk', 'sv-ex-rephrase', 'Cambridge: преобразование', 'одна мысль, другое слово', ['She persuaded me to go. → She [talked me into going].', 'He persuaded me not to go. → He [talked me out of going].', 'People say he is rich. → He [is said to be] rich.', 'They look the same to me. → I [can’t tell them apart].', 'Dad was angry with me for lying. → Dad [told me off for] lying.'], '', 'Rephrase'],
    ['tell', 'sv-ex-ege', 'ЕГЭ', 'форма и словообразование', ['English [is spoken] all over the world. — пассив', 'She said she [had spoken] to him. — пересказ', 'He was [told] to wait. — пассив', 'speak → [speaker], [speech]; talk → [talkative]'], '', 'ЕГЭ'],
  ));

  const traps = svrSec('sv-traps', 14, 'Ловушки', '', 'Попробуйте исправить сами, потом нажмите.', `
    <div class="cd-traps">${SVR_TRAPS.map(([bad, good, why]) => `<button type="button" class="cd-trap" aria-expanded="false"><span class="cd-tb" lang="en"><s>${bad}</s></span><span class="cd-tg" hidden><span lang="en">✓ ${good}</span><small>${why}</small></span></button>`).join('')}</div>`);

  const quiz = svrSec('sv-check', 15, 'Проверьте себя', '', 'Двадцать вопросов по всему правилу.', `
    <ol class="cd-quiz">${SVR_QUIZ.map(([q, opts, why, ref], i) => { const k = i * 7 % opts.length; return `<li class="cd-q" data-ok="${opts[0]}"><p lang="en">${q.replace('___', '<span class="cd-gap">___</span>')}</p><div class="cd-qo">${[...opts.slice(k), ...opts.slice(0, k)].map(o => `<button type="button" lang="en">${o}</button>`).join('')}</div><p class="cd-qw" hidden>${why} <a href="#${ref}">Правило ↑</a></p></li>`; }).join('')}</ol>
    <p class="svr-foot"><span class="cd-score" aria-live="polite"></span><button type="button" class="svr-again" hidden>Ещё раз</button></p>`);

  const src = `<details class="mv-sec md-src" id="sv-src"><summary>Источники</summary><ul class="mv-sources">${[
    ['Oxford Learner’s Dictionaries: say', 'https://www.oxfordlearnersdictionaries.com/definition/english/say'], ['tell', 'https://www.oxfordlearnersdictionaries.com/definition/english/tell_1'], ['speak', 'https://www.oxfordlearnersdictionaries.com/definition/english/speak_1'], ['talk', 'https://www.oxfordlearnersdictionaries.com/definition/english/talk'],
    ['Merriam-Webster Learner’s: tell', 'https://www.merriam-webster.com/simple/tell'], ['Cambridge Dictionary, About Words: talking', 'https://dictionaryblog.cambridge.org/2015/11/18/how-to-talk-about-talking-2'], ['British Council LearnEnglish: Reported speech', 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/reported-speech-statements'],
  ].map(([t, u]) => `<li><a href="${u}" rel="noopener">${t}</a></li>`).join('')}</ul></details>`;
  return [choose, after, say, tell, st, speak, talk, sk, ask, forms, phrases, around, ru, exams, traps, quiz, src].join('\n');
}

const SPEAKING_VERBS_RULE_CONTENT = `<div class="mv sv ig cd md svr" id="sv-root" lang="ru">
<header class="mv-hero sv-hero"><h1>Say · Tell · Speak · Talk</h1><p>Четыре глагола «говорить»: что стоит после каждого, где подходит только один и с какими словами они дружат. Главное — в карточках, подробности раскрываются по нажатию.</p>
<p class="md-legend" aria-label="Цвета глаголов">${[['say', 'say — слова'], ['tell', 'tell — слушатель'], ['speak', 'speak — голос и язык'], ['talk', 'talk — беседа']].map(([v, t]) => `<span class="sv-${v}">${t}</span>`).join('')}</p></header>
<nav class="mv-nav" aria-label="Разделы правила"><a href="#sv-map">0 Как выбрать</a><a href="#sv-after">1 Что после</a><a href="#sv-say">2 Say</a><a href="#sv-tell">3 Tell</a><a href="#sv-say-tell">4 Say / tell</a><a href="#sv-speak">5 Speak</a><a href="#sv-talk">6 Talk</a><a href="#sv-speak-talk">7 Speak / talk</a><a href="#sv-ask">8 Пересказ</a><a href="#sv-forms">9 Формы</a><a href="#sv-phrases">10 Выражения</a><a href="#sv-around">11 Похожие</a><a href="#sv-ru">12 С русского</a><a href="#sv-exams">13 Экзамены</a><a href="#sv-traps">14 Ловушки</a><a href="#sv-check">15 Проверка</a></nav>
${svrSections()}
</div>`;

const svrLinks = html => html.replace(/href="#(sv-[^"]+)"/g, (_, id) => 'href="#theory/speaking/' + id + '" data-sv-anchor="' + id + '"');
function speakingVerbsRuleHtml(prefix = '') {
  const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '');
  return svrLinks(SPEAKING_VERBS_RULE_CONTENT.replace(/ id="([^"]+)"/g, (_, id) => ' id="' + safePrefix + id + '" data-sv-id="' + id + '"'));
}
// Фильтр выражений: глагол или all.
function svrFilter(root, f) {
  root.querySelectorAll('.sv-filter button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
  root.querySelectorAll('.sv-ph').forEach(p => { p.hidden = f !== 'all' && p.dataset.v !== f; if (p.hidden) p.open = false; });
}
function revealSpeakingVerbsAnchor(container, anchor) {
  const root = container?.matches?.('.svr') ? container : container?.querySelector?.('.svr');
  const id = String(anchor || '').replace(/^#?(?:theory\/speaking\/)?/, '');
  if (!root || !id) return;
  if (id === 'sv-square') { document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
  const target = root.dataset.svId === id ? root : root.querySelector(`[data-sv-id="${CSS.escape(id)}"]`);
  if (!target) return;
  if (target.matches('.sv-ph[hidden]')) svrFilter(root, target.dataset.v);
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details')) node.open = true;
  const scrollArea = root.closest('.reference-reader,.rule-dialog-content');
  if (scrollArea) {
    const nav = root.querySelector('.mv-nav');
    scrollArea.scrollTop += target.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top - (nav?.getBoundingClientRect().height || 0) - 16;
  } else target.scrollIntoView({ block: 'start', behavior: 'instant' });
}
function initialiseSpeakingVerbsRule(container) {
  const root = container?.matches?.('.svr') ? container : container?.querySelector?.('.svr');
  if (!root || root.dataset.initialised) return;
  root.dataset.initialised = 'true';
  const press = (list, el) => list.forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const again = root.querySelector('.svr-again'), score = root.querySelector('.cd-score');
  root.addEventListener('click', event => {
    const t = event.target, link = t.closest?.('[data-sv-anchor]');
    if (link && root.contains(link)) {
      // на странице темы адрес раздела остаётся в строке браузера; в справочнике и диалоге — только прокрутка
      if (root.id === 'sv-root' || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault(); event.stopPropagation(); revealSpeakingVerbsAnchor(root, link.dataset.svAnchor); return;
    }
    const ax = t.closest?.('.md-ax');
    if (ax) {
      const box = ax.closest('.md-picker'), out = box.querySelector('.cd-bout'), name = ax.dataset.ax;
      box.dataset[name] = ax.dataset.i; press(box.querySelectorAll(`.md-ax[data-ax="${name}"]`), ax);
      out.innerHTML = svrLinks(SVR_OUT[box.dataset.w](Number(box.dataset.a), Number(box.dataset.b))); out.classList.remove('cd-pop'); void out.offsetWidth; out.classList.add('cd-pop'); return;
    }
    const pb = t.closest?.('.ig-pb');
    if (pb) { const pair = pb.closest('.ig-pair'); press(pair.querySelectorAll('.ig-pb'), pb); pair.querySelectorAll('.ig-pp').forEach((p, i) => { p.hidden = i !== Number(pb.dataset.i); }); return; }
    const pill = t.closest?.('.sv-filter button');
    if (pill) { svrFilter(root, pill.dataset.f); return; }
    const flip = t.closest?.('.cd-trap,.md-sign');
    if (flip) { const on = flip.getAttribute('aria-expanded') !== 'true'; flip.setAttribute('aria-expanded', String(on)); flip.querySelector('.cd-tg,.md-sa').hidden = !on; return; }
    const qo = t.closest?.('.cd-qo button');
    if (qo) {
      const q = qo.closest('.cd-q'); if (q.classList.contains('done')) return;
      const ok = qo.textContent === q.dataset.ok; q.classList.add('done', ok ? 'ok' : 'bad');
      q.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.dataset.ok) b.classList.add('right'); }); if (!ok) qo.classList.add('wrong');
      q.querySelector('.cd-gap').textContent = q.dataset.ok; q.querySelector('.cd-qw').hidden = false;
      const total = root.querySelectorAll('.cd-q').length, done = root.querySelectorAll('.cd-q.done').length, right = root.querySelectorAll('.cd-q.ok').length;
      score.textContent = done === total ? `Итог: ${right} из ${total}` : `Верно: ${right} из ${done}`; again.hidden = done !== total; return;
    }
    if (t.closest?.('.svr-again')) {
      root.querySelectorAll('.cd-q').forEach(q => { q.classList.remove('done', 'ok', 'bad'); q.querySelector('.cd-qw').hidden = true; q.querySelector('.cd-gap').textContent = '___'; q.querySelectorAll('button').forEach(b => { b.disabled = false; b.classList.remove('right', 'wrong'); }); });
      score.textContent = ''; again.hidden = true; root.querySelector('.cd-quiz').scrollIntoView({ block: 'start' });
    }
  });
}
