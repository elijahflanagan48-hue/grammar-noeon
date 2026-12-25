import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
// Inversion: правило, ссылки банка на правило, проверка ответов и регистрация файлов.
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
execFileSync('python3',['-B','scripts/build_cloudflare.py'],{cwd:new URL('..',import.meta.url),stdio:'ignore'});
const {grade}=await import('../cloudflare/generated/checker.mjs');
const {exerciseSection,targetSection,exerciseTenses,supportedResponseContract}=await import('../cloudflare/generated/selection.mjs');
const ctx={CSS:{escape:x=>x}};vm.createContext(ctx);
vm.runInContext(read('inversion.js')+';globalThis.h=inversionRuleHtml();globalThis.p=inversionRuleHtml("x-");globalThis.raw=INVERSION_RULE_CONTENT;globalThis.out=IV_BASE.flatMap((b,i)=>b.tr.map((_,j)=>ivMachineOut(i,j)));globalThis.find=IV_FIND.map((_,i)=>ivFindOut(i));',ctx);
assert.equal(read('content/theory/13-inversion-rule.html').trim(),ctx.raw.trim(),'node scripts/build_inversion_rule.mjs');
const ids=[...ctx.raw.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const m of [...ctx.raw.matchAll(/href="#(iv-[^"]+)"/g),...ctx.find.join('').matchAll(/href="#(iv-[^"]+)"/g)])assert(ids.includes(m[1]),m[1]);
assert(ctx.h.includes('href="#theory/inversion/iv-never"')&&ctx.p.includes('id="x-iv-never"'));
assert.equal(ctx.out.length,18);assert(ctx.out.every(x=>!/undefined/.test(x)));
let wrong=0;
const index=JSON.parse(read('data/exercises/index.json'));
const bank=index.parts.filter(p=>p.section==='inversion').flatMap(p=>JSON.parse(read(p.file)));
assert.equal(bank.length,1100);assert.equal(index.sections.inversion,1100);
for(const i of bank){
  assert.equal(exerciseSection(i),'inversion');assert(supportedResponseContract(i));assert(exerciseTenses(i).every(t=>targetSection(t)==='inversion'),i.id);
  for(const r of i.rule_refs)assert(ids.includes(r.split('#')[1]),i.id+' '+r);
  if(i.options){assert(grade(i,i.correct_option_index).correct);i.options.forEach((_,n)=>assert.equal(grade(i,n).correct,n===i.correct_option_index,i.id));continue;}
  const keys=(i.blanks||[i]).map(b=>b.accepted_answers);
  keys.forEach((list,n)=>list.forEach(a=>assert(grade(i,keys.map((k,m)=>m===n?a:k[0])).correct,i.id+': '+a)));
  // прямой порядок слов вместо инверсии не засчитывается (кроме мест, где обе формы верны и обе перечислены в ключе: than, as)
  if(i.type==='error_fix')assert(!grade(i,i.prompt).correct,i.id);
  // целые предложения: лишняя или пропущенная запятая не делает ответ неверным
  if(['error_fix','transformation'].includes(i.type)){assert(grade(i,keys[0][0].replaceAll(',','')).correct,i.id+': без запятых');assert(grade(i,keys[0][0].replace(/ (did|had|can|do|does|must) /,', $1 ')).correct,i.id+': лишняя запятая');}
  if(['open_brackets','context_cloze'].includes(i.type))i.blanks.forEach((b,n)=>{
    const t=b.answer.split(' '),words=(b.supplied_words||[]).filter(w=>w!=='not'&&!/^(can|should|must|ever)$/.test(w)),subj=words[0]||'';
    const put=a=>grade(i,keys.map((k,m)=>m===n?a:k[0])).correct;
    if(subj&&/^(do|does|did|have|has|had|is|are|was|were|can|could|will|should|must)$/i.test(t[0])&&b.answer.slice(t[0].length+1).startsWith(subj)){const rest=b.answer.slice(t[0].length+1+subj.length).trim();assert(!put([subj,t[0],rest].join(' ').trim()),i.id+': засчитан прямой порядок');wrong++;}
    else if(subj&&b.answer.startsWith(subj)){const r=b.answer.slice(subj.length).trim();if(r&&!['stood'].includes(r)&&!b.accepted_answers.includes(r+' '+subj)){assert(!put('did '+subj+' '+r),i.id);assert(!put(r+' '+subj),i.id);wrong++;}}
    assert(put(b.answer.toUpperCase())&&put('  '+b.answer+' '),i.id);
  });
  if(i.type==='word_order'){assert.deepEqual([...i.blocks].sort(),[...i.blocks].sort());assert.equal(i.blocks.join(' ').split(/\s+/).sort().join(' '),i.answer_text.split(/\s+/).sort().join(' '),i.id);assert(!grade(i,i.blocks.join(' ')).correct,i.id);}
}
for(const f of ['inversion.js','inversion.css']){assert(read('index.html').includes(f));assert(read('sw.js').includes(f));assert(read('scripts/build_cloudflare.py').includes(f));}
assert(JSON.parse(read('data/theory.json')).some(t=>t.id==='inversion'));
console.log(`Inversion passed: ${bank.length} items, ${ids.length} anchors, ${wrong} wrong word orders rejected.`);
