import assert from 'node:assert';
import fs from 'node:fs';
import { table, key, gas, web, load } from './server.mjs';
const U = 'http://localhost:4173/api/leaderboard',
  post = async (e, h = {}) => {
    const r = await fetch(U, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(e) });
    return [r.status, await r.json()];
  },
  E = (o) => ({
    id: Math.random().toString(36),
    name: 'Ani',
    mall: 'moi',
    day: 'weekday',
    role: 'bar',
    score: 800,
    revenue: 900000,
    tx: 11,
    sat: 95,
    crew: 'Soka Guy',
    version: '0.7.0',
    ...o,
  });
let [c, j] = await post(E());
assert.equal(c, 200);
assert.equal(j.rank, 1);
[c, j] = await post(E({ name: 'Budi', score: 900 }));
assert.equal(j.rank, 1);
[c, j] = await post(E({ name: 'ani', score: 700 }));
assert.equal(j.rank, 2);
assert.equal(j.best, 800);
assert.equal(j.players, 2);
const same = E({ name: 'Cici', id: 'dobel' });
await post(same);
await post(same);
assert.equal(table.SCORES.filter((r) => r[10] === 'dobel').length, 1);
[c, j] = await post(E({ name: '=1+1', role: 'cashier' }));
assert.equal(j.boards.moi.weekday.cashier[0].name, '=1+1');
assert.equal(j.boards.moi.weekday.sendoff.length, 0);
assert.equal(j.boards.moi.weekend.bar.length, 0);
for (const bad of [
  { name: '' },
  { score: 1001 },
  { score: '900' },
  { score: NaN },
  { day: 'x' },
  { mall: 'gi' },
  { mall: '__proto__' },
  { role: '__proto__' },
  { revenue: -1 },
  { id: '' },
])
  assert.equal((await post(E(bad)))[0], 400, JSON.stringify(bad));
assert.equal((await post(E(), { origin: 'https://lain.com' }))[0], 403);
const g = await (await fetch(U)).json();
assert.equal(g.boards.moi.weekday.bar[0].name, 'Budi');
assert(!JSON.stringify(g).includes(key));
const raw = await (await fetch('http://localhost:4174', { method: 'POST', body: JSON.stringify({ action: 'top', key: 'salah' }) })).json();
assert.equal(raw.ok, false);
for (let i = 0; i < 14; i++) await post(E({ name: 'P' + i, score: 100 + i }));
assert.equal((await (await fetch(U)).json()).boards.moi.weekday.bar.length, 10);
// Papan MOI dan BXC terpisah, dan kiriman tanpa mall (versi game lama) masuk ke MOI
[c, j] = await post(E({ name: 'Dodi', mall: 'bxc', score: 555 }));
assert.equal(j.rank, 1);
assert.equal(j.boards.bxc.weekday.bar.length, 1);
assert(!j.boards.moi.weekday.bar.some((x) => x.name === 'Dodi'));
assert.equal(table.SCORES.at(-1)[table.SCORES[0].indexOf('Mall')], 'BXC');
[c, j] = await post(E({ name: 'Lama', mall: undefined, role: 'sendoff' }));
assert.equal(j.boards.moi.weekday.sendoff[0].name, 'Lama');
// Kolom yang digeser atau ditambah sendiri di spreadsheet tidak merusak pembacaan
for (const r of table.SCORES) r.unshift(r === table.SCORES[0] ? 'Catatan' : '');
[c, j] = await post(E({ name: 'Eka', mall: 'bxc', score: 600 }));
assert.equal(j.boards.bxc.weekday.bar[0].name, 'Eka');
assert.equal(j.boards.moi.weekday.bar[0].name, 'Budi');
for (const r of table.SCORES) r.shift();
// Peralihan: Apps Script lama masih terpasang. MOI tetap jalan, BXC ditahan, lalu lancar setelah diperbarui
const now = fs.readFileSync(new URL('../server/leaderboard.gs', import.meta.url), 'utf8'),
  before = fs.readFileSync(new URL('./leaderboard-v1.gs', import.meta.url), 'utf8');
load(before);
[c, j] = await post(E({ name: 'Fani', score: 950 }));
assert.equal(c, 200);
assert.equal(j.old, true);
assert.equal(j.boards.moi.weekday.bar[0].name, 'Fani');
[c, j] = await post(E({ name: 'Gita', mall: 'bxc' }));
assert.equal(c, 409);
load(now);
[c, j] = await post(E({ name: 'Gita', mall: 'bxc', score: 700 }));
assert.equal(c, 200);
assert.equal(j.old, false);
assert.equal(j.boards.bxc.weekday.bar[0].name, 'Gita');
// Judul lama 11 kolom otomatis dapat kolom Mall
const keep = table.SCORES.splice(0);
table.SCORES.push(keep[0].slice(0, 11), ['', 'Ani', 'Weekday', 'Kasir', 640, 1, 1, 90, '', '0.6.0', 'x1']);
[c, j] = await post(E({ name: 'Hana', mall: 'bxc', role: 'cashier' }));
assert.equal(table.SCORES[0][11], 'Mall');
assert.equal(j.boards.moi.weekday.cashier[0].name, 'Ani');
assert.equal(j.boards.bxc.weekday.cashier[0].name, 'Hana');
gas.down = true;
assert.equal((await post(E()))[0], 502);
console.log('Leaderboard API lolos,', table.SCORES.length - 1, 'baris');
web.close();
gas.close();
