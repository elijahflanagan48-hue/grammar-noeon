// Themed tests: sealed content, keys through the Worker grader, teacher-only library, assignment to a student, no keys before submission.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';import {Miniflare,convertV4MiniflareOptions} from 'miniflare';import {build} from 'esbuild';
import {sqlStatements} from '../scripts/sql-statements.mjs';import {grade} from '../cloudflare/generated/checker.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),dir=path.join(root,'content/assessments/themed');
const js=fs.readFileSync(path.join(root,'themed-tests.js'),'utf8'),tests=[];
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&!f.endsWith('.lock.json'))){
  const raw=fs.readFileSync(path.join(dir,f)),t=JSON.parse(raw),lock=JSON.parse(fs.readFileSync(path.join(dir,f.replace('.json','.lock.json'))));
  assert.equal(createHash('sha256').update(raw).digest('hex'),lock.sha256,f+': sealed test changed');tests.push(t);
  assert.equal(t.items.length,t.chapters.reduce((n,c)=>n+(c.count||5),0));assert.match(js,new RegExp(`\\b${t.theme}:\\{`));
  for(const c of t.chapters)assert(fs.existsSync(path.join(root,'cloudflare/public/themed',`${t.theme}-${c.scene}.webp`)),c.scene);
  const rests=js.match(new RegExp(`\\b${t.theme}:\\{[\\s\\S]*?\\n    \\}(,rests:.*)?`))?.[1]||'';
  for(const [,scene] of rests.matchAll(/\['([a-z]+)','[А-Я]/g))assert(fs.existsSync(path.join(root,'cloudflare/public/themed',`${t.theme}-${scene}.webp`)),scene);
  if(t.lang==='en')assert(!/[а-яё]/i.test(JSON.stringify(t)),t.id+': English test has Russian text');
  if(js.includes(`    ${t.theme}:{comic`))for(let n=1;n<=t.items.length;n++)assert(fs.existsSync(path.join(root,'cloudflare/public/themed',`${t.theme}-q${String(n).padStart(2,'0')}.webp`)),'frame '+n);
  for(const i of t.items){
    assert.equal(i.assessment_id,t.id);
    if(i.options)for(let n=0;n<4;n++)assert.equal(grade(i,n).correct,n===i.correct_option_index,i.id);
    else{for(const a of i.blanks[0].accepted_answers)assert(grade(i,[a]).correct,i.id+' '+a);assert(!grade(i,[i.blanks[0].base_verb]).correct,i.id);}
  }
}
assert.match(js,/assessmentQuestion\(\{\.\.\.i,topic:'passive'\}/,'same brackets for tenses and passive: no hint');
const publicText=fs.readdirSync(path.join(root,'cloudflare/public'),{recursive:true}).filter(f=>/\.(js|json|html)$/.test(f)).map(f=>fs.readFileSync(path.join(root,'cloudflare/public',f),'utf8'));
for(const t of tests)assert(!publicText.some(s=>s.includes(t.items[0].prompt)),'questions are not in public files');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'themed-')),out=path.join(tmp,'w.mjs');
await build({entryPoints:[path.join(root,'cloudflare/worker.mjs')],outfile:out,bundle:true,format:'esm',platform:'neutral',external:['node:crypto']});
const options={name:'themed',modules:true,script:fs.readFileSync(out,'utf8'),compatibilityDate:'2026-10-26',bindings:{PUBLIC_ORIGIN:'https://grammar.test',OWNER_SETUP_CODE:'code',FIREBASE_API_KEY:'k'},serviceBindings:{ASSETS:()=>new Response('')},d1Databases:{DB:'t'},d1Persist:false,outboundService:()=>{throw Error('no network');}};
const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
try{
  const db=await mf.getD1Database('DB');await db.batch(sqlStatements(fs.readFileSync(path.join(root,'cloudflare/schema.sql'),'utf8')).map(s=>db.prepare(s)));
  const client=()=>{let cookie='',csrf='';const call=async(p,data)=>{const r=await mf.dispatchFetch('https://grammar.test/api/'+p,{method:data?'POST':'GET',headers:{Origin:'https://grammar.test','Content-Type':'application/json',Cookie:cookie,'X-CSRF-Token':csrf},body:data?JSON.stringify(data):undefined});const j=await r.json();if(r.headers.get('Set-Cookie'))cookie=r.headers.get('Set-Cookie').split(';')[0];if(j.csrf)csrf=j.csrf;return {status:r.status,j};};return {call,ok:async(...a)=>{const r=await call(...a);assert.equal(r.status,200,JSON.stringify(r.j));return r.j;}};};
  const teacher=client(),student=client(),other=client(),pw='FictionalPassword!2026';
  await teacher.ok('auth/setup',{code:'code',name:'T',email:'t@example.test',password:pw});
  await student.ok('auth/join',{token:(await teacher.ok('teacher/invite',{})).token,name:'S',email:'s@example.test',password:pw});
  await other.ok('auth/join',{token:(await teacher.ok('teacher/invite',{})).token,name:'O',email:'o@example.test',password:pw});
  const sid=(await teacher.ok('teacher/students')).students.find(s=>s.name==='S').id;
  assert.equal((await client().call('themed-tests')).status,401);
  assert.equal((await student.call('themed-tests')).status,403);
  assert.equal((await teacher.call('tests/themed-none')).status,404);
  for(const t of tests){
    assert.equal((await student.call('tests/'+t.id)).status,403);assert.equal((await student.call('tests/'+t.id+'/start',{})).status,403);
    const summary=async()=>(await student.ok('account')).history.find(h=>h.id===made.id);const made=await teacher.ok('tests/'+t.id+'/assign',{studentId:sid,due:Math.round(Date.now()/1000)+86400*3});
    const view=await student.ok('test-attempts/'+made.id);assert.equal(view.title,t.title);assert.equal(view.themed.theme,t.theme);assert.equal(view.items.length,t.items.length);
    for(const k of ['accepted_answers','correct_option_index','answer_text','explanation_ru'])assert(!JSON.stringify(view).includes('"'+k+'"'),k);
    assert.equal((await other.call('test-attempts/'+made.id)).status,404);
    const part=t.items.map((i,n)=>i.options?(n<5?0:null):[n<5?'draft':'']);await student.ok('test-attempts/'+made.id+'/draft',{revision:0,responses:part});
    assert.deepEqual((await student.ok('test-attempts/'+made.id)).draft,part);assert.equal((await student.ok('account')).history.find(h=>h.id===made.id).index,5,'progress on cards');assert.equal((await summary()).assessmentId,t.id,'test is named in the history');
    const responses=t.items.map(i=>i.options?i.correct_option_index:[i.blanks[0].answer]);responses[0]=['wrong'];
    const done=await student.ok('test-attempts/'+made.id+'/submit',{revision:1,responses});assert.equal(done.attempt.score,t.items.length-1);assert.equal(done.themed.chapters.length,t.chapters.length);
    const again=await teacher.ok('tests/'+t.id+'/assign',{studentId:sid});assert.notEqual(again.id,made.id);
    const entry=(await teacher.ok('themed-tests')).tests.find(x=>x.id===t.id);assert.equal(entry.assigned.length,2);assert(entry.assigned.some(a=>a.completed&&a.score===t.items.length-1&&a.maxScore===t.items.length));assert(!('items'in entry));
    assert.equal((await teacher.ok('teacher/students/'+sid+'/reports/'+made.id)).title,t.title);
    await teacher.ok('teacher/students/'+sid+'/statistics');
  }
  const tid=tests[0].id;for(const id of [tid,'passive-2']){
    assert.equal((await teacher.ok(`tests/${id}/note`)).note,'');await teacher.ok(`tests/${id}/note`,{text:'Дать Ане 😀\nв январе'});assert.equal((await teacher.ok(`tests/${id}/note`)).note,'Дать Ане 😀\nв январе');
    assert.equal((await student.call(`tests/${id}/note`)).status,403);assert.equal((await student.call(`tests/${id}/note`,{text:'x'})).status,403);
  }
  assert.equal((await teacher.call(`tests/${tid}/note`,{text:'x'.repeat(5001)})).status,400);
  assert.equal((await teacher.ok('themed-tests')).tests[0].note.length>0,true);assert.deepEqual(Object.keys((await teacher.ok('tests')).notes).sort(),['passive-2',tid].sort());
  assert(!JSON.stringify(await student.ok('account')).includes('в январе'));
  await teacher.ok('tests/passive-2/note',{text:' '});assert.equal((await teacher.ok('tests/passive-2/note')).note,'');
  assert.equal((await teacher.ok('tests')).tests.length,45);
  console.log(`Themed tests: ${tests.length} sealed, keys, teacher-only library, assignment, repeat and hidden answers passed.`);
}finally{await mf.dispose();fs.rmSync(tmp,{recursive:true,force:true});}
