// Semua teks tetap di panduan, saran laporan, dan pengaturan punya terjemahan English: node test/text.test.mjs
import fs from 'node:fs';
import assert from 'node:assert';
globalThis.Element = class {};
globalThis.document = { documentElement: {} };
globalThis.localStorage = { getItem: () => 'en', setItem() {} };
const { i18n, tr } = await import('../src/ui/i18n.js');
assert.equal(i18n.lang, 'en');
const src = (n) => fs.readFileSync(new URL('../src/ui/' + n, import.meta.url), 'utf8'),
  cut = (t, a, z) => {
    const i = t.indexOf(a);
    assert(i >= 0, a);
    return t.slice(i, t.indexOf(z, i));
  },
  words = (t) => [...t.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
const L = [
  ...words(cut(src('guide.js'), 'const STEPS', 'export class')),
  ...words(cut(src('report.js'), 'const PART', 'const uid')),
  ...words(cut(src('panels.js'), 'const VOL', 'export function')),
].filter((t) => /[A-Z ]/.test(t));
assert(L.length > 50, 'daftar teks terlalu pendek: ' + L.length);
// Judul bagian dipakai juga dalam huruf kecil di kalimat saran
for (const t of L) tr(t);
for (const t of words(cut(src('report.js'), 'const PART', 'const TIP'))) tr(`Paling banyak menaikkan skor: ${t.toLowerCase()}.`);
assert.deepEqual([...i18n.miss], [], 'belum ada terjemahannya');
console.log('teks lolos,', L.length, 'kalimat');
