// Собирает content/theory/13-inversion-rule.html из inversion.js (тот же текст, что на странице правила).
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('inversion.js', root), 'utf8') + ';globalThis.__html = INVERSION_RULE_CONTENT;', ctx);
fs.writeFileSync(new URL('content/theory/13-inversion-rule.html', root), ctx.__html + '\n');
console.log('content/theory/13-inversion-rule.html', ctx.__html.length);
