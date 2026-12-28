/* Fixed assessments use private server snapshots; no client-side grading. */
const ASSESSMENT_SECTIONS = {
  comparison:{title:'Степени сравнения',openBrackets:15,multipleChoice:10},
  tenses:{title:'Tenses',openBrackets:20,multipleChoice:5},
  passive:{title:'Passive Voice',openBrackets:20,multipleChoice:5},
  modals:{title:'Modal Verbs',openBrackets:14,multipleChoice:11},
  reported:{title:'Reported Speech',openBrackets:16,multipleChoice:9},
  nouns:{title:'Nouns',openBrackets:15,multipleChoice:10},
  speaking:{title:'Say · Tell · Speak · Talk',openBrackets:16,multipleChoice:9},
  infinitive:{title:'to do · do · doing',openBrackets:20,multipleChoice:5},
  conditionals:{title:'Conditionals',openBrackets:20,multipleChoice:5},
  participles:{title:'Participles',openBrackets:17,multipleChoice:8},
  inversion:{title:'Inversion',openBrackets:19,multipleChoice:6},
};
function assessmentSection(id){return String(id||'').startsWith('themed-')?'themed':Object.keys(ASSESSMENT_SECTIONS).find(topic=>String(id||'').startsWith(topic+'-'))||'comparison';}
function assessmentTitle(id){return ASSESSMENT_SECTIONS[assessmentSection(id)].title+' — Тест '+String(id).split('-').at(-1);}
let disposeAssessment = null;
/* Личные заметки учителя к тесту: сохраняются сами, видны только автору. */
let testNoteSaving = Promise.resolve();
const testNotePending = new Set();
async function flushTestNotes(){for(const save of [...testNotePending])save();await testNoteSaving;}
function testNoteMarkup(id,note=''){return `<details class="test-note" data-test-note="${escapeHtml(id)}"${note?' open':''}><summary>Мои заметки</summary><textarea rows="4" maxlength="5000" aria-label="Мои заметки к тесту" placeholder="Кому давали, что поправить, на что обратить внимание…">${escapeHtml(note)}</textarea><p class="subtle" role="status">Видите только вы. Сохраняются сами.</p></details>`;}
function bindTestNotes(root){
  const owner=account.user?.id;
  for(const box of root.querySelectorAll('[data-test-note]')){
    const area=box.querySelector('textarea'),status=box.querySelector('[role=status]');let timer=null,saved=area.value;
    const save=()=>{
      clearTimeout(timer);timer=null;testNotePending.delete(save);
      testNoteSaving=testNoteSaving.then(async()=>{
        const text=area.value;if(text===saved||account.user?.id!==owner)return;
        try{await accountRequest(`tests/${box.dataset.testNote}/note`,{text});saved=text;if(!timer)status.textContent='Сохранено.';}
        catch(error){status.textContent='Не сохранено: '+error.message+' Попробуем ещё раз.';if(box.isConnected){clearTimeout(timer);timer=setTimeout(save,6000);}}
      });
    };
    area.addEventListener('input',()=>{status.textContent='Сохраняем…';testNotePending.add(save);clearTimeout(timer);timer=setTimeout(save,700);});
    area.addEventListener('change',save);
    const hidden=()=>{if(!box.isConnected){document.removeEventListener('visibilitychange',hidden);return;}if(document.hidden&&timer)save();};
    document.addEventListener('visibilitychange',hidden);
  }
}
let assessmentTopic = 'comparison';
async function renderAssessmentCatalog(topic='comparison',studentId='') {
  if(account.user?.role!=='teacher'){location.hash='practice';return;}
  const owner=account.user.id,routeAtStart=location.hash;
  app.innerHTML='<h1>Проверочные тесты</h1><p role="status">Загружаем тесты…</p>';
  await flushTestNotes();
  const [catalog,roster]=await Promise.all([accountRequest('tests'),accountRequest('teacher/students')]);
  if(account.user?.id!==owner||location.hash!==routeAtStart)return;
  const pupils=roster.students.filter(s=>s.active!==false&&s.active!==0);
  app.innerHTML=`<div class="reading"><h1>${ASSESSMENT_SECTIONS[topic].title}: проверочные тесты</h1><nav class="pk-topics" aria-label="Тесты по другим темам">${Object.entries(ASSESSMENT_SECTIONS).map(([id,section])=>`<a class="button" data-test-topic="${id}" href="#tests/${id}" ${id===topic?'aria-current="page"':''}>${escapeHtml(section.title)}</a>`).join('')}</nav><p>Пять постоянных вариантов по 25 вопросов. Состав и порядок не меняются. Эти задания не используются в тренировках.</p><div class="field"><label for="test-student">Ученик для назначения</label><select id="test-student"><option value="">Выберите ученика</option>${pupils.map(s=>`<option value="${escapeHtml(s.id)}"${s.id===studentId?' selected':''}>${escapeHtml(s.name)}</option>`).join('')}</select></div><div class="grammar-sections">${catalog.tests.filter(t=>t.id.startsWith(topic+'-')).map(t=>`<article class="card"><h2>${escapeHtml(t.title)}</h2><p>25 вопросов · ${ASSESSMENT_SECTIONS[topic].openBrackets} со скобками · ${ASSESSMENT_SECTIONS[topic].multipleChoice} с выбором ответа</p><div class="actions"><a class="button" href="#test-preview/${escapeHtml(t.id)}">Просмотреть</a><button class="button" data-test-start="${escapeHtml(t.id)}">Пройти самому</button><button class="button primary" data-test-assign="${escapeHtml(t.id)}">Назначить ученику</button></div>${testNoteMarkup(t.id,catalog.notes?.[t.id])}</article>`).join('')}</div><p id="test-catalog-status" role="status"></p></div>`;
  bindTestNotes(app);
  // Moving to another topic keeps the chosen student.
  const keepStudent=()=>app.querySelectorAll('[data-test-topic]').forEach(link=>{const id=app.querySelector('#test-student').value;link.setAttribute('href',`#tests/${link.dataset.testTopic}${id?'/'+encodeURIComponent(id):''}`);});keepStudent();
  const picker=typeof enhanceStudentSelect==='function'?enhanceStudentSelect(app.querySelector('#test-student'),pupils,keepStudent):null;
  app.querySelector('.pk-topics [aria-current]')?.scrollIntoView?.({block:'nearest',inline:'center'});
  for(const button of app.querySelectorAll('[data-test-start],[data-test-assign]'))button.addEventListener('click',async()=>{
    const assign=!!button.dataset.testAssign,id=button.dataset.testAssign||button.dataset.testStart,studentId=app.querySelector('#test-student').value;
    if(assign&&!studentId){app.querySelector('#test-catalog-status').textContent='Сначала выберите ученика.';toast('Сначала выберите ученика.');picker?.focus();return;}
    button.disabled=true;
    try{const result=await accountRequest(`tests/${id}/${assign?'assign':'start'}`,assign?{studentId}:{});if(assign&&typeof rememberStudents==='function')rememberStudents([studentId]);if(account.user?.id!==owner||location.hash!==routeAtStart)return;if(assign){const who=app.querySelector('#test-student').selectedOptions[0]?.textContent||'ученику';const msg=`Тест назначен: ${who}. Он увидит его в заданиях от учителя.`;app.querySelector('#test-catalog-status').textContent=msg;toast(msg);const label=button.textContent;button.textContent='Назначено ✓';setTimeout(()=>{if(button.isConnected){button.textContent=label;button.disabled=false;}},4000);}else location.hash='test-attempt/'+result.id;}
    catch(error){if(button.isConnected){button.disabled=false;app.querySelector('#test-catalog-status').textContent=error.message;}toast(error.message);}
  });
}
// Язык страницы теста: у тематического теста с lang:'en' надписи английские.
const TEST_WORDS={
  ru:{choose:'Выберите один правильный ответ.',open:'Раскройте скобки.',answer:'Ответ на вопрос',key:'Ответ и объяснение для учителя',done:(n,t)=>`Заполнено ${n} из ${t}`,resume:(n,t)=>`Продолжаем: заполнено ${n} из ${t}.`,finish:'К сдаче теста',go:n=>'К вопросу '+n,saving:'Сохраняем черновик…',saved:'Черновик сохранён.',offline:'Нет связи с сервером. Ответы сохранены на этом устройстве и отправятся, когда связь появится.',
    ask:'Сдать тест с пропусками?',missed:'Не отвечено:',of:'из',warn:'За эти вопросы будет 0 баллов. После сдачи изменить ответы нельзя.',back:'Вернуться к вопросам',anyway:'Всё равно сдать'},
  en:{choose:'Choose the correct answer.',open:'Open the brackets.',answer:'Your answer to question',key:'Answer and explanation (teacher only)',done:(n,t)=>`${n} of ${t} answered`,resume:(n,t)=>`Welcome back: ${n} of ${t} answered.`,finish:'Go to the end',go:n=>'Go to question '+n,saving:'Saving your draft…',saved:'Draft saved.',offline:'No connection. Your answers are saved on this device and will be sent when you are back online.',
    ask:'Hand in the test with gaps?',missed:'Not answered:',of:'of',warn:'These questions will get 0 points. You cannot change your answers after you hand in the test.',back:'Back to the questions',anyway:'Hand in anyway'},
};
function assessmentQuestion(item,n,preview=false,lang='ru') {
  const words=TEST_WORDS[lang]||TEST_WORDS.ru;
  const prompt=escapeHtml(item.prompt).replace(/\(([^)]+)\)/g,item.topic==='passive'?'<span class="blank-token">($1)</span>':'<span class="blank-token">[$1]</span>');
  const controls=item.options?`<div class="choice-list">${item.options.map((o,k)=>`<label><input type="radio" name="test-${n}" value="${k}"  ${preview?'disabled':''}> <span>${escapeHtml(o)}</span></label>`).join('')}</div>`:`<div class="field"><label for="test-${n}">${words.answer} ${n+1}</label><input class="answer-input" id="test-${n}" name="test-${n}" lang="en" spellcheck="false" autocomplete="off" ${preview?'disabled':''}></div>`;
  return `<fieldset class="assessment-question" data-test-question="${n}"><legend>${n+1}. ${item.options?words.choose:words.open}</legend><p class="prompt" lang="en">${prompt}</p>${controls}${preview?`<details><summary>${words.key}</summary><p>${escapeHtml(item.options?item.options[item.correct_option_index]:item.blanks[0].accepted_answers.join(' / '))}</p><p>${escapeHtml(item.explanation_ru)}</p></details>`:''}</fieldset>`;
}
async function renderAssessmentPreview(id) {
  if(account.user?.role!=='teacher'){location.hash='practice';return;}
  const owner=account.user.id,routeAtStart=location.hash;
  await flushTestNotes();
  const [test,{note}]=await Promise.all([accountRequest('tests/'+encodeURIComponent(id)),accountRequest(`tests/${encodeURIComponent(id)}/note`)]);
  if(account.user?.id!==owner||location.hash!==routeAtStart)return;
  if(test.theme){NoeonThemed.preview(app,test,note);bindTestNotes(app);return;}
  app.innerHTML=`<div class="assessment-page"><a class="button" href="#tests/${assessmentSection(id)}">← К тестам</a><h1>${escapeHtml(test.title)} · ${ASSESSMENT_SECTIONS[assessmentSection(id)].title}</h1><p>Постоянный вариант · 25 вопросов · 25 баллов. Просмотр для учителя.</p>${testNoteMarkup(id,note)}${test.items.map((i,n)=>assessmentQuestion(i,n,true)).join('')}</div>`;
  bindTestNotes(app);
}
async function renderAssessmentAttempt(id) {
  if(!account.user){location.hash='profile';return;}
  const owner=account.user.id,routeAtStart=location.hash;
  app.innerHTML='<h1>Проверочный тест</h1><p role="status">Загружаем работу…</p>';
  const saved=await accountRequest('test-attempts/'+encodeURIComponent(id));
  assessmentTopic=assessmentSection(saved.assessmentId);
  if(account.user?.id!==owner||location.hash!==routeAtStart)return;
  document.title=saved.title+' — Grammar NOEON';
  if(saved.completed){app.innerHTML=reportMarkup(saved.attempt,saved.title);bindPracticeReport();NoeonThemed.report(app,saved);return;}
  let revision=saved.revision,pending=Promise.resolve(),timer=null,retry=null,submitting=false,failed=false,unsaved=false,lastSent=null;
  const items=saved.items,lang=saved.themed?.lang||'ru',words=TEST_WORDS[lang]||TEST_WORDS.ru;
  if(saved.themed)NoeonThemed.attempt(app,saved);
  else app.innerHTML=`<div class="assessment-page"><h1>${escapeHtml(saved.title)}</h1><p>25 вопросов · 25 баллов. Ответы и результат появятся после сдачи всего теста.</p><form id="assessment-form">${items.map((i,n)=>assessmentQuestion(i,n)).join('')}<div class="assessment-actions"><p id="assessment-progress" role="status">Заполнено 0 из 25</p><div class="actions"><button class="button" type="button" id="test-save">Сохранить черновик</button><button class="button primary" type="submit">Сдать тест</button></div><p id="test-save-status" role="status"></p></div></form></div>`;
  const form=app.querySelector('#assessment-form'),status=form.querySelector('#test-save-status');
  if(typeof mountTaskIssueButton==='function')form.querySelectorAll('[data-test-question]').forEach((node,index)=>mountTaskIssueButton(node,{practiceId:id,index}));
  const responses=()=>items.map((i,n)=>i.options?(form.querySelector(`[name="test-${n}"]:checked`)?Number(form.querySelector(`[name="test-${n}"]:checked`).value):null):[form.elements['test-'+n].value]);
  const filled=v=>Array.isArray(v)?!!v[0].trim():v!==null&&v!==undefined;
  // Копия на устройстве: переживает закрытие страницы и обрыв связи. Если на сервере уже более новый черновик, копия дополняет только пустые ответы.
  const backupKey=`noeon-test-draft:${owner}:${id}`;
  const remember=values=>{try{localStorage.setItem(backupKey,JSON.stringify({revision,values}));}catch{}};
  const forget=()=>{try{localStorage.removeItem(backupKey);}catch{}};
  let backup=null;try{backup=JSON.parse(localStorage.getItem(backupKey)||'null');}catch{}
  const server=saved.draft||items.map(i=>i.options?null:['']);let start=server;
  if(Array.isArray(backup?.values)&&backup.values.length===items.length)start=server.map((v,n)=>backup.revision===revision||!filled(v)?backup.values[n]:v);
  start.forEach((v,n)=>{if(!filled(v))return;if(items[n].options){const radio=form.querySelector(`[name="test-${n}"][value="${Number(v)}"]`);if(radio)radio.checked=true;}else form.elements['test-'+n].value=String(v[0]);});
  const progress=()=>{const done=responses().filter(v=>Array.isArray(v)?v[0].trim():v!==null).length;form.querySelector('#assessment-progress').textContent=words.done(done,items.length);NoeonThemed.progress(form,responses());};progress();
  const queueSave=()=>{
    clearTimeout(timer);clearTimeout(retry);timer=null;const values=responses();
    pending=pending.then(async()=>{
      if(account.user?.id!==owner||failed)return;
      const text=JSON.stringify(values);
      try{
        let result;
        try{result=await accountRequest(`test-attempts/${id}/draft`,{revision,responses:values});}
        catch(error){
          if(error.status!==409)throw error;
          // Сервер мог сохранить прошлую отправку, а ответ до нас не дошёл: тогда продолжаем с его номера версии.
          const now=await accountRequest('test-attempts/'+encodeURIComponent(id));
          if(now.completed||![text,lastSent].includes(JSON.stringify(now.draft)))throw error;
          revision=now.revision;result=await accountRequest(`test-attempts/${id}/draft`,{revision,responses:values});
        }
        revision=result.revision;unsaved=false;
        if(JSON.stringify(responses())===text||!form.isConnected)forget();else remember(responses());
        if(status.isConnected&&!timer)status.textContent=words.saved;
      }catch(error){
        lastSent=text;unsaved=true;
        if(error.status===409||error.status===403||error.status===404){failed=true;if(status.isConnected)status.textContent=error.message+' Обновите страницу перед продолжением.';return;}
        if(status.isConnected){status.textContent=words.offline;clearTimeout(retry);retry=setTimeout(queueSave,6000);}
      }
    });
    return pending;
  };
  form.addEventListener('input',()=>{progress();remember(responses());status.textContent=words.saving;clearTimeout(timer);timer=setTimeout(queueSave,500);});
  form.querySelector('#test-save').addEventListener('click',queueSave);
  const online=()=>{if(unsaved)void queueSave();},hidden=()=>{if(document.hidden&&timer)void queueSave();};
  window.addEventListener('online',online);document.addEventListener('visibilitychange',hidden);
  disposeAssessment=()=>{const dirty=timer||unsaved;clearTimeout(timer);clearTimeout(retry);window.removeEventListener('online',online);document.removeEventListener('visibilitychange',hidden);if(dirty&&!submitting&&!failed&&account.user?.id===owner&&form.isConnected)void queueSave();};
  if(JSON.stringify(start)!==JSON.stringify(server))void queueSave();
  const done=start.filter(filled).length,next=start.findIndex(v=>!filled(v));
  if(done){
    const note=document.createElement('p');note.className='test-resume';note.innerHTML=`<span>${words.resume(done,items.length)}</span> <button class="button primary" type="button">${next<0?words.finish:words.go(next+1)}</button>`;
    note.querySelector('button').addEventListener('click',()=>{const target=next<0?form.querySelector('.assessment-actions'):form.querySelector(`[data-test-question="${next}"]`);NoeonThemed.reveal(target);target.scrollIntoView({block:'start',behavior:'smooth'});});
    (app.querySelector('.tt-cover')||form.parentElement).insertBefore(note,app.querySelector('.tt-cover')?null:form);
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(submitting)return;submitting=true;
    const values=responses(),missing=values.map((v,n)=>({v,n})).filter(({v})=>Array.isArray(v)?!v[0].trim():v===null);
    let allowIncomplete=false;
    if(missing.length){allowIncomplete=await confirmIncompleteAssessment(missing.length,items.length,words);if(!allowIncomplete){submitting=false;if(form.isConnected){const control=form.querySelector(`[name="test-${missing[0].n}"]`);NoeonThemed.reveal(control);control?.focus();control?.scrollIntoView({block:'center',behavior:'smooth'});}return;}}
    if(account.user?.id!==owner||location.hash!==routeAtStart)return;
    clearTimeout(timer);const button=form.querySelector('[type=submit]');button.disabled=true;
    try{await queueSave();if(failed)throw Error('Черновик изменился. Обновите страницу.');if(unsaved)throw Error('Нет связи с сервером. Ответы сохранены на этом устройстве; сдайте тест, когда связь появится.');const result=await accountRequest(`test-attempts/${id}/submit`,{revision,responses:responses(),allowIncomplete});if(account.user?.id!==owner||location.hash!==routeAtStart)return;disposeAssessment?.();disposeAssessment=null;forget();app.innerHTML=reportMarkup(result.attempt,result.title);bindPracticeReport();NoeonThemed.report(app,result);window.scrollTo({top:0,behavior:'instant'});}
    catch(error){submitting=false;if(button.isConnected){button.disabled=false;status.textContent=error.message;}}
  });
}

function confirmIncompleteAssessment(count,total=25,words=TEST_WORDS.ru) {
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');dialog.className='assessment-confirm';dialog.setAttribute('aria-labelledby','test-confirm-title');
    dialog.innerHTML=`<h2 id="test-confirm-title">${words.ask}</h2><p>${words.missed} <strong>${count} ${words.of} ${total}</strong>. ${words.warn}</p><div class="actions"><button class="button" type="button" data-test-return>${words.back}</button><button class="button primary" type="button" data-test-finish>${words.anyway}</button></div>`;
    const finish=value=>{dialog.close();dialog.remove();resolve(value);};
    dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});dialog.querySelector('[data-test-return]').onclick=()=>finish(false);dialog.querySelector('[data-test-finish]').onclick=()=>finish(true);
    document.body.append(dialog);dialog.showModal();dialog.querySelector('[data-test-return]').focus();
  });
}
