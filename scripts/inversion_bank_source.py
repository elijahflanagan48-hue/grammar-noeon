#!/usr/bin/env python3
"""Инверсия: исходник банка (200 заданий, 16.12.2026). Авторские предложения, не копии упражнений из учебников.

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
W(t, 'basic', 'iv-embedded', 'Where is the history lecture?', "Sorry, | I'm | not | sure | where | it | is.", 'После not sure where глагол стоит в конце.')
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
