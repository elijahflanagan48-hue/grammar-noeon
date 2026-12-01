import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {grade} from '../cloudflare/generated/checker.mjs';
import {balancedPractice, exerciseTenses, targetSection, supportedResponseContract, updatedPracticeSettings} from '../cloudflare/generated/selection.mjs';

const read = p => JSON.parse(fs.readFileSync(new URL('../'+p, import.meta.url)));
const index = read('data/exercises/index.json');
const all = index.parts.flatMap(p => read(p.file));
const reported = all.filter(i => i.topic === 'reported');
const active = reported.filter(i => !i.retired);
const final = fs.readdirSync(new URL('../content/bankgen/reported/final/', import.meta.url))
  .sort().flatMap(f => fs.readFileSync(new URL('../content/bankgen/reported/final/'+f, import.meta.url), 'utf8')
    .split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)));
const bySource = new Map(final.map(r => [r.id, r]));
const mapping = read('content/bankgen/reported/id-map.json');
assert.equal(active.length, 1099);
assert.equal(reported.filter(i => i.retired).length, 0);
assert.equal(index.sections.reported, 1099);
assert.equal(active.reduce((n, i) => n+(i.blanks?.length||1), 0), 1527);
assert.equal(read('docs/current-release.json').passive_v7_status, 'built; deployment and verification pending');
let variants = 0;
for (const item of active) {
  const row = bySource.get(item.bankgen_id);
  if (item.bankgen_id) { assert(row, item.id); assert.equal(mapping[row.id], item.id); } else assert(item.id.startsWith('rp-A'), item.id);
  // 2026-12-01: texts were revised after generation by the NOEON QA filter, so prompts/options are no longer compared with the raw source.
  assert(supportedResponseContract(item));
  assert.deepEqual(item.tags, item.practice_tenses);
  assert.deepEqual(exerciseTenses(item), item.tags, item.id);
  assert(item.tags.every(t => targetSection(t) === 'reported'));
  if (item.options) {
    for (let ix=0; ix<4; ix++) assert.equal(grade(item, ix).correct, (item.accepted_option_indices||[item.correct_option_index]).includes(ix), item.id);
  } else {
    const targets = item.blanks || [item];
    const values = targets.map(f => f.answer);
    for (let n=0; n<targets.length; n++) {
      assert(targets[n].accepted_answers.length>=1, item.id);
      for (const answer of targets[n].accepted_answers) {
        const submitted = values.slice(); submitted[n] = answer;
        assert(grade(item, submitted).correct, item.id+': '+answer); variants++;
      }
      const wrong = values.slice(); wrong[n] = 'a deliberately incorrect answer';
      assert(!grade(item, wrong).correct, item.id);
    }
  }
}
assert(reported.filter(i => i.retired).every(i => !supportedResponseContract(i)));
const targets = [...new Set(active.flatMap(exerciseTenses))];
assert.equal(targets.length, 30);
for (const target of targets) {
  // Same conjunction rule as the form: every decision in a mini-text must be selected.
  const pool = active.filter(i => exerciseTenses(i).every(t => t===target));
  assert(pool.length, 'No selectable exercises for '+target);
  assert(balancedPractice(pool, 10).every(i => !i.retired));
}
for (let n=1; n<=20; n++) {
  const old = 'rs'+String(n).padStart(2,'0');
  const migrated = updatedPracticeSettings({tenses:[old], levels:['basic']}, 'reported');
  assert(migrated.tenses.every(t => targets.includes(t)), old);
  assert(active.some(i => exerciseTenses(i).every(t => migrated.tenses.includes(t))), old);
}
const context = {module:{exports:{}}, document:{querySelector(){}}, localStorage:{getItem(){return null}}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8'), context);
assert.equal(context.ruleLink('content/theory/08-reported.md'), '#theory/reported');
for (const item of active.filter(i => i.bankgen_format==='transform')) {
  context.item = item;
  assert(vm.runInContext('answerControls(item)', context).includes('<textarea'));
  assert(!vm.runInContext('needsReview(item)', context));
}
console.log(`Reviewed Reported: 1099 active, archive removed, 1527 fields, ${variants} accepted variants, 30 selectable targets, 20 legacy links migrated.`);
