// Собирает content/theory/14-participles-rule.html из participles.js (тот же текст, что на странице правила).
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('participles.js', root), 'utf8') + ';globalThis.__html = PARTICIPLES_RULE_CONTENT;', ctx);
fs.writeFileSync(new URL('content/theory/14-participles-rule.html', root), ctx.__html + '\n');
console.log('content/theory/14-participles-rule.html', ctx.__html.length);
