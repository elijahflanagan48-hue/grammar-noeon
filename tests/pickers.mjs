// Поиск ученика понимает оба алфавита; поиск темы ведёт сразу к назначению этому ученику.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const store=new Map(),box={hidden:true,innerHTML:''};
const ctx={module:{exports:{}},document:{querySelector(){return {querySelectorAll(){return []}}},getElementById:id=>id==='topic-search-results'?box:null,addEventListener(){}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},fetch:async()=>{throw Error('offline')},caches:{async keys(){return []}},location:{hash:''}};
vm.createContext(ctx);
for(const file of ['app.js','accounts.js','topic-search.js','pickers.js'])vm.runInContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8').replace(/initialise\(\);/,''),ctx);
vm.runInContext("account.user={id:'t',role:'teacher'}",ctx);
const names=['Dmitriy','Gleb','Saidamir','TEST','Tamir','Theodore','Valerie','Viktor','daria','Борис','Владислав','Владислав','Екатерина','Дмитрий','Юлия','Филипп','Настя'];
const students=names.map((name,n)=>({id:'s'+n,name,email:`user${n}@mail.test`}));
const find=q=>[...ctx.findStudents(students,q)].map(s=>s.name);
for(const [query,expected] of [['вал',['Valerie']],['Вик',['Viktor']],['дарья',['daria']],['dmit',['Dmitriy','Дмитрий']],['дмитрий',['Dmitriy','Дмитрий']],['теод',['Theodore']],['vlad',['Владислав','Владислав']],['ekat',['Екатерина']],['julia',['Юлия']],['philip',['Филипп']],['nastya',['Настя']],['user8@',['daria']],['zzz',[]]])assert.deepEqual(find(query).sort(),expected.sort(),query);
assert.equal(find('').length,names.length);
assert.equal(find('ам').length,2);
ctx.rememberStudents(['s8']);ctx.rememberStudents(['s12']);
assert.deepEqual(find('').slice(0,2),['Екатерина','daria'],'recent students come first');
assert.equal(ctx.findStudents(students,'вал')[0].recent,false);
// Topic search: the link depends on where it is used.
const links=(mode,student,query)=>{ctx.__input={value:query,closest:()=>({dataset:{tsMode:mode,tsStudent:student}})};vm.runInContext('tsRender(__input)',ctx);return [...box.innerHTML.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);};
assert.ok(links('practice','s1','present perfect').includes('#assign/s1/tenses/present_perfect'));
assert.ok(links('practice','','present perfect').includes('#practice/tenses/present_perfect'));
assert.ok(links('','','present perfect').every(href=>href.startsWith('#theory/')));
assert.ok(links('practice','s1','косвенная')[0].startsWith('#assign/s1/reported'));
for(const query of ['a','e','to','the'])for(const href of links('practice','s1',query)){const [,,section,target]=href.split('/');assert.ok(vm.runInContext(`!GRAMMAR_SECTIONS['${section}'].soon`,ctx));if(target)assert.ok(vm.runInContext(`targetSection('${decodeURIComponent(target)}')==='${section}'`,ctx),href);}
assert.ok(links('practice','s1','passive present simple').includes('#assign/s1/passive/pv_D1'));
assert.ok(!links('practice','s1','present simple').some(href=>href.includes('pv_present')));
console.log('Pickers: both alphabets, emails, recent students and topic links passed.');
