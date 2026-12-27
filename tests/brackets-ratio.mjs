import {manifest} from '../scripts/bank-versions.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {grade} from '../cloudflare/generated/checker.mjs';
const root=new URL('../',import.meta.url);
const bank=fs.readdirSync(new URL('data/exercises/',root)).filter(p=>/^part-.*json$/.test(p)).flatMap(p=>JSON.parse(fs.readFileSync(new URL('data/exercises/'+p,root),'utf8')));
for(const [name,items,total,minShare] of [
 ['Tenses',bank.filter(i=>!['passive','modals','reported','nouns','speaking','infinitive','conditionals','inversion','participles','comparison'].includes(i.topic)&&!i.id.startsWith('cmp-')),manifest.sections.tenses,0.8],
 ['Passive',bank.filter(i=>i.topic==='passive'),manifest.sections.passive,0.6],
 ['Comparison',bank.filter(i=>i.topic==='comparison'||i.id.startsWith('cmp-')),manifest.sections.comparison,0.55],
]){
 // Passive v7 (spec docs/variety/passive-v7-spec.md): gap-fill ~65% next to choice and error correction; retired items are not served.
 const active=items.filter(i=>!i.retired),open=active.filter(i=>i.type==='open_brackets').length;
 assert.equal(items.length,total,name+': manifest total');
 assert.ok(open>=active.length*minShare,name+': below '+(minShare*100)+'%');
 console.log(`${name}: ${open}/${active.length} = ${(100*open/active.length).toFixed(2)}% open brackets in rotation.`);
}
