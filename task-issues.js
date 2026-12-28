'use strict';
/* «Разбор с учителем»: flag a task while working, in a test or in a finished report; free messages; teacher queue. */
const ASK_WORDS={
  ru:{ask:'Разобрать с учителем',done:'На разборе',title:'Разобрать с учителем',lead:'Выберите причину. Учитель получит само задание и ваш ответ. Прогресс сохранится.',comment:'Комментарий',optional:'(необязательно)',placeholder:'Например: почему здесь нельзя has done?',send:'Отправить учителю',save:'Сохранить',cancel:'Отмена',remove:'Убрать отметку',sending:'Отправляем…',sent:'Отправлено учителю на разбор',saved:'Отметка обновлена',removed:'Отметка снята',
    reasons:{discuss:'Хочу разобрать вместе',unclear:'Мне непонятно',variants:'Подходит больше одного ответа',mistake:'Похоже, здесь ошибка'}},
  en:{ask:'Discuss with my teacher',done:'Marked for discussion',title:'Discuss with my teacher',lead:'Choose a reason. Your teacher will get the question and your answer. Your progress is safe.',comment:'Comment',optional:'(optional)',placeholder:'For example: why is “has done” wrong here?',send:'Send to my teacher',save:'Save',cancel:'Cancel',remove:'Remove the mark',sending:'Sending…',sent:'Sent to your teacher',saved:'Mark updated',removed:'Mark removed',
    reasons:{discuss:'I’d like to go over it together',unclear:'I don’t understand it',variants:'More than one answer fits',mistake:'I think there is a mistake'}}
};
const ASK_FLAG='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 18V3m0 .6c3-1.8 6 1.8 10 0v7.6c-4 1.8-7-1.8-10 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let askCache={owner:null,data:null,promise:null};
// Own flags are read once per account and then kept in step with every send or removal.
function askFlags(refresh=false) {
  const owner=account.user?.id;
  if(refresh||askCache.owner!==owner)askCache={owner,data:null,promise:null};
  const cache=askCache;
  cache.promise ||= accountRequest('task-issues').then(data=>cache.data=data).catch(error=>{cache.promise=null;throw error;});
  return cache.promise;
}
function askFlagFor(practiceId,index) {
  return askCache.owner===account.user?.id?askCache.data?.items.find(i=>i.practiceId===practiceId&&i.index===index&&i.status==='open'):undefined;
}
function paintAskButtons() {
  document.querySelectorAll('.ask-teacher').forEach(button=>{
    const words=ASK_WORDS[button.dataset.askLang],flag=askFlagFor(button.dataset.askPractice,Number(button.dataset.askIndex));
    button.classList.toggle('is-marked',!!flag);
    button.innerHTML=`${ASK_FLAG}<span>${flag?words.done:words.ask}</span>`;
  });
}
function mountTaskIssueButton(container, context, place='') {
  if(!container||!context?.practiceId||!Number.isInteger(context.index)||!account.user)return;
  const lang=container.closest('.tt-page[lang=en]')?'en':'ru';
  const button=document.createElement('button');
  button.type='button';button.className='task-issue-trigger ask-teacher';
  Object.assign(button.dataset,{askPractice:context.practiceId,askIndex:String(context.index),askLang:lang});
  const meta=place==='head'?container.querySelector('.exercise-meta'):null;
  if(meta){const head=document.createElement('div');head.className='exercise-head';meta.before(head);head.append(meta,button);}
  else container.append(button);
  button.addEventListener('click',()=>openAskDialog(button,context,ASK_WORDS[lang]));
  paintAskButtons();
  if(!askCache.data||askCache.owner!==account.user.id)void askFlags().then(paintAskButtons).catch(()=>{});
}
function openAskDialog(button, context, words) {
  if(document.querySelector('#task-issue-dialog'))return;
  const owner=account.user?.id,route=location.hash,flag=askFlagFor(context.practiceId,context.index),e=escapeHtml;
  let requestId=crypto.randomUUID(),lastBody='';
  const dialog=document.createElement('dialog');dialog.id='task-issue-dialog';dialog.className='task-issue-dialog';dialog.setAttribute('aria-labelledby','task-issue-title');
  dialog.innerHTML=`<h2 id="task-issue-title">${words.title}</h2><p class="subtle">${words.lead}</p><form><div class="ask-reasons" role="radiogroup" aria-labelledby="task-issue-title">${Object.entries(words.reasons).map(([id,label])=>`<label><input type="radio" name="reason" value="${id}" ${(flag?.reason||'discuss')===id?'checked':''}><span>${label}</span></label>`).join('')}</div><label for="task-issue-comment">${words.comment} <span class="subtle">${words.optional}</span></label><textarea id="task-issue-comment" rows="3" maxlength="2000" placeholder="${e(words.placeholder)}">${e(flag?.comment||'')}</textarea><p id="task-issue-status" role="status" aria-live="polite"></p><div class="actions"><button class="button primary" type="submit">${flag?words.save:words.send}</button><button class="button" type="button" data-issue-close>${words.cancel}</button>${flag&&!flag.reply?`<button class="button ask-remove" type="button" data-issue-remove>${words.remove}</button>`:''}</div></form>`;
  document.body.append(dialog);
  const closeOnRoute=()=>dialog.close();window.addEventListener('hashchange',closeOnRoute);
  dialog.addEventListener('close',()=>{window.removeEventListener('hashchange',closeOnRoute);dialog.remove();if(button.isConnected)button.focus({preventScroll:true});},{once:true});
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.querySelector('[data-issue-close]').addEventListener('click',()=>dialog.close());
  const output=dialog.querySelector('#task-issue-status'),buttons=dialog.querySelectorAll('button');
  const save=async(request,message)=>{
    if(account.user?.id!==owner||location.hash!==route){dialog.close();return;}
    if(buttons[0].disabled)return;
    buttons.forEach(b=>b.disabled=true);output.setAttribute('role','status');output.textContent=words.sending;
    try{
      await request();
      if(account.user?.id!==owner)return;
      await askFlags(true).catch(()=>{});
      paintAskButtons();if(dialog.isConnected)dialog.close();toast(message);
    }catch(error){if(dialog.isConnected){buttons.forEach(b=>b.disabled=false);output.setAttribute('role','alert');output.textContent=error.message;}}
  };
  dialog.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    const body={practiceId:context.practiceId,index:context.index,reason:dialog.querySelector('[name=reason]:checked').value,comment:dialog.querySelector('textarea').value.trim()},key=JSON.stringify(body);
    if(lastBody&&lastBody!==key)requestId=crypto.randomUUID();lastBody=key;
    void save(()=>accountRequest('task-issues',{...body,requestId}),flag?words.saved:words.sent);
  });
  dialog.querySelector('[data-issue-remove]')?.addEventListener('click',()=>void save(()=>accountRequest(`task-issues/${encodeURIComponent(flag.id)}/withdraw`,{}),words.removed));
  dialog.showModal();
}
function askReason(reason) { return ASK_WORDS.ru.reasons[reason]||'Сообщение о задании'; }
function askDate(seconds) { return escapeHtml(new Date(seconds*1000).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})); }
function discussionEntry() {
  return account.user?.role==='student'?`<section class="account-section ask-entry"><h2>Разбор с учителем</h2><p>Отметьте непонятное задание кнопкой «${ASK_WORDS.ru.ask}» или просто напишите учителю.</p><a class="button" href="#task-issues">Мои отметки и сообщения →</a></section>`:'';
}

/* --- ученик --- */
function ownIssueCard(issue) {
  const e=escapeHtml,href=issue.completed?`#results/${encodeURIComponent(issue.practiceId)}/answer/${issue.index}`:issue.assessment?`#test-attempt/${encodeURIComponent(issue.practiceId)}`:`#work/${encodeURIComponent(issue.practiceId)}`;
  const task=issue.practiceId!==undefined;
  return `<article class="task-issue-card"><p class="ask-line">${task?`<span class="ask-reason">${e(askReason(issue.reason))}</span>`:'<span class="ask-reason">Сообщение</span>'}<span class="subtle">${task?`${e(issue.title)} · задание ${issue.index+1} · `:''}${askDate(issue.created)}</span></p>${task?`<blockquote lang="en">${e(taskPromptText(issue))}</blockquote>`:''}${issue.comment?`<p class="task-issue-comment">${e(issue.comment)}</p>`:''}${issue.reply?`<div class="ask-reply"><strong>Ответ учителя</strong><p class="task-issue-comment">${e(issue.reply)}</p></div>`:''}<div class="actions">${task?`<a class="button" href="${href}">Открыть работу</a>`:''}${issue.status==='open'&&!issue.reply?`<button class="button" type="button" data-ask-withdraw="${task?'task-issues':'messages'}/${e(issue.id)}">Убрать</button>`:''}</div></article>`;
}
function ownDiscussionMarkup(data) {
  const all=[...data.items,...data.messages].sort((a,b)=>b.created-a.created),open=all.filter(i=>i.status==='open'),done=all.filter(i=>i.status!=='open');
  return `<div class="reading"><h1>Разбор с учителем</h1><section class="account-section"><h2>Написать учителю</h2><form id="teacher-message"><label for="teacher-message-text">Вопрос или сообщение</label><textarea id="teacher-message-text" class="answer-area" rows="3" maxlength="2000" required placeholder="Например: давайте на уроке повторим Past Perfect"></textarea><div class="actions"><button class="button primary" type="submit">Отправить</button></div><p id="teacher-message-status" role="status"></p></form></section>
    <h2>Ждут разбора (${open.length})</h2>${open.map(ownIssueCard).join('')||`<p class="subtle">Пока пусто. Во время упражнения или теста нажмите «${ASK_WORDS.ru.ask}», и задание появится здесь и у учителя.</p>`}${done.length?`<details class="ask-done"><summary>Разобрано (${done.length})</summary>${done.map(ownIssueCard).join('')}</details>`:''}</div>`;
}
async function renderOwnDiscussion() {
  const owner=account.user.id,route=location.hash,active=()=>account.user?.id===owner&&location.hash===route;
  app.innerHTML='<h1>Разбор с учителем</h1><p role="status">Загружаем…</p>';
  try{
    const data=await askFlags(true);if(!active())return;
    app.innerHTML=ownDiscussionMarkup(data);
    let requestId=crypto.randomUUID();
    const form=app.querySelector('#teacher-message'),output=form.querySelector('#teacher-message-status');
    form.querySelector('textarea').addEventListener('input',()=>{requestId=crypto.randomUUID();});
    form.addEventListener('submit',async event=>{
      event.preventDefault();const button=form.querySelector('[type=submit]'),comment=form.querySelector('textarea').value.trim();
      if(!comment||button.disabled)return;
      button.disabled=true;output.textContent='Отправляем…';
      try{await accountRequest('messages',{comment,requestId});if(active()){toast('Сообщение отправлено учителю');await renderOwnDiscussion();}}
      catch(error){if(active()){button.disabled=false;output.textContent=error.message;}}
    });
    app.querySelectorAll('[data-ask-withdraw]').forEach(button=>button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await accountRequest(button.dataset.askWithdraw+'/withdraw',{});if(active())await renderOwnDiscussion();}
      catch(error){if(active()){button.disabled=false;toast(error.message);}}
    }));
  }catch(error){if(active())app.innerHTML=`<h1>Разбор с учителем</h1><p role="alert">${escapeHtml(error.message)}</p><a class="button" href="#practice">К заданиям</a>`;}
}

/* --- учитель --- */
function taskIssueCard(issue, resolved=false) {
  const e=escapeHtml,task=issue.practiceId!==undefined,kind=task?'task-issues':'messages',key=`${kind}/${issue.id}`;
  const answer=task&&issue.fields?.length?`<p class="ask-answer">Ответ ученика: ${issue.fields.map(f=>`<strong lang="en" class="${f.verified===false?'':f.correct?'is-ok':'is-bad'}">${e(submittedDisplay(issue.item,f.submitted))}</strong>`).join(' · ')}</p>`:task?'<p class="subtle">Ученик ещё не ответил на это задание.</p>':'';
  return `<article class="task-issue-card"><p class="ask-line"><span class="ask-reason">${task?e(askReason(issue.reason)):'Сообщение'}</span><span class="subtle">${task?`${e(issue.title)} · задание ${issue.index+1} · `:''}${askDate(issue.created)}</span></p>${issue.comment?`<p class="task-issue-comment">${e(issue.comment)}</p>`:''}${task?issuedTaskMarkup(issue.item,''):''}${answer}${issue.reply?`<div class="ask-reply"><strong>Ваш ответ</strong><p class="task-issue-comment">${e(issue.reply)}</p></div>`:''}<details class="ask-write"><summary>${issue.reply?'Изменить ответ':'Ответить ученику'}</summary><form data-ask-reply="${e(key)}"><textarea class="answer-area" rows="3" maxlength="2000" required aria-label="Ответ ученику">${e(issue.reply||'')}</textarea><button class="button" type="submit">Отправить ответ</button></form></details><div class="actions">${resolved?`<button type="button" class="button" data-ask-action="${e(key)}/reopen">Вернуть в разбор</button>`:`<button type="button" class="button primary" data-resolve-task-issue="${e(issue.id)}" data-ask-action="${e(key)}/resolve">Разобрали</button>`}${task&&issue.reporterId!==account.user?.id?`<a class="button" href="#student-work/${encodeURIComponent(issue.reporterId)}/${encodeURIComponent(issue.practiceId)}">Вся работа</a>`:''}</div>${task?`<p class="ask-source">${e(issue.itemId)} · ${e(issue.version)}</p>`:''}</article>`;
}
function teacherDiscussionMarkup(data, studentId='') {
  const e=escapeHtml,open=[...data.items,...data.messages].sort((a,b)=>a.created-b.created),groups=new Map();
  for(const issue of open){if(!groups.has(issue.reporterId))groups.set(issue.reporterId,{name:issue.reporter,items:[]});groups.get(issue.reporterId).items.push(issue);}
  const shown=[...groups].filter(([id])=>!studentId||id===studentId),recent=[...data.recent,...data.recentMessages].filter(i=>!studentId||i.reporterId===studentId).sort((a,b)=>b.resolved-a.resolved);
  const chips=groups.size>1||studentId?`<nav class="ask-students" aria-label="Ученик"><a class="button" href="#task-issues" ${studentId?'':'aria-current="page"'}>Все</a>${[...groups].map(([id,g])=>`<a class="button" href="#task-issues/${encodeURIComponent(id)}" ${id===studentId?'aria-current="page"':''}>${e(g.name)} · ${g.items.length}</a>`).join('')}</nav>`:'';
  return `<div class="reading ask-queue"><h1>Разбор с учениками</h1><p>Ждут разбора: ${data.totalOpen}. Ответы к заданиям свёрнуты, поэтому страницу можно показывать ученику на уроке.</p>${chips}${data.totalOpen>open.length?'<p>Показаны самые ранние. После разбора появятся следующие.</p>':''}<div class="task-issue-list">${shown.map(([,g])=>`<section class="ask-group"><h2>${e(g.name)} <span>${g.items.length}</span></h2>${g.items.map(issue=>taskIssueCard(issue)).join('')}</section>`).join('')||'<section class="account-section"><h2>Новых отметок нет</h2><p>Ученик нажимает «Разобрать с учителем» в упражнении, тесте или готовой работе, и задание появляется здесь.</p></section>'}</div><p id="task-issue-queue-status" role="status"></p>${recent.length?`<details class="ask-done"><summary>Недавно разобранные (${recent.length})</summary>${recent.map(issue=>`<p class="ask-who">${e(issue.reporter)}</p>${taskIssueCard(issue,true)}`).join('')}</details>`:''}</div>`;
}
async function renderTaskIssues(studentId='') {
  syncRouteNav();
  if(!account.user){location.hash='profile';return;}
  if(account.user.role!=='teacher')return renderOwnDiscussion();
  const owner=account.user.id,route=location.hash,active=()=>account.user?.id===owner&&location.hash===route;
  if(!app.querySelector('.ask-queue'))app.innerHTML='<h1>Разбор с учениками</h1><p role="status">Загружаем…</p>';
  try {
    const data=await accountRequest('teacher/task-issues');
    if(!active())return;
    app.innerHTML=teacherDiscussionMarkup(data,studentId);
    const act=async(control,path,body,message)=>{
      control.disabled=true;
      try{
        await accountRequest('teacher/'+path,body);if(!active())return;
        // Keep unsent replies in other cards when the queue is redrawn.
        const drafts=[...app.querySelectorAll('[data-ask-reply]')].filter(f=>f.dataset.askReply!==path.replace(/\/\w+$/,'')&&f.querySelector('textarea').value!==f.querySelector('textarea').defaultValue).map(f=>[f.dataset.askReply,f.querySelector('textarea').value]);
        const y=window.scrollY;await renderTaskIssues(studentId);if(!active())return;
        for(const [key,value] of drafts){const form=[...app.querySelectorAll('[data-ask-reply]')].find(f=>f.dataset.askReply===key);if(form){form.querySelector('textarea').value=value;form.closest('details').open=true;}}
        window.scrollTo({top:y,behavior:'instant'});toast(message);
      }catch(error){if(active()){control.disabled=false;app.querySelector('#task-issue-queue-status').textContent=error.message;toast(error.message);}}
    };
    app.querySelectorAll('[data-ask-action]').forEach(button=>button.addEventListener('click',()=>void act(button,button.dataset.askAction,{},button.dataset.askAction.endsWith('reopen')?'Вернули в разбор':'Разобрано')));
    app.querySelectorAll('[data-ask-reply]').forEach(form=>form.addEventListener('submit',event=>{event.preventDefault();void act(form.querySelector('button'),form.dataset.askReply+'/reply',{reply:form.querySelector('textarea').value},'Ответ отправлен ученику');}));
  }catch(error){if(active())app.innerHTML=`<h1>Разбор с учениками</h1><p role="alert">${escapeHtml(error.message)}</p><a class="button" href="#profile">В кабинет</a>`;}
}
