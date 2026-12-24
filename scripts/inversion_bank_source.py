#!/usr/bin/env python3
"""Инверсия: исходник банка (400 заданий, 16–17.12.2026). Авторские предложения, не копии упражнений из учебников.

B — раскрыть скобки, M — выбор (верный вариант первый), W — собрать реплику, X — исправить ошибку,
T — переписать с заданным началом, C — мини-текст. Сборка: scripts/build_inversion_bank.py."""
ROWS = []
SHORT = 'Допишите конец фразы: поставьте вспомогательный глагол и слова из скобок в правильном порядке.'


def B(t, lv, ref, prompt, answer, why, *acc, short=False):
    ROWS.append(dict(k='B', t=t, lv=lv, ref=ref, prompt=prompt, ans=[[answer, *acc]], why=why, short=short))


def M(t, lv, ref, prompt, opts, why):
    ROWS.append(dict(k='M', t=t, lv=lv, ref=ref, prompt=prompt, opts=opts, why=why))


def W(t, lv, ref, lead, tiles, why, *acc):
    ROWS.append(dict(k='W', t=t, lv=lv, ref=ref, prompt=lead, tiles=[x.strip() for x in tiles.split('|')], why=why, acc=list(acc)))


def X(t, lv, ref, wrong, right, why, *acc):
    ROWS.append(dict(k='X', t=t, lv=lv, ref=ref, prompt=wrong, ans=[[right, *acc]], why=why))


def T(t, lv, ref, src, start, right, why, *acc):
    ROWS.append(dict(k='T', t=t, lv=lv, ref=ref, prompt=f'{src} → {start} …', ans=[[right, *acc]], why=why))


def C(t, lv, ref, text, answers, whys, short=False):
    ROWS.append(dict(k='C', t=t, lv=lv, ref=ref, prompt=text, ans=[a if isinstance(a, list) else [a] for a in answers], whys=whys,
                     why=' '.join(whys), short=short))


# ------------------------------------------------------------------ 1. Вопросы
t = 'iv_questions'
B(t, 'basic', 'iv-questions', 'Where (you / to buy) that jacket last week?', 'did you buy', 'Вопрос о прошлом: did встаёт перед подлежащим, глагол — в начальной форме.')
B(t, 'basic', 'iv-questions', 'What time (your train / to leave) tomorrow?', 'does your train leave', 'Расписание и вопрос: does перед подлежащим.', 'is your train leaving', 'will your train leave', 'is your train going to leave')
B(t, 'basic', 'iv-questions', 'Look at Anna! Why (she / to cry)?', 'is she crying', 'Действие идёт сейчас, в вопросе is стоит перед подлежащим.')
B(t, 'medium', 'iv-questions', 'How long (you / to know) Marta? You two seem very close.', 'have you known', 'How long о связи с настоящим: have перед подлежащим.')
B(t, 'basic', 'iv-subject-q', 'Which bus (to go) to the airport?', 'goes', 'Which bus — само подлежащее, поэтому порядок слов прямой и does не нужен.')
B(t, 'medium', 'iv-subject-q', 'Who (to break) the window yesterday? Everyone says it was someone else.', 'broke', 'Who — подлежащее вопроса, поэтому did не нужен.')
M(t, 'basic', 'iv-questions', '___ to the new Thai restaurant yet?', ['Have you been', 'You have been', 'Did you been', 'Have been you'], 'В вопросе перед подлежащим стоит только первый вспомогательный глагол.')
M(t, 'medium', 'iv-subject-q', 'What ___ to the old cinema? It was here a month ago.', ['happened', 'did it happen', 'was happened', 'has it happened'], 'What — подлежащее, поэтому порядок слов прямой, без вспомогательного глагола.')
M(t, 'basic', 'iv-questions', 'What ___ for lunch? The kitchen smells wonderful.', ['did you cook', 'you cooked', 'did cook you', 'cooked you'], 'What — дополнение, значит нужен did перед подлежащим.')
W(t, 'basic', 'iv-questions', "We're flying to Spain in May.", 'Which | cities | are | you | planning | to visit?', 'После вопросительного слова идёт are, затем подлежащее.')
W(t, 'basic', 'iv-questions', "I'm moving house next week.", 'Do | you | need | any | help | with | the boxes?', 'Общий вопрос начинается с do, затем подлежащее и глагол.')
W(t, 'medium', 'iv-questions', "I've decided to change jobs.", 'Why | have | you | decided | to leave | now?', 'Вопросительное слово, have, подлежащее, остальная часть глагола.')
W(t, 'medium', 'iv-questions', 'The film starts in ten minutes.', 'How | long | does | it | take | to walk | there?', 'How long, затем does, подлежащее it и глагол.')
W(t, 'medium', 'iv-questions', 'My laptop is broken again.', 'Have | you | tried | turning | it | off | and | on again?', 'Вопрос начинается с have, подлежащее стоит сразу после него.')
X(t, 'basic', 'iv-questions', 'What time the shop closes on Sundays?', 'What time does the shop close on Sundays?', 'В прямом вопросе нужен вспомогательный глагол перед подлежащим.')
C(t, 'medium', 'iv-questions', "Hi, Leo! Where {{1:you / to spend}} your holiday last summer? — In Italy. — Nice! {{2:you / to like}} the food there? — I loved it! Tell me, {{3:you / ever / to be}} to Rome?",
  ['did you spend', 'did you like', 'have you ever been'], ['Last summer: did перед подлежащим.', 'Вопрос о той же поездке: did.', 'Вопрос об опыте с ever: have перед подлежащим.'])

# ------------------------------------------------------------------ 2. Где инверсии нет
t = 'iv_none'
B(t, 'basic', 'iv-embedded', 'Could you tell me where (the station / to be)?', 'the station is', 'Вопрос внутри другой фразы: сначала подлежащее, потом глагол.')
B(t, 'basic', 'iv-embedded', "I don't know what time (the museum / to open) on Mondays.", 'the museum opens', 'После I don’t know порядок слов прямой, без does.')
B(t, 'medium', 'iv-embedded', 'Do you remember where (we / to park) the car this morning?', 'we parked', 'Перевернулась только первая часть, а внутри порядок прямой.')
B(t, 'medium', 'iv-embedded', 'The doctor asked what (I / to eat) for breakfast that morning.', 'I had eaten', 'Косвенный вопрос: подлежащее перед глаголом.', "I'd eaten", 'I ate')
B(t, 'medium', 'iv-false', 'Only my sister (to know) the code, so we had to wait for her.', 'knew', 'Only относится к подлежащему, поэтому порядок слов обычный.')
B(t, 'medium', 'iv-false', 'Hardly anyone (to come) to the meeting last night because of the rain.', 'came', 'Hardly anyone — само подлежащее, инверсии нет.')
B(t, 'advanced', 'iv-cleft', 'It was not until the lights went out that (we / to notice) the stars.', 'we noticed', 'В обороте It was not until… that порядок слов прямой.')
M(t, 'basic', 'iv-embedded', 'I have no idea where ___.', ['my keys are', 'are my keys', 'my keys be', 'do my keys are'], 'После I have no idea where порядок слов прямой.')
M(t, 'basic', 'iv-embedded', 'Can you tell me how much ___?', ['this bag costs', 'does this bag cost', 'costs this bag', 'is this bag cost'], 'Вопрос внутри вопроса: подлежащее, затем глагол.')
M(t, 'medium', 'iv-embedded', "How come ___ from home today? Isn't the office open?", ["you're working", 'are you working', 'do you work', 'have you worked'], 'После how come порядок слов прямой, как в утверждении.')
M(t, 'medium', 'iv-false', 'Not long ago ___ in this valley. Now it is full of hotels.', ['nobody lived', 'did nobody live', 'lived nobody', 'did live nobody'], 'Not long ago — просто время, отрицания действия здесь нет.')
M(t, 'advanced', 'iv-false', 'Not surprisingly, ___ early to avoid the heavy traffic.', ['most guests left', 'did most guests leave', 'left most guests', 'most guests leaving'], 'Not surprisingly — комментарий ко всей фразе, порядок слов прямой.')
W(t, 'basic', 'iv-embedded', 'What did Maria want?', 'She | asked | where | the nearest | bank | was.', 'Косвенный вопрос: подлежащее стоит перед was.')
W(t, 'medium', 'iv-embedded', 'Did you call the hotel?', 'Yes, | I | asked | if | they | had | any free rooms.', 'После asked if — подлежащее и глагол, без did.')
W(t, 'medium', 'iv-embedded', 'Why was Leo late?', 'I | don’t | know | what | happened | to | him.'.replace('’', "'"), 'What — подлежащее придаточного, порядок прямой.')
W(t, 'medium', 'iv-embedded', 'Is the library still open?', 'Let | me | check | what | time | it | closes.', 'После check what time — подлежащее it и глагол, без does.')
W(t, 'basic', 'iv-embedded', 'Where is the history lesson?', "Sorry, | I'm | not | sure | where | it | is.", 'После not sure where глагол стоит в конце.')
W(t, 'medium', 'iv-embedded', 'What did the teacher say?', 'She | wanted | to know | why | we | were | late.', 'Вопрос внутри фразы: we перед were.')
W(t, 'advanced', 'iv-embedded', 'Did the guide explain the delay?', "No, | he | couldn't | say | when | the | bridge | would | open | again.", 'После say when — подлежащее перед would.')
X(t, 'basic', 'iv-embedded', 'Do you know where is the bus stop?', 'Do you know where the bus stop is?', 'Внутри фразы вопрос теряет инверсию: глагол идёт после подлежащего.')
X(t, 'medium', 'iv-embedded', 'Nobody could tell us what time did the concert start.', 'Nobody could tell us what time the concert started.', 'В косвенном вопросе did не нужен.', 'Nobody could tell us what time the concert starts.', 'Nobody could tell us what time the concert would start.')
X(t, 'medium', 'iv-false', 'In no time did the children finish the whole cake.', 'In no time the children finished the whole cake.', 'In no time значит «очень быстро»: отрицания нет, порядок слов прямой.', 'In no time, the children finished the whole cake.', 'The children finished the whole cake in no time.')
X(t, 'medium', 'iv-embedded', 'I wonder how old is your grandmother.', 'I wonder how old your grandmother is.', 'После I wonder порядок слов прямой, глагол в конце.')
T(t, 'medium', 'iv-embedded', 'Where does Paul work?', "I'd like to know", "I'd like to know where Paul works.", 'Вопрос внутри фразы: does уходит, порядок прямой.', 'I would like to know where Paul works.')

# ------------------------------------------------------------------ 3. So / neither / nor
t = 'iv_so'
B(t, 'basic', 'iv-so', 'My brother loves football, and so (I).', 'do I', '«Я тоже»: so, вспомогательный do, подлежащее.', short=True)
B(t, 'basic', 'iv-so', "Tom can't swim, and neither (Kate).", 'can Kate', '«Тоже не»: neither и тот же модальный глагол без not.', short=True)
B(t, 'basic', 'iv-so', 'We were tired after the walk, and so (the dog).', 'was the dog', 'Повторяем be из первой части и согласуем с the dog.', short=True)
B(t, 'basic', 'iv-so', "I didn't like the film. — Neither (we).", 'did we', 'Первая фраза с didn’t, значит в ответе did.', short=True)
B(t, 'medium', 'iv-so', 'Emma has finished her project, and so (the other girls).', 'have the other girls', 'Повторяем have и согласуем с the other girls.', short=True)
B(t, 'medium', 'iv-so', "Dad won't eat mushrooms, nor (my uncle).", 'will my uncle', 'Nor уже отрицательное, поэтому will без not.', short=True)
B(t, 'advanced', 'iv-so', 'The hotel did not answer our emails, nor (they / to return) our calls.', 'did they return', 'Nor добавляет второе отрицание: did перед подлежащим.', 'have they returned', 'had they returned')
M(t, 'basic', 'iv-so', "I'm hungry. — ___. Let's order a pizza.", ['So am I', 'So I am', 'So do I', 'Neither am I'], '«Я тоже»: so, затем am и подлежащее.')
M(t, 'basic', 'iv-so', "I haven't got any cash. — ___. We can pay by card.", ['Neither have I', 'So have I', 'Neither I have', 'Nor am I'], '«У меня тоже нет»: neither, have, подлежащее.')
M(t, 'medium', 'iv-so-agree', "You've left the lights on again. — Oh dear, ___! I'll go and turn them off.", ['so I have', 'so have I', 'neither have I', 'so did I'], '«И правда!» — согласие с фактом, поэтому порядок слов прямой.')
M(t, 'medium', 'iv-so', "My parents grew up by the sea, and ___. Perhaps that's why we all love boats.", ['so did I', 'so I did', 'so was I', 'neither did I'], '«И я тоже» о прошлом: so, did, подлежащее.')
W(t, 'medium', 'iv-so', "I've never tried surfing.", "Neither | have | I, | but | I'd | love | to learn.", 'Never — отрицание, поэтому neither, затем have и подлежащее.')
X(t, 'basic', 'iv-so', 'Sam is from Wales, and so does his wife.', 'Sam is from Wales, and so is his wife.', 'Вспомогательный глагол повторяет глагол первой части.')
X(t, 'medium', 'iv-so', "Ben doesn't eat meat, and neither his sister does.", "Ben doesn't eat meat, and neither does his sister.", 'После neither сначала вспомогательный глагол, потом подлежащее.', "Ben doesn't eat meat, and nor does his sister.", "Ben doesn't eat meat, and his sister doesn't either.")
T(t, 'medium', 'iv-so', 'My flatmate works at night, and I work at night too.', 'My flatmate works at night, and so', 'My flatmate works at night, and so do I.', 'Вместо повтора — so, do и подлежащее.')
C(t, 'medium', 'iv-so', "I'm really nervous about tomorrow's exam. — So {{1:I}}! I couldn't sleep last night. — Neither {{2:I}}. And I can't remember any dates. — Neither {{3:I}}. Let's study together!",
  ['am I', 'could I', 'can I'], ['Повторяем am.', 'Повторяем could без not.', 'Повторяем can без not.'], short=True)

# ------------------------------------------------------------------ 4. Here / there
t = 'iv_here'
B(t, 'basic', 'iv-here', 'Look! Here (the bus / to come)!', 'comes the bus', 'После here весь глагол встаёт перед существительным.')
B(t, 'basic', 'iv-here', 'Run! There (our train / to go)!', 'goes our train', 'После there глагол идёт перед существительным.')
B(t, 'basic', 'iv-pronoun', "I've found your glasses. Here (they / to be).", 'they are', 'С местоимением инверсии нет: they перед глаголом.')
B(t, 'basic', 'iv-there', 'There (to be) a lot of people in the park yesterday.', 'were', 'Глагол согласуется с people, которое стоит после него.')
B(t, 'medium', 'iv-here', 'The door opened, and there (my old teacher / to stand)!', 'stood my old teacher', 'После there глагол выходит вперёд, а новое лицо — в конец.', 'was my old teacher standing', 'my old teacher stood')
M(t, 'basic', 'iv-pronoun', "Where's Dad? — Look, ___ now!", ['here he comes', 'here comes he', 'here he is come', 'here does he come'], 'С местоимением порядок прямой: he перед глаголом.')
M(t, 'basic', 'iv-here', 'I can hear a car outside. ___ our pizza!', ['Here comes', 'Here is coming', 'Here come', 'Comes here'], 'После here — Present Simple и глагол перед подлежащим.')
M(t, 'medium', 'iv-here', "Oh no, it's raining again. ___ our picnic!", ['There goes', 'There is going', 'There go', 'Goes there'], 'There goes… — «пропал наш пикник»: Present Simple, единственное число.')
W(t, 'basic', 'iv-pronoun', 'Where are the tickets?', 'Here | they | are, | in | my | bag.', 'Местоимение they стоит перед глаголом.')
W(t, 'medium', 'iv-here', 'Did you hear that noise?', 'Yes, | there | goes | the | phone | again.', 'После there глагол стоит перед существительным.')
X(t, 'basic', 'iv-here', 'Quick, here is coming the teacher!', 'Quick, here comes the teacher!', 'В этой конструкции нужен Present Simple, а не Continuous.', 'Quick, the teacher is coming!')
X(t, 'basic', 'iv-pronoun', 'Your keys? Here are they, on the chair.', 'Your keys? Here they are, on the chair.', 'С местоимением порядок слов прямой.')

# ------------------------------------------------------------------ 5. Never, rarely, seldom, little, nowhere
t = 'iv_never'
B(t, 'medium', 'iv-never', 'I have visited many cities, but never (I / to see) such a busy street.', 'have I seen', 'Never в начале части фразы: have перед подлежащим.', 'did I see')
B(t, 'medium', 'iv-never', 'Rarely (my grandfather / to talk) about the war these days.', 'does my grandfather talk', 'Rarely в начале, Present Simple: нужен does.')
B(t, 'medium', 'iv-never', 'When we were children, seldom (our parents / to take) us to restaurants.', 'did our parents take', 'Seldom впереди, прошлое: did перед подлежащим.', 'would our parents take')
B(t, 'advanced', 'iv-little', 'Little (Nora / to know) that her friends were planning a surprise party.', 'did Nora know', 'Little в начале значит «совсем не»: did перед подлежащим.')
B(t, 'medium', 'iv-nowhere', 'We looked all over the house, but nowhere (we / can / to find) the passport.', 'could we find', 'Nowhere впереди, речь о прошлом: could перед подлежащим.')
B(t, 'advanced', 'iv-never', 'By the end of that summer the locals were exhausted: never before (the town / to see) so many tourists.', 'had the town seen', 'Опыт до момента в прошлом: had перед подлежащим.')
B(t, 'medium', 'iv-never', 'He promised to call every day, but not once (he / to phone) me during the whole trip.', 'did he phone', 'Not once впереди, законченное прошлое: did.')
B(t, 'advanced', 'iv-never', 'Our neighbour is very quiet. Hardly ever (we / to hear) any music from her flat.', 'do we hear', 'Hardly ever в начале, привычка в настоящем: do.', 'have we heard')
B(t, 'advanced', 'iv-little', 'Little (I / to imagine) then that this small shop would change my life.', 'did I imagine', 'Little впереди, then указывает на прошлое: did.')
B(t, 'medium', 'iv-nowhere', 'My aunt has travelled a lot, but nowhere (she / to feel) so much at home as in Scotland.', 'has she felt', 'Nowhere впереди: has перед подлежащим.', 'does she feel', 'did she feel')
M(t, 'medium', 'iv-never', 'Never in my life ___ such a terrible meal!', ['have I eaten', 'I have eaten', 'did I ate', 'ate I'], 'Never in my life впереди: have перед подлежащим.')
M(t, 'medium', 'iv-never', 'Seldom ___ snow in this part of the country.', ['do we get', 'we get', 'get we', 'do get we'], 'Seldom в начале требует вспомогательного do перед подлежащим.')
M(t, 'advanced', 'iv-little', 'Little ___ that the quiet man next to him was a famous actor.', ['did he realise', 'he realised', 'realised he', 'he did realise'], 'Little впереди: did, подлежащее, глагол в начальной форме.')
M(t, 'medium', 'iv-never', "I've worked with many designers, but rarely ___ anyone so creative.", ['have I met', 'I have met', 'met I', 'have met I'], 'Rarely открывает вторую часть: have перед подлежащим.')
W(t, 'medium', 'iv-never', 'Was the hotel really that good?', 'Yes, | never | have | I | slept | in | such | a comfortable | bed.', 'После never — have, затем подлежащее.')
W(t, 'medium', 'iv-never', 'Do you often see him in the gym?', 'No, | rarely | does | he | come | here | on weekdays.', 'После rarely — does, подлежащее и глагол без -s.')
W(t, 'advanced', 'iv-little', 'Did Julia suspect anything?', 'No, | little | did | she | know | what | was | waiting | for her.', 'После little инверсия, а после what порядок прямой.')
X(t, 'medium', 'iv-never', 'Seldom I have heard such a beautiful voice.', 'Seldom have I heard such a beautiful voice.', 'Seldom в начале требует have перед подлежащим.', 'I have seldom heard such a beautiful voice.', "I've seldom heard such a beautiful voice.")
T(t, 'medium', 'iv-never', 'I have never felt so proud of my team.', 'Never', 'Never have I felt so proud of my team.', 'Never впереди: have перед подлежащим.')
T(t, 'medium', 'iv-never', 'She rarely makes mistakes in her reports.', 'Rarely', 'Rarely does she make mistakes in her reports.', 'Rarely впереди: does, а глагол теряет -s.')
T(t, 'advanced', 'iv-little', 'The tourists had no idea that the bridge was closed.', 'Little', 'Little did the tourists know that the bridge was closed.', 'Little did… know — «и не подозревали».', 'Little did the tourists know the bridge was closed.', 'Little did the tourists realise that the bridge was closed.', 'Little did the tourists realise the bridge was closed.', 'Little did the tourists suspect that the bridge was closed.')
C(t, 'advanced', 'iv-never', 'Last winter we rented a cottage in the mountains. Never before {{1:we / to stay}} in such a quiet place. Rarely {{2:a car / to pass}} the house, and not once {{3:we / to hear}} a phone ring. Little {{4:we / to know}} that a week later we would miss that silence.',
  ['had we stayed', 'did a car pass', 'did we hear', 'did we know'], ['Опыт до той зимы: had.', 'Rarely о прошлом: did.', 'Not once о прошлом: did.', 'Little впереди: did.'])

# ------------------------------------------------------------------ 6. Hardly … when, no sooner … than
t = 'iv_hardly'
B(t, 'medium', 'iv-hardly', 'Hardly (we / to sit) down when the phone rang.', 'had we sat', 'Первое из двух событий подряд: had перед подлежащим.')
B(t, 'medium', 'iv-hardly', 'No sooner (Olga / to close) the window than it started to rain.', 'had Olga closed', 'No sooner впереди: had, подлежащее, третья форма.', 'did Olga close')
B(t, 'advanced', 'iv-hardly', 'The picnic was a disaster. Scarcely (we / to unpack) the food when the sky turned black.', 'had we unpacked', 'Scarcely… when: первое событие — с had.')
B(t, 'medium', 'iv-hardly', 'Poor Max! No sooner (he / to buy) a new phone than he dropped it in the sea.', 'had he bought', 'No sooner… than: первое событие — с had.', 'did he buy')
B(t, 'advanced', 'iv-hardly', 'Barely (the plane / to land) when passengers began taking down their bags.', 'had the plane landed', 'Barely… when: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'The baby finally fell asleep, but hardly (Mum / to leave) the room when he woke up again.', 'had Mum left', 'Hardly открывает вторую часть: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'No sooner (the doors / to open) than hundreds of shoppers rushed inside.', 'had the doors opened', 'Двери открылись первыми: had перед подлежащим.', 'did the doors open', 'had the doors been opened', 'were the doors opened')
B(t, 'medium', 'iv-hardly', 'It was a crazy morning: hardly (I / to finish) one task when my boss gave me another.', 'had I finished', 'Hardly… when: первое событие — с had.')
B(t, 'advanced', 'iv-hardly', 'It was a painful match. Scarcely (the game / to begin) when the other team scored twice.', 'had the game begun', 'Scarcely впереди: had, подлежащее, третья форма.')
M(t, 'medium', 'iv-hardly', 'No sooner had we left the house ___ it began to snow.', ['than', 'when', 'that', 'then'], 'No sooner — сравнительная форма, её пара — than.')
M(t, 'medium', 'iv-hardly', 'Hardly had the lesson started ___ the fire alarm went off.', ['when', 'than', 'that', 'then'], 'Пара к hardly — when.')
M(t, 'advanced', 'iv-hardly', 'No sooner ___ the email than she saw the mistake in it.', ['had Laura sent', 'Laura had sent', 'had sent Laura', 'Laura sent'], 'No sooner впереди: had, подлежащее, третья форма.')
M(t, 'advanced', 'iv-hardly', 'The waiter was very quick. Scarcely ___ down our forks when he took the plates away.', ['had we put', 'we had put', 'have we put', 'we put'], 'Scarcely впереди, прошлое: had перед подлежащим.')
W(t, 'medium', 'iv-hardly', 'Why are you so wet?', 'No sooner | had | I | left | home | than | it | started | raining.', 'No sooner, had, подлежащее; вторая часть — после than, порядок прямой.')
X(t, 'medium', 'iv-hardly', 'Hardly had he closed his eyes than his alarm rang.', 'Hardly had he closed his eyes when his alarm rang.', 'Hardly соединяется с when, а than нужен после no sooner.', 'Hardly had he closed his eyes before his alarm rang.', 'No sooner had he closed his eyes than his alarm rang.')
T(t, 'medium', 'iv-hardly', 'As soon as Rita got on the bus, it broke down.', 'No sooner', 'No sooner had Rita got on the bus than it broke down.', 'No sooner, had, подлежащее, а вторая часть — после than.', 'No sooner did Rita get on the bus than it broke down.')
T(t, 'advanced', 'iv-hardly', 'The singer had only just come on stage when the microphone stopped working.', 'Hardly', 'Hardly had the singer come on stage when the microphone stopped working.', 'Only just превращается в hardly, had выходит вперёд.', 'Hardly had the singer come on stage before the microphone stopped working.')
C(t, 'medium', 'iv-hardly', 'Yesterday was not my day. Hardly {{1:I / to wake}} up when I heard water in the kitchen. No sooner {{2:I / to call}} for help than the lights went out. In the end I had to laugh.',
  ['had I woken', ['had I called', 'did I call']], ['Hardly… when: had перед подлежащим.', 'No sooner… than: had перед подлежащим.'])

# ------------------------------------------------------------------ 7. Not only … but also
t = 'iv_not_only'
B(t, 'medium', 'iv-not-only', 'Not only (Sofia / to sing) well, but she also plays the piano.', 'does Sofia sing', 'Not only впереди: does перед подлежащим, вторая часть без инверсии.')
B(t, 'medium', 'iv-not-only', 'Not only (the food / to be) cold, but it was also very expensive.', 'was the food', 'Глагол be сам встаёт перед подлежащим, did не нужен.')
B(t, 'advanced', 'iv-not-only', "The new boss is a nightmare. Not only (he / to forget) people's names, but he also arrives late.", 'does he forget', 'Привычка в настоящем: does перед подлежащим.')
B(t, 'medium', 'iv-not-only', 'What a terrible trip! Not only (we / to miss) the train, but we also lost our bags.', 'did we miss', 'Прошлое: did перед подлежащим.')
B(t, 'advanced', 'iv-not-only', 'Not only (the museum / to repair) its roof since the storm, but it has also opened a new café.', 'has the museum repaired', 'Since the storm: has перед подлежащим.')
M(t, 'medium', 'iv-not-only', 'Not only ___ the race, but he also broke the school record.', ['did Adam win', 'Adam won', 'won Adam', 'did Adam won'], 'Not only впереди: did, подлежащее, начальная форма.')
M(t, 'advanced', 'iv-not-only', 'Not only does the app translate street signs, ___.', ['but it also reads them out', 'but does it also read them out', 'than it also reads them out', 'but also does it read them out'], 'Инверсия нужна только в первой части, после but порядок прямой.')
W(t, 'medium', 'iv-not-only', 'How was your new course?', 'Not only | was | it | useful, | but | it | was also | fun.', 'Инверсия только после not only, вторая часть — прямой порядок.')
W(t, 'advanced', 'iv-not-only', 'Why did you change banks?', 'Not only | did | they | lose | my card, | but | they | also | charged | me for it.', 'После not only — did, а после but порядок прямой.')
X(t, 'medium', 'iv-not-only', 'Not only she speaks Turkish, but she also writes poems in it.', 'Not only does she speak Turkish, but she also writes poems in it.', 'Not only в начале требует does перед подлежащим.', 'She not only speaks Turkish, but she also writes poems in it.', 'She not only speaks Turkish but also writes poems in it.', 'She not only speaks Turkish, but also writes poems in it.')
T(t, 'medium', 'iv-not-only', 'Lucas forgot my birthday, and he also borrowed money from me.', 'Not only', 'Not only did Lucas forget my birthday, but he also borrowed money from me.', 'Not only, did, подлежащее, а после but порядок прямой.', 'Not only did Lucas forget my birthday but he also borrowed money from me.', 'Not only did Lucas forget my birthday, he also borrowed money from me.', 'Not only did Lucas forget my birthday, but he borrowed money from me too.', 'Not only did Lucas forget my birthday, but he borrowed money from me as well.')
T(t, 'advanced', 'iv-not-only', 'The storm damaged the school and closed the main road.', 'Not only', 'Not only did the storm damage the school, but it also closed the main road.', 'Not only, did, подлежащее; во второй части it also closed.', 'Not only did the storm damage the school but it also closed the main road.', 'Not only did the storm damage the school, it also closed the main road.', 'Not only did the storm damage the school, but it closed the main road too.', 'Not only did the storm damage the school, but it closed the main road as well.')

# ------------------------------------------------------------------ 8. Only … / not until …
t = 'iv_only'
B(t, 'medium', 'iv-only', "Only after yesterday's exam (I / to remember) the right answer.", 'did I remember', 'Only after впереди: did перед подлежащим.')
B(t, 'medium', 'iv-not-until', 'The party next door was awful. Not until midnight (the music / to stop).', 'did the music stop', 'Not until впереди: did перед подлежащим.')
B(t, 'medium', 'iv-only', 'Only when she took off her hat (we / to recognise) her.', 'did we recognise', 'Инверсия — в главной части, после придаточного с only when.')
B(t, 'advanced', 'iv-not-until', 'Not until you lose something (you / to understand) how much it meant.', 'do you understand', 'Общая истина: do в главной части.', 'will you understand')
B(t, 'medium', 'iv-only', 'We waited until the other guests left. Only then (Peter / to tell) us the whole story.', 'did Peter tell', 'Only then впереди: did перед подлежащим.')
B(t, 'advanced', 'iv-only', 'Only by working together (we / can / to solve) this problem.', 'can we solve', 'Only by впереди: модальный глагол перед подлежащим.', 'could we solve')
B(t, 'advanced', 'iv-only', 'Only if the doctor agrees (you / can / to go) home tomorrow.', 'can you go', 'Инверсия в главной части: can перед подлежащим.')
B(t, 'advanced', 'iv-not-until', 'Not until I reached the airport (I / to realise) that my passport was still at home.', 'did I realise', 'Переворачивается главная часть, а не придаточная.')
B(t, 'medium', 'iv-only', 'The shop looked closed. Only later (we / to find) out that there was another door.', 'did we find', 'Only later впереди: did перед подлежащим.')
B(t, 'medium', 'iv-only', 'Only once in my life (I / to be) really afraid of the dark.', 'have I been', 'Опыт за всю жизнь: have перед подлежащим.', 'was I')
M(t, 'medium', 'iv-not-until', 'Not until the rain stopped ___ outside.', ['did the children go', 'the children went', 'went the children', 'did the children went'], 'Инверсия в главной части: did и начальная форма.')
M(t, 'advanced', 'iv-only', 'Only when ___ the letter twice did she understand it.', ['she had read', 'had she read', 'did she read', 'has she read'], 'В самом придаточном порядок прямой, инверсия стоит в главной части.')
M(t, 'medium', 'iv-only', 'Only in this shop ___ such good bread.', ['can you buy', 'you can buy', 'buy you', 'can buy you'], 'Only и место впереди: can перед подлежащим.')
M(t, 'advanced', 'iv-cleft', 'It was only after dinner that ___ us the news.', ['he told', 'did he tell', 'told he', 'had he told'], 'В обороте It was only after… that порядок прямой.')
W(t, 'medium', 'iv-only', 'When did you find the ring?', 'Only | after | a week | did | I | notice | it | under | the sofa.', 'Only after a week впереди: did перед подлежащим.')
W(t, 'advanced', 'iv-not-until', 'Did the team celebrate right away?', 'No, | not until | the judge | spoke | did | they | believe | they | had won.', 'После придаточного — did, подлежащее, глагол.')
X(t, 'medium', 'iv-only', 'Only when I got home I saw your message.', 'Only when I got home did I see your message.', 'Only when впереди требует did в главной части.', 'I only saw your message when I got home.', 'I saw your message only when I got home.')
T(t, 'medium', 'iv-not-until', "I didn't start cooking until I was thirty.", 'Not until I was thirty', 'Not until I was thirty did I start cooking.', 'Not переходит к until, в главной части did.')
T(t, 'advanced', 'iv-only', 'We understood the joke only after Karim explained it.', 'Only after', 'Only after Karim explained it did we understand the joke.', 'Придаточное без изменений, в главной части did.', 'Only after Karim had explained it did we understand the joke.', 'Only after Karim explained the joke did we understand it.', 'Only after Karim had explained the joke did we understand it.')
T(t, 'advanced', 'iv-only', 'You can see the whole city only from the top of this tower.', 'Only from', 'Only from the top of this tower can you see the whole city.', 'Only и место впереди: can перед подлежащим.')
C(t, 'medium', 'iv-only', "My first day at work was strange. Only after lunch {{1:somebody / to show}} me my desk. Not until four o'clock {{2:my computer / to start}} working. And only when I was leaving {{3:the boss / to say}} hello.",
  ['did somebody show', 'did my computer start', 'did the boss say'], ['Only after впереди: did.', 'Not until впереди: did.', 'Инверсия в главной части: did.'])
C(t, 'advanced', 'iv-only', 'Only by chance {{1:we / to find}} the little beach that summer. Nowhere {{2:we / to see}} such clear water before. Not until sunset {{3:we / to think}} of going back, and only then {{4:we / to notice}} that the path had disappeared.',
  ['did we find', 'had we seen', 'did we think', 'did we notice'], ['Only by chance впереди: did.', 'Опыт до того лета: had.', 'Not until впереди: did.', 'Only then впереди: did.'])

# ------------------------------------------------------------------ 9. Under no circumstances, at no time…
t = 'iv_no'
B(t, 'medium', 'iv-no', 'Under no circumstances (you / should / to open) this door.', 'should you open', 'Отрицательное выражение впереди: should перед подлежащим.')
B(t, 'advanced', 'iv-no', 'The report is clear: at no time during the flight (the pilot / to lose) control.', 'did the pilot lose', 'At no time впереди, прошлое: did.', 'had the pilot lost')
B(t, 'advanced', 'iv-no', 'On no account (visitors / must / to feed) the animals.', 'must visitors feed', 'On no account впереди: must перед подлежащим, без not.')
B(t, 'advanced', 'iv-no', 'In no way (this mistake / to change) our plans for next year.', 'does this mistake change', 'In no way впереди: вспомогательный глагол перед подлежащим.', 'will this mistake change', 'has this mistake changed', 'did this mistake change', 'is this mistake going to change')
B(t, 'medium', 'iv-not-a', 'Not a single word (she / to say) during the long drive home yesterday.', 'did she say', 'Дополнение с not вынесено вперёд: did перед подлежащим.')
B(t, 'medium', 'iv-no-longer', 'No longer (people / to write) long letters to each other.', 'do people write', 'No longer «больше не» впереди: do перед подлежащим.')
M(t, 'medium', 'iv-no', 'Under no circumstances ___ your password to anyone.', ['should you give', 'you should give', 'you give', 'should give you'], 'Отрицательное выражение впереди: should, затем подлежащее.')
M(t, 'advanced', 'iv-no', 'By no means ___ the only problem with this plan.', ['is the price', 'the price is', 'does the price', 'is being the price'], 'By no means впереди: be перед подлежащим.')
M(t, 'advanced', 'iv-no', 'At no point ___ that the tickets were free.', ['did anyone say', 'anyone said', 'nobody said', 'did nobody say'], 'At no point уже отрицательное: did anyone, без второго отрицания.')
W(t, 'medium', 'iv-no', 'Can I leave my bike here?', 'No, | on no account | must | you | block | this | door.', 'On no account, must, подлежащее.')
W(t, 'advanced', 'iv-no', 'Did the actress admit it?', 'No, | at no time | did | she | agree | that | it | was | her fault.', 'At no time, did, подлежащее; после that порядок прямой.')
X(t, 'medium', 'iv-no', 'In no way I am angry with you.', 'In no way am I angry with you.', 'In no way в начале требует am перед подлежащим.', 'I am in no way angry with you.', "I'm in no way angry with you.")
T(t, 'medium', 'iv-no', 'You must not touch these wires.', 'Under no circumstances', 'Under no circumstances must you touch these wires.', 'Not уходит в выражение, must встаёт перед подлежащим.', 'Under no circumstances should you touch these wires.', 'Under no circumstances may you touch these wires.', 'Under no circumstances can you touch these wires.', 'Under no circumstances are you to touch these wires.')
T(t, 'advanced', 'iv-no', 'The company never promised a refund.', 'At no time', 'At no time did the company promise a refund.', 'Never превращается в at no time, did перед подлежащим.')

# ------------------------------------------------------------------ 10. So … that, such … that
t = 'iv_so_such'
B(t, 'advanced', 'iv-so-such', 'So loud (the music / to be) that we had to shout.', 'was the music', 'So с прилагательным впереди: was перед подлежащим.')
B(t, 'advanced', 'iv-so-such', 'Such (the demand for tickets / to be) that the website stopped working.', 'was the demand for tickets', 'Such впереди: was перед подлежащим.')
B(t, 'advanced', 'iv-so-such', 'So quickly (the fire / to spread) that nobody could save the furniture.', 'did the fire spread', 'So с наречием впереди: нужен did.')
B(t, 'advanced', 'iv-so-such', 'So tired (the children / to be) after the trip that they fell asleep in their coats.', 'were the children', 'Were согласуется с the children и стоит перед ним.')
M(t, 'advanced', 'iv-so-such', '___ was the wind that several trees fell across the road.', ['So strong', 'Such strong', 'So strongly', 'Too strong'], 'Перед be с прилагательным нужно so.')
M(t, 'medium', 'iv-so-such', '___ was her surprise that she dropped the phone.', ['Such', 'So', 'Very', 'That'], 'Без прилагательного перед be ставится such.')
M(t, 'advanced', 'iv-so-such', 'So badly ___ that he had to leave the stage.', ['did he sing', 'he sang', 'sang he', 'was he sing'], 'So с наречием впереди: did, подлежащее, начальная форма.')
M(t, 'medium', 'iv-so-such', 'So beautiful ___ that we stayed for a second week.', ['was the island', 'the island was', 'did the island', 'were the island'], 'So с прилагательным впереди: be перед подлежащим.')
W(t, 'advanced', 'iv-so-such', 'Was the exam difficult?', 'So hard | was | it | that | half | the class | failed.', 'So hard, was, подлежащее, затем that.')
X(t, 'advanced', 'iv-so-such', 'So popular the book was that it sold out in two days.', 'So popular was the book that it sold out in two days.', 'So с прилагательным впереди: was перед подлежащим.', 'The book was so popular that it sold out in two days.')
T(t, 'medium', 'iv-so-such', 'The soup was so salty that nobody could eat it.', 'So salty', 'So salty was the soup that nobody could eat it.', 'Вперёд выходит so salty, за ним was и подлежащее.')
T(t, 'advanced', 'iv-so-such', 'Her joy was so great that she started to dance.', 'Such', 'Such was her joy that she started to dance.', 'Such заменяет so great, дальше was и подлежащее.')

# ------------------------------------------------------------------ 11. Условия без if
t = 'iv_cond'
B(t, 'advanced', 'iv-cond', 'I would have brought an umbrella (I / to check) the weather forecast.', 'had I checked', 'Условие о прошлом без if: had перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'Should (the lift / to stop), press the red button and wait.', 'the lift stop', 'После should и подлежащего глагол в начальной форме, без -s.')
B(t, 'advanced', 'iv-cond', 'We would eat in the garden tonight (the weather / to be) warmer.', 'were the weather', 'Нереальное сейчас без if: were перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'We could have saved the old tree (somebody / to call) us in time.', 'had somebody called', 'Нереальное прошлое без if: had перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'The guests would have got lost (we / not / to send) them a map.', 'had we not sent', 'Отрицание: not стоит после подлежащего, сокращать нельзя.')
B(t, 'medium', 'iv-cond', 'Our staff will be happy to help should (you / to need) anything during your stay.', 'you need', 'После should — подлежащее и начальная форма глагола.')
M(t, 'medium', 'iv-cond', '___ you change your mind, just give us a call.', ['Should', 'Would', 'Had', 'Were'], 'Возможное условие без if: should и начальная форма.')
M(t, 'advanced', 'iv-cond', '___ known about the strike, we would have taken the car.', ['Had we', 'If we', 'We had', 'Were we'], 'Условие о прошлом без if начинается с had.')
M(t, 'advanced', 'iv-cond', 'Were the company ___ its prices, many customers would leave.', ['to raise', 'raise', 'raised', 'raising'], 'Were, подлежащее, инфинитив с to.')
W(t, 'medium', 'iv-cond', 'What if the work takes longer?', 'Should | you | need | more | time, | please | let | me | know.', 'Should впереди заменяет if.')
X(t, 'advanced', 'iv-cond', "Hadn't you reminded me, I would have missed the dentist.", 'Had you not reminded me, I would have missed the dentist.', 'В условии без if отрицание не сокращается: not после подлежащего.', "If you hadn't reminded me, I would have missed the dentist.", 'If you had not reminded me, I would have missed the dentist.', "Had you not reminded me, I'd have missed the dentist.", "If you hadn't reminded me, I'd have missed the dentist.")
T(t, 'medium', 'iv-cond', 'If you see Martin, ask him to phone me.', 'Should', 'Should you see Martin, ask him to phone me.', 'Should заменяет if, глагол в начальной форме.')
T(t, 'advanced', 'iv-cond', 'If I were in charge, I would change the whole menu.', 'Were', 'Were I in charge, I would change the whole menu.', 'If уходит, were встаёт перед подлежащим.', "Were I in charge, I'd change the whole menu.")
C(t, 'advanced', 'iv-cond', 'Dear guests, breakfast is served until ten. Should {{1:you / to wish}} to eat earlier, please tell us the night before. Should {{2:the heating / to stop}} working, call reception at once. Last winter we would have repaired it sooner {{3:anyone / to report}} the problem.',
  ['you wish', 'the heating stop', 'had anyone reported'], ['После should начальная форма.', 'После should глагол без -s.', 'Условие о прошлом без if: had.'])

# ------------------------------------------------------------------ 12. Место и направление
t = 'iv_place'
B(t, 'medium', 'iv-place', 'On the kitchen table (to be) two letters and a small box.', 'were', 'Глагол согласуется с two letters, которые стоят после него.', 'are')
B(t, 'medium', 'iv-place', 'Behind the house (to be) a large garden, but now there is a car park.', 'was', 'Место впереди, подлежащее a large garden — после глагола.')
B(t, 'advanced', 'iv-place', 'Suddenly the door opened and in (he / to walk), wet from head to foot.', 'he walked', 'С местоимением инверсии нет: he перед глаголом.')
B(t, 'advanced', 'iv-place', 'Next to the window (to hang) three portraits of the same woman.', 'hung', 'Глагол положения стоит перед подлежащим, did не нужен.', 'hang', 'were hanging', 'are hanging')
M(t, 'medium', 'iv-place', 'Round the corner ___, and the crowd began to cheer.', ['came the first runners', 'did the first runners come', 'the first runners come', 'were the first runners come'], 'Направление впереди: весь глагол перед подлежащим, без did.')
M(t, 'medium', 'iv-place', 'The cat heard a noise, and off ___.', ['it ran', 'ran it', 'did it run', 'it run'], 'С местоимением порядок слов прямой.')
M(t, 'medium', 'iv-participle', 'Attached ___ the photos you asked for.', ['are', 'is', 'have', 'there'], 'Подлежащее — the photos, поэтому глагол во множественном числе.')
W(t, 'medium', 'iv-place', 'What did you see from the bridge?', 'Below | us | lay | a quiet | green | valley.', 'Место впереди, глагол перед подлежащим.')
W(t, 'advanced', 'iv-place', 'What made the room special?', 'On | the wall | hung | a | huge | map | of | the world.', 'Место впереди, hung перед подлежащим, без did.')
X(t, 'medium', 'iv-place', 'In the middle of the square stand a tall statue.', 'In the middle of the square stands a tall statue.', 'Глагол согласуется с a tall statue — единственное число.', 'In the middle of the square stood a tall statue.', 'In the middle of the square is a tall statue.', 'In the middle of the square there stands a tall statue.', 'In the middle of the square there is a tall statue.', 'In the middle of the square there stood a tall statue.')

# ------------------------------------------------------------------ 13. As, than, said, may, восклицания
t = 'iv_other'
B(t, 'medium', 'iv-may', 'Happy birthday, Lily! May (all your dreams / to come) true!', 'all your dreams come', 'Пожелание: may, подлежащее, начальная форма.')
B(t, 'advanced', 'iv-compare', 'Emma was angry about the decision, as (the whole team).', 'was the whole team', 'As «как и»: повторяем be перед длинным подлежащим.', 'were the whole team', 'the whole team was', 'the whole team were', short=True)
M(t, 'advanced', 'iv-compare', 'My mother was a nurse, as ___.', ['was her mother', 'did her mother', 'had her mother', 'does her mother'], 'As повторяет глагол первой части: was.')
M(t, 'advanced', 'iv-compare', 'Trains in this city carry more people than ___.', ['do buses', 'does buses', 'are buses', 'have buses'], 'Do заменяет carry и согласуется с buses.')
M(t, 'medium', 'iv-said', '“Don\'t touch that!” ___.', ['shouted the guide', 'shouted he', 'did the guide shout', 'did shout the guide'], 'После прямой речи глагол может стоять перед существительным, без did.')
M(t, 'medium', 'iv-may', '___ you both be very happy together!', ['May', 'Can', 'Should', 'Would'], 'Торжественное пожелание начинается с may.')
W(t, 'medium', 'iv-excl', "It's minus ten today.", "Wow, | isn't | it | cold | out | there!", 'Восклицание в форме отрицательного вопроса.')
X(t, 'advanced', 'iv-compare', 'He has read more books than have I.', 'He has read more books than I have.', 'С местоимением после than порядок слов прямой.', 'He has read more books than me.', 'He has read more books than I.')


# ================================================================== Пакет 2 (17.12.2026): ещё 200 заданий
t = 'iv_questions'
B(t, 'basic', 'iv-questions', 'How often (your parents / to cook) at weekends?', 'do your parents cook', 'Привычка: do перед подлежащим.')
B(t, 'basic', 'iv-questions', 'When (Sara / to get) back from Italy? Was it on Monday?', 'did Sara get', 'Прошлое: did перед подлежащим.')
B(t, 'basic', 'iv-questions', 'What (the children / to do) at the moment? It is very quiet.', 'are the children doing', 'Действие сейчас: are перед подлежащим.')
B(t, 'basic', 'iv-questions', '(you / to lock) the door when you left this morning?', 'Did you lock', 'Общий вопрос о прошлом начинается с did.')
B(t, 'medium', 'iv-subject-q', 'How many people (to live) in this village now?', 'live', 'How many people — подлежащее, вспомогательный глагол не нужен.', 'are living')
B(t, 'medium', 'iv-subject-q', 'What (to make) that strange noise last night?', 'made', 'What — подлежащее, порядок слов прямой.', 'was making')
B(t, 'medium', 'iv-questions', 'Who (you / to talk) to when I saw you yesterday?', 'were you talking', 'Who — дополнение, процесс в прошлом: were перед подлежащим.')
B(t, 'medium', 'iv-questions', 'How much (this old bike / to cost) when it was new?', 'did this old bike cost', 'Прошлое: did, подлежащее, начальная форма.')
M(t, 'basic', 'iv-questions', '___ your sister like hot weather?', ['Does', 'Is', 'Do', 'Has'], 'Глагол like требует does для your sister.')
M(t, 'medium', 'iv-subject-q', 'Which team ___ the final last night? I fell asleep.', ['won', 'did win', 'did it win', 'was won'], 'Which team — подлежащее, did не нужен.')
M(t, 'basic', 'iv-questions', 'Where ___ when the lights went out?', ['were you', 'you were', 'did you', 'was you'], 'В вопросе be стоит перед подлежащим.')
W(t, 'basic', 'iv-questions', "I've got a new job.", 'When | do | you | start | working | there?', 'Вопросительное слово, do, подлежащее, глагол.')
W(t, 'medium', 'iv-questions', 'Our neighbours are moving out.', 'Where | are | they | going | to live | after that?', 'После where идёт are, затем подлежащее.')
W(t, 'medium', 'iv-questions', 'This soup tastes strange.', 'How | much | salt | did | you | put | in | it?', 'How much salt — дополнение, поэтому нужен did.')
X(t, 'medium', 'iv-neg-q', "Why you didn't tell me about the meeting?", "Why didn't you tell me about the meeting?", 'В вопросе didn’t встаёт перед подлежащим.', 'Why did you not tell me about the meeting?')
C(t, 'basic', 'iv-questions', 'What {{1:you / to look}} for? — My phone. — Where {{2:you / to use}} it last? — In the kitchen, this morning.',
  ['are you looking', 'did you use'], ['Сейчас: are перед подлежащим.', 'Прошлое: did перед подлежащим.'])

t = 'iv_none'
B(t, 'basic', 'iv-embedded', "I can't remember what (her name / to be).", 'her name is', 'Вопрос внутри фразы: глагол после подлежащего.', 'her name was')
B(t, 'basic', 'iv-embedded', 'Can you tell me when (the next bus / to come)?', 'the next bus comes', 'Вопрос внутри фразы: порядок прямой, без does.', 'the next bus is coming', 'the next bus will come')
B(t, 'basic', 'iv-embedded', 'Ask Ben where (he / to put) the keys yesterday.', 'he put', 'После ask… where порядок прямой, без did.')
B(t, 'medium', 'iv-embedded', 'I have no idea why (Olga / to leave) so early last night.', 'Olga left', 'После no idea why порядок прямой.')
B(t, 'medium', 'iv-false', 'Not only Dan but also his brothers (to play) in the school band these days.', 'play', 'Not only стоит при подлежащем, инверсии нет.', 'are playing')
B(t, 'medium', 'iv-false', 'Only two people (to pass) the driving test last week.', 'passed', 'Only two people — подлежащее, порядок прямой.')
B(t, 'advanced', 'iv-cleft', 'It was only when I paid that (the waiter / to smile) for the first time.', 'the waiter smiled', 'В обороте It was only when… that порядок прямой.')
B(t, 'advanced', 'iv-false', 'No doubt (our team / to win) the next match; they have trained all year.', 'our team will win', 'No doubt значит «наверняка», отрицания нет: порядок прямой.', 'our team are going to win', 'our team is going to win')
M(t, 'basic', 'iv-embedded', 'Can you remember ___ in London?', ['where Kate lives', 'where does Kate live', 'where lives Kate', 'where is Kate live'], 'Вопрос внутри вопроса: порядок прямой.')
M(t, 'basic', 'iv-embedded', 'I wonder ___ today.', ['why she is so quiet', 'why is she so quiet', 'why so quiet is she', 'why does she so quiet'], 'После I wonder why — подлежащее, затем глагол.')
M(t, 'medium', 'iv-false', 'Hardly any of the shops ___ open on that street last Sunday.', ['were', 'did', 'were they', 'they were'], 'Hardly any of the shops — подлежащее, сразу после него глагол.')
M(t, 'advanced', 'iv-false', 'No wonder ___ tired: you have been up since five.', ['you are', 'are you', 'do you', 'you be'], 'No wonder — «неудивительно, что»: порядок прямой.')
W(t, 'medium', 'iv-embedded', 'Which sandwich is mine?', "I'm | afraid | I | can't | remember | which | one | it | is.", 'После remember which one глагол стоит в конце.')
W(t, 'medium', 'iv-embedded', 'What did the doctor want to know?', 'He | asked | how | long | I | had | been | ill.', 'Косвенный вопрос: подлежащее перед had.')
W(t, 'medium', 'iv-embedded', 'Why is Mia upset?', 'Nobody | knows | what | the problem | is.', 'После knows what глагол стоит в конце.')
X(t, 'basic', 'iv-embedded', 'Can you show me where is the light switch?', 'Can you show me where the light switch is?', 'Внутри фразы глагол идёт после подлежащего.')
X(t, 'medium', 'iv-embedded', 'I asked Leo what did he want for his birthday.', 'I asked Leo what he wanted for his birthday.', 'В косвенном вопросе did уходит.', 'I asked Leo what he wants for his birthday.')
X(t, 'advanced', 'iv-cleft', 'It was not until Monday that did she call me back.', 'It was not until Monday that she called me back.', 'После It was not until… that порядок прямой.', 'Not until Monday did she call me back.', "She didn't call me back until Monday.")
T(t, 'medium', 'iv-embedded', 'How much do these shoes cost?', 'Could you tell me', 'Could you tell me how much these shoes cost?', 'Вопрос внутри фразы: do уходит.')
C(t, 'medium', 'iv-embedded', "Excuse me, do you know where {{1:the post office / to be}}? — I'm sorry, I have no idea. I can't even tell you what street {{2:this / to be}}. Ask that man: he knows where everything {{3:to be}}.",
  ['the post office is', 'this is', 'is'], ['Внутри вопроса порядок прямой.', 'После what street порядок прямой.', 'Глагол стоит после everything.'])

t = 'iv_so'
B(t, 'basic', 'iv-so', 'Kim was late this morning, and so (her boss).', 'was her boss', 'Повторяем was перед подлежащим.', short=True)
B(t, 'basic', 'iv-so', "I've never been to Paris. — Neither (my wife).", 'has my wife', 'Повторяем have и согласуем с my wife.', short=True)
B(t, 'basic', 'iv-so', "Dogs can't eat chocolate, and neither (cats).", 'can cats', 'Neither уже отрицательное: can без not.', short=True)
B(t, 'basic', 'iv-so', 'Leo will be there tonight, and so (we).', 'will we', 'Повторяем will перед подлежащим.', short=True)
B(t, 'medium', 'iv-so', 'The soup tasted awful, and so (the fish).', 'did the fish', 'Tasted — прошедшее время, поэтому did.', short=True)
B(t, 'medium', 'iv-so', "I haven't paid yet. — Nor (anyone else).", 'has anyone else', 'Повторяем have и согласуем с anyone else.', short=True)
B(t, 'advanced', 'iv-so', 'Our team had never won the cup, nor (it / to reach) the final before that year.', 'had it reached', 'Nor добавляет второе отрицание: had перед подлежащим.', 'did it reach')
M(t, 'basic', 'iv-so', "My phone doesn't work here. — ___.", ['Neither does mine', 'Neither mine does', 'So does mine', 'Neither is mine'], '«Мой тоже не»: neither, does, подлежащее.')
M(t, 'basic', 'iv-so', 'We live near the park. — Really? ___!', ['So do we', 'So we do', 'So are we', 'Neither do we'], '«Мы тоже»: so, do, подлежащее.')
M(t, 'medium', 'iv-so-agree', "There's a hole in your shirt. — ___! I didn't notice.", ['So there is', 'So is there', 'So does it', 'Neither is there'], '«И правда!» — согласие с фактом, порядок прямой.')
W(t, 'medium', 'iv-so', "I can't stand this noise.", "Neither | can | I, | so | let's | go | somewhere else.", 'Neither, затем can и подлежащее.')
X(t, 'medium', 'iv-so', "Ruth hasn't seen the film, and so hasn't Paul.", "Ruth hasn't seen the film, and neither has Paul.", 'После отрицания нужно neither, а глагол — без not.', "Ruth hasn't seen the film, and nor has Paul.", "Ruth hasn't seen the film, nor has Paul.", "Ruth hasn't seen the film, and Paul hasn't either.")
T(t, 'basic', 'iv-so', 'Lisa speaks Spanish. Her husband speaks Spanish too.', 'Lisa speaks Spanish, and so', 'Lisa speaks Spanish, and so does her husband.', 'Вместо повтора — so, does и подлежащее.')
C(t, 'medium', 'iv-so', 'I grew up in a small town. — So {{1:I}}! My parents didn\'t have a car. — Neither {{2:mine}}. We went everywhere by bike. — So {{3:we}}. It sounds like we had the same childhood!',
  ['did I', 'did mine', 'did we'], ['Grew — прошлое: did.', 'Neither и did без not.', 'Went — прошлое: did.'], short=True)

t = 'iv_here'
B(t, 'basic', 'iv-here', 'Be quiet, everyone. Here (the teacher / to come).', 'comes the teacher', 'После here глагол стоит перед существительным.')
B(t, 'basic', 'iv-pronoun', 'Where is my pen? — Here (it / to be), under your book.', 'it is', 'С местоимением порядок прямой.')
B(t, 'basic', 'iv-there', "There (to be) some milk in the fridge, so don't buy any.", 'is', 'Milk — неисчисляемое, глагол в единственном числе.')
B(t, 'basic', 'iv-here', 'There (the bell / to go)! Lunch is over.', 'goes the bell', 'После there глагол стоит перед существительным.')
B(t, 'medium', 'iv-there', 'Once upon a time there (to live) an old king with three sons.', 'lived', 'Сказочный зачин: there, глагол, подлежащее.')
B(t, 'medium', 'iv-pronoun', 'Look at the road! There (they / to go), much too fast as usual.', 'they go', 'С местоимением порядок прямой.')
M(t, 'basic', 'iv-here', 'Good morning, class. Here ___ your new books.', ['are', 'is', 'be', 'do'], 'Глагол согласуется с your new books.')
M(t, 'basic', 'iv-pronoun', 'Quick, turn off the light! Here ___!', ['she comes', 'comes she', 'is she coming', 'does she come'], 'С местоимением порядок прямой.')
M(t, 'medium', 'iv-there', 'There ___ to be a problem with the heating.', ['seems', 'seem', 'seeming', 'are seeming'], 'Глагол согласуется с a problem, которое стоит дальше.')
W(t, 'basic', 'iv-pronoun', 'Can I see the menu, please?', 'Of course, | here | you | are, | sir.', 'Here you are: местоимение перед глаголом.')
X(t, 'basic', 'iv-there', 'There is two cats on the roof.', 'There are two cats on the roof.', 'Глагол согласуется с two cats.')
C(t, 'medium', 'iv-here', "Are we late? — No, look, here {{1:the train / to come}}! Where are our tickets? — Here {{2:they / to be}}. — And where is Dad? — There {{3:he / to go}}! He's running to the wrong platform.",
  ['comes the train', 'they are', 'he goes'], ['Существительное — после глагола.', 'Местоимение — перед глаголом.', 'Местоимение — перед глаголом.'])

t = 'iv_never'
B(t, 'basic', 'iv-never', 'What a day! Never (I / to be) so happy.', 'have I been', 'Never впереди: have перед подлежащим.')
B(t, 'basic', 'iv-never', 'Anna loves vegetables. Rarely (she / to eat) meat.', 'does she eat', 'Rarely впереди, привычка: does.')
B(t, 'medium', 'iv-never', "In ten years of marriage, not once (they / to forget) each other's birthday.", 'have they forgotten', 'Not once впереди: have перед подлежащим.', 'did they forget', 'had they forgotten')
B(t, 'medium', 'iv-never', 'The old man lives alone, and seldom (anyone / to visit) him.', 'does anyone visit', 'Seldom открывает вторую часть: does перед подлежащим.')
B(t, 'medium', 'iv-no-longer', 'Never again (I / to lend) him money! He still has my last fifty pounds.', 'will I lend', 'Never again о будущем: will перед подлежащим.', 'am I going to lend')
B(t, 'advanced', 'iv-little', 'Little (the guests / to suspect) that the cook had never made this dish before.', 'did the guests suspect', 'Little впереди: did перед подлежащим.')
B(t, 'medium', 'iv-nowhere', 'I looked in every shop in town, but nowhere (I / can / to buy) a birthday card.', 'could I buy', 'Nowhere впереди, прошлое: could перед подлежащим.')
B(t, 'advanced', 'iv-never', 'Never before (a woman / to lead) this company until Mrs Hill took over last May.', 'had a woman led', 'Опыт до момента в прошлом: had перед подлежащим.')
B(t, 'advanced', 'iv-never', 'Rarely (the two brothers / to agree) on anything when they were young.', 'did the two brothers agree', 'Rarely впереди, прошлое: did.')
M(t, 'basic', 'iv-never', "I don't know that man. Never ___ him before.", ['have I seen', 'I have seen', 'did I saw', 'saw I'], 'Never впереди: have перед подлежащим.')
M(t, 'medium', 'iv-never', 'Rarely ___ before midnight last year because she had two jobs.', ['did she get home', 'she got home', 'got she home', 'did she got home'], 'Rarely впереди: did и начальная форма.')
M(t, 'advanced', 'iv-nowhere', 'Nowhere in the letter ___ his real name.', ['did he mention', 'he mentioned', 'mentioned he', 'he did mention'], 'Nowhere впереди: did перед подлежащим.')
W(t, 'medium', 'iv-never', 'Is your new boss strict?', 'No, | never | has | he | shouted | at | any | of us.', 'Never, затем has и подлежащее.')
W(t, 'advanced', 'iv-little', 'Were you worried about the race?', 'No, | little | did | I | realise | how | hard | it | would | be.', 'После little — did, а после how hard порядок прямой.')
X(t, 'basic', 'iv-never', 'Never I have been so cold!', 'Never have I been so cold!', 'Never впереди требует have перед подлежащим.', 'I have never been so cold!', "I've never been so cold!")
T(t, 'medium', 'iv-never', 'Our bus is hardly ever on time.', 'Hardly ever', 'Hardly ever is our bus on time.', 'Hardly ever впереди: is перед подлежащим.')
T(t, 'advanced', 'iv-nowhere', "I haven't met such kind people anywhere else.", 'Nowhere else', 'Nowhere else have I met such kind people.', 'Not… anywhere превращается в nowhere, have перед подлежащим.')
C(t, 'medium', 'iv-never', 'Grandma has lived here all her life. Never {{1:she / to think}} of moving. Rarely {{2:she / to lock}} the door, and seldom {{3:a day / to go}} by without a visit.',
  ['has she thought', 'does she lock', 'does a day go'], ['Опыт за всю жизнь: has.', 'Привычка: does.', 'Привычка: does.'])

t = 'iv_hardly'
B(t, 'medium', 'iv-hardly', 'Hardly (Tim / to open) his book when his friends knocked at the door.', 'had Tim opened', 'Hardly… when: had перед подлежащим.')
B(t, 'medium', 'iv-hardly', 'No sooner (we / to get) into the sea than it began to rain.', 'had we got', 'No sooner… than: had перед подлежащим.', 'did we get')
B(t, 'medium', 'iv-hardly', 'Barely (I / to say) hello when she started telling me her news.', 'had I said', 'Barely… when: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'Scarcely (the paint / to dry) when the dog ran across the floor.', 'had the paint dried', 'Scarcely… when: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'It was bad luck. No sooner (they / to repair) the roof than another storm damaged it.', 'had they repaired', 'Первое событие — с had, перед подлежащим.', 'did they repair')
B(t, 'advanced', 'iv-hardly', 'Hardly (the new café / to open) its doors when a long queue formed outside.', 'had the new café opened', 'Hardly… when: had перед подлежащим.')
B(t, 'medium', 'iv-hardly', 'No sooner (Eva / to leave) the shop than she remembered the milk.', 'had Eva left', 'No sooner впереди: had, подлежащее, третья форма.', 'did Eva leave')
B(t, 'advanced', 'iv-hardly', 'The speech was very short. Barely (the mayor / to start) when he sat down again.', 'had the mayor started', 'Barely впереди: had перед подлежащим.')
M(t, 'medium', 'iv-hardly', 'Scarcely had I turned off the light ___ I heard a strange noise.', ['when', 'than', 'then', 'that'], 'Пара к scarcely — when.')
M(t, 'medium', 'iv-hardly', 'No sooner had the film begun than ___ asleep.', ['Dad fell', 'did Dad fall', 'fell Dad', 'had Dad fallen'], 'Во второй части, после than, порядок прямой.')
W(t, 'advanced', 'iv-hardly', 'Did you enjoy your day off?', 'No, | hardly | had | I | sat | down | when | my boss | called.', 'Hardly, had, подлежащее, а вторая часть — после when.')
X(t, 'medium', 'iv-hardly', 'No sooner we had arrived than the party ended.', 'No sooner had we arrived than the party ended.', 'No sooner впереди требует had перед подлежащим.', 'No sooner did we arrive than the party ended.')
T(t, 'medium', 'iv-hardly', 'As soon as Jack finished his homework, he turned on the TV.', 'No sooner', 'No sooner had Jack finished his homework than he turned on the TV.', 'No sooner, had, подлежащее, вторая часть — после than.', 'No sooner did Jack finish his homework than he turned on the TV.')
C(t, 'advanced', 'iv-hardly', 'What a flight! Hardly {{1:we / to take}} off when the captain reported a problem. No sooner {{2:he / to explain}} it than everybody started talking at once. Luckily, scarcely {{3:an hour / to pass}} when we landed safely.',
  ['had we taken', ['had he explained', 'did he explain'], 'had an hour passed'], ['Первое событие: had перед подлежащим.', 'Снова первое событие: had.', 'Scarcely впереди: had.'])

t = 'iv_not_only'
B(t, 'basic', 'iv-not-only', 'Not only (he / to be) late, but he also forgot the tickets.', 'was he', 'Глагол be сам встаёт перед подлежащим.')
B(t, 'medium', 'iv-not-only', 'Buy the cheaper phone. Not only (it / to take) great photos, but it also has a strong battery.', 'does it take', 'Настоящее время: does перед подлежащим.')
B(t, 'medium', 'iv-not-only', 'My parents were wonderful. Not only (they / to pack) our boxes, but they also painted the kitchen.', 'did they pack', 'Прошлое: did перед подлежащим.')
B(t, 'medium', 'iv-not-only', 'It is a lovely lake. Not only (you / can / to swim) here, but you can also rent a boat.', 'can you swim', 'Модальный глагол встаёт перед подлежащим.')
B(t, 'advanced', 'iv-not-only', 'The house was a mess. Not only (the thieves / to take) the money, but they had also broken every window.', 'had the thieves taken', 'Как и во второй части, нужен had — перед подлежащим.', 'did the thieves take')
B(t, 'advanced', 'iv-not-only', 'I really admire Ivy. Not only (she / to speak) four languages, but she is also learning a fifth.', 'does she speak', 'Настоящее время: does перед подлежащим.')
B(t, 'medium', 'iv-not-only', 'It was a great party. Not only (our guests / to eat) everything, but they also washed the dishes.', 'did our guests eat', 'Прошлое: did и начальная форма.')
M(t, 'medium', 'iv-not-only', 'You should go to Malta. Not only ___ beautiful, but it is also very cheap to visit.', ['is the island', 'the island is', 'does the island', 'has the island'], 'Перед прилагательным нужен be, он стоит перед подлежащим.')
M(t, 'medium', 'iv-not-only-subject', 'Not only Rosa but also her sisters ___ at the wedding.', ['sang', 'did they sing', 'did sing they', 'they sang'], 'Not only относится к подлежащему, инверсии нет.')
M(t, 'advanced', 'iv-not-only', 'Not only have they raised the rent, but ___ to fix the lift.', ['they have also refused', 'have they also refused', 'also have they refused', 'they also have refuse'], 'После but порядок слов прямой.')
W(t, 'medium', 'iv-not-only', 'Is the new gym any good?', 'Not only | is | it | clean, | but | it | is also | open | all night.', 'Инверсия только в первой части.')
X(t, 'medium', 'iv-not-only', 'Not only the driver was rude, but he also drove too fast.', 'Not only was the driver rude, but he also drove too fast.', 'Not only в начале требует was перед подлежащим.', 'The driver was not only rude, but he also drove too fast.', 'The driver was not only rude but also drove too fast.')
T(t, 'medium', 'iv-not-only', 'Walking is free, and it is also good for your heart.', 'Not only', 'Not only is walking free, but it is also good for your heart.', 'Not only, is, подлежащее, а после but порядок прямой.', 'Not only is walking free, it is also good for your heart.', 'Not only is walking free, but it is good for your heart too.', 'Not only is walking free, but it is good for your heart as well.')
C(t, 'medium', 'iv-not-only', 'I love our local library. Not only {{1:it / to have}} thousands of books, but you can also borrow films there. Last month not only {{2:they / to buy}} new computers, but they also opened a small café.',
  ['does it have', 'did they buy'], ['Настоящее время: does.', 'Last month: did.'])

t = 'iv_only'
B(t, 'basic', 'iv-only', 'I read the email again. Only then (I / to see) my mistake.', 'did I see', 'Only then впереди: did перед подлежащим.')
B(t, 'basic', 'iv-only', 'Only on Sundays (we / to have) a big breakfast.', 'do we have', 'Only и время впереди: do перед подлежащим.', 'did we have')
B(t, 'medium', 'iv-only', 'Only after two hours (the doctor / to come) out to speak to us.', 'did the doctor come', 'Only after впереди, прошлое: did.')
B(t, 'medium', 'iv-not-until', 'Not until the last page (the reader / to learn) the name of the thief.', 'does the reader learn', 'Not until впереди: does перед подлежащим.', 'did the reader learn', 'will the reader learn')
B(t, 'medium', 'iv-not-until', 'Not until her brother explained the joke (Amy / to laugh).', 'did Amy laugh', 'Инверсия в главной части: did.')
B(t, 'medium', 'iv-only', 'Only in the evening (the wind / to drop), so we stayed at home all day.', 'did the wind drop', 'Only и время впереди: did.')
B(t, 'advanced', 'iv-only', 'Only with great difficulty (the firemen / to reach) the top floor yesterday.', 'did the firemen reach', 'Only with впереди, прошлое: did.')
B(t, 'advanced', 'iv-not-until', 'Not since my school days (I / to laugh) so much as I did last night.', 'had I laughed', 'Not since впереди: had перед подлежащим.', 'have I laughed')
B(t, 'advanced', 'iv-only', 'Only when everyone is sitting down (the pilot / will / to start) the engines.', 'will the pilot start', 'Инверсия в главной части: will перед подлежащим.')
B(t, 'medium', 'iv-only', 'Only if it rains (they / will / to cancel) the match.', 'will they cancel', 'Only if: переворачивается главная часть.')
M(t, 'medium', 'iv-only', 'Only yesterday ___ that the school trip was free.', ['did we learn', 'we learned', 'learned we', 'did we learned'], 'Only yesterday впереди: did и начальная форма.')
M(t, 'advanced', 'iv-not-until', 'Not until he ___ his glasses did Grandpa recognise me.', ['put on', 'did put on', 'had he put on', 'putting on'], 'В придаточном порядок прямой, инверсия — в главной части.')
M(t, 'medium', 'iv-only', 'Only by train ___ reach the village in winter.', ['can you', 'you can', 'do you can', 'you could'], 'Only by впереди: can перед подлежащим.')
W(t, 'medium', 'iv-not-until', 'When did the rain stop?', 'Not until | six | did | it | stop, | so | we | stayed | in.', 'Not until six, затем did и подлежащее.')
W(t, 'medium', 'iv-only', 'How can I become a better driver?', 'Only | by | practising | every | day | can | you | improve.', 'Only by… впереди: can перед подлежащим.')
W(t, 'advanced', 'iv-only', 'Did you know that she was a singer?', 'No, | only | when | she | started | singing | did | I | find | out.', 'Придаточное без изменений, в главной части did.')
X(t, 'medium', 'iv-not-until', 'Not until I tasted it I knew how good it was.', 'Not until I tasted it did I know how good it was.', 'Not until впереди требует did в главной части.', "I didn't know how good it was until I tasted it.")
T(t, 'medium', 'iv-only', 'I only understood the film when I saw it again.', 'Only when', 'Only when I saw it again did I understand the film.', 'Only when впереди, did — в главной части.', 'Only when I saw the film again did I understand it.')
T(t, 'advanced', 'iv-not-until', 'The shop did not reply until we wrote to the manager.', 'Not until', 'Not until we wrote to the manager did the shop reply.', 'Not переходит к until, did — в главной части.', 'Not until we had written to the manager did the shop reply.')
C(t, 'advanced', 'iv-only', 'For years the old painting hung in our hall. Only after my aunt died {{1:we / to take}} it to an expert. Not until he had looked at it for an hour {{2:he / to speak}}. Only then {{3:we / to discover}} that it was worth more than the house.',
  ['did we take', 'did he speak', 'did we discover'], ['Инверсия в главной части: did.', 'Инверсия в главной части: did.', 'Only then впереди: did.'])

t = 'iv_no'
B(t, 'medium', 'iv-no', 'Ours was a gentle dog. At no time (he / to be) dangerous.', 'was he', 'At no time впереди: was перед подлежащим.')
B(t, 'medium', 'iv-no', 'Under no circumstances (children / should / to play) near the railway.', 'should children play', 'Отрицательное выражение впереди: should перед подлежащим.')
B(t, 'medium', 'iv-no', 'In no way (I / to blame) you for what happened; it was bad luck.', 'do I blame', 'In no way впереди: do перед подлежащим.')
B(t, 'advanced', 'iv-no', 'On no condition (players / may / to leave) the field without asking the referee.', 'may players leave', 'On no condition впереди: may перед подлежащим.')
B(t, 'advanced', 'iv-no', 'At no point during the interview (they / to ask) me about my last job.', 'did they ask', 'At no point впереди, прошлое: did.')
B(t, 'medium', 'iv-not-a', 'Not a single photo (he / to take) while we were in Rome.', 'did he take', 'Дополнение с not вынесено вперёд: did.')
B(t, 'medium', 'iv-no-longer', 'No longer (I / to be) afraid of flying, thanks to that course.', 'am I', 'No longer впереди: am перед подлежащим.')
B(t, 'advanced', 'iv-no', "By no means (the work / to be) finished, so please don't go home yet.", 'is the work', 'By no means впереди: is перед подлежащим.')
M(t, 'medium', 'iv-no', 'On no account ___ the baby alone in the bath.', ['should you leave', 'you should leave', 'should leave you', "you shouldn't leave"], 'On no account впереди: should перед подлежащим, без not.')
M(t, 'medium', 'iv-not-a', 'Not one word ___ about the accident until the next day.', ['did she say', 'she said', 'said she', 'she did say'], 'Дополнение с not впереди: did перед подлежащим.')
M(t, 'advanced', 'iv-no', 'In no way ___ responsible for the delay.', ['were the drivers', 'the drivers were', 'did the drivers', 'the drivers did'], 'In no way впереди: were перед подлежащим.')
W(t, 'medium', 'iv-no', 'Can I drive after this medicine?', 'No, | under | no circumstances | should | you | drive | tonight.', 'Under no circumstances, should, подлежащее.')
W(t, 'advanced', 'iv-no', 'Did he ever lie to you?', 'No, | at no point | did | he | hide | the truth | from me.', 'At no point, did, подлежащее.')
X(t, 'medium', 'iv-no-double', 'Under no circumstances you must not open the oven early.', 'Under no circumstances must you open the oven early.', 'Второе отрицание лишнее, must стоит перед подлежащим.', 'Under no circumstances should you open the oven early.', 'You must not open the oven early under any circumstances.')
T(t, 'medium', 'iv-never-row', 'She did not complain once during the trip.', 'Not once', 'Not once did she complain during the trip.', 'Not once впереди: did перед подлежащим.', 'Not once during the trip did she complain.')
C(t, 'advanced', 'iv-no', 'Welcome to the zoo! Under no circumstances {{1:you / should / to feed}} the monkeys. On no account {{2:children / must / to climb}} the walls. At no time {{3:visitors / may / to enter}} the cages. Enjoy your day!',
  ['should you feed', 'must children climb', 'may visitors enter'], ['Should перед подлежащим.', 'Must перед подлежащим.', 'May перед подлежащим.'])

t = 'iv_so_such'
B(t, 'medium', 'iv-so-such', 'So cold (the water / to be) that nobody wanted to swim.', 'was the water', 'So с прилагательным впереди: was перед подлежащим.')
B(t, 'medium', 'iv-so-such', 'So heavy (the bags / to be) that we had to call a taxi.', 'were the bags', 'Were согласуется с the bags и стоит перед ним.')
B(t, 'advanced', 'iv-so-such', 'So badly (the team / to play) that the fans left early.', 'did the team play', 'So с наречием впереди: нужен did.')
B(t, 'advanced', 'iv-so-such', 'Such (the pain / to be) that he could not walk.', 'was the pain', 'Such впереди: was перед подлежащим.')
B(t, 'advanced', 'iv-so-such', 'So rarely (my cousin / to phone) that I was worried when I heard his voice.', 'did my cousin phone', 'So rarely впереди, прошлое: did.')
B(t, 'advanced', 'iv-so-such', 'So excited (the boys / to be) about the trip that they woke up at four.', 'were the boys', 'So с прилагательным впереди: were перед подлежащим.')
M(t, 'medium', 'iv-so-such', 'So expensive ___ that we shared one dish.', ['was the restaurant', 'the restaurant was', 'did the restaurant', 'were the restaurant'], 'So с прилагательным впереди: was перед подлежащим.')
M(t, 'advanced', 'iv-so-such', '___ was the heat that the road began to melt.', ['Such', 'So', 'Too', 'Very'], 'Без прилагательного перед be ставится such.')
M(t, 'advanced', 'iv-so-such', 'So hard ___ that she passed every exam.', ['did Julia work', 'Julia worked', 'worked Julia', 'was Julia work'], 'So с наречием впереди: did и начальная форма.')
W(t, 'medium', 'iv-so-such', 'How was the view from the top?', 'So | beautiful | was | it | that | nobody | spoke.', 'So beautiful, затем was и подлежащее.')
X(t, 'medium', 'iv-so-such', 'So boring the talk was that half the students fell asleep.', 'So boring was the talk that half the students fell asleep.', 'So с прилагательным впереди: was перед подлежащим.', 'The talk was so boring that half the students fell asleep.')
T(t, 'medium', 'iv-so-such', 'The box was so big that two men had to carry it.', 'So big', 'So big was the box that two men had to carry it.', 'So big впереди, затем was и подлежащее.')
T(t, 'advanced', 'iv-so-such', 'His fear was so great that he could not move.', 'Such', 'Such was his fear that he could not move.', 'Such заменяет so great, дальше was.')
C(t, 'advanced', 'iv-so-such', 'The concert was the best of my life. So loud {{1:the crowd / to be}} that we could not hear the first song. So well {{2:the band / to play}} that people danced in the rain. Such {{3:our joy / to be}} that nobody wanted to go home.',
  [['was the crowd', 'were the crowd'], 'did the band play', 'was our joy'], ['So loud впереди: was.', 'So well — наречие: did.', 'Such впереди: was.'])

t = 'iv_cond'
B(t, 'medium', 'iv-cond', 'Please call this number should (your plans / to change).', 'your plans change', 'После should — подлежащее и начальная форма.')
B(t, 'advanced', 'iv-cond', 'She could reach the top shelf (she / to be) a little taller.', 'were she', 'Нереальное сейчас без if: were перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'Nobody would have noticed the mistake (you / not / to mention) it.', 'had you not mentioned', 'Had, подлежащее, not без сокращения.')
B(t, 'advanced', 'iv-cond', 'We would have stayed longer (the hotel / to be) cheaper.', 'had the hotel been', 'Нереальное прошлое без if: had перед подлежащим.')
B(t, 'medium', 'iv-cond', 'Should (anyone / to ask), tell them I am at the dentist.', 'anyone ask', 'После should глагол без -s.')
B(t, 'advanced', 'iv-cond', 'We might have missed the turn (Dad / not / to see) the sign.', 'had Dad not seen', 'Had, подлежащее, not, третья форма.')
M(t, 'advanced', 'iv-cond', '___ I known you were ill, I would have brought some soup.', ['Had', 'If', 'Were', 'Should'], 'Нереальное прошлое без if начинается с had.')
M(t, 'advanced', 'iv-cond', '___ it not for my job, I would live by the sea.', ['Were', 'Had', 'Should', 'If'], 'Were it not for… — «если бы не».')
W(t, 'advanced', 'iv-cond', "Why didn't you call us?", 'Had | I | known | your number, | I | would | have | called.', 'Had впереди заменяет if.')
X(t, 'advanced', 'iv-cond', 'Should the parcel arrives today, please call me.', 'Should the parcel arrive today, please call me.', 'После should — начальная форма, без -s.', 'If the parcel arrives today, please call me.', 'Please call me should the parcel arrive today.')
T(t, 'advanced', 'iv-cond', 'If we had booked earlier, we would have got better seats.', 'Had', 'Had we booked earlier, we would have got better seats.', 'If уходит, had встаёт перед подлежащим.', "Had we booked earlier, we'd have got better seats.")
C(t, 'advanced', 'iv-cond', 'Dear Ms Grant, your room is ready. Should {{1:your train / to be}} late, just call us. Should {{2:you / to have}} any questions, our staff will be glad to help. We would have sent this letter earlier {{3:we / to know}} your address.',
  ['your train be', 'you have', 'had we known'], ['После should начальная форма be.', 'После should начальная форма.', 'Нереальное прошлое без if: had.'])

t = 'iv_place'
B(t, 'basic', 'iv-place', 'Under the bed (to be) two black cats.', 'were', 'Глагол согласуется с two black cats.', 'are')
B(t, 'basic', 'iv-place', 'Next to our school (to be) a big park. We play there every day.', 'is', 'Глагол согласуется с a big park.')
B(t, 'medium', 'iv-place', 'In the corner (to sit) an old man with a long beard.', 'sat', 'Место впереди: глагол перед подлежащим, без did.', 'sits', 'was sitting', 'is sitting')
B(t, 'medium', 'iv-place', 'The door opened and in (she / to come) with a huge cake.', 'she came', 'С местоимением порядок прямой.')
B(t, 'advanced', 'iv-place', 'Among the papers on his desk (to lie) a letter from the bank.', 'lay', 'Глагол положения lie в прошлом — lay, перед подлежащим.', 'was lying', 'lies', 'is lying')
B(t, 'medium', 'iv-then', 'First (the good news / to come), and then we heard the rest.', 'came the good news', 'После first глагол может стоять перед существительным.', 'the good news came')
B(t, 'advanced', 'iv-participle', 'Gone (to be) the days when you could park here for free.', 'are', 'Глагол согласуется с the days.')
M(t, 'medium', 'iv-place', 'Away ___ before I could say goodbye.', ['she ran', 'ran she', 'did she run', 'she run'], 'С местоимением порядок прямой.')
M(t, 'medium', 'iv-place', 'Down ___, and the whole garden turned white.', ['came the snow', 'did the snow come', 'the snow come', 'was the snow come'], 'Направление впереди: глагол перед существительным.')
M(t, 'advanced', 'iv-place', 'Opposite the station ___ where my parents first met.', ['stands the café', 'does the café stand', 'stand the café', 'the café stand'], 'Место впереди: глагол перед подлежащим, без does.')
M(t, 'medium', 'iv-place', 'On the top shelf ___ some old family photos.', ['were', 'was', 'did', 'had'], 'Глагол согласуется с photos.')
W(t, 'medium', 'iv-place', 'What was in the box?', 'At | the bottom | lay | a | very | old | map.', 'Место впереди, lay перед подлежащим.')
W(t, 'advanced', 'iv-then', 'What happened after the speech?', 'Then | came | the moment | that | we | had | all | been | waiting | for.', 'После then глагол стоит перед подлежащим.')
X(t, 'medium', 'iv-place', 'On the wall was three old clocks.', 'On the wall were three old clocks.', 'Глагол согласуется с three old clocks.', 'On the wall there were three old clocks.', 'On the wall are three old clocks.')
X(t, 'advanced', 'iv-place', 'Into the room did walk a tall stranger.', 'Into the room walked a tall stranger.', 'После направления did не нужен.', 'A tall stranger walked into the room.')
C(t, 'advanced', 'iv-place', 'We reached the village at night. On the left {{1:to stand}} a dark church, and behind it {{2:to be}} several small houses. Suddenly out of one of them {{3:an old woman / to run}}. “Here {{4:you / to be}} at last!” she cried.',
  ['stood', 'were', ['ran an old woman', 'an old woman ran'], 'you are'], ['Место впереди: глагол перед подлежащим.', 'Глагол согласуется с houses.', 'Направление впереди.', 'Местоимение — перед глаголом.'])

t = 'iv_other'
B(t, 'medium', 'iv-may', 'It is your big day! May (you / to have) a long and happy life together.', 'you have', 'Пожелание: may, подлежащее, начальная форма.')
B(t, 'medium', 'iv-said', "“It wasn't me!” (the boy / to cry).", 'cried the boy', 'После прямой речи глагол может стоять перед существительным.', 'the boy cried')
B(t, 'advanced', 'iv-compare', 'Leo works in a restaurant, as (both his brothers).', 'do both his brothers', 'As «как и»: do заменяет work.', 'both his brothers do', short=True)
B(t, 'medium', 'iv-excl', 'What a goal! (that / not / to be) fantastic!', "Wasn't that", 'Восклицание в форме отрицательного вопроса.', "Isn't that", 'Was that not', 'Is that not')
B(t, 'advanced', 'iv-compare', 'People in the south eat more fish than (people in the north).', 'do people in the north', 'Do заменяет eat и стоит перед длинным подлежащим.', 'people in the north do', short=True)
M(t, 'medium', 'iv-said', '“Where are you going?” ___.', ['asked the policeman', 'asked he', 'did ask the policeman', 'asked me the policeman'], 'После прямой речи глагол стоит перед существительным.')
M(t, 'advanced', 'iv-compare', 'The museum was closed, as ___ in the area.', ['were most shops', 'did most shops', 'was most shops', 'had most shops'], 'As повторяет be и согласуется с most shops.')
M(t, 'advanced', 'iv-compare', 'My uncle can cook much better than ___.', ['I can', 'can I', 'do I', 'am I'], 'С местоимением после than порядок прямой.')
M(t, 'medium', 'iv-may', '___ this new year bring you joy and good health!', ['May', 'Can', 'Does', 'Would'], 'Торжественное пожелание начинается с may.')
M(t, 'advanced', 'iv-fronting', 'Tired ___, she helped us to clean the kitchen.', ['as she was', 'as was she', 'was she', 'as did she'], 'Вынесено прилагательное, но порядок слов прямой.')
W(t, 'medium', 'iv-excl', 'We have won ten games in a row!', "Wow, | aren't | you | proud | of | the | whole | team!", 'Восклицание в форме отрицательного вопроса.')
W(t, 'medium', 'iv-may', "It's our wedding day!", 'May | you | both | have | many | happy | years | together!', 'May, подлежащее, начальная форма.')
X(t, 'advanced', 'iv-compare', 'She sings much better than does he.', 'She sings much better than he does.', 'С местоимением после than порядок прямой.', 'She sings much better than him.', 'She sings much better than he.')
T(t, 'advanced', 'iv-compare', 'Adam was born in London. His father was born in London too.', 'Adam was born in London, as', 'Adam was born in London, as was his father.', 'As «как и»: повторяем was перед подлежащим.', 'Adam was born in London, as his father was.')

# ================================================================== Пакет 3 (24.12.2026): ещё 200 заданий
t = 'iv_questions'
B(t, 'basic', 'iv-questions', 'How often (your cousins / to visit) you these days?', 'do your cousins visit', 'Регулярное действие сейчас: do перед подлежащим.')
B(t, 'basic', 'iv-neg-q', 'Why (you / not / to answer) my call last night?', "didn't you answer", 'Отрицательный вопрос о прошлом: didn’t перед подлежащим.', 'did you not answer')
B(t, 'basic', 'iv-questions', 'What (the children / to do) in the garden right now?', 'are the children doing', 'Действие идёт сейчас: are перед подлежащим.')
B(t, 'medium', 'iv-questions', 'Which flat (you / to choose) when you moved last spring?', 'did you choose', 'Last spring — прошлое: did перед подлежащим.')
B(t, 'medium', 'iv-subject-q', "Who (to send) you these flowers? There's no card.", 'sent', 'Who — подлежащее, поэтому вспомогательный глагол не нужен.', 'has sent')
B(t, 'basic', 'iv-questions', 'Who (you / to invite) to your party last Saturday?', 'did you invite', 'Who — дополнение, поэтому did стоит перед подлежащим.')
M(t, 'basic', 'iv-questions', '___ your brother still at university?', ['Is', 'Does', 'Has', 'Do'], 'Be сам встаёт перед подлежащим, do не нужен.')
M(t, 'medium', 'iv-subject-q', 'How many people ___ the driving test last year?', ['passed', 'did pass', 'did they pass', 'have passed'], 'How many people — подлежащее, порядок слов прямой.')
M(t, 'medium', 'iv-neg-q', 'You look tired. ___ well last night?', ["Didn't you sleep", "Did not you sleep", "Didn't sleep you", "Haven't you slept"], 'Отрицательный вопрос: didn’t, затем подлежащее и глагол.')
W(t, 'basic', 'iv-questions', "I've lost my phone again.", 'When | did | you | last | see | it?', 'Вопросительное слово, did, подлежащее, затем глагол.')
W(t, 'medium', 'iv-questions', 'The new café opened yesterday.', 'What | kind of | food | do | they | serve | there?', 'После what kind of food — do, затем подлежащее.')
W(t, 'medium', 'iv-questions', "Sorry, I can't come on Friday.", 'Would | Saturday | be | better | for | you?', 'Would стоит перед подлежащим Saturday.')
X(t, 'basic', 'iv-questions', 'Where you were born?', 'Where were you born?', 'В вопросе were встаёт перед подлежащим.')
X(t, 'medium', 'iv-questions', 'How long you have been waiting for me?', 'How long have you been waiting for me?', 'Вперёд выходит только первый вспомогательный глагол.')
T(t, 'medium', 'iv-questions', 'You were talking to someone on the phone.', 'Who', 'Who were you talking to on the phone?', 'Вопрос к дополнению: were перед подлежащим.')
C(t, 'basic', 'iv-questions', 'What time {{1:you / to get}} up today? — At six. — Really? Why {{2:you / to need}} to be up so early? — To catch the first bus.',
  ['did you get', 'did you need'], ['Today и прошедшее действие: did перед подлежащим.', 'Вопрос о том же утре: did перед подлежащим.'])

t = 'iv_none'
B(t, 'basic', 'iv-embedded', 'Do you know when (the next train / to leave)?', 'the next train leaves', 'Вопрос внутри фразы: подлежащее перед глаголом.', 'the next train is leaving', 'the next train will leave')
B(t, 'basic', 'iv-embedded', 'I wonder what (Sam / to want) for his birthday.', 'Sam wants', 'После I wonder порядок прямой, does не нужен.', 'Sam will want')
B(t, 'medium', 'iv-embedded', 'Nobody told us why (the flight / to be) cancelled.', 'the flight was', 'Косвенный вопрос: подлежащее, затем глагол.', 'the flight had been')
B(t, 'medium', 'iv-false', 'When we got lost, only the youngest girl (to remember) the way back.', 'remembered', 'Only относится к подлежащему, порядок слов обычный.')
B(t, 'medium', 'iv-false', 'In no time (the kitchen / to fill) with smoke, so we opened every window.', 'the kitchen filled', 'In no time значит «очень быстро», инверсии нет.', 'the kitchen had filled')
B(t, 'advanced', 'iv-cleft', 'It was only when the bill arrived that (we / to realise) how much we had spent.', 'we realised', 'В обороте It was only… that порядок слов прямой.', 'we realized')
B(t, 'basic', 'iv-false', 'Sometimes (my dad / to cook) dinner for all our neighbours.', 'my dad cooks', 'После sometimes порядок слов обычный.', 'my dad cooked')
M(t, 'basic', 'iv-embedded', 'Excuse me, do you know which floor ___?', ['the café is on', 'is the café on', 'the café on is', 'does the café be on'], 'Вопрос внутри фразы: сначала подлежащее, потом is.')
M(t, 'medium', 'iv-embedded', "I'm not sure whether ___ the email yet.", ['she has read', 'has she read', 'she have read', 'did she read'], 'После not sure whether порядок слов прямой.')
M(t, 'medium', 'iv-false', 'No doubt ___ about the party already.', ['everyone has heard', 'has everyone heard', 'everyone have heard', 'did everyone hear'], 'No doubt — комментарий, а не отрицание: порядок прямой.')
M(t, 'medium', 'iv-false', 'Hardly any students ___ the answer to the last question.', ['knew', 'did know', 'did they know', 'had they known'], 'Hardly any students — подлежащее, инверсии нет.')
M(t, 'advanced', 'iv-cleft', 'It was not until much later that ___ how lucky we had been.', ['we understood', 'did we understand', 'understood we', 'had we understood'], 'После It was… that порядок слов прямой.')
W(t, 'basic', 'iv-embedded', 'Is the bank open today?', 'Sorry, | I | have | no idea | when | it | closes.', 'После no idea when подлежащее стоит перед глаголом.')
W(t, 'medium', 'iv-embedded', 'Why is Nina so quiet?', 'Nobody | knows | what | is | wrong | with | her.', 'What — подлежащее придаточного, порядок прямой.')
W(t, 'medium', 'iv-embedded', 'Has the parcel arrived?', 'I | can | check | whether | it | has | been | delivered.', 'После check whether — подлежащее, затем has.')
W(t, 'advanced', 'iv-embedded', 'What did the inspector want?', 'He | asked | how long | the | building | had | been | empty.', 'Косвенный вопрос: the building перед had.')
X(t, 'basic', 'iv-embedded', 'Can you tell me what time is it?', 'Can you tell me what time it is?', 'Вопрос внутри фразы: it перед is.')
X(t, 'medium', 'iv-embedded', 'She asked me where did I buy my shoes.', 'She asked me where I had bought my shoes.', 'В пересказе вопроса did уходит, порядок прямой.', 'She asked me where I bought my shoes.')
X(t, 'basic', 'iv-false', 'Last summer did we visit our friends in Wales.', 'Last summer we visited our friends in Wales.', 'Last summer — обычное время, инверсия не нужна.')
T(t, 'medium', 'iv-embedded', 'What does this word mean?', 'Could you explain', 'Could you explain what this word means?', 'Внутри фразы does уходит, порядок прямой.')
T(t, 'advanced', 'iv-embedded', 'Why did the meeting finish so early?', 'Nobody explained', 'Nobody explained why the meeting had finished so early.', 'В пересказе вопроса did уходит, подлежащее перед глаголом.', 'Nobody explained why the meeting finished so early.')
C(t, 'medium', 'iv-embedded', "Excuse me, do you know where {{1:the post office / to be}}? — Sorry, I'm not from here. But I wonder if {{2:that man / to know}}. He's been standing here all morning.",
  ['the post office is', 'that man knows'], ['Вопрос внутри фразы: подлежащее перед is.', 'После I wonder if порядок прямой, does не нужен.'])

t = 'iv_so'
B(t, 'basic', 'iv-so', 'My brother hates fish, and so (I).', 'do I', '«Я тоже»: so, do, затем подлежащее.', short=True)
B(t, 'basic', 'iv-so', "Anna hasn't seen the new film, and neither (her friends).", 'have her friends', 'Neither и have, согласованный с her friends.', short=True)
B(t, 'basic', 'iv-so', 'I was born in April. — So (my wife)!', 'was my wife', 'Повторяем was перед подлежащим.', short=True)
B(t, 'medium', 'iv-so', "Max couldn't find a parking space, and nor (we).", 'could we', 'Nor уже отрицает: could без not.', short=True)
B(t, 'medium', 'iv-so', 'Our neighbours are going to Spain this summer, and so (the Browns).', 'are the Browns', 'Повторяем are и ставим его перед подлежащим.', short=True)
B(t, 'medium', 'iv-so', 'Lena got a new job last month, and so (her husband).', 'did her husband', 'Got — прошлое без вспомогательного глагола, поэтому did.', short=True)
M(t, 'basic', 'iv-so', "I don't like getting up early. — ___.", ['Neither do I', 'So do I', 'Neither I do', "Neither don't I"], 'После отрицания «я тоже не»: neither, do, I.')
M(t, 'medium', 'iv-so-agree', "I think the bus is late again. — ___! It should be here by now.", ['So it is', 'So is it', 'So does it', 'Neither is it'], 'Соглашаемся «и правда»: порядок слов прямой.')
M(t, 'medium', 'iv-so', "Tom won't be at the meeting, and ___ his manager.", ['nor will', "nor won't", 'so will', "neither won't"], 'Nor уже отрицает: will без not.')
W(t, 'basic', 'iv-so', "I've never been to Scotland.", 'Really? | Neither | have | I.', 'Neither, затем have и подлежащее.')
X(t, 'basic', 'iv-so', 'I love this song. — So I do!', 'I love this song. — So do I!', '«Я тоже»: сначала do, потом I.')
X(t, 'medium', 'iv-so', "Emma can't drive, and neither can't her sister.", "Emma can't drive, and neither can her sister.", 'Neither уже отрицает, второе not не нужно.')
T(t, 'basic', 'iv-so', 'Mark is tired. His sister is tired too.', 'Mark is tired, and so', 'Mark is tired, and so is his sister.', 'Вместо too — so, is и подлежащее.')
C(t, 'medium', 'iv-so', "I've got a terrible cold. — So {{1:I}}! I couldn't sleep last night. — Neither {{2:I}}. And I'm so hungry. — So {{3:I}}! Let's order some soup.",
  ['have I', 'could I', 'am I'], ['Повторяем have из первой фразы.', 'Neither и could без not.', 'Повторяем am.'], short=True)

t = 'iv_here'
B(t, 'basic', 'iv-here', 'Stop talking, everyone! Here (the teacher / to come).', 'comes the teacher', 'После here существительное идёт после глагола.')
B(t, 'basic', 'iv-pronoun', 'Where are my glasses? — Here (they / to be), on the sofa.', 'they are', 'С местоимением порядок слов прямой.')
B(t, 'basic', 'iv-there', "There (the last bus / to go)! We'll have to walk.", 'goes the last bus', 'После there существительное стоит после goes.')
B(t, 'medium', 'iv-here', 'Quick, hide the cake! Here (Mum / to come) up the stairs.', 'comes Mum', 'После here существительное стоит после comes.')
B(t, 'medium', 'iv-there', "The car won't start. Well, there (our trip to the coast / to go)!", 'goes our trip to the coast', 'There goes — «пропало»: глагол перед подлежащим.')
M(t, 'basic', 'iv-here', 'Here ___ the keys to your new flat.', ['are', 'is', 'comes', 'be'], 'The keys — множественное число: here are.')
M(t, 'basic', 'iv-pronoun', 'Where are the kids? — Look, here ___!', ['they come', 'come they', 'do they come', 'they comes'], 'С местоимением порядок прямой.')
M(t, 'medium', 'iv-here', '___ the ice-cream van! Have you got any coins?', ['Here comes', 'Here is coming', 'Here come', 'Here does come'], 'Here comes: обычное настоящее, глагол перед подлежащим.')
W(t, 'basic', 'iv-pronoun', 'Has anyone seen my keys?', 'Yes, | here | they | are.', 'С местоимением порядок прямой: they are.')
X(t, 'basic', 'iv-here', 'Here are coming the guests!', 'Here come the guests!', 'После here — обычное настоящее: come.')
X(t, 'medium', 'iv-pronoun', 'Is that our bus? — Yes, there goes it!', 'Is that our bus? — Yes, there it goes!', 'С местоимением порядок прямой.')
C(t, 'basic', 'iv-here', 'Is the pizza here yet? — Yes, here {{1:it / to come}}! And here {{2:the drinks / to be}} too.',
  ['it comes', 'are the drinks'], ['С местоимением порядок прямой.', 'С существительным глагол идёт перед ним.'])

t = 'iv_never'
B(t, 'medium', 'iv-never', 'Look! Never in my life (I / to see) so many people on one beach.', 'have I seen', 'Never in my life и сейчас: have перед подлежащим.')
B(t, 'medium', 'iv-never', 'Rarely (my grandfather / to watch) TV these days; he prefers books.', 'does my grandfather watch', 'Rarely и these days: does перед подлежащим.')
B(t, 'medium', 'iv-never', 'Seldom (we / to eat) out when I was a child.', 'did we eat', 'Seldom впереди и прошлое: did перед подлежащим.')
B(t, 'medium', 'iv-little', 'Little (the passengers / to know) that the captain was asleep.', 'did the passengers know', 'Little впереди: did, затем подлежащее и know.')
B(t, 'medium', 'iv-nowhere', 'Nowhere (you / can / to find) better coffee than in this little café.', 'can you find', 'Nowhere впереди: can перед подлежащим.')
B(t, 'advanced', 'iv-never', 'Never before (the town / to see) such heavy snow as it did that April.', 'had the town seen', 'Раньше того апреля: had перед подлежащим.')
B(t, 'medium', 'iv-never', 'Not once (Paul / to say) thank you during the whole trip.', 'did Paul say', 'Not once впереди: did перед подлежащим.')
B(t, 'advanced', 'iv-no-longer', 'No longer (the old factory / to make) shoes; it is now a museum.', 'does the old factory make', 'No longer впереди и настоящее: does перед подлежащим.')
B(t, 'medium', 'iv-never', 'Hardly ever (it / to snow) in this part of Spain.', 'does it snow', 'Hardly ever впереди: does перед подлежащим.')
M(t, 'medium', 'iv-never', 'Never again ___ a cheap umbrella!', ['will I buy', 'I will buy', 'will buy I', 'do I will buy'], 'Never again впереди: will перед подлежащим.')
M(t, 'medium', 'iv-never', 'Rarely ___ such a beautiful sunset.', ['have I seen', 'I have seen', 'I saw', 'have seen I'], 'Rarely впереди: have перед подлежащим.')
M(t, 'advanced', 'iv-little', 'Little ___ that her parents were planning a surprise party.', ['did Maria suspect', 'Maria suspected', 'suspected Maria', 'did Maria suspected'], 'Little впереди: did, затем подлежащее и глагол без -ed.')
M(t, 'medium', 'iv-nowhere', 'Nowhere else in the city ___ such fresh fish.', ['can you buy', 'you can buy', 'can buy you', 'you can to buy'], 'Nowhere else впереди: can перед подлежащим.')
W(t, 'medium', 'iv-never', 'Was the hotel nice?', 'No! | Never | have | I | stayed | in | such | a dirty | room!', 'Never впереди: have перед подлежащим.')
W(t, 'advanced', 'iv-never', 'Did your grandfather enjoy the trip?', 'Yes, | rarely | have | I | seen | him | so | happy.', 'Rarely впереди: have перед подлежащим.')
X(t, 'medium', 'iv-never', 'Seldom we go to the cinema these days.', 'Seldom do we go to the cinema these days.', 'Seldom впереди требует do перед подлежащим.')
X(t, 'advanced', 'iv-little', 'Little did they knew about the danger.', 'Little did they know about the danger.', 'После did глагол стоит в начальной форме.')
T(t, 'medium', 'iv-never', 'I have never eaten such a big pizza.', 'Never', 'Never have I eaten such a big pizza.', 'Never впереди: have перед подлежащим.')
T(t, 'advanced', 'iv-nowhere', 'We did not see a single car anywhere on the road.', 'Nowhere', 'Nowhere on the road did we see a single car.', 'Nowhere впереди: did перед подлежащим.', 'Nowhere did we see a single car on the road.')
C(t, 'medium', 'iv-never', 'Our village is very quiet. Rarely {{1:a car / to pass}} through it, and never {{2:anything exciting / to happen}}. Nowhere {{3:you / can / to find}} a better place to rest.',
  ['does a car pass', ['does anything exciting happen', 'has anything exciting happened'], 'can you find'], ['Rarely впереди: does перед подлежащим.', 'Never впереди: вспомогательный глагол перед подлежащим.', 'Nowhere впереди: can перед подлежащим.'])

t = 'iv_hardly'
B(t, 'advanced', 'iv-hardly', 'Hardly (I / to close) my eyes when the baby started crying.', 'had I closed', 'Hardly… when: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'No sooner (we / to sit) down than the waiter brought the bill.', 'had we sat', 'No sooner… than: had перед подлежащим.', 'did we sit')
B(t, 'advanced', 'iv-hardly', 'Scarcely (the match / to begin) when it started to rain.', 'had the match begun', 'Scarcely… when: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'Barely (Lucy / to finish) her speech when the lights went out.', 'had Lucy finished', 'Barely… when: had перед подлежащим.')
B(t, 'advanced', 'iv-hardly', 'No sooner (the plane / to land) than everyone started phoning home.', 'had the plane landed', 'No sooner… than: had перед подлежащим.', 'did the plane land')
B(t, 'medium', 'iv-hardly', 'Hardly had I got home when the phone (to ring).', 'rang', 'Вторая часть — обычный порядок и прошедшее время.')
B(t, 'advanced', 'iv-hardly', 'No sooner had he paid for the shoes than (he / to see) them cheaper online.', 'he saw', 'После than порядок слов прямой.')
M(t, 'advanced', 'iv-hardly', 'Hardly had she sat down ___ the doorbell rang.', ['when', 'than', 'that', 'then'], 'В паре с hardly идёт when.')
M(t, 'advanced', 'iv-hardly', 'No sooner ___ the shop than it began to pour.', ['had we left', 'we had left', 'had left we', 'we left'], 'No sooner впереди: had перед подлежащим.')
M(t, 'advanced', 'iv-hardly', '___ had the film started when Tom fell asleep.', ['Hardly', 'No sooner', 'Only', 'Never'], 'С when в паре идёт hardly.')
W(t, 'advanced', 'iv-hardly', 'How was your first day at work?', 'Hardly | had | I | arrived | when | the boss | called | me.', 'Hardly, had, подлежащее, затем when.')
W(t, 'advanced', 'iv-hardly', 'Did you enjoy the picnic?', 'No sooner | had | we | started | eating | than | it | rained.', 'No sooner, had, подлежащее, затем than.')
X(t, 'advanced', 'iv-hardly', 'No sooner had the guests arrived when the music stopped.', 'No sooner had the guests arrived than the music stopped.', 'В паре с no sooner идёт than.')
T(t, 'advanced', 'iv-hardly', 'As soon as Ella opened the door, the cat ran out.', 'No sooner', 'No sooner had Ella opened the door than the cat ran out.', 'No sooner, had, подлежащее, затем than.', 'No sooner did Ella open the door than the cat ran out.')
T(t, 'advanced', 'iv-hardly', 'The meeting had hardly started when the fire alarm went off.', 'Hardly', 'Hardly had the meeting started when the fire alarm went off.', 'Hardly впереди: had перед подлежащим.')
C(t, 'advanced', 'iv-hardly', 'What a morning! Hardly {{1:I / to leave}} the house when it began to snow. No sooner {{2:I / to reach}} the station than they cancelled my train. And scarcely {{3:I / to get}} to the office when my boss called a meeting.',
  ['had I left', ['had I reached', 'did I reach'], 'had I got'], ['Hardly… when: had перед подлежащим.', 'No sooner… than: had перед подлежащим.', 'Scarcely… when: had перед подлежащим.'])

t = 'iv_not_only'
B(t, 'medium', 'iv-not-only', 'Not only (the hotel / to be) cheap, but it was also near the beach.', 'was the hotel', 'Not only впереди: was перед подлежащим.')
B(t, 'medium', 'iv-not-only', 'Not only (Sara / to speak) French, but she also teaches it.', 'does Sara speak', 'Not only впереди: does перед подлежащим.')
B(t, 'advanced', 'iv-not-only', 'Not only (they / to lose) the match, but they also lost their best player.', 'did they lose', 'Not only впереди: did перед подлежащим.')
B(t, 'advanced', 'iv-not-only', 'Not only (the museum / to close) early yesterday, but it was also full of school groups.', 'did the museum close', 'Yesterday — прошлое: did перед подлежащим.')
B(t, 'medium', 'iv-not-only-subject', 'Not only students but also teachers (to love) the new library.', 'love', 'Not only при подлежащем: порядок слов обычный.', 'loved')
M(t, 'medium', 'iv-not-only', 'Oliver was awful at dinner. Not only ___ rude to the waiter, but he also refused to pay.', ['was Oliver', 'Oliver was', 'did Oliver be', 'Oliver did'], 'Not only впереди: was перед подлежащим.')
M(t, 'advanced', 'iv-not-only', 'Not only has the price gone up, but ___ smaller too.', ['the box has got', 'has the box got', 'got the box', 'has got the box'], 'После but порядок слов прямой.')
W(t, 'medium', 'iv-not-only', 'Do you like your new phone?', 'Not only | does | it | take | great | photos, | but | the battery | lasts | for days.', 'Not only, does, подлежащее; после but порядок прямой.')
W(t, 'advanced', 'iv-not-only', 'Why did you choose this school?', 'Not only | are | the teachers | kind, | but | the classes | are | also | small.', 'Not only, are, подлежащее; после but порядок прямой.')
X(t, 'medium', 'iv-not-only', 'Not only she cooked dinner, but she also washed the dishes.', 'Not only did she cook dinner, but she also washed the dishes.', 'После not only нужен did перед подлежащим.', 'Not only did she cook dinner but she also washed the dishes.')
T(t, 'advanced', 'iv-not-only', 'Mia sings beautifully, and she also writes her own songs.', 'Not only', 'Not only does Mia sing beautifully, but she also writes her own songs.', 'Not only, does, подлежащее; после but порядок прямой.', 'Not only does Mia sing beautifully but she also writes her own songs.')
C(t, 'advanced', 'iv-not-only', 'Our holiday was a disaster. Not only {{1:the train / to be}} late, but we also lost our bags. And not only {{2:it / to rain}} every day, but the hotel pool was closed too.',
  ['was the train', 'did it rain'], ['Not only впереди: was перед подлежащим.', 'Not only впереди: did перед подлежащим.'])

t = 'iv_only'
B(t, 'medium', 'iv-only', 'Only then (I / to realise) that I had left my passport at home.', 'did I realise', 'Only then впереди: did перед подлежащим.', 'did I realize')
B(t, 'medium', 'iv-only', 'Only later (we / to learn) the truth about the accident.', 'did we learn', 'Only later впереди: did перед подлежащим.')
B(t, 'medium', 'iv-only', 'Only after the third try (the old engine / to start).', 'did the old engine start', 'Only after впереди: did перед подлежащим.')
B(t, 'advanced', 'iv-only', 'Only when the music stopped (the dancers / to notice) the time.', 'did the dancers notice', 'Инверсия в главной части: did перед подлежащим.')
B(t, 'advanced', 'iv-only', 'Only by working at weekends (Kim / can / to pay) her rent.', 'can Kim pay', 'Only by впереди: can перед подлежащим.')
B(t, 'medium', 'iv-only', 'Only once (I / to be) late for work this year.', 'have I been', 'Only once и this year: have перед подлежащим.')
B(t, 'advanced', 'iv-not-until', 'Not until the end of the film (we / to understand) who the thief was.', 'did we understand', 'Not until впереди: did перед подлежащим.')
B(t, 'medium', 'iv-not-until', 'Not until you are eighteen (you / can / to vote) in this country.', 'can you vote', 'Not until впереди: can перед подлежащим.')
B(t, 'medium', 'iv-only', "In yesterday's quiz, only Ben (to know) the answer to the last question.", 'knew', 'Only при подлежащем: порядок слов обычный.')
M(t, 'medium', 'iv-only', 'Only in the evening ___ cool enough to go for a walk.', ['does it get', 'it gets', 'gets it', 'does it gets'], 'Only in the evening впереди: does перед подлежащим.')
M(t, 'advanced', 'iv-only', 'Only if you hurry ___ the last train.', ['will you catch', 'you will catch', 'will catch you', 'do you will catch'], 'Инверсия в главной части: will перед подлежащим.')
M(t, 'advanced', 'iv-not-until', 'Not until I got home ___ that my wallet was missing.', ['did I notice', 'I noticed', 'noticed I', 'did I noticed'], 'Инверсия в главной части: did перед подлежащим.')
M(t, 'advanced', 'iv-not-until', 'Not since 2015 ___ so much rain in one week.', ['have we had', 'we have had', 'had we have', 'did we had'], 'Not since впереди: have перед подлежащим.')
W(t, 'medium', 'iv-only', 'When did you start to enjoy maths?', 'Only | at university | did | I | start | to like | it.', 'Only at university впереди: did перед подлежащим.')
W(t, 'advanced', 'iv-not-until', 'When will we get the results?', 'Not until | next Friday | will | we | know | anything.', 'Not until впереди: will перед подлежащим.')
X(t, 'advanced', 'iv-only', 'Only when did the teacher arrive the noise stopped.', 'Only when the teacher arrived did the noise stop.', 'Инверсия нужна в главной части, а не после when.')
X(t, 'medium', 'iv-only', 'Only then I understood the joke.', 'Only then did I understand the joke.', 'Only then впереди: did перед подлежащим.')
T(t, 'advanced', 'iv-not-until', "We didn't relax until the last guest left.", 'Not until', 'Not until the last guest left did we relax.', 'Not until впереди, did в главной части.', 'Not until the last guest had left did we relax.')
T(t, 'medium', 'iv-only', 'I realised my mistake only later.', 'Only later', 'Only later did I realise my mistake.', 'Only later впереди: did перед подлежащим.', 'Only later did I realize my mistake.')
C(t, 'advanced', 'iv-only', 'At first the city felt cold and strange. Only after a few weeks {{1:I / to make}} some friends. Only then {{2:I / to begin}} to enjoy my new life, and not until spring {{3:I / to feel}} really at home.',
  ['did I make', 'did I begin', 'did I feel'], ['Only after впереди: did перед подлежащим.', 'Only then впереди: did перед подлежащим.', 'Not until впереди: did перед подлежащим.'])

t = 'iv_no'
B(t, 'advanced', 'iv-no', "Under no circumstances (staff / should / to discuss) a patient's details on the phone.", 'should staff discuss', 'Запрет впереди: should перед подлежащим.')
B(t, 'advanced', 'iv-no', 'On no account (the children / must / to swim) here alone.', 'must the children swim', 'Запрет впереди: must перед подлежащим.')
B(t, 'medium', 'iv-no', 'At no time (the driver / to lose) control of the bus.', 'did the driver lose', 'At no time впереди: did перед подлежащим.')
B(t, 'medium', 'iv-no', 'In no way (this / to be) your fault, so stop worrying.', 'is this', 'In no way впереди: is перед подлежащим.')
B(t, 'medium', 'iv-not-a', 'Not a single word (she / to say) during the whole dinner.', 'did she say', 'Not a single word впереди: did перед подлежащим.')
B(t, 'medium', 'iv-not-a', 'Not for a moment (I / to believe) his story.', 'did I believe', 'Not for a moment впереди: did перед подлежащим.')
M(t, 'advanced', 'iv-no', 'On no account ___ the oven door while the cake is baking.', ['should you open', 'you should open', "shouldn't you open", 'should open you'], 'Запрет впереди, второе not не нужно.')
M(t, 'advanced', 'iv-no', 'At no point ___ that the money was missing.', ['did anyone mention', 'anyone mentioned', 'did anyone mentioned', 'mentioned anyone'], 'At no point впереди: did перед подлежащим.')
M(t, 'advanced', 'iv-no', 'By no means ___ an easy decision for our family.', ['was it', 'it was', 'did it be', 'it was not'], 'By no means впереди: was перед подлежащим.')
W(t, 'advanced', 'iv-no', 'Can I take photos in the museum?', 'Yes, | but | under no circumstances | are | visitors | allowed | to use | a flash.', 'Запрет впереди: are перед подлежащим.')
W(t, 'advanced', 'iv-no', 'Did the boss shout at you?', 'No, | at no time | did | he | raise | his | voice.', 'At no time впереди: did перед подлежащим.')
X(t, 'advanced', 'iv-no-double', "Under no circumstances you shouldn't leave the door open.", 'Under no circumstances should you leave the door open.', 'Should перед подлежащим, второе not не нужно.')
T(t, 'advanced', 'iv-no', 'You must not touch these wires on any account.', 'On no account', 'On no account must you touch these wires.', 'Запрет впереди: must перед подлежащим.', 'On no account should you touch these wires.')
C(t, 'advanced', 'iv-never-row', 'Our guide was very strict. Not once {{1:he / to let}} us stop for a rest, and at no point {{2:he / to explain}} where we were going. In no way {{3:it / to be}} a relaxing walk!',
  ['did he let', 'did he explain', 'was it'], ['Not once впереди: did перед подлежащим.', 'At no point впереди: did перед подлежащим.', 'In no way впереди: was перед подлежащим.'])

t = 'iv_so_such'
B(t, 'medium', 'iv-so-such', 'So heavy (the rain / to be) that the match was stopped.', 'was the rain', 'So + прилагательное впереди: was перед подлежащим.')
B(t, 'advanced', 'iv-so-such', 'So quickly (the news / to spread) that by noon everyone knew.', 'did the news spread', 'So + наречие впереди: did перед подлежащим.')
B(t, 'medium', 'iv-so-such', 'Such (the noise / to be) that nobody could sleep.', 'was the noise', 'Such впереди: was перед подлежащим.')
B(t, 'medium', 'iv-so-such', 'So tired (the children / to be) that they fell asleep in the car.', 'were the children', 'So tired впереди: were перед подлежащим.')
B(t, 'advanced', 'iv-so-such', 'So much (she / to love) the town that she never left it.', 'did she love', 'So much впереди: did перед подлежащим.')
M(t, 'advanced', 'iv-so-such', 'So ___ that we could see the bottom of the lake.', ['clear was the water', 'the water was clear', 'was the water clear', 'clear the water was'], 'После so идёт прилагательное, затем was и подлежащее.')
M(t, 'advanced', 'iv-so-such', '___ the crowd that we could not get near the stage.', ['Such was', 'So was', 'Such did', 'So big'], 'Без прилагательного: such, затем was.')
M(t, 'advanced', 'iv-so-such', 'So well ___ that the whole class passed the exam.', ['did the teacher explain the rules', 'the teacher explained the rules', 'was the teacher explained the rules', 'did the teacher explained the rules'], 'So well впереди: did перед подлежащим.')
W(t, 'advanced', 'iv-so-such', 'Why did you leave the party early?', 'So | loud | was | the music | that | we | could not | talk.', 'So loud впереди: was перед подлежащим.')
X(t, 'advanced', 'iv-so-such', 'So strong the wind was that the trees fell down.', 'So strong was the wind that the trees fell down.', 'После so strong — was, затем подлежащее.')
T(t, 'advanced', 'iv-so-such', 'The film was so boring that half the audience left.', 'So boring', 'So boring was the film that half the audience left.', 'So boring впереди: was перед подлежащим.')
C(t, 'advanced', 'iv-so-such', 'The heat that summer was terrible. So hot {{1:the nights / to be}} that we slept on the balcony. Such {{2:the demand for fans / to be}} that the shops ran out of them.',
  ['were the nights', 'was the demand for fans'], ['So hot впереди: were перед подлежащим.', 'Such впереди: was перед подлежащим.'])

t = 'iv_cond'
B(t, 'advanced', 'iv-cond', 'Should (you / to need) more towels, please call reception.', 'you need', 'После should подлежащее и глагол без to.')
B(t, 'advanced', 'iv-cond', 'I would have taken the train (I / to know) about the traffic.', 'had I known', 'Условие о прошлом без if: had перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'I would be very proud of her (she / to be) my daughter.', 'were she', 'Условие без if: were перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'We would have missed the plane (it / not / to be) for your help.', 'had it not been', 'Без if: had, подлежащее, not и been.')
B(t, 'advanced', 'iv-cond', 'We would eat outside tonight (the weather / to be) better.', 'were the weather', 'Условие о настоящем без if: were перед подлежащим.')
B(t, 'advanced', 'iv-cond', 'I would have called you (I / to have) your number.', 'had I had', 'Условие о прошлом без if: had перед подлежащим.')
M(t, 'advanced', 'iv-cond', '___ any problems with your order, please contact us.', ['Should you have', 'Should you had', 'You should have', 'Should have you'], 'If ушёл: should, подлежащее, глагол без -s.')
M(t, 'advanced', 'iv-cond', '___ harder, he would have passed the test.', ['Had he studied', 'Did he study', 'Had he study', 'He had studied'], 'Условие о прошлом без if: had перед подлежащим.')
M(t, 'advanced', 'iv-cond', '___ I in your position, I would ask for a pay rise.', ['Were', 'Was', 'Am', 'Had'], 'Без if используется только were.')
W(t, 'advanced', 'iv-cond', 'Are you going to the beach tomorrow?', 'Should | the | weather | be | nice, | we | will | go | early.', 'Should перед подлежащим вместо if.')
X(t, 'advanced', 'iv-cond', "Hadn't we taken a map, we would have got lost.", 'Had we not taken a map, we would have got lost.', 'Без if not не сокращается и стоит после подлежащего.')
T(t, 'advanced', 'iv-cond', 'If I had seen the sign, I would have stopped.', 'Had', 'Had I seen the sign, I would have stopped.', 'If уходит, had встаёт перед подлежащим.')
T(t, 'advanced', 'iv-cond', 'If you should change your mind, just let me know.', 'Should', 'Should you change your mind, just let me know.', 'If уходит, should встаёт перед подлежащим.')
C(t, 'advanced', 'iv-cond', 'Dear Mr Hall, should {{1:you / to have}} any questions, please write to me. {{2:I / to know}} about the delay earlier, I would have told you at once. {{3:it / not / to be}} for the snow, the books would already be with you.',
  ['you have', 'Had I known', ['Had it not been', 'Were it not']], ['После should подлежащее и глагол.', 'Условие о прошлом без if: had перед подлежащим.', 'Без if: not после подлежащего.'])

t = 'iv_place'
B(t, 'medium', 'iv-place', 'When we came in, on the kitchen table (a huge cake / to stand).', 'stood a huge cake', 'Место впереди: глагол перед подлежащим.')
B(t, 'basic', 'iv-place', 'Behind our school (a small park / to be).', 'is a small park', 'Место впереди: is перед подлежащим.')
B(t, 'medium', 'iv-place', 'Into the classroom (the head teacher / to walk), and everyone stood up.', 'walked the head teacher', 'Направление впереди: глагол перед подлежащим.')
B(t, 'medium', 'iv-place', 'Down the hill (the children / to run), laughing and shouting.', 'ran the children', 'Направление впереди: глагол перед подлежащим.')
B(t, 'medium', 'iv-place', 'The door opened, and in (she / to come), wet from the rain.', 'she came', 'С местоимением порядок слов прямой.')
B(t, 'advanced', 'iv-participle', 'Attached (a copy of my passport / to be).', 'is a copy of my passport', 'Attached впереди: is перед подлежащим.')
M(t, 'medium', 'iv-place', 'At the top of the hill ___ an old castle.', ['stands', 'it stands', 'does stand', 'stand'], 'Место впереди: глагол перед подлежащим, без does.')
M(t, 'medium', 'iv-place', 'Out of the box ___!', ['jumped a little kitten', 'a little kitten did jump', 'did jump a little kitten', 'jumped did a little kitten'], 'Направление впереди: глагол, затем подлежащее.')
M(t, 'advanced', 'iv-participle', 'Gone ___ when we could leave our doors unlocked.', ['are the days', 'is the days', 'the days are', 'do the days'], 'Gone впереди: are перед подлежащим.')
W(t, 'medium', 'iv-place', 'What did you see in the garden?', 'Under | the apple tree | sat | a big | black | cat.', 'Место впереди: глагол перед подлежащим.')
W(t, 'basic', 'iv-place', 'Tell me about your new office.', 'Next to | my desk | is | a huge | window.', 'Место впереди: is перед подлежащим.')
X(t, 'medium', 'iv-place', 'On the wall did hang a beautiful old map.', 'On the wall hung a beautiful old map.', 'После места did не нужен.')
T(t, 'medium', 'iv-place', 'A tall man in a black coat stood at the door.', 'At the door', 'At the door stood a tall man in a black coat.', 'Место впереди: глагол перед подлежащим.')
C(t, 'medium', 'iv-place', "We opened Grandma's old box. Inside {{1:old letters / to be}}, and on top {{2:a small ring / to lie}}. “Here {{3:it / to be}}!” said Mum. “I lost it years ago.”",
  ['were old letters', 'lay a small ring', 'it is'], ['Место впереди: were перед подлежащим.', 'Место впереди: глагол перед подлежащим.', 'С местоимением порядок прямой.'])

t = 'iv_other'
B(t, 'medium', 'iv-compare', 'My father was a doctor, as (his father / to be).', 'was his father', 'As повторяет be перед подлежащим.')
B(t, 'medium', 'iv-compare', 'Elena loves jazz, as (most of her friends / to do).', 'do most of her friends', 'As повторяет do перед подлежащим.')
B(t, 'medium', 'iv-said', '“Come in,” (she / to say) with a smile.', 'she said', 'С местоимением после прямой речи порядок прямой.')
B(t, 'advanced', 'iv-may', 'May (your new home / to bring) you lots of happiness!', 'your new home bring', 'После may — подлежащее и глагол без -s.')
B(t, 'basic', 'iv-excl', 'What a lovely garden (you / to have)!', 'you have', 'Восклицание с what: порядок слов прямой.')
B(t, 'basic', 'iv-compare', 'He works much harder than (I / to do).', 'I do', 'С местоимением после than порядок прямой.')
M(t, 'medium', 'iv-compare', 'She was nervous before the exam, as ___ all her classmates.', ['were', 'was', 'did', 'had'], 'As повторяет be и согласуется с all her classmates.')
M(t, 'medium', 'iv-said', '“Sit down, please,” ___.', ['said the teacher', 'the teacher did say', 'did the teacher say', 'said she the teacher'], 'После прямой речи said стоит перед существительным.')
M(t, 'medium', 'iv-may', '___ the best team win!', ['May', 'Might', 'Do', 'Should'], 'Пожелание: may, подлежащее и глагол.')
W(t, 'advanced', 'iv-compare', 'How was Lisa at the wedding?', 'She | was | very | emotional, | as | was | her | mother.', 'As повторяет was перед подлежащим.')
W(t, 'medium', 'iv-excl', 'Did you enjoy the fireworks?', "Yes! | Weren't | they | amazing!", 'Восклицание в форме вопроса: weren’t перед подлежащим.')
X(t, 'medium', 'iv-excl', 'What a beautiful voice has she!', 'What a beautiful voice she has!', 'Восклицание с what: порядок слов прямой.')
T(t, 'medium', 'iv-may', 'I hope you have a long and happy life.', 'May', 'May you have a long and happy life.', 'Пожелание: may, подлежащее и глагол.')
C(t, 'advanced', 'iv-said', 'At the wedding everyone was happy. “Here {{1:the bride / to come}}!” someone shouted. The bride was nervous, as {{2:the groom / to be}}. “May {{3:you / to be}} happy for ever,” {{4:her grandmother / to say}}.',
  ['comes the bride', 'was the groom', 'you be', ['said her grandmother', 'her grandmother said']],
  ['После here глагол перед существительным.', 'As повторяет was перед подлежащим.', 'После may подлежащее и глагол.', 'После прямой речи said может стоять перед существительным.'])
