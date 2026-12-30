// Data internal tidak boleh ikut ke halaman game: node test/leak.test.mjs
import fs from 'node:fs';
import assert from 'node:assert';
import { leaks, checkNumbers } from '../tools/guard.mjs';
// Penjaganya sendiri: yang terlarang ketahuan, yang biasa lolos
for (const t of [
  'tuang 180 ml soymilk',
  'taro 25 gram',
  '"realTargetRevenue": 1',
  'Rp 7.500.000 per hari, target 12.000.000',
  'target: 15000000',
  'lihat tab COGS',
  'Apps Script',
  'window.__game = 1',
])
  assert(leaks(t).length, 'tidak ketahuan: ' + t);
for (const t of ['Target ronde Rp 1.800.000', 'getProgramInfoLog', 'Shake, lalu tuang', 'width:10ml5', 'kasir dan bar'])
  assert.deepEqual(leaks(t), [], t);
assert.throws(() => checkNumbers({ days: { weekday: { target: 9e6 } } }));
const cfg = JSON.parse(fs.readFileSync(new URL('../src/data/config.json', import.meta.url)));
checkNumbers(cfg);
// Target BXC sama dengan MOI
for (const d of ['weekday', 'weekend']) assert.equal({ ...cfg.days[d], ...cfg.malls.bxc[d] }.target, { ...cfg.days[d], ...cfg.malls.moi[d] }.target);
// Halaman hasil build, kalau sudah ada
let n = 0;
for (const p of ['../dist/soya-suka-game.html', '../public/index.html']) {
  const u = new URL(p, import.meta.url);
  if (!fs.existsSync(u)) continue;
  const t = fs.readFileSync(u, 'utf8');
  assert.deepEqual(leaks(t), []);
  assert(!/<!--/.test(t.replace(/<script[\s\S]*?<\/script>/g, '')), 'masih ada catatan di halaman');
  n++;
}
console.log('data internal aman,', n, 'halaman dicek');
