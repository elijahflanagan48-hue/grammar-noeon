import json,glob,re,sys
E={
'src-u01-025':'Mia cannot visit tomorrow. She (to stay) home. At six tomorrow evening she (to pack) her bags.',
'src-u04-004':'When we left at noon, cold rain (to pour) for hours.',
'src-u10-076':'When Kyle turned ten, he (already / to win) two chess cups.',
'bal-20261030-present-perfect-continuous-147':'Your voice sounds weak. "(you / to shout) at the match all afternoon?"',
'bal-20261030-present-perfect-continuous-184':'The windows are all steamed up. (someone / to cook) pasta all afternoon?',
'bal-20261030-past-perfect-097':'Aunt Kate gave me this ring in 2020. Before that, it (to belong) to her mother.',
'bal-20261030-past-perfect-194':'Passengers were worried because the last ferry (already / to depart) without them.',
'bal-20261030-past-perfect-220':'By the time the rescue team arrived on Friday morning, road conditions across the mountain pass (to worsen) badly.',
'bal-20261030-past-perfect-continuous-002':'Our hands were dirty. My sister (to dig) all morning. I (to plant) flowers.',
'bal-20261030-past-perfect-continuous-010':'Both friends felt tired. Lucy (to carry) heavy bags all day. Ryan (to clean) the yard.',
'bal-20261030-past-perfect-continuous-035':'Our local club closed last autumn after thirty years. Members (to meet) there every Friday for years, and numbers (to fall) steadily.',
'bal-20261030-past-perfect-continuous-051':'Nora finally won the chess prize last Tuesday. She (to train) every morning for months, and her brother (to check) her moves.',
'bal-20261030-past-perfect-continuous-202':"When Friday's concert began, Emma (to practise) her song for weeks.",
'bal-20261030-past-perfect-continuous-213':'The dog looked guilty. It (to dig) near the flowers all morning.',
'bal-20261030-past-perfect-continuous-236':'The pipes broke because the water in them (to freeze) night after night.',
'bal-20261030-future-continuous-084':'In a century, our descendants (to judge) us, and they (to ask) why we did so little.',
'bal-20261030-future-continuous-100':'(you / to go) to the shops at five? Could you buy some bread?',
'bal-20261030-future-continuous-124':'The bill comes in a minute. (you / to pay) by card or in cash?',
'bal-20261030-future-continuous-137':'(the minister / to make) a statement at noon tomorrow?',
'bal-20261030-future-continuous-144':'I am planning the summer trip now. "(you / to join) us at the lake from Friday until Sunday?"',
'bal-20261030-future-continuous-156':'At noon tomorrow, the prime minister (to visit) the flood-hit areas.',
'bal-20261030-future-continuous-175':'From June to September, families (to enjoy) this new playground.',
'bal-20261030-future-continuous-226':'At eight tomorrow, the whole class (to laugh) at our clumsy school play.',
'ext-20261030-present-perfect-mc-007':"Oh no! Someone ___ my blue glass, and now it's on the floor.",
'ext-20261030-present-perfect-continuous-ob-028':"Owen's shirt has blue paint on it. He (to paint) the fence all day.",
'ext-20261030-present-perfect-continuous-ob-056':'"Why are your faces red?" "Lily (to cycle) fast. Dan (to carry) heavy boxes since noon."',
'ext-20261030-past-simple-mc-028':'Kate ___ her colourful landscape painting just before the art show began yesterday.',
'ext-20261030-past-perfect-ob-018':'Alan moved to France in 2021. Before that, he (to teach) English in Spain.',
'ext-20261030-past-perfect-mc-016':'Hardly ___ the meeting begun when the protesters walked in.',
'ext-20261030-past-perfect-continuous-ob-007':'How long (you / to drive) when the tyre went flat?',
'ext-20261030-past-perfect-continuous-ob-013':'The cat looked guilty — it (to sit) on the cake for ages.',
'ext-20261030-past-perfect-continuous-ob-044':"The athlete's collapse was hardly surprising; she (to push) herself too hard for months.",
'ext-20261030-future-continuous-ob-002':"Don't call at nine tomorrow — I (to sleep).",
'ext-20261030-future-continuous-ob-005':'"(you / to pass) the post office at noon?" Could you post this letter?',
'ext-20261030-future-continuous-ob-010':"I (to see) Grandma at one on Sunday, so I'll give her your card.",
'ext-20261030-future-continuous-ob-018':'At ten tomorrow the captain (to make) an announcement.',
'ext-20261030-future-continuous-ob-047':"I (to pass) the bakery at five, so I'll pick up some bread.",
'ext-20261030-future-continuous-cl-005':'From June to August, Jack {{1:teach}} English in Spain. Last week, he {{2:sign}} his papers. That friendly school {{3:welcome}} students from many countries.',
'ext-20261030-future-perfect-continuous-mc-003':'The swimming session starts at eight tomorrow and ends at noon. The kids will be starving by lunch because they ___ all morning.',
}
REPL={'bal-20261030-future-continuous-110':('I want the car at five this afternoon. (you / to use) it then?',[('use','Will you be using',['Will you be using'])])}
n=0
for f in sorted(glob.glob('data/exercises/part-*.json')):
    d=json.load(open(f,encoding='utf-8')); ch=False
    for it in d:
        i=it['id']
        if i in E or i in REPL:
            if i in REPL:
                p,bl=REPL[i]
                for b,(base,ans,acc) in zip(it['blanks'],bl):
                    old=b['answer']; b.update(base_verb=base,answer=ans,accepted_answers=acc)
                    b['explanation_ru']=b['explanation_ru'].replace(old,ans)
                it['explanation_ru']=re.sub('Основной ответ: [^.]*\\.','Основной ответ: '+bl[0][1]+'.',it['explanation_ru'])
            else: p=E[i]
            it['prompt']=p
            if it['type']=='open_brackets':
                cues=list(re.finditer(r'\(([^()]*)\)',p)); ans=[b['answer'] for b in it['blanks']]
                assert len(cues)==len(ans),(i,cues,ans)
                t=p
                for m,a in reversed(list(zip(cues,ans))): t=t[:m.start()]+a+t[m.end():]
                it['answer_text']=t
            if it['type']=='multiple_choice':
                a=it['options'][it['correct_option_index']]; full=p.replace('___',a); it['answer']=full; it['summary']=full
            ch=True;n+=1
    if ch: open(f,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print('edited',n,'of',len(E)+len(REPL))
