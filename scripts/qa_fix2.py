import json,glob,re
S={ # id: [(old,new),...] applied to every string field of the item (prompt, answer_text, options, answer, summary, blanks answers/base/accepted)
'src-u04-099':[('feel completely refreshed','feel great')],
'src-u06-021':[("please don't disturb her","please be quiet")],
'src-u06-047':[('intensively','hard')],
'src-u07-035':[('misses the scenery enormously','misses the hills very much')],
'src-u08-069':[('(to dislike)','(to hate)'),('dislikes','hates'),("'dislike'",'hate')],
'src-u10-038':[('unusually quiet','very quiet')],
'new-translation-012':[('calculations','reports'),('расчёты','отчёты')],
'bal-20261030-present-simple-011':[('something vegetarian','fish')],
'bal-20261030-present-simple-019':[('(to tidy)','(to clean)'),('tidies','cleans')],
'bal-20261030-present-simple-083':[('his temper, even under pressure','his keys, even when he is in a hurry')],
'bal-20261030-present-simple-100':[('apologise','say sorry')],
'bal-20261030-present-simple-138':[('while he shaves','while he eats breakfast')],
'bal-20261030-present-continuous-152':[('camper van','small van')],
'bal-20261030-future-simple-077':[('organise the party','plan the party')],
'bal-20261030-future-simple-142':[('the comet (to pass) close to Earth','the rocket (to pass) close to the Moon')],
'bal-20261030-future-perfect-177':[('the swelling','the pain')],
'bal-20261030-future-perfect-continuous-088':[("She starts her journey at six tomorrow morning and gets home at ten tomorrow night. By the time she gets home, she'll be exhausted: she (to travel) since six that morning.","She leaves at six tomorrow morning and gets home at ten at night. By then, she (to travel) for sixteen hours.")],
'ext-20261030-present-simple-ob-009':[('sunlight and fresh water to grow strong','water and light to grow')],
'ext-20261030-present-simple-ob-021':[('Owls','Cats')],
'ext-20261030-present-simple-mc-013':[('old French verb','old French word')],
'ext-20261030-present-continuous-ob-036':[('a fascinating biography of Churchill','a fascinating book about Churchill')],
'ext-20261030-present-continuous-cl-013':[('strangely','badly')],
'ext-20261030-present-perfect-ob-021':[('petrol','bread')],
}
def sub(o,old,new):
    if isinstance(o,str): return o.replace(old,new)
    if isinstance(o,list): return [sub(x,old,new) for x in o]
    if isinstance(o,dict): return {k:(v if k in('id','rule_refs','tags') else sub(v,old,new)) for k,v in o.items()}
    return o
n=0;seen=set()
for f in sorted(glob.glob('data/exercises/part-*.json')):
    d=json.load(open(f,encoding='utf-8')); ch=False
    for k,it in enumerate(d):
        if it['id'] in S:
            new=it
            for old,nw in S[it['id']]: new=sub(new,old,nw)
            if new!=it: d[k]=new; ch=True; n+=1; seen.add(it['id'])
    if ch: open(f,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print(n,len(S),set(S)-seen)
