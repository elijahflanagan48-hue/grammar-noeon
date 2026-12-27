// Sealed parallel assessments for Modals, Reported, Nouns, Speaking, Infinitive, Conditionals (2026-12-02) Participles and Inversion (2026-12-27).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {grade} from '../cloudflare/generated/checker.mjs';
import {ASSESSMENT_SECTIONS} from '../cloudflare/generated/assessment-config.mjs';
const norm=s=>(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).join(' ');
const bank=fs.readdirSync('data/exercises').filter(f=>/^part-\d+\.json$/.test(f)).flatMap(f=>JSON.parse(fs.readFileSync('data/exercises/'+f,'utf8')));
const published=JSON.parse(fs.readFileSync('cloudflare/generated/assessments.json','utf8'));
const seen=new Set(bank.flatMap(i=>[i.prompt,i.answer_text].filter(Boolean).map(norm)));
for(const t of ['tenses','comparison','passive'])for(const f of JSON.parse(fs.readFileSync(`content/assessments/${t}.json`,'utf8')))for(const i of f.items)for(const s of [i.prompt,i.answer_text].filter(Boolean))seen.add(norm(s));
let questions=0,keys=0;
for(const topic of ['modals','reported','nouns','speaking','infinitive','conditionals','participles','inversion']){
  const raw=fs.readFileSync(`content/assessments/${topic}.json`);const forms=JSON.parse(raw);
  const lock=JSON.parse(fs.readFileSync(`content/assessments/${topic}.lock.json`,'utf8'));
  assert.equal(createHash('sha256').update(raw).digest('hex'),lock.sha256,topic+': sealed forms changed');
  assert.equal(forms.length,5);assert.deepEqual(forms.map(f=>f.id),[1,2,3,4,5].map(n=>`${topic}-${n}`));
  const cfg=ASSESSMENT_SECTIONS[topic];assert(cfg,topic+' is listed on the site');
  const THEORY={modals:'08-modals.html',reported:'08-reported-rule.html',nouns:'09-nouns-rule.html',speaking:'10-speaking-verbs-rule.html',infinitive:'11-infinitive-gerund-rule.html',conditionals:'12-conditionals-rule.html',participles:'14-participles-rule.html',inversion:'13-inversion-rule.html'};
  const theory=fs.readFileSync('content/theory/'+THEORY[topic],'utf8');
  const shape=forms[0].items.map(i=>[i.type,i.level,i.practice_tenses[0]].join('|'));
  for(const form of forms){
    assert.equal(form.items.length,25);
    assert.deepEqual(form.items.map(i=>[i.type,i.level,i.practice_tenses[0]].join('|')),shape,form.id+': parallel forms');
    const types={};const levels={};for(const i of form.items){types[i.type]=(types[i.type]||0)+1;levels[i.level]=(levels[i.level]||0)+1;}
    assert.equal(types.open_brackets,cfg.openBrackets,form.id);assert.equal(types.multiple_choice,cfg.multipleChoice,form.id);
    assert.deepEqual(levels,{basic:8,medium:12,advanced:5},form.id);
    assert(published.find(p=>p.id===form.id),form.id+' is built for the Worker');
    for(const i of form.items){
      questions++;assert.equal(i.assessment_id,form.id);assert(/[а-яё]/i.test(i.explanation_ru),i.id);
      const anchor=i.rule_refs[0].split('#')[1];assert(theory.includes(`id="${anchor}"`),i.id+' anchor '+anchor);
      for(const s of new Set([i.prompt,i.answer_text].filter(Boolean).map(norm))){assert(!seen.has(s),i.id+': repeats the bank or another test');seen.add(s);}
      if(i.blanks){
        assert.equal(i.blanks.length,1);assert.equal((i.prompt.match(/\([^()]+\)/g)||[]).length,1,i.id);
        for(const a of i.blanks[0].accepted_answers){assert(grade(i,[a]).correct,i.id+' accepts '+a);keys++;}
        for(const wrong of ['xyz',i.blanks[0].base_verb])if(!i.blanks[0].accepted_answers.map(norm).includes(norm(wrong)))assert(!grade(i,[wrong]).correct,i.id+' rejects '+wrong);
      }else{
        assert(!/[()]/.test(i.prompt),i.id);assert.equal(i.options.length,4);assert.equal(new Set(i.options).size,4);
        assert.equal(i.options[i.correct_option_index],i.answer);
        for(let n=0;n<4;n++)assert.equal(grade(i,n).correct,n===i.correct_option_index,i.id);
      }
    }
    const pos=form.items.filter(i=>i.options).map(i=>i.correct_option_index);assert(new Set(pos).size>=3,form.id+': answer positions vary');
  }
}
console.log(`Topic assessments: 8 topics × 5 sealed parallel forms, ${questions} questions, ${keys} accepted keys graded, wrong cues rejected, anchors, no overlap with the bank or other tests.`);
