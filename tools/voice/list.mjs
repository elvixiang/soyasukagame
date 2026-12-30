// Menulis daftar potongan kalimat yang perlu direkam ke JSON, dibaca make.py
import fs from 'node:fs';
import { loadMenu } from '../../src/data/menu.js';
import { makeSpeech, VOICES, CREW } from '../../src/data/speech.js';
const menu = loadMenu(JSON.parse(fs.readFileSync(new URL('../../src/data/menu.json', import.meta.url)))),
  out = [];
for (const lang of ['id', 'en']) {
  const S = makeSpeech(menu, lang);
  for (const v of [...VOICES[lang], ...CREW]) out.push({ lang, id: v.id, sid: v.sid, clips: S.bank(v) });
}
fs.writeFileSync(process.argv[2] || 'clips.json', JSON.stringify(out));
console.log(out.map((o) => `${o.lang}-${o.id} ${o.clips.length}`).join(', '));
