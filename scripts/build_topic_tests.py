# -*- coding: utf-8 -*-
"""Five sealed, parallel assessment forms per topic (Modals, Reported, Nouns, Speaking, Infinitive, Conditionals, Participles, Inversion).

Source: content/assessments/<topic>-authored.txt, one question per line:
  OB|level|tag|anchor|prompt with one (bracket)|key~accepted alternative|explanation_ru
  MC|level|tag|anchor|prompt without brackets|correct~distractor~distractor~distractor|explanation_ru
Forms are parallel: position N has the same format, level and subtopic tag in all five tests.
The training bank is read-only; no prompt or completed sentence may repeat the bank or another test.
"""
from pathlib import Path
from collections import Counter
import json,re,hashlib,csv,sys
R=Path(__file__).resolve().parents[1]
DAY='2026-12-02'
TOPICS={
 'modals':dict(prefix='mv',rule='content/modals/08-modals.html',theory='08-modals.html',ob=14,mc=11),
 'reported':dict(prefix='rp',rule='content/theory/08-reported.md',theory='08-reported-rule.html',ob=16,mc=9),
 'nouns':dict(prefix='nn',rule='content/theory/09-nouns.md',theory='09-nouns-rule.html',ob=15,mc=10),
 'speaking':dict(prefix='sp',rule='content/theory/10-speaking-verbs-rule.html',theory='10-speaking-verbs-rule.html',ob=16,mc=9),
 'infinitive':dict(prefix='ig',rule='content/infinitive/11-infinitive-gerund-rule.html',theory='11-infinitive-gerund-rule.html',ob=20,mc=5),
 'conditionals':dict(prefix='cd',rule='content/conditionals/12-conditionals-rule.html',theory='12-conditionals-rule.html',ob=20,mc=5),
 'participles':dict(prefix='pt',rule='content/participles/14-participles-rule.html',theory='14-participles-rule.html',ob=17,mc=8,day='2026-12-27'),
 'inversion':dict(prefix='iv',rule='content/inversion/13-inversion-rule.html',theory='13-inversion-rule.html',ob=19,mc=6,day='2026-12-27',contract=False),
}
LEVELS=dict(basic=8,medium=12,advanced=5)
norm=lambda s:' '.join(re.findall(r'[^\W_]+',s.casefold()))
SHORT={'would':"'d",'had':"'d",'will':"'ll",'is':"'s",'has':"'s",'are':"'re",'have':"'ve",'am':"'m"}
def variants(keys,contract=True):
 # В инверсии первым стоит вспомогательный глагол перед подлежащим: сокращать его нельзя (had we → 'd we).
 out=list(keys)
 if not contract:return out
 for k in keys:
  first,_,rest=k.partition(' ')
  if rest and first in SHORT:out.append(SHORT[first]+' '+rest)
  for a,b in (('ise','ize'),('isation','ization'),('travelled','traveled'),('cancelled','canceled')):
   if a in k:out.append(k.replace(a,b))
 return list(dict.fromkeys(out))
def read_authored(topic):
 tests=[];cur=None
 for raw in (R/f'content/assessments/{topic}-authored.txt').read_text().splitlines():
  line=raw.strip()
  if not line or line.startswith('#'):continue
  if line.startswith('TEST '):cur=[];tests.append(cur);continue
  parts=line.split('|');assert len(parts)==7,(topic,len(tests),line)
  cur.append(parts)
 return tests
def build(topic,seen):
 c=TOPICS[topic];day=c.get('day',DAY);V=f'assessment-{topic}-{day}.1';theory=(R/'content/theory'/c['theory']).read_text()
 raw=read_authored(topic);assert len(raw)==5,(topic,len(raw))
 shape=[(p[0],p[1],p[2]) for p in raw[0]]
 tests=[];ledger=[]
 for t,rows in enumerate(raw,1):
  assert len(rows)==25,(topic,t,len(rows))
  assert [(p[0],p[1],p[2]) for p in rows]==shape,(topic,t,'forms are not parallel',[k+1 for k,(a,b) in enumerate(zip([(p[0],p[1],p[2]) for p in rows],shape)) if a!=b])
  items=[];mc=0
  for n,(typ,level,tag,anchor,prompt,keys,why) in enumerate(rows,1):
   assert typ in('OB','MC') and level in LEVELS,(topic,t,n)
   assert f'id="{anchor}"' in theory,(topic,t,n,'anchor',anchor)
   ident=f'assess-{c["prefix"]}-v1-t{t}-q{n:02d}';ref=[f'{c["rule"]}#{anchor}'];keys=[k.strip() for k in keys.split('~')]
   why=why.strip();assert why and re.search('[а-яё]',why,re.I),(ident,'explanation')
   item=dict(id=ident,type='open_brackets'if typ=='OB'else'multiple_choice',level=level,topic=topic,content_version=V,assessment_id=f'{topic}-{t}',response_contract='bounded-v1',prompt=prompt,practice_tenses=[tag],tags=[tag],rule_refs=ref,title='Раскройте скобки.'if typ=='OB'else'Выберите один правильный ответ.')
   if typ=='OB':
    m=list(re.finditer(r'\(([^()]+)\)',prompt));assert len(m)==1,(ident,'one bracket')
    assert 1<=len(keys)<=3,(ident,keys)
    cue=m[0][1].strip();blank=dict(id=ident+'-b1',base_verb=cue,answer=keys[0],accepted_answers=variants(keys,c.get('contract',True)),tense_or_construction=tag,rule_refs=ref,explanation_ru=why)
    if '/' in cue:blank['supplied_words']=[w.strip() for w in cue.split('/')]
    item['blanks']=[blank];item['answer_text']=prompt[:m[0].start()]+keys[0]+prompt[m[0].end():];item['explanation_ru']=why
   else:
    assert '(' not in prompt and ')' not in prompt,(ident,'brackets in a choice prompt are rendered as gaps')
    assert len(keys)==4 and len({k.casefold().replace('’',"'") for k in keys})==4,(ident,keys)
    pos=(t+mc*3)%4;mc+=1;opts=keys[1:];opts.insert(pos,keys[0])
    item.update(options=opts,correct_option_index=pos,answer=keys[0],explanation_ru=why)
   for s in {norm(prompt),norm(item.get('answer_text',''))}-{''}:
    assert s not in seen,(ident,'repeats the bank or another test',prompt);seen.add(s)
   items.append(item)
   ledger.append(dict(test=t,position=n,id=ident,tag=tag,level=level,type=item['type'],anchor=anchor))
  lv=Counter(i['level'] for i in items);ty=Counter(i['type'] for i in items)
  assert lv==LEVELS,(topic,t,lv);assert ty=={'open_brackets':c['ob'],'multiple_choice':c['mc']},(topic,t,ty)
  tests.append(dict(id=f'{topic}-{t}',topic=topic,number=t,title=f'Тест {t}',version=V,items=items))
 payload=json.dumps(tests,ensure_ascii=False,indent=2)+'\n'
 seal=dict(version=V,sha256=hashlib.sha256(payload.encode()).hexdigest(),forms={x['id']:hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True).encode()).hexdigest() for x in tests})
 lock=R/f'content/assessments/{topic}.lock.json'
 if lock.exists() and '--reseal' not in sys.argv:assert json.loads(lock.read_text())==seal,f'{topic}: sealed assessment changed; review and run with --reseal (only before publication).'
 else:lock.write_text(json.dumps(seal,indent=2)+'\n')
 (R/f'content/assessments/{topic}.json').write_text(payload)
 out=R/f'docs/review/{topic.upper()}-TESTS-{day}';out.mkdir(parents=True,exist_ok=True)
 with (out/'blueprint.csv').open('w') as f:
  w=csv.DictWriter(f,fieldnames=ledger[0]);w.writeheader();w.writerows(ledger)
 print(f'{topic}: 5 sealed parallel forms / 125 questions / {c["ob"]}+{c["mc"]} / 8-12-5 levels / {len(set(r["tag"] for r in ledger))} subtopics.')
def main():
 bank=[x for p in sorted((R/'data/exercises').glob('part-*.json')) for x in json.loads(p.read_text())]
 old=[x for tp in ('tenses','comparison','passive') for t in json.loads((R/f'content/assessments/{tp}.json').read_text()) for x in t['items']]
 seen={norm(s) for x in bank+old for s in (x.get('prompt',''),x.get('answer_text','')) if s}
 only=[a for a in sys.argv[1:] if not a.startswith('--')] or [t for t in TOPICS if (R/f'content/assessments/{t}-authored.txt').exists()]
 for topic in only:build(topic,seen)
if __name__=='__main__':main()
