// Собирает страницы content/theory из rule-kit.js и файлов правил (тот же текст, что на странице темы).
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
export const RULE_PAGE_SOURCES = ['rule-kit.js', 'tenses-rule.js', 'comparison-rule.js', 'reported-speech.js', 'relative-rule.js'].filter(f => fs.existsSync(new URL(f, root)));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(RULE_PAGE_SOURCES.map(read).join('\n') + ';globalThis.__rk = RK;', ctx);
const files = Object.fromEntries(JSON.parse(read('data/theory.json')).map(t => [t.id, t.file]));
for (const slug of Object.keys(ctx.__rk.pages)) { fs.writeFileSync(new URL(files[slug], root), ctx.__rk.pages[slug].html + '\n'); console.log(files[slug], ctx.__rk.pages[slug].html.length); }
