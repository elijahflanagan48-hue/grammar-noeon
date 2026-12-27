import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const bank=JSON.parse(fs.readFileSync(new URL('cloudflare/generated/bank.json',root),'utf8'));
const ctx={document:{querySelector(){return {}}},localStorage:{getItem(){return null}},module:{exports:{}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('app.js',root),'utf8').replace(/initialise\(\);/,''),ctx);
const sectionOf=item=>ctx.exerciseSection(item);
const live=bank.filter(item=>!item.retired&&ctx.supportedResponseContract(item)&&ctx.exerciseTenses(item).length);
const sections=['tenses','passive','modals','conditionals','reported','infinitive','nouns','comparison','speaking','inversion','participles'];
for(const id of sections)assert.ok(live.some(item=>sectionOf(item)===id),'no live items for '+id);
const count=(items)=>items.reduce((m,item)=>m.set(sectionOf(item),(m.get(sectionOf(item))||0)+1),new Map());

// All sections: even split (±1), no duplicate ids, exact size.
for(const n of [9,18,20,50]){
  const picked=ctx.mixedPractice(live,n);
  assert.equal(picked.length,n);assert.equal(new Set(picked.map(i=>i.id)).size,n);
  const c=count(picked);assert.equal(c.size,Math.min(n,sections.length),'every section appears for n='+n);
  const values=[...c.values()];assert.ok(Math.max(...values)-Math.min(...values)<=1,'balanced n='+n+' '+JSON.stringify([...c]));
}
// Two chosen sections only those two.
const two=live.filter(item=>['passive','speaking'].includes(sectionOf(item)));
const picked=ctx.mixedPractice(two,11);const c=count(picked);
assert.deepEqual([...c.keys()].sort(),['passive','speaking']);assert.equal(Math.abs(c.get('passive')-c.get('speaking')),1);
// A small section runs out: the remainder is taken from the others, size stays full.
const tiny=[...live.filter(item=>sectionOf(item)==='passive').slice(0,2),...live.filter(item=>sectionOf(item)==='modals').slice(0,30)];
const mixed=ctx.mixedPractice(tiny,20);assert.equal(mixed.length,20);assert.equal(count(mixed).get('passive'),2);
// Larger than the pool: everything is used once.
assert.equal(ctx.mixedPractice(tiny,50).length,tiny.length);
// Cross-section uniqueness holds after the shared pool dedupe used for assignments.
const unique=ctx.uniqueAssignmentPool(live);const keys=new Set();
for(const item of ctx.mixedPractice(unique,50))for(const key of ctx.assignmentSentenceKeys(item)){assert.ok(!keys.has(key),'duplicate sentence '+item.id);keys.add(key);}

// The mixed form lists every sub-topic once, and with everything ticked it reaches every live item.
vm.runInContext('state.manifest={sections:{speaking:1500}}',ctx);
const listed=new Map();
for(const id of sections)for(const target of vm.runInContext(`mixTargets(${JSON.stringify(id)})`,ctx)){
  assert.ok(!listed.has(target.id),'sub-topic listed twice: '+target.id);
  assert.equal(ctx.targetSection(target.id),id,'sub-topic in the wrong section: '+target.id);
  listed.set(target.id,id);
}
const unreachable=live.filter(item=>!ctx.exerciseTenses(item).every(target=>listed.has(target)));
assert.deepEqual(unreachable.slice(0,5).map(item=>item.id),[],'items unreachable from the mixed form');
console.log('Mixed practice: even split across sections, pool-limited sections, subset of sections and sentence uniqueness and full sub-topic coverage verified.');
