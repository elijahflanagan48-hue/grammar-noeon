import json,glob,re
def fillans(p,ans):
    cues=list(re.finditer(r'\(([^()]*)\)',p)); t=p
    for m,a in reversed(list(zip(cues,ans))): t=t[:m.start()]+a+t[m.end():]
    return t
cand=[]
files={}
for f in sorted(glob.glob('data/exercises/part-*.json')):
    d=json.load(open(f,encoding='utf-8')); files[f]=d
    for it in d:
        p=it.get('prompt','')
        if it.get('type')=='open_brackets' and p.startswith('By the time ') and p.count('. ')==0 and p.count(',')>=1 and p.endswith('.') and '—' not in p and '"' not in p:
            cl,rest=p[len('By the time '):].split(', ',1)
            if re.search(r'\(',cl): continue
            cand.append((it,cl,rest))
print(len(cand))
N=min(len(cand),175)
for it,cl,rest in cand[:N]:
    rest=rest.rstrip('.')
    new=rest[0].upper()+rest[1:]+' by the time '+cl+'.'
    # lowercase of clause first word is already lowercase ('the','you'); names keep case
    it['prompt']=new
    if 'answer_text' in it: it['answer_text']=fillans(new,[b['answer'] for b in it['blanks']])
    assert len(re.findall(r'\(([^()]*)\)',new))==len(it['blanks'])
for f,d in files.items(): open(f,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
for it,_,_ in cand[:5]: print(it['prompt'],'|',it['answer_text'])
