// Push notifications and deadlines: real Worker in Miniflare, fake push service that decrypts every message
// (RFC 8291 aes128gcm) and verifies the VAPID signature (RFC 8292).
import {sqlStatements} from '../scripts/sql-statements.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const require=createRequire(path.join(process.env.GRAMMAR_TOOLING_DIR||root,'package.json'));
const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(require.resolve('miniflare')));
const bank=JSON.parse(fs.readFileSync(path.join(root,'cloudflare/generated/bank.json'),'utf8'));
const subtle=globalThis.crypto.subtle,enc=new TextEncoder(),dec=new TextDecoder();
const b64url=b=>Buffer.from(b).toString('base64url'),unb64=t=>new Uint8Array(Buffer.from(t,'base64url'));
const concat=(...p)=>{const o=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let i=0;for(const x of p){o.set(x,i);i+=x.length;}return o;};
async function hkdf(salt,ikm,info,len){const k=await subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8));}

// A browser-side subscriber: its own P-256 key pair and auth secret.
async function subscriber(name){
  const pair=await subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const pub=new Uint8Array(await subtle.exportKey('raw',pair.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
  return {pair,pub,auth,subscription:{endpoint:'https://fcm.googleapis.com/fcm/send/'+name,keys:{p256dh:b64url(pub),auth:b64url(auth)}}};
}
async function decrypt(sub,body){
  const salt=body.slice(0,16),rs=new DataView(body.buffer,body.byteOffset).getUint32(16),idlen=body[20],asPub=body.slice(21,21+idlen),cipher=body.slice(21+idlen);
  assert.equal(rs,4096);assert.equal(idlen,65);
  const asKey=await subtle.importKey('raw',asPub,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const shared=new Uint8Array(await subtle.deriveBits({name:'ECDH',public:asKey},sub.pair.privateKey,256));
  const ikm=await hkdf(sub.auth,shared,concat(enc.encode('WebPush: info\0'),sub.pub,asPub),32);
  const cek=await hkdf(salt,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,enc.encode('Content-Encoding: nonce\0'),12);
  const plain=new Uint8Array(await subtle.decrypt({name:'AES-GCM',iv:nonce},await subtle.importKey('raw',cek,'AES-GCM',false,['decrypt']),cipher));
  assert.equal(plain.at(-1),2,'last record delimiter');
  return JSON.parse(dec.decode(plain.slice(0,-1)));
}
const devices=new Map(),inbox=[];let gone=new Set();
async function pushService(request){
  const url=new URL(request.url);
  assert.equal(url.origin,'https://fcm.googleapis.com','Worker may only call the push service');
  if(gone.has(url.href))return new Response('',{status:410});
  const auth=request.headers.get('Authorization'),[,jwt,k]=auth.match(/^vapid t=([^,]+), k=(.+)$/);
  const [h,c,s]=jwt.split('.'),claims=JSON.parse(dec.decode(unb64(c)));
  const key=await subtle.importKey('raw',unb64(k),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  assert.ok(await subtle.verify({name:'ECDSA',hash:'SHA-256'},key,unb64(s),enc.encode(h+'.'+c)),'VAPID signature');
  assert.equal(claims.aud,'https://fcm.googleapis.com');assert.ok(claims.exp>Date.now()/1000);
  assert.equal(request.headers.get('Content-Encoding'),'aes128gcm');
  const device=devices.get(url.href);
  inbox.push({device:device.name,message:await decrypt(device,new Uint8Array(await request.arrayBuffer()))});
  return new Response('',{status:201});
}
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'grammar-push-test-'));
const bundled=path.join(temporary,'worker.mjs');
await require('esbuild').build({entryPoints:[path.join(root,'cloudflare/worker.mjs')],outfile:bundled,bundle:true,format:'esm',platform:'neutral',external:['node:crypto']});
const options={name:'grammar-push-test',modules:true,script:fs.readFileSync(bundled,'utf8'),compatibilityDate:'2026-10-26',
  bindings:{PUBLIC_ORIGIN:'https://grammar.test',OWNER_SETUP_CODE:'fictional-owner-code'},d1Databases:{DB:'grammar-push-tests'},d1Persist:false,outboundService:pushService};
const runtime=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
class Client{
  cookie='';csrf='';
  async call(route,data){
    const response=await runtime.dispatchFetch('https://grammar.test/api/'+route,{method:data===undefined?'GET':'POST',
      headers:{'Content-Type':'application/json',Origin:'https://grammar.test',Cookie:this.cookie,'CF-Connecting-IP':'192.0.2.7','X-CSRF-Token':this.csrf},body:data===undefined?undefined:JSON.stringify(data)});
    const json=await response.json();
    if(response.headers.get('Set-Cookie'))this.cookie=response.headers.get('Set-Cookie').split(';')[0];
    if(json.csrf)this.csrf=json.csrf;
    return {status:response.status,data:json};
  }
  async ok(route,data){const r=await this.call(route,data);assert.equal(r.status,200,route+' '+JSON.stringify(r));return r.data;}
}
const until=async(test,label)=>{for(let n=0;n<100;n++){if(test())return;await new Promise(r=>setTimeout(r,50));}assert.fail('timeout: '+label);};
const take=name=>{const got=inbox.filter(m=>m.device===name);inbox.splice(0,inbox.length,...inbox.filter(m=>m.device!==name));return got.map(m=>m.message);};
try{
  const db=await runtime.getD1Database('DB');
  await db.batch(sqlStatements(fs.readFileSync(path.join(root,'cloudflare/schema.sql'),'utf8').replace(/^--.*$/gm,'')).map(sql=>db.prepare(sql)));
  const teacher=new Client(),student=new Client();
  await teacher.ok('auth/setup',{code:'fictional-owner-code',name:'Учитель',email:'teacher@example.test',password:'FictionalPassword!2026'});
  const key=(await teacher.ok('push/key')).publicKey;
  assert.equal(unb64(key).length,65);assert.equal((await student.ok('push/key').catch(()=>null)),null,'anonymous cannot read key');
  assert.equal((await teacher.ok('push/key')).publicKey,key,'VAPID key is stable');

  // Subscriptions: only real push services, valid keys.
  const t=await subscriber('teacher-phone');devices.set(t.subscription.endpoint,{...t,name:'teacher'});
  for(const bad of [{...t.subscription,endpoint:'https://evil.example/push'},{...t.subscription,endpoint:'http://fcm.googleapis.com/x'},{...t.subscription,keys:{p256dh:'AAAA',auth:t.subscription.keys.auth}}])
    assert.equal((await teacher.call('push/subscribe',{subscription:bad})).status,400);
  await teacher.ok('push/subscribe',{subscription:t.subscription});
  assert.equal((await teacher.ok('push/status',{endpoint:t.subscription.endpoint})).subscribed,true);
  assert.deepEqual(await teacher.ok('push/test',{}),{devices:1,delivered:1});
  assert.equal(take('teacher')[0].body,'Проверка: уведомления работают.');

  // New student by invitation → teacher bell + push.
  const invite=await teacher.ok('teacher/invite',{name:'Анна',email:'anna@example.test'});
  const joined=await student.ok('auth/join',{token:invite.token,name:'Анна',password:'FictionalPassword!2026'});
  const studentId=joined.user.id;
  await until(()=>inbox.length===1,'joined push');
  const [joinPush]=take('teacher');
  assert.equal(joinPush.title,'Новый ученик');assert.match(joinPush.body,/Анна/);assert.equal(joinPush.url,`/?read=joined%3A${studentId}#student/${studentId}`);
  let bell=await teacher.ok('notifications');
  assert.equal(bell.items.find(n=>n.kind==='joined').studentId,studentId);assert.equal(bell.unreadCount,1);

  // Student phone; enabling does not replay old notices.
  const s=await subscriber('student-phone');devices.set(s.subscription.endpoint,{...s,name:'student'});
  await student.ok('push/subscribe',{subscription:s.subscription});

  // Assignment with a deadline → student push with the deadline; bad deadlines rejected.
  const ids=bank.filter(i=>i.options&&!i.retired&&i.response_contract!=='legacy').slice(0,2).map(i=>i.id);
  const assignPath='teacher/students/'+studentId+'/assignments';
  for(const due of [Date.now()/1000-60,'tomorrow',Date.now()/1000+400*86400])assert.equal((await teacher.call(assignPath,{title:'Срок',ids,due})).status,400);
  const due=Math.round(Date.now()/1000)+3*86400;
  const assigned=await teacher.ok(assignPath,{title:'Present Perfect',ids,due});
  await until(()=>inbox.some(m=>m.device==='student'),'assigned push');
  const [assignPush]=take('student');
  assert.equal(assignPush.title,'Новое задание');assert.match(assignPush.body,/Present Perfect · упражнений: 2 · срок:/);
  assert.equal(take('teacher').length,0,'teacher is not told about own action');
  const list=(await student.ok('account')).assignments;assert.equal(list[0].due,due);
  assert.equal((await teacher.ok('teacher/students/'+studentId)).assignments[0].due,due);

  // Deadline within 24h → "скоро срок" for the student only; past deadline → "просрочено" for both.
  const dueSoon=Math.round(Date.now()/1000)+3600;
  assert.equal((await teacher.ok(assignPath+'/'+assigned.id+'/due',{due:dueSoon})).due,dueSoon);
  await until(()=>inbox.some(m=>m.device==='student'),'due soon push');
  assert.equal(take('student')[0].title,'Скоро срок задания');
  let studentBell=await student.ok('notifications');
  assert.ok(studentBell.items.some(n=>n.id===`due_soon:${assigned.id}:${dueSoon}`&&!n.read));
  assert.ok(!(await teacher.ok('notifications')).items.some(n=>n.kind==='due_soon'));
  const past=Math.round(Date.now()/1000)-60;
  await db.prepare('UPDATE assignment_due SET due=? WHERE assignment_id=?').bind(past,assigned.id).run();
  await runtime.getWorker().then(w=>w.scheduled({scheduledTime:new Date('2026-12-11T10:17:00Z'),cron:'17 * * * *'}));
  const overdueStudent=take('student'),overdueTeacher=take('teacher');
  assert.equal(overdueStudent[0].title,'Срок задания прошёл');assert.equal(overdueTeacher[0].title,'Задание просрочено');assert.match(overdueTeacher[0].body,/Анна: «Present Perfect» не сдано к сроку/);
  // Cron again: nothing is pushed twice.
  await runtime.getWorker().then(w=>w.scheduled({scheduledTime:new Date('2026-12-11T11:17:00Z'),cron:'17 * * * *'}));
  assert.equal(inbox.length,0,'no duplicate pushes');
  // Other teachers' students and non-owners cannot change deadlines.
  assert.equal((await student.call(assignPath+'/'+assigned.id+'/due',{due:dueSoon})).status,403);
  assert.equal((await teacher.call('teacher/students/'+studentId+'/assignments/nope/due',{due:dueSoon})).status,404);

  // Assigned with a deadline under a day away: one push ("Новое задание" with the deadline), no separate "скоро срок".
  const quick=await teacher.ok(assignPath,{title:'Срочное',ids:bank.filter(i=>i.options&&!i.retired&&!ids.includes(i.id)).slice(5,6).map(i=>i.id),due:Math.round(Date.now()/1000)+3*3600});
  await until(()=>inbox.some(m=>m.device==='student'),'quick assigned push');
  await new Promise(r=>setTimeout(r,500));
  assert.deepEqual(take('student').map(m=>m.title),['Новое задание']);
  assert.ok(!(await student.ok('notifications')).items.some(n=>n.kind==='due_soon'&&n.id.includes(quick.id)));
  // Completion → teacher push with the score; overdue notice disappears once done.
  let revision=0;
  for(const [index,id] of ids.entries()){const item=bank.find(i=>i.id===id);revision=(await student.ok('practice/'+assigned.practiceId+'/check',{index,revision,submitted:item.correct_option_index})).revision;}
  await until(()=>inbox.some(m=>m.device==='teacher'),'completed push');
  const [donePush]=take('teacher');
  assert.equal(donePush.title,'Анна сдал(а) задание');assert.equal(donePush.body,'Present Perfect · 100%');
  assert.equal(donePush.url,`/?read=completed%3A${assigned.id}#report/${studentId}/${assigned.practiceId}`);
  bell=await teacher.ok('notifications');
  assert.ok(!bell.items.some(n=>n.kind==='overdue'),'completed work is no longer overdue');
  assert.equal(donePush.badge,bell.unreadCount);

  // Read receipt for a new kind; clearing a deadline.
  await teacher.ok('notifications/read',{id:'joined:'+studentId});
  assert.equal((await teacher.ok('notifications')).items.find(n=>n.kind==='joined').read,true);
  assert.equal((await teacher.ok(assignPath+'/'+assigned.id+'/due',{due:null})).due,null);
  assert.equal((await student.ok('account')).assignments.find(a=>a.id===assigned.id).due,null);

  // A device the push service reports as gone is removed; logout-unsubscribe removes own device only.
  gone.add(s.subscription.endpoint);
  await teacher.ok(assignPath,{title:'Второе',ids:bank.filter(i=>i.options&&!i.retired&&!ids.includes(i.id)).slice(0,1).map(i=>i.id)});
  await new Promise(r=>setTimeout(r,1500));
  assert.equal(await db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id=?').bind(studentId).first('n'),0,'gone subscription deleted');
  await student.ok('push/unsubscribe',{endpoint:t.subscription.endpoint});
  assert.equal((await teacher.ok('push/status',{endpoint:t.subscription.endpoint})).subscribed,true,'cannot remove another account device');
  await teacher.ok('push/unsubscribe',{endpoint:t.subscription.endpoint});
  assert.equal((await teacher.ok('push/status',{endpoint:t.subscription.endpoint})).subscribed,false);
  console.log('Push notifications passed: VAPID + aes128gcm, subscription guards, joined/assigned/due soon/overdue/completed pushes, no duplicates, deadlines API, gone devices removed.');
} finally {await runtime.dispose();fs.rmSync(temporary,{recursive:true,force:true});}
