// Собирает content/theory/10-speaking-verbs-rule.html из speaking-verbs.js (тот же текст, что на странице правила).
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('speaking-verbs.js', root), 'utf8') + ';globalThis.__html = SPEAKING_VERBS_RULE_CONTENT;', ctx);
fs.writeFileSync(new URL('content/theory/10-speaking-verbs-rule.html', root), ctx.__html + '\n');
console.log('content/theory/10-speaking-verbs-rule.html', ctx.__html.length);
