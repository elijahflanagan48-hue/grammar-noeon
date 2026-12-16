import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const bank=JSON.parse(fs.readFileSync(new URL('cloudflare/generated/bank.json',root),'utf8'));
const ctx={document:{querySelector(){return {}}},localStorage:{getItem(){return null}},module:{exports:{}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('app.js',root),'utf8').replace(/initialise\(\);/,''),ctx);
const byId=new Map(bank.map(item=>[item.id,item]));
const hint=id=>ctx.prepositionHintFor(byId.get(id));
// The preposition is part of the answer but not of the cue: the exercise must say so.
for(const id of ['pv7-D10-072','pv7-D10-068','rp-R6-011','nn-N5-001','cp-C3-016','sp-S2-111'])assert.match(hint(id),/предлог/,id);
assert.match(hint('rp-R6-026'),/каждом пропуске/);
// Ordinary exercises stay untouched, including infinitives ("to") and "as ... as".
for(const id of ['rp-A1-028','ig-0001','cp-C3-086'])assert.equal(hint(id),'',id);
// Every passive D10 exercise needs it, and each flagged blank really has an uncued preposition.
const d10=bank.filter(item=>item.cell==='D10'&&item.type==='open_brackets'&&!item.retired);
assert.ok(d10.length>0);
for(const item of d10)assert.ok(ctx.prepositionBlanks(item).length>0,'D10 without hint: '+item.id);
console.log('Preposition hint: '+bank.filter(item=>ctx.prepositionBlanks(item).length).length+' exercises announce that a preposition belongs to the answer.');
// "Choose one option" hint for blanks like (slice / bottle), (a / the / -), (say / tell).
const pick=id=>ctx.choiceHintFor(byId.get(id));
assert.match(pick('nn-N1-120'),/Где в скобках варианты|Выберите один/);
assert.match(pick('nn-N2-180'),/выберите один/i);
assert.doesNotMatch(String(ctx.suppliedHintFor(byId.get('nn-N2-180'))),/тоже впишите/);
assert.equal(pick('rp-A1-028'),'');
for(const item of bank.filter(i=>i.type==='open_brackets'&&i.topic==='nouns'&&i.cell==='N2'&&!i.retired&&i.blanks.some(b=>String(b.base_verb).includes(' / '))))assert.ok(pick(item.id),'N2 without choice hint: '+item.id);
console.log('Choice hint: '+bank.filter(i=>ctx.choiceHintFor(i)).length+' exercises say to pick one option.');
// Adverbs already printed in the sentence are not part of the cue or the hint.
const often=byId.get('src-u08-062');
const cue=ctx.blankCue(often,0);
assert.deepEqual(Array.from(cue.words),[]);
assert.doesNotMatch(cue.display,/often/i);
assert.doesNotMatch(ctx.suppliedHintFor(often),/often/);
const stay=byId.get('src-u02-089');assert.deepEqual(Array.from(ctx.blankCue(stay,0).words),[]);
const keep=bank.find(i=>i.type==='open_brackets'&&i.blanks.some(b=>(b.supplied_words||[]).length&&!/\//.test(b.base_verb)&&!new RegExp('\\b'+String(b.supplied_words[0]).replace(/\W/g,'')+'\\b','i').test(i.prompt.replace(/\([^)]*\)/g,' '))));
assert.ok(ctx.blankCue(keep,keep.blanks.findIndex(b=>(b.supplied_words||[]).length)).words.length>0);
console.log('Duplicate-adverb cue OK');
