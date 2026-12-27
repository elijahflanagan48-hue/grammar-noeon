// Finished and issued work can always be read back: every format shows its full task.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const appNode={innerHTML:'',querySelectorAll(){return []}};
const ctx={document:{querySelector(){return appNode}},localStorage:{getItem(){return null}},module:{exports:{}},location:{hash:''}};
vm.createContext(ctx);
for(const file of ['app.js','accounts.js','practice-report.js'])vm.runInContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8').replace(/initialise\(\);/,''),ctx);
ctx.setNav=()=>{};
const dir=new URL('../data/exercises/',import.meta.url),byType=new Map();
for(const file of fs.readdirSync(dir).filter(n=>n.startsWith('part-')))for(const item of JSON.parse(fs.readFileSync(new URL(file,dir),'utf8')))if(!item.retired&&!byType.has(item.type))byType.set(item.type,item);
const items=[...byType.values()];assert.ok(items.length>=15);
const esc=vm.runInContext('escapeHtml',ctx);
const issued=ctx.issuedTasksMarkup(items);
assert.equal((issued.match(/<article class="issued-task">/g)||[]).length,items.length);
assert.ok(!/undefined|\{\{\d/.test(issued.replace(/undefined conditional/g,'')),'no raw markers');
for(const item of items)for(const text of [...(item.options||[]),...(item.starts||[]),...(item.endings||[]),...(item.sort_items||[]),...(item.sentences||[]),...(item.word_bank||[]),...(item.blocks||[])])assert.ok(issued.includes(esc(text)),item.id+': '+text);
// Teacher: untouched assignment shows the whole set, a started one shows answers plus the rest.
vm.runInContext("account.user={id:'t',role:'teacher'}",ctx);
const attempt=(n,status='draft')=>({id:'p',date:'2026-12-27T00:00:00Z',status,index:n,total:items.length,answers:items.slice(0,n).map(item=>({item,correct:false,fields:[{submitted:item.options?0:'x',correct:false,verified:true}]}))});
const open=async(data,id='p',student='s')=>{ctx.location.hash=student?`#student-work/${student}/${id}`:'#work/'+id;ctx.accountRequest=async()=>data;await ctx.renderWorkDetails(id,student);return appNode.innerHTML;};
vm.runInContext('bindPracticeReport=bindAccountHistory=bindAssignmentManagement=focusPendingTranslation=()=>{}',ctx);
const base={title:'Набор',student:{name:'Anna'},assignment:{id:'a',version:0,cancelled:false},items};
for(const status of ['draft','cancelled']){
  const html=await open({...base,attempt:attempt(0,status)});
  assert.equal((html.match(/class="issued-task"/g)||[]).length,items.length,status);
  assert.ok(html.includes('Управление заданием')&&html.includes('Редактировать'));
}
const started=await open({...base,attempt:attempt(3)});
assert.equal((started.match(/class="report-answer"/g)||[]).length,3);assert.equal((started.match(/class="issued-task"/g)||[]).length,items.length-3);
assert.ok(started.includes('<strong>Задание 4</strong>'));
const finished=await open({...base,attempt:attempt(items.length,'completed')});assert.ok(!finished.includes('issued-tasks'));
// A learner never gets unanswered tasks rendered, even if a payload carried them.
vm.runInContext("account.user={id:'s',role:'student'}",ctx);
assert.ok(!(await open({...base,assignment:null,student:null,attempt:attempt(0)},'p','')).includes('issued-task'));
// Multiple choice: right and chosen options are marked.
const mc=byType.get('multiple_choice'),wrong=mc.options.findIndex((_,n)=>!ctx.optionIsCorrect(mc,n));
const marked=ctx.taskPartsMarkup(mc,{fields:[{submitted:wrong,correct:false,verified:true}]});
assert.equal((marked.match(/is-right/g)||[]).length,1);assert.equal((marked.match(/is-missed/g)||[]).length,1);assert.equal((marked.match(/выбрано/g)||[]).length,1);
assert.ok(!ctx.taskPartsMarkup(mc).includes('is-right'),'no key marked in an unanswered task');
// Finished assignments have their own section.
const list=ctx.studentAssignmentSections([{practiceId:'d',title:'Done',status:'completed',index:1,total:1,created:'2026-12-27T00:00:00Z'},{practiceId:'n',title:'New',status:'assigned',index:0,total:1,created:'2026-12-27T00:00:00Z'}]);
assert.ok(list.indexOf('#work/n')<list.indexOf('Выполненные задания (1)')&&list.indexOf('Выполненные задания (1)')<list.indexOf('#work/d'));
assert.ok(!ctx.studentAssignmentSections([]).includes('Выполненные'));
console.log(`Work review: ${items.length} formats readable for teacher and learner, no unanswered keys for learners.`);
