/* Тематические тесты: библиотека учителя, оформление работы и предпросмотра.
   Новый тест = новый .txt в content/assessments/themed; новое оформление = ещё одна запись в PACKS и картинки themed/<pack>-<scene>.webp. */
const NoeonThemed=(()=>{
  const PACKS={
    winter:{scenes:{
      north:{at:'50% 60%',air:'snow',accent:'#a9cbe6'},
      capital:{at:'50% 50%',air:'motes',accent:'#f2b56b'},
      sea:{at:'58% 50%',air:'sand',accent:'#f0b980'},
      edge:{at:'22% 50%',air:'snow',accent:'#7fd6d0'},
      night:{at:'50% 70%',air:'embers',accent:'#f59a4a'},
      hearth:{at:'58% 60%',air:'embers',accent:'#f59a4a'},
      table:{at:'52% 60%',air:'motes',accent:'#f2b56b'},
      map:{at:'34% 50%',air:'motes',accent:'#f0b980'},
      letter:{at:'48% 60%',air:'motes',accent:'#a9cbe6'},
    },rests:[['hearth','Дорога на юг'],['table','Дорога к морю'],['map','Дорога к холоду'],['letter','Последний вечер']]},
    desert:{scenes:{
      road:{at:'50% 70%',air:'sand',accent:'#e9b13c'},
      motel:{at:'56% 6%',air:'motes',accent:'#ff6a4d'},
      city:{at:'56% 60%',air:'motes',accent:'#e9b13c'},
      noon:{at:'58% 70%',air:'sand',accent:'#e9b13c'},
      night:{at:'24% 40%',air:'fireflies',accent:'#8fd0a8'},
      storm:{at:'50% 30%',air:'rain',accent:'#d8c878'},
      snow:{at:'47% 70%',air:'snow',accent:'#c3d8de'},
      sunset:{at:'40% 12%',air:'sand',accent:'#f0913a'},
    }},
    lantern:{scenes:{
      boats:{at:'68% 45%',air:'motes',accent:'#d8b878'},
      school:{at:'62% 30%',air:'motes',accent:'#d8b878'},
      library:{at:'50% 48%',air:'motes',accent:'#d8b878'},
      glasshouse:{at:'40% 60%',air:'fireflies',accent:'#b9c890'},
      bottles:{at:'62% 62%',air:'motes',accent:'#d8b878'},
      observatory:{at:'46% 51%',air:'motes',accent:'#d8b878'},
      forest:{at:'52% 70%',air:'motes',accent:'#a9c0cc'},
      sunrise:{at:'44% 12%',air:'motes',accent:'#d89a68'},
    }},
    lastbus:{scenes:{
      street:{at:'52% 100%',air:'ash',accent:'#ff5a45'},
      hospital:{at:'44% 60%',air:'motes',accent:'#ff5a45'},
      road:{at:'30% 100%',air:'ash',accent:'#ff5a45'},
      radio:{at:'52% 60%',air:'ash',accent:'#ff5a45'},
      forest:{at:'44% 100%',air:'ash',accent:'#ff5a45'},
      bridge:{at:'44% 50%',air:'rain',accent:'#ff5a45'},
      lighthouse:{at:'72% 60%',air:'rain',accent:'#ff5a45'},
      harbour:{at:'52% 100%',air:'motes',accent:'#ff5a45'},
    }},
    // Комикс: без сцены на фоне, главы — страницы, у каждого вопроса свой кадр themed/coast-qNN.webp.
    coast:{comic:true,cover:'city',scenes:{keys:{at:'50% 60%'},motel:{at:'35% 50%'},city:{at:'50% 50%'},swamp:{at:'40% 70%'},highway:{at:'55% 60%'}},
      sounds:{2:'Click!',4:'Cough!',6:'Whoosh!',10:'Ring-ring!',14:'Thud!',16:'Uh-oh…',19:'Splash!',21:'Drip-drip!',22:'La-la-la!',25:'Tick-tock!'}},
  };
  const pack=theme=>PACKS[theme]?theme:'winter';
  const art=(theme,scene)=>`themed/${pack(theme)}-${scene}.webp?v=7`;
  const look=(theme,scene)=>PACKS[pack(theme)].scenes[scene]||Object.values(PACKS[pack(theme)].scenes)[0];
  const esc=v=>escapeHtml(String(v??''));
  const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  const calm=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stage=null,dispose=null;

  function clear(){dispose?.();dispose=null;stage?.remove();stage=null;delete document.body.dataset.themed;}

  /* ---- сцена позади страницы ---- */
  function mountStage(theme,scenes){
    clear();
    stage=document.createElement('div');stage.className='tt-stage';stage.setAttribute('aria-hidden','true');
    stage.innerHTML=scenes.map(s=>`<div class="tt-scene" data-scene="${esc(s)}"></div>`).join('')+'<div class="tt-shade"></div><canvas></canvas>';
    document.body.prepend(stage);document.body.dataset.themed=pack(theme);
    const layers=[...stage.querySelectorAll('.tt-scene')],air=startAir(stage.querySelector('canvas'));
    const load=n=>{const el=layers[n];if(!el||el.dataset.ready)return;el.dataset.ready='1';el.style.backgroundImage=`url("${art(theme,scenes[n])}")`;el.style.backgroundPosition=look(theme,scenes[n]).at;};
    let current=-1;
    const show=n=>{
      if(n===current)return;current=n;load(n);load(n+1);
      layers.forEach((el,k)=>el.classList.toggle('on',k===n));
      const l=look(theme,scenes[n]);document.body.style.setProperty('--tt-accent',l.accent);air.kind(l.air);
    };
    show(0);
    dispose=()=>{air.stop();document.body.style.removeProperty('--tt-accent');};
    return {show,onClear(fn){const old=dispose;dispose=()=>{fn();old();};}};
  }
  function startAir(canvas){
    const none={kind(){},stop(){}};
    if(calm())return none;
    const c=canvas.getContext('2d');if(!c)return none;
    let w=0,h=0,kind='snow',raf=0,last=0;const dots=[];
    const size=()=>{const d=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);};
    const N=()=>Math.min(90,Math.round(w*h/9500));
    const born=(p,any)=>{p.z=.35+Math.random()*.65;p.x=Math.random()*w;p.t=Math.random()*7;p.y=any?Math.random()*h:kind==='embers'?h+8:-8;if(kind==='sand'&&!any){p.x=-10;p.y=Math.random()*h;}return p;};
    const tick=now=>{
      raf=requestAnimationFrame(tick);if(now-last<30)return;const dt=Math.min(.06,(now-last)/1000);last=now;c.clearRect(0,0,w,h);
      while(dots.length<N())dots.push(born({},true));dots.length=N();
      for(const p of dots){
        p.t+=dt;let r=1+p.z*1.5,a=.25+p.z*.5,col='235,244,252';
        if(kind==='snow'){p.y+=dt*(22+58*p.z);p.x+=dt*(Math.sin(p.t)*14+9);}
        else if(kind==='embers'){p.y-=dt*(20+55*p.z);p.x+=dt*Math.sin(p.t*1.4)*22;col='255,168,82';a*=.55+.45*Math.sin(p.t*5);}
        else if(kind==='rain'){p.y+=dt*(620+420*p.z);p.x-=dt*140;c.strokeStyle=`rgba(226,228,232,${(a*.5).toFixed(3)})`;c.lineWidth=.8+p.z*.6;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+5,p.y-22-20*p.z);c.stroke();if(p.y>h+12||p.x<-14){p.x=Math.random()*(w+160);p.y=-20;}continue;}
        else if(kind==='ash'){p.y+=dt*(14+30*p.z);p.x+=dt*(Math.sin(p.t*.8)*20-8);col='214,208,198';a*=.8;}
        else if(kind==='fireflies'){p.y+=dt*Math.sin(p.t*.9)*16;p.x+=dt*Math.cos(p.t*.6)*18;r*=1.3;a*=.2+.8*Math.max(0,Math.sin(p.t*1.7));col='232,255,150';}
        else if(kind==='sand'){p.x+=dt*(60+130*p.z);p.y+=dt*Math.sin(p.t)*9;r*=.7;a*=.6;col='255,226,180';}
        else{p.y+=dt*(4+7*p.z);p.x+=dt*Math.sin(p.t*.6)*8;r*=.85;a*=.55+.35*Math.sin(p.t*1.2);col='255,224,166';}
        if(p.y>h+12||p.y<-12||p.x>w+14||p.x<-14)born(p,false);
        c.fillStyle=`rgba(${col},${Math.max(0,a).toFixed(3)})`;c.beginPath();c.arc(p.x,p.y,r,0,6.283);c.fill();
      }
    };
    const run=()=>{cancelAnimationFrame(raf);if(!document.hidden){last=performance.now();raf=requestAnimationFrame(tick);}};
    size();addEventListener('resize',size);document.addEventListener('visibilitychange',run);run();
    return {kind(k){kind=k;},stop(){cancelAnimationFrame(raf);removeEventListener('resize',size);document.removeEventListener('visibilitychange',run);}};
  }
  /* Глава, до которой долистали, выбирает сцену и отметку на дорожке. */
  function follow(root,theme,chapters){
    const rests=PACKS[pack(theme)].rests||[],s=mountStage(theme,chapters.flatMap((c,k)=>rests[k]&&k<chapters.length-1?[c.scene,rests[k][0]]:[c.scene])),steps=[...root.querySelectorAll('.tt-chapter,.tt-rest')],sections=steps.filter(el=>el.matches('.tt-chapter')),marks=[...root.querySelectorAll('.tt-trail button')];
    const header=document.querySelector('.site-header'),fit=()=>root.style.setProperty('--tt-top',(header?.offsetHeight||0)+'px');fit();
    let frame=0;
    const look=()=>{frame=0;let n=0,step=0;steps.forEach((el,k)=>{if(el.getBoundingClientRect().top<innerHeight*.6){step=k;n=sections.includes(el)?sections.indexOf(el):n;}});s.show(step);marks.forEach((b,k)=>{if(k===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});};
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(look);};
    addEventListener('scroll',scroll,{passive:true});addEventListener('resize',fit);look();
    marks.forEach((b,k)=>b.addEventListener('click',()=>sections[k].scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})));
    s.onClear(()=>{removeEventListener('scroll',scroll);removeEventListener('resize',fit);cancelAnimationFrame(frame);});
  }

  const WORDS={
    ru:{chapters:'Главы теста',note:'Ответы и результат появятся после сдачи всего теста. Можно проходить в несколько заходов: ответы сохраняются сами.',save:'Сохранить черновик',send:'Сдать тест',done:n=>`Заполнено 0 из ${n}`,preview:'Просмотр для учителя: ответы раскрываются под каждым вопросом.',back:'← К тематическим тестам',over:'Путь пройден',issue:'Выпуск',questions:'вопросов',prev:'← Назад',next:'Дальше →',page:(k,n)=>`Стр. ${k} из ${n}`,pages:'Страницы',flip:'Листайте страницы в любом порядке. Ответы сохраняются сами, можно вернуться позже. Результат появится после сдачи.'},
    en:{chapters:'Chapters',note:'You will see the answers and your score after you hand in the whole test. You can take breaks: your answers are saved automatically.',save:'Save draft',send:'Hand in the test',done:n=>`0 of ${n} answered`,preview:'Teacher preview: open the answer under each question.',back:'← Back to themed tests',over:'You made it',issue:'Issue',questions:'questions',prev:'← Back',next:'Next →',page:(k,n)=>`Page ${k} of ${n}`,pages:'Pages',flip:'Read the pages in any order. Your answers are saved automatically, so you can come back later. You will see your score after you hand in the test.'},
  };
  const words=t=>WORDS[t.lang]||WORDS.ru;
  const cover=(t,title,note)=>`<header class="tt-cover"><p class="tt-kicker">${esc(t.topics)} · ${esc(t.level)}</p><h1>${esc(title)}</h1><p class="tt-intro">${esc(t.intro)}</p>${note}</header>`;
  const trail=(chapters,t)=>`<nav class="tt-trail" aria-label="${words(t).chapters}" style="--n:${chapters.length}">${chapters.map((c,k)=>`<button type="button"><i></i><b aria-hidden="true">${ROMAN[k]}</b><span>${esc(c.title)}</span><small data-tt-count="${k}" data-size="${c.count||5}">0/${c.count||5}</small></button>`).join('')}</nav>`;
  const chapter=(c,k,inner)=>`<section class="tt-chapter" data-chapter-scene="${esc(c.scene)}" aria-labelledby="tt-ch-${k}"><div class="tt-title"><span aria-hidden="true">${ROMAN[k]}</span><h2 id="tt-ch-${k}">${esc(c.title)}</h2><p>${esc(c.caption)}</p></div>${inner}</section>`;
  // topic:'passive' даёт всем вопросам одинаковые круглые скобки: разные скобки подсказывали бы, где пассив.
  // Пауза между главами: только картинка и одна строка, вопросов здесь нет.
  const rest=(t,k)=>{const r=(PACKS[pack(t.theme)].rests||[])[k];return r&&k<t.chapters.length-1?`<div class="tt-rest"><p>${esc(r[1])}</p></div>`:'';};
  // Глава занимает count вопросов (без count — пять).
  const size=c=>c.count||5,from=(chapters,k)=>chapters.slice(0,k).reduce((n,c)=>n+size(c),0);
  const part=(list,chapters,k)=>list.slice(from(chapters,k),from(chapters,k)+size(chapters[k]));
  const five=(items,chapters,k,preview,lang)=>part(items,chapters,k).map((i,n)=>assessmentQuestion({...i,topic:'passive'},from(chapters,k)+n,preview,lang)).join('');

  /* ---- комикс ---- */
  const comic=theme=>!!PACKS[pack(theme)].comic;
  let turn=null;
  function comicBook(app,t,title,items,isPreview,note=''){
    const p=pack(t.theme),sounds=PACKS[p].sounds||{},last=t.chapters.length-1,w=words(t);
    const frame=(i,n)=>`<article class="cx-frame"><div class="cx-art"><img src="${art(p,'q'+String(n+1).padStart(2,'0'))}" width="960" height="640" alt="" loading="lazy" decoding="async">${sounds[n+1]?`<b class="cx-sound" aria-hidden="true">${esc(sounds[n+1])}</b>`:''}</div>${assessmentQuestion({...i,topic:'passive'},n,isPreview,t.lang)}</article>`;
    const pages=t.chapters.map((c,k)=>`<section class="cx-page" data-cx="${k}" aria-labelledby="cx-${k}"${k?' hidden':''}>
      <header class="cx-splash" style="background-image:url('${art(p,c.scene)}');background-position:${look(p,c.scene).at}"><p class="cx-box">${esc(c.caption)}</p><h2 id="cx-${k}" tabindex="-1">${esc(c.title)}</h2></header>
      <div class="cx-grid">${part(items,t.chapters,k).map((i,n)=>frame(i,from(t.chapters,k)+n)).join('')}</div>
      <nav class="cx-turn" aria-label="${w.pages}">${k?`<button type="button" class="button" data-cx-go="${k-1}">${w.prev}</button>`:'<span></span>'}<span>${w.page(k+1,last+1)}</span>${k<last?`<button type="button" class="button primary" data-cx-go="${k+1}">${w.next}</button>`:'<span></span>'}</nav></section>`).join('');
    const submit=`<div class="assessment-actions"><p id="assessment-progress" role="status">${w.done(items.length)}</p><div class="actions"><button class="button" type="button" id="test-save">${w.save}</button><button class="button primary" type="submit">${w.send}</button></div><p id="test-save-status" role="status"></p></div>`;
    app.innerHTML=`<div class="assessment-page tt-page cx${isPreview?' tt-preview':''}" lang="${t.lang||'ru'}">
      <header class="cx-cover" style="background-image:url('${art(p,PACKS[p].cover)}')"><p class="cx-issue">${w.issue} 1<br><b>${esc(t.level)}</b></p><h1>${esc(title)}</h1><p class="cx-burst">${items.length}<small>${w.questions}</small></p></header>
      <div class="tt-cover cx-intro"><p>${esc(t.intro)}</p><p class="cx-topics">${esc(t.topics)}</p><p class="cx-small">${isPreview?w.preview:w.flip}</p>${isPreview?`<p><a class="button" href="#tests/themed">${w.back}</a></p>${testNoteMarkup(t.id,note)}`:''}</div>
      <nav class="cx-tabs" aria-label="${w.chapters}">${t.chapters.map((c,k)=>`<button type="button" data-cx-go="${k}"${k?'':' aria-current="page"'}><b>${k+1}</b><span>${esc(c.title)}</span><small data-tt-count="${k}" data-size="${size(c)}">0/${size(c)}</small></button>`).join('')}</nav>
      ${isPreview?pages:`<form id="assessment-form">${pages}${submit}</form>`}</div>`;
    const root=app.querySelector('.cx'),header=document.querySelector('.site-header'),fit=()=>root.style.setProperty('--tt-top',(header?.offsetHeight||0)+'px');
    clear();document.body.dataset.themed=p;fit();addEventListener('resize',fit);dispose=()=>{removeEventListener('resize',fit);turn=null;};
    turn=k=>{
      root.querySelectorAll('.cx-page').forEach(el=>{el.hidden=+el.dataset.cx!==k;});
      root.querySelectorAll('.cx-tabs button').forEach(b=>{if(+b.dataset.cxGo===k)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    };
    root.addEventListener('click',event=>{const b=event.target.closest('[data-cx-go]');if(!b)return;const k=+b.dataset.cxGo;turn(k);root.querySelector(`[data-cx="${k}"]`).scrollIntoView({block:'start',behavior:'instant'});root.querySelector('#cx-'+k).focus({preventScroll:true});});
  }
  /* Вопрос на другой странице комикса: сначала открыть её. */
  function reveal(el){const page=el?.closest?.('.cx-page');if(page&&turn)turn(+page.dataset.cx);}

  function attempt(app,saved){
    const t=saved.themed;
    if(comic(t.theme)){comicBook(app,t,saved.title,saved.items,false);return;}
    app.innerHTML=`<div class="assessment-page tt-page" lang="${t.lang||'ru'}">${cover(t,saved.title,`<p class="tt-note">${words(t).note}</p>`)}${trail(t.chapters,t)}<form id="assessment-form">${t.chapters.map((c,k)=>chapter(c,k,five(saved.items,t.chapters,k,false,t.lang))+rest(t,k)).join('')}<div class="assessment-actions"><p id="assessment-progress" role="status">${words(t).done(saved.items.length)}</p><div class="actions"><button class="button" type="button" id="test-save">${words(t).save}</button><button class="button primary" type="submit">${words(t).send}</button></div><p id="test-save-status" role="status"></p></div></form></div>`;
    follow(app.querySelector('.tt-page'),t.theme,t.chapters);
  }
  function preview(app,test,note=''){
    if(comic(test.theme)){comicBook(app,test,test.title,test.items,true,note);return;}
    app.innerHTML=`<div class="assessment-page tt-page tt-preview" lang="${test.lang||'ru'}">${cover(test,test.title,`<p class="tt-note">${words(test).preview}</p><p><a class="button" href="#tests/themed">${words(test).back}</a></p>`)}${testNoteMarkup(test.id,note)}${trail(test.chapters,test)}${test.chapters.map((c,k)=>chapter(c,k,five(test.items,test.chapters,k,true,test.lang))+rest(test,k)).join('')}</div>`;
    follow(app.querySelector('.tt-page'),test.theme,test.chapters);
  }
  function progress(form,values){
    const page=form.closest('.tt-page');if(!page)return;
    let start=0;
    page.querySelectorAll('[data-tt-count]').forEach(el=>{
      const total=Number(el.dataset.size),n=values.slice(start,start+=total).filter(v=>Array.isArray(v)?v[0].trim():v!==null).length;
      el.textContent=n+'/'+total;el.parentElement.classList.toggle('done',n===total);el.parentElement.style.setProperty('--fill',n/total*100+'%');
    });
  }
  function report(app,saved){
    clear();const t=saved.themed;if(!t)return;
    const last=t.chapters.at(-1).scene,l=look(t.theme,last),answers=saved.attempt.answers;
    const band=document.createElement('section');band.className='tt-finale tt-'+pack(t.theme);band.style.backgroundImage=`linear-gradient(180deg,rgba(8,9,16,.25),rgba(8,9,16,.86)),url("${art(t.theme,last)}")`;band.style.backgroundPosition=l.at;
    band.innerHTML=`<p class="tt-kicker">${words(t).over}</p><h2>${esc(saved.title)}</h2><ol>${t.chapters.map((c,k)=>{const n=part(answers,t.chapters,k).filter(a=>a.correct).length;return `<li><span>${esc(c.title)}</span><b>${n}<small>/${size(c)}</small></b></li>`;}).join('')}</ol>`;
    app.prepend(band);
  }

  /* ---- библиотека: только учитель ---- */
  async function library(app,studentId){
    syncRouteNav();
    if(account.user?.role!=='teacher'){location.hash='practice';return;}
    const owner=account.user.id,at=location.hash,active=()=>account.user?.id===owner&&location.hash===at;
    app.innerHTML='<h1>Тематические тесты</h1><p role="status">Загружаем тесты…</p>';
    await flushTestNotes();
    const [{tests},{students}]=await Promise.all([accountRequest('themed-tests'),accountRequest('teacher/students')]);
    if(!active())return;
    const pupils=students.filter(s=>s.active!==false&&s.active!==0),day=v=>new Date(v*1000).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
    const given=t=>t.assigned.length?`<details class="tt-given"><summary>Уже назначали: ${new Set(t.assigned.map(a=>a.studentId)).size}</summary><ul>${t.assigned.map(a=>`<li><a href="#student-work/${encodeURIComponent(a.studentId)}/${encodeURIComponent(a.practiceId)}">${esc(a.name)}</a><span>${esc(day(a.created))} · ${a.completed?`сдан, ${a.score} из ${a.maxScore}`:'ещё не сдан'}</span></li>`).join('')}</ul></details>`:'<p class="tt-given subtle">Пока никому не назначали.</p>';
    app.innerHTML=`<div class="tt-library"><h1>Тематические тесты</h1><p class="lead">Нестандартные тесты со своим сюжетом и оформлением. Раздел видите только вы: ученик получает тест, когда вы его назначите. Один тест можно назначать разным ученикам в любое время.</p>${tests.map(t=>`<article class="tt-card tt-${esc(pack(t.theme))}" data-themed-id="${esc(t.id)}">
      <div class="tt-art" style="background-image:linear-gradient(180deg,rgba(8,12,22,.05) 30%,rgba(8,12,22,.82)),url('${art(t.theme,PACKS[pack(t.theme)].cover||t.scenes[0])}')"><p class="tt-kicker">${esc(t.topics)} · ${esc(t.level)}</p><h2>${esc(t.title)}</h2></div>
      <div class="tt-body"><p>${esc(t.summary)}</p><div class="actions"><button type="button" class="button primary" data-tt-open aria-expanded="false">Назначить</button><a class="button" href="#test-preview/${esc(t.id)}">Просмотреть с ответами</a><button type="button" class="button" data-tt-start>Пройти самому</button></div>
      <form hidden><fieldset><legend>Кому назначить</legend>${pupils.length?`<div class="level-options">${pupils.map(s=>{const had=t.assigned.some(a=>a.studentId===s.id);return `<label><input type="checkbox" name="student" value="${esc(s.id)}"${s.id===studentId?' checked':''}><span>${esc(s.name)}${had?' · уже был':''}</span></label>`;}).join('')}</div>`:'<p>Активных учеников пока нет.</p>'}</fieldset>${dueFieldMarkup('due-'+t.id,null)}<button class="button primary" type="submit">Отправить тест</button></form><p role="status" data-tt-status></p>${given(t)}${testNoteMarkup(t.id,t.note)}</div></article>`).join('')}</div>`;
    bindTestNotes(app);
    for(const card of app.querySelectorAll('.tt-card')){
      const id=card.dataset.themedId,form=card.querySelector('form'),open=card.querySelector('[data-tt-open]'),status=card.querySelector('[data-tt-status]');
      bindDueClear(card);
      if(typeof mountStudentFilter==='function')mountStudentFilter(form.querySelector('.level-options'),pupils);
      const toggle=on=>{form.hidden=!on;open.setAttribute('aria-expanded',String(on));};
      open.addEventListener('click',()=>toggle(form.hidden));if(studentId&&pupils.some(s=>s.id===studentId))toggle(true);
      card.querySelector('[data-tt-start]').addEventListener('click',async event=>{
        const b=event.currentTarget;b.disabled=true;
        try{const r=await accountRequest(`tests/${id}/start`,{});if(active())location.hash='test-attempt/'+r.id;}catch(error){b.disabled=false;status.textContent=error.message;}
      });
      form.addEventListener('submit',async event=>{
        event.preventDefault();const chosen=[...form.querySelectorAll('[name=student]:checked')],due=dueFromInput(form.querySelector('input[type="datetime-local"]').value),button=form.querySelector('[type=submit]');
        if(!chosen.length){status.textContent='Выберите хотя бы одного ученика.';return;}
        if(due!==null&&!(due>Date.now()/1000+300)){status.textContent='Срок выполнения должен быть позже текущего времени.';return;}
        button.disabled=true;const sent=[];
        try{
          for(const input of chosen){await accountRequest(`tests/${id}/assign`,{studentId:input.value,due});input.checked=false;sent.push(pupils.find(s=>s.id===input.value)?.name||'');}
          if(typeof rememberStudents==='function')rememberStudents(chosen.map(input=>input.value));
          if(!active())return;const text='Тест назначен: '+sent.join(', ')+'.';toast(text);await library(app,'');if(active())app.querySelector(`[data-themed-id="${id}"] [data-tt-status]`).textContent=text;
        }catch(error){if(active()){button.disabled=false;status.textContent=(sent.length?'Назначен: '+sent.join(', ')+'. Остальным не отправлен. ':'')+error.message;}}
      });
    }
  }
  const card=student=>`<article class="card grammar-section gs tt-entry" data-grammar-section="themed" style="background-image:linear-gradient(90deg,rgba(9,14,26,.9),rgba(9,14,26,.45)),url('${art('winter','north')}')"><div class="gs-top"><span class="eyebrow">Со своим сюжетом</span></div><h2>Тематические тесты</h2><p>Необычно оформленные тесты в мире любимых героев. Видны только вам.</p><div class="comparison-shortcuts"><a class="button primary" href="#tests/themed${student?'/'+encodeURIComponent(student.id):''}">Открыть →</a></div></article>`;
  return {reveal,library,preview,attempt,report,progress,clear,card};
})();
