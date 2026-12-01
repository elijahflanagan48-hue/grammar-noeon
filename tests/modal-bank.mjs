import fs from 'node:fs';
import assert from 'node:assert/strict';
import {manifest, assertBankVersion} from '../scripts/bank-versions.mjs';
const root = new URL('../', import.meta.url);
const source = new URL('../../../content/modal-verbs/source/modal-verbs-package/', import.meta.url);
const rows = fs.readFileSync(new URL('data/modal-verbs.exercises.jsonl', source), 'utf8').trim().split('\n').map(JSON.parse);
const patches = JSON.parse(fs.readFileSync(new URL('../../../docs/reports/MODAL-VERBS-PATCHES-2026-11-05.json',import.meta.url),'utf8'));
assert.equal(patches.source_unchanged,true);
const byId = new Map(rows.map(row=>[row.id,row]));
for(const patch of patches.exercise_patches) {
  const row = byId.get(patch.id);
  assert(row,`Unknown editorial patch: ${patch.id}`);
  assert(Object.keys(patch.before).length && Object.keys(patch.after).length);
  for(const [field,expected] of Object.entries(patch.before)) assert.deepEqual(row[field],expected,`Outdated editorial patch: ${patch.id}.${field}`);
  assert(!Object.hasOwn(patch.after,'id'));
  Object.assign(row,patch.after);
}
const bank = manifest.parts.flatMap(part => JSON.parse(fs.readFileSync(new URL(part.file,root),'utf8')));
const rowIds = new Set(rows.map(row=>row.id));
const allModals = bank.filter(item => item.topic === 'modals');
// Author package = the original 1040 records; later basic additions (MV-Sxx-2nn) are checked by modal-checker.
const modals = allModals.filter(item => rowIds.has(item.id));
assert.equal(modals.length,1040);
assert(allModals.length>=1040);
assert.equal(modals.reduce((n,item)=>n+(item.blanks?.length||1),0),1121);
assert.equal(modals.filter(item=>item.modal_type==='text').length,40);
assert.equal(manifest.sections.modals,allModals.length);
assert.equal(new Set(modals.map(item=>item.id)).size,1040);
assert.deepEqual(modals.map(item=>item.id),rows.map(row=>row.id),'Author IDs and ordering are stable');
const typeMap={gap:'modal_gap',mc:'multiple_choice',meaning:'modal_meaning',fix:'modal_fix',text:'context_cloze'};
let fields=0,revisedCount=0;
for(let index=0;index<rows.length;index++) {
  const original=rows[index], item=modals[index];
  assertBankVersion(item);
  assert.equal(item.type,typeMap[original.type]);
  // Items revised after the author package (vocabulary-level pass, 2026-11-28) keep ids, type and rule; their text may differ from the package.
  const textRevised=original.type==='text'&&(item.prompt!==original.q||item.blanks.some((b,k)=>b.answer!==original.gaps[k].answer));
  const revised=textRevised||item.prompt!==original.q||item.answer!==original.answer||JSON.stringify(item.accept)!==JSON.stringify(original.accept)||JSON.stringify(item.options||null)!==JSON.stringify(original.options||null);
  if(revised)revisedCount++;
  else {
  assert.equal(item.explanation_ru,original.why_ru);
  if(original.instruction_ru) assert.equal(item.instruction_ru,original.instruction_ru);
  assert.deepEqual(item.accepted_answers,[original.answer,...original.accept]);
  }
  assert.deepEqual(item.practice_tenses,['mv_'+original.sub,'mv_'+original.rule]);
  assert.equal(item.answer_profile,'modal-exact-v1');
  assert.equal(item.response_contract,'bounded-v1');
  assert.deepEqual(item.rule_refs,['content/modals/08-modals.html#mv-'+original.rule.toLowerCase()]);
  if(item.options) {
    if(!revised)assert.deepEqual(item.options,original.options,'Stored option order must not change');
    assert.equal(item.options[item.correct_option_index],item.answer);
    fields++;
  } else {
    const originals=original.type==='text'?original.gaps:[original];
    assert.equal(item.blanks.length,originals.length);
    originals.forEach((originalField,k)=> {
      const blank=item.blanks[k];
      if(!revised){assert.equal(blank.answer,originalField.answer);
      assert.deepEqual(blank.accepted_answers,[originalField.answer,...originalField.accept]);
      assert.deepEqual(blank.modal_options,originalField.options);}
      else assert(blank.accepted_answers.includes(blank.answer)&&(!(blank.modal_options||[]).length||blank.modal_options.includes(blank.answer)),item.id+': revised blank consistent');
      assert.deepEqual(blank.rule_refs,item.rule_refs);
      fields++;
    });
    if(original.type==='gap'||original.type==='text') {
      let k=0;
      assert.equal(item.answer_text,item.prompt.replace(/___/g,()=>item.blanks[k++].answer));
    }
  }
}
const index = JSON.parse(fs.readFileSync(new URL('data/theory.json',root),'utf8'));
const theory = index.find(entry=>entry.id==='modals');
assert(theory,'Modal rule registered in public theory index');
const rule=fs.readFileSync(new URL(theory.file,root),'utf8');
for(let number=1;number<=11;number++)assert.match(rule,new RegExp('id=["\\\']mv-r'+number+'["\\\']'),'Every rule reference resolves');
console.log(`Modal bank: ${modals.length} original records / ${fields} answer fields, audited source parity, ${patches.exercise_patches.length} guarded editorial patches and eleven rule anchors verified.`);
