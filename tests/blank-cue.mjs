// Regression: the cue shown for a blank (placeholder, [..] token, passive hint) must never repeat a word,
// e.g. "can / not / can / not / to catch" or "[quietly / quietly]".
import fs from 'node:fs';
const lines = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8').split('\n');
const grab = name => {
  const s = lines.findIndex(l => l.startsWith(`function ${name}(`));
  if (s < 0) throw new Error(`function ${name} not found in app.js`);
  let e = s + 1; while (e < lines.length && !lines[e].startsWith('}')) e++;
  return lines.slice(s, e + 1).join('\n');
};
const { blankCue } = new Function(`${grab('exerciseSection')}\n${grab('suppliedWordsFor')}\n${grab('blankCue')}\nreturn { blankCue };`)();
const dir = new URL('../data/exercises/', import.meta.url);
const bad = [];
let checked = 0;
for (const f of fs.readdirSync(dir).filter(n => n.startsWith('part-'))) {
  for (const item of JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))) {
    if (item.retired || item.archived || !item.blanks || item.options) continue;
    item.blanks.forEach((_, i) => {
      const cue = blankCue(item, i); checked++;
      const words = cue.display.split('/').map(w => w.trim().toLowerCase()).filter(Boolean);
      if (new Set(words).size !== words.length) bad.push(`${item.id} blank ${i + 1}: ${cue.display}`);
    });
  }
}
if (bad.length) { console.error(`Repeated words in blank cue (${bad.length}):\n` + bad.slice(0, 20).join('\n')); process.exit(1); }
console.log(`Blank cues OK: ${checked} blanks, no repeated words.`);
