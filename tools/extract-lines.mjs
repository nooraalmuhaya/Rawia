// Extracts every line the game can speak, in English and Arabic, from the game code.
// Run from anywhere:  node tools/extract-lines.mjs
// Writes tools/lines.json  (id, language, text)  and tools/cast.json (line id -> speaker).
// This is a tool only. It is not loaded by the game.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {scripts} from '../sources.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = {};
const el = () => ({dataset: {}, style: {}, setAttribute() {}, addEventListener() {}, querySelector() {return null}, querySelectorAll() {return []}});
const nodes = {};
vm.runInNewContext(
  scripts.map(n => readFileSync(root + 'dist/' + n + '.js', 'utf8')).join('\n') + `
out.lines = allLines().map(l => ({id: l.id, who: l.who || 'narrator', said: [voiceText(l, 0), voiceText(l, 1)]}));`,
  {
    out,
    window: el(),
    document: {documentElement: {}, addEventListener() {}, getElementById: id => nodes[id] ??= el()},
    Image: class {decode() {return new Promise(() => {})}},
    localStorage: {getItem: () => null, setItem() {}},
    setTimeout() {}, clearTimeout() {},
  },
);

const seen = new Set();
const lines = [];
const cast = {};
for (const l of out.lines) {
  if (seen.has(l.id)) {
    console.warn('Duplicate line id skipped: ' + l.id);
    continue;
  }
  seen.add(l.id);
  cast[l.id] = l.who;
  lines.push({id: l.id, language: 'en', text: l.said[0]});
  lines.push({id: l.id, language: 'ar', text: l.said[1]});
}
writeFileSync(root + 'tools/lines.json', JSON.stringify(lines, null, 1) + '\n');
writeFileSync(root + 'tools/cast.json', JSON.stringify(cast, null, 1) + '\n');
console.log(lines.length + ' entries (' + out.lines.length + ' lines x 2 languages) written to tools/lines.json');
