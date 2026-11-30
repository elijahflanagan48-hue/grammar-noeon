import json,glob,hashlib
EX={
'pv5-s046':'At that moment — процесс в момент речи в прошлом: новых игроков представляли публике, пассив Past Continuous (were being introduced).',
'pv5-s084':'At the moment — процесс сейчас: картины чистят специалисты, пассив Present Continuous (are being cleaned).',
'pv5-s108':'Right now — процесс сейчас: фотографии делает школьный фотограф, пассив Present Continuous (are being taken).',
'pv5-s167':'By the time the doctor came — действие раньше момента в прошлом: Past Perfect Passive (had been bandaged).',
'pv5-s172':'Right now — процесс сейчас: письма сортируют вручную, пассив Present Continuous (are being sorted).',
'pv5-s228':'At this very moment — процесс сейчас: голоса подсчитывают, пассив Present Continuous (are being counted).',
'pv5-s431':'By the time the ambulance arrived — раньше момента в прошлом: Past Perfect Passive (had been carried).',
'pv5-s509':'This is the first time — Present Perfect; женщину избрали, значит пассив: has been elected.',
}
REPL={'pv7-D2-353':[('Colorful','Colourful')],'pv7-D4-016':[('the subway','the tunnel')]}
n=0
for f in sorted(glob.glob('data/exercises/part-*.json')):
    d=json.load(open(f,encoding='utf-8'));ch=False
    for it in d:
        i=it['id']
        if i in EX:
            it['explanation_ru']=EX[i]
            for b in it.get('blanks',[]): b['explanation_ru']=EX[i]
            ch=True
        if i in REPL:
            for a,b in REPL[i]:
                for k in ('prompt','answer_text','summary'):
                    if isinstance(it.get(k),str): it[k]=it[k].replace(a,b)
                if isinstance(it.get('options'),list): it['options']=[x.replace(a,b) for x in it['options']]
            ch=True
        if it.get('topic')=='passive' and it.get('type')=='multiple_choice' and it.get('options') and 'correct_option_index' in it:
            o=it['options']; k=it['correct_option_index']; n=len(o)
            t=int(hashlib.md5(i.encode()).hexdigest(),16)%n
            if t!=k:
                c=o[k]; rest=[x for j,x in enumerate(o) if j!=k]; rest.insert(t,c)
                perm=[j for j in range(len(o)) if j!=k]; perm.insert(t,k)   # new position -> old index
                inv={old:new for new,old in enumerate(perm)}
                it['options']=rest; it['correct_option_index']=t
                if 'accepted_option_indices' in it: it['accepted_option_indices']=sorted(inv[x] for x in it['accepted_option_indices'])
                ch=True
    if ch: open(f,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
