"use strict";

// Counts are private server state. Never persist one account's notices locally.
let notificationOwner=null, notificationData={items:[],unreadCount:0}, notificationFlight=null;
let appBadgeWork=Promise.resolve();
function syncAppBadge(count=0) {
  const value=Number.isSafeInteger(count)&&count>0?count:0;
  // Serialise writes so a late set cannot undo clearing on logout/read-all.
  appBadgeWork=appBadgeWork.catch(()=>{}).then(async()=>{
    if(typeof navigator==='undefined'||typeof navigator.setAppBadge!=='function')return;
    if(value)await navigator.setAppBadge(value);
    else if(typeof navigator.clearAppBadge==='function')await navigator.clearAppBadge();
    else await navigator.setAppBadge(0);
  }).catch(()=>{}); // Unsupported/denied/inactive platform must not break practice.
  return appBadgeWork;
}
function appBadgeHint() {
  if(typeof navigator==='undefined'||typeof navigator.setAppBadge!=='function')return '<p class="subtle">Цифра на иконке доступна не во всех браузерах. На iPhone добавьте сайт на экран «Домой» и откройте его с этой иконки.</p>';
  const permission=typeof Notification==='undefined'?null:Notification.permission;
  return `<div class="app-badge-settings"><p class="subtle">На иконке установленного приложения показывается число непрочитанных. На iPhone для этого нужно разрешить уведомления и значки. Когда приложение закрыто, число обновляется только при включённых уведомлениях на телефоне (блок выше).</p>${permission==='default'?'<button class="button" id="enable-app-badge">Включить цифру на иконке</button>':permission==='denied'?'<p>Разрешение отключено. Включите уведомления и значки для приложения в настройках устройства.</p>':''}<p id="app-badge-status" role="status"></p></div>`;
}

// ---------- Срок задания ----------
function formatDue(due) {
  const d=new Date(due*1000);
  return d.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+', '+d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
}
// Chip for a card: null when there is no deadline or the work is finished.
function dueChip(due,status,now=Date.now()) {
  if(!due||status==='completed'||status==='cancelled')return null;
  const left=due*1000-now;
  if(left<=0)return {tone:'overdue',text:'Просрочено · срок был '+formatDue(due)};
  return {tone:left<86400000?'soon':'set',text:'Срок: '+formatDue(due)};
}
// <input type="datetime-local"> value in the device's own time zone.
function dueInputValue(due) {
  if(!due)return '';
  const d=new Date(due*1000),pad=n=>String(n).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function dueFromInput(value) {
  if(!value)return null;
  const time=new Date(value).getTime();
  return Number.isFinite(time)?Math.round(time/1000):NaN;
}
function dueFieldMarkup(id,due) {
  return `<div class="field due-field"><label for="${id}">Срок выполнения <span class="subtle">(необязательно)</span></label><div class="due-row"><input id="${id}" type="datetime-local" value="${dueInputValue(due)}"><button type="button" class="button" data-due-clear="${id}">Без срока</button></div><small>За сутки до срока ученик получит напоминание, после срока — вы оба увидите «просрочено».</small></div>`;
}
function bindDueClear(root=document) {
  root.querySelectorAll('[data-due-clear]').forEach(button=>button.addEventListener('click',()=>{const input=root.querySelector('#'+button.dataset.dueClear);input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}));
}

// ---------- Push-уведомления на устройство ----------
const pushSupported=()=>typeof window!=='undefined'&&'serviceWorker' in navigator&&'PushManager' in window&&typeof Notification!=='undefined';
const isAppleMobile=()=>typeof navigator!=='undefined'&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
const isStandalone=()=>typeof window!=='undefined'&&(window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone===true);
function pushKeyBytes(key) {
  const base=key.replace(/-/g,'+').replace(/_/g,'/'),raw=atob(base+'='.repeat((4-base.length%4)%4));
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
async function currentPushSubscription() {
  if(!pushSupported())return null;
  const registration=await navigator.serviceWorker.getRegistration('/');
  return registration?await registration.pushManager.getSubscription():null;
}
// 'unsupported' | 'ios-install' | 'denied' | 'on' | 'off'
async function pushState() {
  if(!pushSupported())return isAppleMobile()&&!isStandalone()?'ios-install':'unsupported';
  if(Notification.permission==='denied')return 'denied';
  const subscription=await currentPushSubscription().catch(()=>null);
  if(!subscription||Notification.permission!=='granted')return 'off';
  try{return (await accountRequest('push/status',{endpoint:subscription.endpoint})).subscribed?'on':'off';}catch{return 'off';}
}
async function enablePush() {
  const permission=await Notification.requestPermission();
  if(permission!=='granted')throw new Error(permission==='denied'?'Уведомления запрещены. Разрешите их для этого сайта в настройках браузера или телефона.':'Разрешение не получено.');
  const registration=await navigator.serviceWorker.ready;
  const {publicKey}=await accountRequest('push/key');
  let subscription=await registration.pushManager.getSubscription();
  if(subscription){
    const current=subscription.options?.applicationServerKey;
    const same=current&&btoa(String.fromCharCode(...new Uint8Array(current))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')===publicKey;
    if(!same){await subscription.unsubscribe().catch(()=>{});subscription=null;}
  }
  subscription=subscription||await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKeyBytes(publicKey)});
  await accountRequest('push/subscribe',{subscription:subscription.toJSON()});
}
async function disablePush() {
  const subscription=await currentPushSubscription();
  if(!subscription)return;
  try{await accountRequest('push/unsubscribe',{endpoint:subscription.endpoint});}finally{await subscription.unsubscribe().catch(()=>{});}
}
// Before logout: this device must not keep receiving the previous account's notices.
async function pushLogoutCleanup() {
  try{await disablePush();}catch{}
}
function pushWhatText() {
  return account.user?.role==='teacher'?'ученик сдал задание, новый ученик по приглашению, задание просрочено':'новое задание, срок истекает через сутки, срок прошёл, проверен перевод';
}
function pushPanelMarkup(state) {
  const what=`<p class="subtle">Что приходит: ${pushWhatText()}.</p>`;
  const body={
    'ios-install':'<p><strong>На iPhone уведомления работают только из приложения на экране «Домой».</strong></p><ol class="push-steps"><li>В Safari нажмите «Поделиться» (квадрат со стрелкой).</li><li>Выберите «На экран “Домой”» → «Добавить».</li><li>Откройте Grammar NOEON с новой иконки, войдите и вернитесь сюда — появится кнопка «Включить».</li></ol>',
    unsupported:'<p>Этот браузер не поддерживает уведомления. Откройте сайт в Chrome, Safari (iPhone — с экрана «Домой»), Edge или Firefox.</p>',
    denied:'<p><strong>Уведомления запрещены для этого сайта.</strong> Разрешите их в настройках браузера (значок замка у адреса → Уведомления) или телефона (Настройки → Уведомления → Grammar NOEON), затем обновите страницу.</p>',
    on:'<p><strong>✓ Включены на этом устройстве.</strong> Уведомления приходят, даже когда сайт закрыт.</p><div class="assignment-actions"><button class="button" id="push-test">Прислать проверочное</button><button class="button" id="push-off">Отключить на этом устройстве</button></div>',
    off:'<p>Получайте уведомления на телефон или компьютер, даже когда сайт закрыт.</p><button class="button primary" id="push-on">Включить уведомления на этом устройстве</button>',
    loading:'<p role="status">Проверяем настройки устройства…</p>'
  }[state];
  return `<section class="push-panel" data-push-state="${state}"><h2>Уведомления на устройство</h2>${body}${state==='loading'?'':what}<p id="push-status" role="status"></p></section>`;
}
async function drawPushPanel(owner) {
  const holder=document.querySelector('#push-panel');
  if(!holder)return;
  const state=await pushState();
  if(account.user?.id!==owner||!document.contains(holder))return;
  pushPanelCache={owner,state};
  holder.innerHTML=pushPanelMarkup(state);
  const status=()=>holder.querySelector('#push-status');
  const action=(selector,work,done)=>holder.querySelector(selector)?.addEventListener('click',async event=>{
    event.currentTarget.disabled=true;status().textContent='Подождите…';
    try{const message=await work();if(account.user?.id!==owner)return;await drawPushPanel(owner);if(done||message)holder.querySelector('#push-status').textContent=message||done;}
    catch(error){if(account.user?.id!==owner)return;event.currentTarget.disabled=false;status().textContent=error.message||'Не удалось. Попробуйте ещё раз.';}
  });
  action('#push-on',enablePush,'Готово. Первое уведомление придёт при следующем событии — или нажмите «Прислать проверочное».');
  action('#push-off',disablePush,'Уведомления на этом устройстве отключены.');
  action('#push-test',async()=>{const r=await accountRequest('push/test',{});return r.delivered?'Отправлено. Если уведомление не появилось, проверьте режим «Не беспокоить» и настройки уведомлений телефона.':'Не удалось доставить. Отключите и снова включите уведомления.';});
}
let pushPanelCache=null;
// Opened from a push (/?read=<id>#...): mark that notice read, then clean the address.
let pendingPushRead=null;
function takePushRead() {
  if(typeof location==='undefined'||typeof URLSearchParams==='undefined'||!location.search)return;
  const params=new URLSearchParams(location.search),id=params.get('read');
  if(!id)return;
  pendingPushRead=id.slice(0,300);params.delete('read');
  try{history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);}catch{}
}
function updateNotificationBadges(count=0) {
  void syncAppBadge(account.user?count:0);
  const bell=document.querySelector('#notification-link');
  if(bell){bell.hidden=!account.user;bell.setAttribute('aria-label','Уведомления');bell.removeAttribute('aria-description');}
  document.querySelectorAll('[data-notification-badge]').forEach(node=>node.remove());
  document.querySelectorAll('[data-nav]').forEach(node=>{node.removeAttribute('aria-label');node.removeAttribute('aria-description');});
  if(!account.user||!count)return;
  const section=account.user.role==='teacher'?'results':'profile';
  const targets=[bell,document.querySelector(`[data-nav="${section}"]`)];
  targets.filter(Boolean).forEach(node=>{
    const badge=document.createElement('span');badge.dataset.notificationBadge='';badge.className='notification-badge';badge.textContent=count>99?'99+':String(count);badge.setAttribute('aria-hidden','true');node.append(badge);
    node.setAttribute('aria-label',node.id==='notification-link'?`Уведомления ${badge.textContent}`:node.textContent.trim());
    node.setAttribute('aria-description',`Непрочитанных: ${count}`);
  });
}
async function refreshNotifications() {
  const owner=account.user?.id||null;
  if(notificationOwner!==owner){notificationOwner=owner;notificationData={items:[],unreadCount:0};updateNotificationBadges();}
  if(!owner){updateNotificationBadges();return;}
  if(notificationFlight?.owner===owner)return notificationFlight.promise;
  const flight={owner};
  flight.promise=(async()=>{
    try {
      if(pendingPushRead){const id=pendingPushRead;pendingPushRead=null;await accountRequest('notifications/read',{id}).catch(()=>{});}
      const data=await accountRequest('notifications');
      if(account.user?.id!==owner)return;
      notificationData=data;updateNotificationBadges(data.unreadCount);
      if(location.hash==='#notifications')drawNotifications(data);
    } catch(error) {
      if(account.user?.id!==owner)return;
      if(error.status===401)updateNotificationBadges();
      if(location.hash==='#notifications')app.innerHTML=`<h1>Уведомления</h1><p role="alert">${escapeHtml(error.message)}</p><button class="button" id="retry-notifications">Повторить</button>`;
      document.querySelector('#retry-notifications')?.addEventListener('click',()=>renderNotifications());
    } finally {if(notificationFlight===flight)notificationFlight=null;}
  })();
  notificationFlight=flight;
  return flight.promise;
}
function drawNotifications(data) {
  syncRouteNav();
  const cards=data.items.map(notificationCard).join('');
  app.innerHTML=`<div class="account-title"><div><div class="eyebrow">Личный кабинет</div><h1>Уведомления</h1><p>Непрочитанных: ${data.unreadCount}</p></div>${data.unreadCount?'<button class="button" id="read-notifications">Прочитать все</button>':''}</div><div id="push-panel">${pushPanelMarkup(pushPanelCache?.owner===account.user.id?pushPanelCache.state:'loading')}</div><details class="notification-settings"><summary>Настройки уведомлений и значка</summary>${appBadgeHint()}</details><p class="subtle">Непрочитанные — сначала. Здесь показаны до 50 уведомлений; предыдущие задания и отчёты остаются в кабинете.</p><div class="notification-list">${cards||'<p>Уведомлений пока нет.</p>'}</div><p id="notification-error" role="alert"></p>`;
  const owner=account.user.id;
  void drawPushPanel(owner);
  document.querySelector('#enable-app-badge')?.addEventListener('click',async event=>{
    event.currentTarget.disabled=true;
    try {
      // Only the user's explicit button click can open the system permission prompt.
      const permission=await Notification.requestPermission();
      if(account.user?.id!==owner||location.hash!=='#notifications')return;
      await refreshNotifications();
      if(account.user?.id!==owner||location.hash!=='#notifications')return;
      await syncAppBadge(notificationData.unreadCount);
      toast(permission==='granted'?'Разрешение получено. Отображение значка зависит от настроек устройства.':'Разрешение не получено. Уведомления внутри приложения продолжат работать.');
    } catch {if(account.user?.id===owner)toast('Не удалось запросить разрешение. Проверьте настройки приложения на устройстве.');}
  });
  document.querySelector('#read-notifications')?.addEventListener('click',async event=>{
    event.currentTarget.disabled=true;
    try{await accountRequest('notifications/read',{all:true});if(account.user?.id===owner)await refreshNotifications();}
    catch(error){if(account.user?.id===owner)showAccountError('#notification-error',error);}
  });
  app.querySelectorAll('[data-open-notification]').forEach(button=>button.addEventListener('click',async()=>{
    const n=data.items.find(n=>n.id===button.dataset.openNotification);button.disabled=true;
    try {
      await accountRequest('notifications/read',{id:n.id});
      if(account.user?.id!==owner||location.hash!=='#notifications')return;
      if(n.kind==='completed')location.hash=`report/${encodeURIComponent(n.studentId)}/${encodeURIComponent(n.practiceId)}`;
      else if(n.kind==='joined'||(n.kind==='overdue'&&n.studentName))location.hash=`student/${encodeURIComponent(n.studentId)}`;
      else if(n.kind==='issue'||n.kind==='message')location.hash=`task-issues/${encodeURIComponent(n.studentId)}`;
      else if(n.kind==='replied')location.hash='task-issues';
      else if(n.kind==='reviewed')location.hash=`results/${encodeURIComponent(n.practiceId)}/answer/${Number(n.answerIndex)}/field/${Number(n.fieldIndex)}`;
      else {
        await account.pending.catch(()=>{});
        const saved=await accountRequest('practice/'+encodeURIComponent(n.practiceId));
        if(account.user?.id!==owner||location.hash!=='#notifications')return;
        state.session={items:saved.items,index:saved.index,answers:saved.answers,correct:saved.correct,checked:false,draft:saved.draft,remote:{id:saved.id,revision:saved.revision}};
        saveSession();location.hash=saved.index===saved.items.length?'results/'+encodeURIComponent(saved.id):'session';
      }
      void refreshNotifications();
    } catch(error){if(account.user?.id===owner&&location.hash==='#notifications'){button.disabled=false;showAccountError('#notification-error',error);}}
  }));
}
function notificationCard(n) {
  const e=escapeHtml,reviewed=n.kind==='reviewed';
  const extra={issue:['Задания на разбор',`<p>${e(n.studentName)} хочет разобрать задания: ${Number(n.total)}.</p>`,'Открыть разбор'],
    message:['Сообщение',`<p>${e(n.studentName)}: ${e(n.note||'')}</p>`,'Открыть и ответить'],
    replied:['Ответ учителя',`<p>${e(n.note||'')}</p>`,'Открыть разбор'],
    joined:['Новый ученик',`<p>${e(n.studentName)} зарегистрировался по вашему приглашению.</p>`,'Открыть ученика'],
    due_soon:['Скоро срок',`<p>Сдать до <strong>${n.due?formatDue(n.due):''}</strong>. Упражнений: ${Number(n.total)}.</p>`,'Открыть задание'],
    overdue:n.studentName?['Просрочено',`<p>${e(n.studentName)} не сдал(а) задание к сроку (${n.due?formatDue(n.due):''}).</p>`,'Открыть ученика']:['Срок прошёл',`<p>Срок был ${n.due?formatDue(n.due):''}. Задание ещё можно выполнить.</p>`,'Открыть задание']}[n.kind];
  if(extra)return `<article class="notification-card ${n.read?'':'unread'}" data-notification-kind="${e(n.kind)}"><div class="eyebrow">${n.read?'Прочитано':'Новое'} · ${extra[0]}</div><h2>${e(n.title)}</h2>${extra[1]}<time>${new Date(n.created*1000).toLocaleString('ru-RU')}</time><p><button class="button primary" data-open-notification="${e(n.id)}">${extra[2]}</button></p></article>`;
  const label=reviewed?(n.updated?'Решение по переводу обновлено':'Перевод проверен'):n.kind==='completed'?'Задание выполнено':'Назначено задание';
  const body=reviewed?`<p><strong>Преподаватель ${n.correct?'зачёл':'не зачёл'} ваш перевод.</strong></p><p>Задание ${Number(n.answerIndex)+1}${n.fieldIndex?` · поле ${Number(n.fieldIndex)+1}`:''}</p>${n.note?`<p><strong>Комментарий преподавателя:</strong> ${e(n.note)}</p>`:'<p>Комментарий не добавлен. Подробности — в отчёте.</p>'}`:n.kind==='completed'?`<p>${e(n.studentName)} · выполнено упражнений: ${Number(n.total)}</p><p>Баллы: ${Number(n.score)}/${Number(n.maxScore)}${n.maxScore?` · ${Math.round(n.score/n.maxScore*100)}%`:''}${n.pending?` · без автоматической оценки: ${Number(n.pending)}`:''}</p>`:`<p>Вам назначена новая подборка. Упражнений: ${Number(n.total)}.${n.due?` Срок: <strong>${formatDue(n.due)}</strong>.`:''}</p>`;
  return `<article class="notification-card ${n.read?'':'unread'}" data-notification-kind="${e(n.kind)}"><div class="eyebrow">${n.read?'Прочитано':'Новое'} · ${label}</div><h2>${e(n.title)}</h2>${body}<time>${new Date(n.created*1000).toLocaleString('ru-RU')}</time><p><button class="button primary" data-open-notification="${e(n.id)}">${reviewed?'Посмотреть проверку':n.kind==='completed'?'Открыть отчёт':'Открыть задание'}</button></p></article>`;
}
async function renderNotifications() {
  if(!account.user){location.hash='profile';return;}
  app.innerHTML='<h1>Уведомления</h1><p role="status">Загружаем…</p>';
  await refreshNotifications();
}
function notificationEntry() {
  return '<p><a class="button" href="#notifications">Уведомления: задания и отчёты →</a></p>';
}
async function renderAssignmentReport(studentId,practiceId) {
  if(account.user?.role!=='teacher'){location.hash='profile';return;}
  syncRouteNav();
  const owner=account.user.id,routeAtStart=location.hash;
  app.innerHTML='<h1>Отчёт о задании</h1><p role="status">Загружаем…</p>';
  const data=await accountRequest(`teacher/students/${encodeURIComponent(studentId)}/reports/${encodeURIComponent(practiceId)}`);
  if(account.user?.id!==owner||location.hash!==routeAtStart)return;
  document.title = `Отчёт: ${data.title} — Grammar NOEON`;
  app.innerHTML=`${reportBackLink(studentId)}${reportMarkup(data.attempt,data.title,data.student.name,false,studentId)}<a class="button" href="#student/${encodeURIComponent(studentId)}">Все задания и прогресс ученика</a>`;
  bindPracticeReport();focusPendingTranslation();
}
function initialiseNotifications() {
  takePushRead();
  if(typeof navigator!=='undefined'&&navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',event=>{if(event.data?.type==='PUSH_RECEIVED')void refreshNotifications();});
  const refresh=()=>{if(!document.hidden)void refreshNotifications();};
  window.setInterval(refresh,30000);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
}
