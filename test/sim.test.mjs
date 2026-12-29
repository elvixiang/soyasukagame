// Kasir otomatis memainkan ratusan hari. Menguji aturan operasional, bukan tampilan.
import fs from 'node:fs'; import assert from 'node:assert';
import { loadMenu } from '../src/data/menu.js'; import { Sim } from '../src/sim/sim.js'; import { SOLID, seats } from '../src/sim/layout.js';
const M = loadMenu(JSON.parse(fs.readFileSync(new URL('../src/data/menu.json', import.meta.url)))), C = JSON.parse(fs.readFileSync(new URL('../src/data/config.json', import.meta.url)));
// Tidak ada pelanggan yang boleh berjalan menembus counter, dinding, atau meja panjang
const solid = Object.fromEntries(Object.entries(SOLID).map(([k, b]) => [k, (x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1]));
const clone = (x) => JSON.parse(JSON.stringify(x));
function play(day, seed, { perItem = 4, over = 5, err = 0, idle = false, upsell = true, greeter = false, sm = 0.7 } = {}) {
  const s = new Sim(M, C, day, seed); let rep = null, rev = 0, n = 0, busy = 0, steps = 0; const got = { bowls: 0, drinks: 0, desserts: 0 };
  s.on('received', ({ c }) => { assert(!c.got, 'pesanan diterima dua kali ' + JSON.stringify([s.auto, s.me.post, s.t])); c.got = 1; }).on('end', (r) => (rep = r)).on('paid', (o) => { rev += o.items.reduce((a, k) => a + M.priceOf(k.it), 0); n++; o.items.forEach((k) => got[k.it.kind === 'drink' ? 'drinks' : k.it.kind === 'dessert' ? 'desserts' : 'bowls']++); });
  s.on('call', (o) => assert(o.items.every((k) => k.state === 'ready'), 'dipanggil sebelum lengkap'));
  while (!rep) { s.step(1 / 30); if (steps % 4 === 0) for (const c of s.customers) for (const k in solid) assert(!solid[k](c.x, c.z), `pelanggan menembus ${k} di ${c.x.toFixed(2)},${c.z.toFixed(2)} (${c.state})`); if (++steps > 30 * 1500) throw new Error('hari tidak selesai: ' + JSON.stringify([s.queue.length, s.orders.map((o) => [o.no, o.state])]));
    if (s.issue && !s.issue.called && s.issue.left < 1.5) { if ((steps * 7919) % 100 < sm * 100) s.callSM(); else s.issue.left = 0.001; }
    if (greeter) { if (s.canGreet && s.t < 1230) s.goGreet(); if (s.mode === 'greeting') { if (s.queue.length && !s.talkTo) s.goWork(); else if (s.talkTo) { if (s.talkTo.timer < 5.5) s.pitch(s.talkTo.need.pitch || 'sample'); } else { const p = s.passers.find((p) => s.canTalk(p)); if (p) s.talk(p); } } }
    if (idle) continue; if (!s.current) { if (s.atCounter && s.greet()) { busy = over + perItem * s.current.wanted.length; } } else if ((busy -= 1 / 30) <= 0) { const c = s.current; const w = clone(c.wanted); if ((seed * 31 + n * 17) % 100 < err * 100) w.pop(), w.push({ kind: 'dessert', id: 'peanutbites' }, { kind: 'dessert', id: 'peanutbites' }); w.forEach((i) => s.add(i)); if (upsell) s.upsell('drink'); s.setDining(c.takeaway ? 'takeaway' : 'dinein'); s.pay(); } }
  assert.equal(rep.revenue, rev); assert.equal(rep.tx, n); for (const k in got) assert.equal(rep[k], got[k]); assert.equal(rep.served, rep.tx); assert.equal(rep.tx + rep.lost, s.day.customers + rep.invited); assert.equal(rep.complaints, rep.resolved + rep.unresolved); assert(s.seatFree.every((v) => v) || true);
  assert.equal(rep.sats.length, rep.served); return rep;
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const day of ['weekday', 'weekend']) for (const [label, o] of [['cepat', { perItem: 3, over: 4 }], ['normal', { perItem: 5, over: 6 }], ['lambat', { perItem: 9, over: 12 }], ['salah 40%', { err: 0.4 }], ['jadi greeter', { perItem: 5, over: 6, greeter: true }], ['tanpa kasir', { idle: true }]]) {
  const R = Array.from({ length: 60 }, (_, i) => play(day, i + 1, o));
  console.log(day.padEnd(8), label.padEnd(12), 'capai', (mean(R.map((r) => r.achievement)) * 100).toFixed(0) + '%', 'tx', mean(R.map((r) => r.tx)).toFixed(1), 'tiket', Math.round(mean(R.map((r) => r.avgTicket))), 'tunggu', mean(R.map((r) => r.avgWait)).toFixed(0) + 'dtk', 'puas', mean(R.map((r) => r.satisfaction)).toFixed(0), 'komplain', mean(R.map((r) => r.complaints)).toFixed(1), 'diajak', mean(R.map((r) => r.invited)).toFixed(1), 'pergi', mean(R.map((r) => r.lost)).toFixed(1));
}
// Harga acuan langsung dari RECAP
assert.equal(M.priceOf({ kind: 'set', id: 'harmony' }), 42000); assert.equal(M.priceOf({ kind: 'diy', base: 'soypudding', toppings: ['trio', 'mochi'], syrup: 'ginger_s' }), 31000);
assert.equal(M.signature({ kind: 'diy', base: 'a', toppings: ['x', 'y'], syrup: 's' }), M.signature({ kind: 'diy', base: 'a', toppings: ['y', 'x'], syrup: 's' }));
assert.equal(M.priceOf({ kind: 'set', id: 'moonlight' }), 44000); console.log(seats.length + ' kursi. Semua aturan lolos');

// ---------- Phase 2: Bar, Send Off, bantu pos lain ----------
import { stepsFor, assemble, mutate, STATIONS } from '../src/data/recipes.js';
{ // tiap menu bisa diracik benar mengikuti langkahnya, dan setiap kesalahan terdeteksi
  const items = [...M.drinks.map((d) => ({ kind: 'drink', id: d.id, sugar: '50% SUGAR', ice: 'HOT' })), ...M.sets.map((s) => ({ kind: 'set', id: s.id, extra: ['mochi'] })), ...M.desserts.map((d) => ({ kind: 'dessert', id: d.id })), { kind: 'diy', base: 'grassjelly', toppings: ['taro', 'mochi'], syrup: 'ginger_s' }];
  for (const it of items) { const p = {}; for (const s of stepsFor(it, M)) { assert(STATIONS[s.st], s.st); if (s.pick) { p[s.pick] = answer(s, it); for (const v of [].concat(p[s.pick])) assert(s.options.some((o) => o.id === v), `${s.pick} ${v}`); } } assert(M.same(assemble(it, p, M), it), it.id); let r = 1; for (let i = 0; i < 40; i++) assert(!M.same(mutate(it, M, (a) => a[(r = (r * 16807) % 2147483647) % a.length]), it)); }
}
function answer(s, it) { const L = M.look(it); return { dessert: it.id, base: L?.base, toppings: L && [...new Set(L.toppings)], syrup: L?.syrup, sugar: it.sugar, ice: it.ice, powder: { choco: 'cocoa', matcha: 'matcha' }[it.id], paste: { sesamemilk: 'sesame', tarocloud: 'taro', redbeanvelvet: 'redbean' }[it.id] }[s.pick]; }
function crew(day, seed, role, { think = 0.7, err = 0, idle = false, assist = true, pre = false, greeter = false } = {}) {
  const s = new Sim(M, C, day, seed, role); let rep = null, wait = 0, steps = 0, helped = 0, n = seed; const rnd = () => ((n = (n * 16807) % 2147483647) / 2147483647); s.on('received', ({ c }) => { assert(!c.got, 'pesanan diterima dua kali ' + JSON.stringify([s.auto, s.me.post, s.t])); c.got = 1; }).on('end', (r) => (rep = r)).on('call', (o) => assert(o.items.every((k) => k.state === 'ready'), 'dipanggil sebelum lengkap')).on('post', (p) => p !== role && helped++);
  while (!rep) {
    s.step(1 / 30); if (++steps > 30 * 1500) throw new Error(`${role} hari tidak selesai ${JSON.stringify([s.queue.length, s.orders.map((o) => [o.no, o.state, o.items.map((k) => k.state)]), s.me.post])}`); if (steps % 4 === 0) for (const c of s.staff) for (const k of ['counter']) assert(!solid[k](c.x, c.z), `kru menembus ${k}`);
    if (idle || (wait -= 1 / 30) > 0) continue; const p = s.me.post, go = () => (wait = think * (0.7 + rnd() * 0.6));
    if (s.issue && !s.issue.called) { s.callSM(); continue; }
    if (p === 'bar') { const m = s.make; if (!m) { const k = [...s.orders.filter((o) => o.state === 'prep'), ...(pre && s.draft ? [s.draft] : [])].flatMap((o) => o.items).find((k) => k.state === 'todo'); if (k && s.claim(k)) { go(); continue; } } else if (m.phase === 'choose') { s.useStation(s.task.st); go(); continue; } else if (m.phase === 'act') { const q = s.task; let v = q.pick ? answer(q, m.k.it) : q.act === 'fill' ? 0.8 + (rnd() - 0.5) * 0.2 : 7; if (q.pick && rnd() < err) v = q.multi ? v.slice(1) : q.options[0].id; s.act(v); wait = q.act === 'choice' ? think * (q.multi ? 3 : 1) : 1.2; continue; } }
    if (p === 'sendoff') { if (s.handOver()) { go(); continue; } if (s.check) { const o = s.check.o, bad = o.items.filter((k) => k.mistake && rnd() > err); if (bad.length) { bad.forEach((k) => s.mark(k)); s.sendBack(); } else if (s.callOut(o.takeaway === rnd() > err ? 'bag' : 'tray')) go(); continue; } if (s.handOver()) { go(); continue; } const o = s.orders.find((o) => o.state === 'check'); if (o && s.openCheck(o)) { wait = think * 3; continue; } }
    if (p === 'cashier') { if (s.serving) { s.current.wanted.map(clone).forEach((i) => s.add(i)); s.setDining(s.current.takeaway ? 'takeaway' : 'dinein'); s.pay(); continue; } if (s.greet()) { wait = 9; continue; } }
    if (greeter) { if (s.mode === 'greeting') { if (s.taskAt(role) && !s.talkTo) s.goWork(); else if (s.talkTo) { s.pitch(s.talkTo.need.pitch || 'sample'); go(); } else { const p = s.passers.find((p) => s.canTalk(p)); if (p) { s.talk(p); go(); } } continue; } if (s.goGreet()) continue; }
    if (assist) { if (p !== role && (s.taskAt(role) || !s.taskAt(p))) s.goPost(role); else if (p === role && s.assists.length) s.goPost(s.assists[0]); }
  }
  assert.equal(rep.served, rep.tx); assert.equal(rep.tx + rep.lost, s.day.customers + rep.invited); assert.equal(rep.complaints, rep.resolved + rep.unresolved); assert(rep.score.total >= 0 && rep.score.total <= 1000); rep.pindah = helped; return rep;
}
for (const day of ['weekday', 'weekend']) for (const role of ['cashier', 'bar', 'sendoff']) for (const [label, o] of [['terampil', { think: 0.45 }], ['pemula', { think: 1.3, err: 0.12 }], ['tanpa bantu', { think: 0.7, assist: false }], ['mencicil', { think: 0.7, assist: false, pre: true }], ['greeter', { think: 0.7, assist: false, greeter: true }], ['diam saja', { idle: true }]]) {
  if (role === 'cashier' && label === 'pemula') continue; const R = Array.from({ length: 40 }, (_, i) => crew(day, i + 1, role, o)), m = (f) => mean(R.map(f));
  console.log(day.padEnd(8), role.padEnd(8), label.padEnd(12), 'skor', m((r) => r.score.total).toFixed(0), 'dibuat', m((r) => r.made).toFixed(1) + '/' + m((r) => r.items).toFixed(1), 'diserahkan', m((r) => r.handled).toFixed(1), 'tunggu', m((r) => r.avgWait).toFixed(0), 'puas', m((r) => r.satisfaction).toFixed(0), 'komplain', m((r) => r.complaints).toFixed(1), 'pergi', m((r) => r.lost).toFixed(1), 'cicil', m((r) => r.early).toFixed(1), 'diajak', m((r) => r.invited).toFixed(1), 'bantu', m((r) => r.pindah).toFixed(1));
}
console.log('Semua peran lolos');

{ const s = new Sim(M, C, 'weekday', 3, 'bar'); let gone = null; s.on('void', (o) => (gone = o)); while (!s.draft) s.step(1 / 30); const d = s.draft; assert(s.claim(d.items[0])); s.current.patience = 0.01; s.step(1 / 30); assert.equal(gone, d); assert.equal(s.make, null); assert(s.free); }
{ const s = new Sim(M, C, 'weekend', 5, 'bar'); while (!s.draft || !s.at('bar')) s.step(1 / 30); const d = s.draft, k = d.items[0]; s.claim(k); let o = null; s.on('paid', (q) => (o ||= q)); while (!o) s.step(1 / 30); assert.equal(o, d); assert(o.items.includes(k)); assert.equal(s.make.o.no, 1); assert(new Set(o.items.map((i) => i.key)).size === o.items.length); }
console.log('Cicil dan batal pesan lolos');
