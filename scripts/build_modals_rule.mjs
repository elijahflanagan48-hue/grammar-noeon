// Собирает content/theory/08-modals.html из modal-verbs.js (тот же текст, что на странице правила).
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('modal-verbs.js', root), 'utf8') + ';globalThis.__html = MODAL_RULE_CONTENT;', ctx);
fs.writeFileSync(new URL('content/theory/08-modals.html', root), ctx.__html + '\n');
console.log('content/theory/08-modals.html', ctx.__html.length);
