import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
// Participles: банк — ссылки на правило, проверка ключей, неверные формы, регистрация раздела.
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
execFileSync('python3',['-B','scripts/build_cloudflare.py'],{cwd:new URL('..',import.meta.url),stdio:'ignore'});
const {grade}=await import('../cloudflare/generated/checker.mjs');
const {exerciseSection,targetSection,exerciseTenses,supportedResponseContract}=await import('../cloudflare/generated/selection.mjs');
const ids=new Set([...read('content/theory/14-participles-rule.html').matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
const index=JSON.parse(read('data/exercises/index.json'));
const bank=index.parts.filter(p=>p.section==='participles').flatMap(p=>JSON.parse(read(p.file)));
assert.equal(bank.length,1053);assert.equal(index.sections.participles,1053);assert.equal(new Set(bank.map(i=>i.id)).size,1053);
let wrong=0;const targets={};
for(const i of bank){
  assert.equal(exerciseSection(i),'participles');assert(supportedResponseContract(i));assert(exerciseTenses(i).every(t=>targetSection(t)==='participles'),i.id);
  for(const t of exerciseTenses(i))targets[t]=(targets[t]||0)+1;
  for(const r of i.rule_refs)assert(ids.has(r.split('#')[1]),i.id+' '+r);
  if(i.options){assert.equal(new Set(i.options).size,4);i.options.forEach((_,n)=>assert.equal(grade(i,n).correct,n===i.correct_option_index,i.id));continue;}
  const keys=(i.blanks||[i]).map(b=>b.accepted_answers);
  keys.forEach((list,n)=>list.forEach(a=>assert(grade(i,keys.map((k,m)=>m===n?a:k[0])).correct,i.id+': '+a)));
  if(i.type==='error_fix')assert(!grade(i,i.prompt).correct,i.id+': засчитана ошибка');
  if(['error_fix','transformation'].includes(i.type))assert(grade(i,keys[0][0].replaceAll(',','')).correct,i.id+': без запятых');
  if(['open_brackets','context_cloze'].includes(i.type))i.blanks.forEach((b,n)=>{
    const put=a=>grade(i,keys.map((k,m)=>m===n?a:k[0])).correct,low=b.accepted_answers.map(a=>a.toLowerCase());
    assert(put(b.answer.toUpperCase())&&put('  '+b.answer.toLowerCase()+' '),i.id);
    for(const a of [b.base_verb,'to '+b.base_verb,'having '+b.answer,'was '+b.answer,b.answer.replace(/ing$/,'ed'),b.answer.replace(/ed$/,'ing')])if(!low.includes(a.toLowerCase())){assert(!put(a),i.id+': засчитано '+a);wrong++;}
  });
  if(i.type==='word_order'){assert.equal(i.blocks.join(' ').split(/\s+/).sort().join(' '),i.answer_text.split(/\s+/).sort().join(' '),i.id);assert(!grade(i,i.blocks.join(' ')).correct,i.id);}
}
assert.equal(Object.keys(targets).length,16);for(const t in targets){assert(targets[t]>=16,t);assert(read('app.js').includes(`"id": "${t}"`),t);}
for(const [,t] of read('participles-map-data.js').matchAll(/target: '(pt_\w+)'/g))assert(targets[t],t);
assert(!/participles:[^\n]*soon: true/.test(read('app.js')));
console.log(`Participles bank passed: ${bank.length} items, ${Object.keys(targets).length} topics, ${wrong} wrong forms rejected.`);
