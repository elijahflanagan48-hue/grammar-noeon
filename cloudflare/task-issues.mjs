// «Разбор с учителем»: tasks flagged by a learner and free messages. Called after the Worker's session/CSRF checks.
const REASONS=['discuss','unclear','variants','mistake'];
const REQUEST_ID=/^[\w-]{16,100}$/;
const text=value=>typeof value==='string'?value.trim():'';
export async function handleTaskIssues(context) {
  const {db,user,path,method,data,one,all,run,now,token,Problem,rateLimit}=context;
  const activeTeacher=async id=>{if(!id||!await one(db,"SELECT id FROM users WHERE id=? AND role='teacher' AND active=1",[id]))throw new Problem('Преподаватель сейчас недоступен.',409);return id;};
  if(path==='/api/task-issues'&&method==='POST') {
    const reason=data?.reason===undefined||data?.reason===null?null:data.reason,comment=text(data?.comment);
    if(typeof data?.practiceId!=='string'||!Number.isInteger(data.index)||data.index<0||(data.comment!==undefined&&typeof data.comment!=='string')||(reason!==null&&!REASONS.includes(reason))||(!comment&&!reason)||(data.comment||'').length>2000||typeof data.requestId!=='string'||!REQUEST_ID.test(data.requestId))throw new Problem('Укажите задание и комментарий до 2000 символов.');
    const row=await one(db,'SELECT p.id,p.user_id,p.items,u.teacher_id,u.active FROM practice p JOIN users u ON u.id=p.user_id WHERE p.id=?',[data.practiceId]);
    if(!row||!(row.user_id===user.id||user.role==='teacher'&&row.teacher_id===user.id))throw new Problem('Работа не найдена.',404);
    const teacherId=await activeTeacher(user.role==='teacher'?user.id:row.teacher_id);
    const items=JSON.parse(row.items),item=items[data.index];
    if(!item)throw new Problem('Задание не найдено.',404);
    const find=()=>one(db,'SELECT id,status,practice_id,item_index,comment,reason FROM task_issues WHERE reporter_id=? AND request_id=?',[user.id,data.requestId]);
    const replay=saved=>{
      if(saved.practice_id!==data.practiceId||saved.item_index!==data.index||saved.comment!==comment||saved.reason!==reason)throw new Problem('Запрос уже использован для другого сообщения. Откройте форму заново.',409);
      return [{id:saved.id,status:saved.status},{}];
    };
    const previous=await find();
    if(previous)return replay(previous);
    await rateLimit(db,'task-issue:'+user.id,60);
    // One open flag per task: sending again updates the reason and the comment.
    const open=await one(db,"SELECT id FROM task_issues WHERE reporter_id=? AND practice_id=? AND item_index=? AND status='open' ORDER BY created DESC LIMIT 1",[user.id,row.id,data.index]);
    if(open)await run(db,'UPDATE task_issues SET reason=?,comment=?,request_id=? WHERE id=?',[reason,comment,data.requestId,open.id]);
    else await run(db,"INSERT INTO task_issues(id,teacher_id,reporter_id,practice_id,item_index,item_id,item_version,snapshot,comment,request_id,created,reason) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(reporter_id,request_id) DO NOTHING",[token(),teacherId,user.id,row.id,data.index,item.id,String(item.content_version||item.version||item.assessment_id||'archive'),JSON.stringify(item),comment,data.requestId,now(),reason]);
    return replay(await find());
  }
  // The learner's own flags and messages: the condition only, never the key.
  if(path==='/api/task-issues'&&method==='GET') {
    const rows=await all(db,`SELECT i.id,i.practice_id,i.item_index,json_extract(i.snapshot,'$.prompt') AS prompt,i.reason,i.comment,i.created,i.status,i.resolved,i.reply,i.replied,p.completed,json_extract(p.items,'$[0].assessment_id') AS assessment,a.title
      FROM task_issues i JOIN practice p ON p.id=i.practice_id LEFT JOIN assignments a ON a.practice_id=i.practice_id WHERE i.reporter_id=? ORDER BY i.status,i.created DESC,i.id LIMIT 200`,[user.id]);
    const messages=await all(db,'SELECT id,comment,created,status,resolved,reply,replied FROM student_messages WHERE reporter_id=? ORDER BY status,created DESC,id LIMIT 100',[user.id]);
    return [{items:rows.map(r=>({id:r.id,practiceId:r.practice_id,index:r.item_index,prompt:r.prompt||'',reason:r.reason,comment:r.comment,created:r.created,status:r.status,resolved:r.resolved,reply:r.reply||'',replied:r.replied,title:r.title||'Самостоятельная тренировка',completed:!!r.completed,assessment:!!r.assessment})),messages:messages.map(r=>({...r,reply:r.reply||''}))},{}];
  }
  const withdraw=path.match(/^\/api\/(task-issues|messages)\/([\w-]+)\/withdraw$/);
  if(withdraw&&method==='POST') {
    const table=withdraw[1]==='messages'?'student_messages':'task_issues';
    const result=await run(db,`DELETE FROM ${table} WHERE id=? AND reporter_id=? AND status='open' AND replied IS NULL`,[withdraw[2],user.id]);
    if(!result.meta.changes)throw new Problem('Преподаватель уже ответил или разобрал это задание.',409);
    return [{ok:true},{}];
  }
  if(path==='/api/messages'&&method==='POST') {
    const comment=text(data?.comment);
    if(user.role!=='student')throw new Problem('Сообщение может отправить ученик.',403);
    if(!comment||data.comment.length>2000||typeof data.requestId!=='string'||!REQUEST_ID.test(data.requestId))throw new Problem('Напишите сообщение до 2000 символов.');
    const teacherId=await activeTeacher(user.teacher_id);
    await rateLimit(db,'student-message:'+user.id,20);
    await run(db,'INSERT INTO student_messages(id,teacher_id,reporter_id,comment,request_id,created) VALUES(?,?,?,?,?,?) ON CONFLICT(reporter_id,request_id) DO NOTHING',[token(),teacherId,user.id,comment,data.requestId,now()]);
    const saved=await one(db,'SELECT id,status,comment FROM student_messages WHERE reporter_id=? AND request_id=?',[user.id,data.requestId]);
    if(saved.comment!==comment)throw new Problem('Запрос уже использован для другого сообщения. Откройте форму заново.',409);
    return [{id:saved.id,status:saved.status},{}];
  }
  if(path==='/api/teacher/task-issues'&&method==='GET') {
    if(user.role!=='teacher')throw new Problem('Раздел доступен преподавателю.',403);
    const list=(status,order,limit)=>all(db,`SELECT i.*,u.name,u.teacher_name,a.title,json_extract(p.answers,'$['||i.item_index||'].fields') AS fields,json_extract(p.answers,'$['||i.item_index||'].item.id') AS answered_id
      FROM task_issues i JOIN users u ON u.id=i.reporter_id LEFT JOIN practice p ON p.id=i.practice_id LEFT JOIN assignments a ON a.practice_id=i.practice_id
      WHERE i.teacher_id=? AND i.status='${status}' ORDER BY ${order},i.id LIMIT ${limit}`,[user.id]);
    const notes=(status,order,limit)=>all(db,`SELECT i.*,u.name,u.teacher_name FROM student_messages i JOIN users u ON u.id=i.reporter_id WHERE i.teacher_id=? AND i.status='${status}' ORDER BY ${order},i.id LIMIT ${limit}`,[user.id]);
    const [open,recent,openNotes,recentNotes]=[await list('open','i.created',100),await list('resolved','i.resolved DESC',25),await notes('open','i.created',100),await notes('resolved','i.resolved DESC',25)];
    const total=await one(db,"SELECT (SELECT COUNT(*) FROM task_issues WHERE teacher_id=?1 AND status='open') AS issues,(SELECT COUNT(*) FROM student_messages WHERE teacher_id=?1 AND status='open') AS messages",[user.id]);
    const base=row=>({id:row.id,comment:row.comment,created:row.created,status:row.status,resolved:row.resolved,reply:row.reply||'',replied:row.replied,reporterId:row.reporter_id,reporter:row.teacher_name||row.name});
    const view=row=>{const item=JSON.parse(row.snapshot);return {...base(row),practiceId:row.practice_id,index:row.item_index,itemId:row.item_id,version:row.item_version,reason:row.reason,title:row.title||'Самостоятельная тренировка',prompt:item.prompt||'',instruction:item.instruction_ru||'',options:item.options||[],item,
      fields:row.answered_id===row.item_id&&row.fields?JSON.parse(row.fields).map(f=>({submitted:f.submitted,correct:f.correct,verified:f.verified})):[]};};
    return [{items:open.map(view),recent:recent.map(view),messages:openNotes.map(base),recentMessages:recentNotes.map(base),totalOpen:total.issues+total.messages},{}];
  }
  const action=path.match(/^\/api\/teacher\/(task-issues|messages)\/([\w-]+)\/(resolve|reopen|reply)$/);
  if(action&&method==='POST') {
    if(user.role!=='teacher')throw new Problem('Раздел доступен преподавателю.',403);
    const table=action[1]==='messages'?'student_messages':'task_issues';
    const issue=await one(db,`SELECT id FROM ${table} WHERE id=? AND teacher_id=?`,[action[2],user.id]);
    if(!issue)throw new Problem('Сообщение не найдено.',404);
    if(action[3]==='reply'){
      const reply=text(data?.reply);
      if(!reply||data.reply.length>2000)throw new Problem('Напишите ответ до 2000 символов.');
      await run(db,`UPDATE ${table} SET replied=CASE WHEN reply=?1 THEN replied ELSE ?2 END,reply=?1 WHERE id=?3 AND teacher_id=?4`,[reply,now(),issue.id,user.id]);
    }else if(action[3]==='reopen')await run(db,`UPDATE ${table} SET status='open',resolved=NULL WHERE id=? AND teacher_id=?`,[issue.id,user.id]);
    else await run(db,`UPDATE ${table} SET status='resolved',resolved=COALESCE(resolved,?) WHERE id=? AND teacher_id=?`,[now(),issue.id,user.id]);
    return [{ok:true},{}];
  }
  return null;
}
// Bell and push notices. Flags from one work on one day are one notice, so ten flags do not ring ten times.
export async function discussionNotices({db,user,all}) {
  if(user.role==='teacher'){
    const eventId="'issue:'||i.reporter_id||':'||i.practice_id||':'||strftime('%Y%m%d',i.created,'unixepoch','+3 hours')";
    const flags=await all(db,`SELECT ${eventId} AS event_id,i.reporter_id,i.practice_id,MAX(i.created) AS created,COUNT(*) AS total,COALESCE(u.teacher_name,u.name) AS name,COALESCE(a.title,'Самостоятельная тренировка') AS title,MAX(r.read_at) AS read_at
      FROM task_issues i JOIN users u ON u.id=i.reporter_id AND u.active=1 AND u.role='student' LEFT JOIN assignments a ON a.practice_id=i.practice_id
      LEFT JOIN notification_reads r ON r.user_id=? AND r.event_id=${eventId} WHERE i.teacher_id=? AND i.status='open' GROUP BY event_id`,[user.id,user.id]);
    const messages=await all(db,`SELECT i.id,i.reporter_id,i.comment,i.created,COALESCE(u.teacher_name,u.name) AS name,r.read_at FROM student_messages i JOIN users u ON u.id=i.reporter_id AND u.active=1
      LEFT JOIN notification_reads r ON r.user_id=? AND r.event_id='message:'||i.id WHERE i.teacher_id=? AND i.status='open'`,[user.id,user.id]);
    return [...flags.map(r=>({id:r.event_id,kind:'issue',title:r.title,studentId:r.reporter_id,studentName:r.name,practiceId:r.practice_id,total:r.total,created:r.created,read:r.read_at!==null})),
      ...messages.map(r=>({id:'message:'+r.id,kind:'message',title:'Сообщение от ученика',studentId:r.reporter_id,studentName:r.name,note:r.comment.slice(0,300),created:r.created,read:r.read_at!==null}))];
  }
  const replies=await all(db,`SELECT x.*,r.read_at FROM (
      SELECT 'replied:'||id||':'||replied AS event_id,reply,replied,item_index,created FROM task_issues WHERE reporter_id=?1 AND replied IS NOT NULL
      UNION ALL SELECT 'replied:'||id||':'||replied,reply,replied,NULL,created FROM student_messages WHERE reporter_id=?1 AND replied IS NOT NULL) x
    LEFT JOIN notification_reads r ON r.user_id=?1 AND r.event_id=x.event_id`,[user.id]);
  return replies.map(r=>({id:r.event_id,kind:'replied',title:r.item_index===null?'Ответ на ваше сообщение':`Ответ по заданию ${r.item_index+1}`,note:r.reply.slice(0,300),created:r.replied,read:r.read_at!==null}));
}
