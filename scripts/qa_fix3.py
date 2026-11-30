import json,glob,re
R={
'src-u01-039':'At 8 yesterday evening he (to sit) at his desk and (to read) emails.',
'src-u01-079':'When I started the course, she (to learn) English already for 3 years.',
'src-u01-095':'I missed the announcement because I (to talk) to a colleague at the back.',
'src-u01-097':"I didn't call because he (to sleep) in the next room.",
'src-u02-048':'She (to spend) three wonderful weeks in Southeast Asia last year.',
'src-u02-060':'They (to receive) your email by Monday morning and will answer you soon.',
'src-u02-068':'Usually she (to come) to the office at 8, but today she had an early appointment.',
'src-u02-069':'She (to work) from 9 to 5 every weekday and then switches off completely.',
'src-u02-082':'I (to go) to the countryside again next summer. I (to go) every year since I (to be) a child.',
'src-u04-086':"I don't think you understood the rule because you (to make) many mistakes in the test.",
'src-u04-087':'I (to want) to show you the new trainers I (to buy) yesterday.',
'src-u05-003':"He (to look) through all the reports by tomorrow's conference.",
'src-u05-081':'He (to sit) in his home office when a message suddenly arrived on his phone.',
'src-u06-006':'Mary is thrilled because she (to win) a cash prize in an online competition.',
'src-u06-061':'He (to publish) many interesting articles lately, from technology to climate change.',
'src-u07-007':'The USA and Britain (to be) close allies in many conflicts of the twentieth century.',
'src-u07-010':"On 1 January many people (to make) New Year's resolutions and try to keep them.",
'src-u07-062':'Under that leader the country (to become) a more united state.',
'src-u07-067':'We (to try) to find a solution to this problem for many years without success.',
'src-u07-070':'The rock songs of that era (to be) very popular for many decades.',
'src-u09-006':'Last month, she (to buy) new headphones and then she (to lose) them on the way home.',
'src-u09-019':'I (to do) only half the work so far and the deadline is tomorrow.',
'src-u09-065':'The famous actor (to be) born in a tiny town but became a global star.',
}
def fillans(p,ans):
    cues=list(re.finditer(r'\(([^()]*)\)',p)); t=p
    for m,a in reversed(list(zip(cues,ans))): t=t[:m.start()]+a+t[m.end():]
    return t
n=0
for f in sorted(glob.glob('data/exercises/part-*.json')):
    d=json.load(open(f,encoding='utf-8')); ch=False
    for it in d:
        if it['id'] in R:
            it['prompt']=R[it['id']]
            if 'answer_text' in it: it['answer_text']=fillans(it['prompt'],[b['answer'] for b in it['blanks']])
            ch=True;n+=1
            assert len(re.findall(r'\(([^()]*)\)',it['prompt']))==len(it['blanks']),it['id']
    if ch: open(f,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print(n)
