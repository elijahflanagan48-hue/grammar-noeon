// Web Push for Grammar NOEON: VAPID (RFC 8292) and aes128gcm payload encryption (RFC 8291) on WebCrypto only.
// The VAPID key pair is created on first use and stored in D1 (push_keys), so no Worker secret is needed.

const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder();
export const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unb64url(text) {
  const base = String(text).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base + '='.repeat((4 - base.length % 4) % 4));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

// Only real browser push services: the Worker never POSTs to an address chosen by a client.
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];
export function validSubscription(sub) {
  if (!sub || typeof sub !== 'object' || typeof sub.endpoint !== 'string' || sub.endpoint.length > 1000) return false;
  let url; try { url = new URL(sub.endpoint); } catch { return false; }
  if (url.protocol !== 'https:' || !PUSH_HOSTS.some(re => re.test(url.hostname))) return false;
  const keys = sub.keys || {};
  try { return unb64url(keys.p256dh).length === 65 && unb64url(keys.auth).length === 16; } catch { return false; }
}

export async function vapidKeys(db) {
  let row = await db.prepare('SELECT public_key,private_jwk FROM push_keys WHERE id=1').first();
  if (!row) {
    const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const publicKey = b64url(await subtle.exportKey('raw', pair.publicKey));
    const privateJwk = JSON.stringify(await subtle.exportKey('jwk', pair.privateKey));
    await db.prepare('INSERT OR IGNORE INTO push_keys(id,public_key,private_jwk,created) VALUES(1,?,?,?)').bind(publicKey, privateJwk, Date.now() / 1000).run();
    row = await db.prepare('SELECT public_key,private_jwk FROM push_keys WHERE id=1').first();
  }
  return { publicKey: row.public_key, privateKey: await subtle.importKey('jwk', JSON.parse(row.private_jwk), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
}

async function vapidHeader(endpoint, keys, subject) {
  const header = b64url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64url(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const signature = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, enc.encode(`${header}.${claims}`));
  return `vapid t=${header}.${claims}.${b64url(signature)}, k=${keys.publicKey}`;
}

async function hkdf(salt, ikm, info, length) {
  const key = await subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

export async function encryptPayload(sub, text, saltOverride, serverPairOverride) {
  const uaPublic = unb64url(sub.keys.p256dh), authSecret = unb64url(sub.keys.auth);
  const server = serverPairOverride || await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await subtle.exportKey('raw', server.publicKey));
  const uaKey = await subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: uaKey }, server.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const salt = saltOverride || crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, concat(enc.encode(text), new Uint8Array([2]))));
  const head = new Uint8Array(21); head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65;
  return concat(head, asPublic, cipher);
}

// Returns 'ok' | 'gone' (subscription must be removed) | 'error'.
export async function sendPush(sub, message, keys, subject, fetcher = fetch) {
  try {
    const body = await encryptPayload(sub, JSON.stringify(message));
    const response = await fetcher(sub.endpoint, { method: 'POST', body, headers: {
      Authorization: await vapidHeader(sub.endpoint, keys, subject), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
      TTL: String(message.ttl || 86400), Urgency: message.urgency || 'normal', ...(message.topic ? { Topic: message.topic } : {}) } });
    if (response.status === 404 || response.status === 410) return 'gone';
    return response.ok ? 'ok' : 'error';
  } catch { return 'error'; }
}

// Text of a push for one notice (the same notices as the bell; see notificationRows in worker.mjs).
export function pushMessage(n) {
  const pct = n.maxScore ? ` · ${Math.round(n.score / n.maxScore * 100)}%` : '';
  const due = n.due ? new Date(n.due * 1000).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  switch (n.kind) {
    case 'assigned': return { title: 'Новое задание', body: `${n.title} · упражнений: ${n.total}${due ? ` · срок: ${due}` : ''}` };
    case 'completed': return { title: `${n.studentName} сдал(а) задание`, body: `${n.title}${pct}` };
    case 'joined': return { title: 'Новый ученик', body: `${n.studentName} зарегистрировался по приглашению` };
    case 'due_soon': return { title: 'Скоро срок задания', body: `${n.title} — сдать до ${due}` };
    case 'overdue': return n.studentName ? { title: 'Задание просрочено', body: `${n.studentName}: «${n.title}» не сдано к сроку` } : { title: 'Срок задания прошёл', body: `${n.title} — выполните его как можно скорее` };
    case 'reviewed': return { title: 'Перевод проверен', body: `${n.title}: преподаватель ${n.correct ? 'зачёл' : 'не зачёл'} ответ` };
    case 'issue': return { title: `${n.studentName}: задания на разбор`, body: `${n.title} · отмечено: ${n.total}` };
    case 'message': return { title: `Сообщение: ${n.studentName}`, body: n.note };
    case 'replied': return { title: 'Учитель ответил', body: n.note };
    default: return { title: 'Grammar NOEON', body: n.title || 'Новое уведомление' };
  }
}
