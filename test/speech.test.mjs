// Setiap ucapan yang mungkin muncul harus punya rekaman, dan pesanan di teks harus lengkap.
import fs from 'node:fs';
import assert from 'node:assert';
import { loadMenu } from '../src/data/menu.js';
import { makeSpeech, VOICES, CREW } from '../src/data/speech.js';
import { rng } from '../src/sim/sim.js';
import { mutate } from '../src/data/recipes.js';
const menu = loadMenu(JSON.parse(fs.readFileSync(new URL('../src/data/menu.json', import.meta.url)))),
  any = (r, a) => a[Math.floor(r() * a.length)],
  show = process.argv.includes('-v');
for (const lang of ['id', 'en']) {
  const S = makeSpeech(menu, lang);
  let n = 0,
    chars = 0;
  for (const v of VOICES[lang]) {
    const B = new Set(S.bank(v));
    n += B.size;
    chars += [...B].join('').length;
    const r = rng(7 + v.sid),
      chk = (g, why) => {
        if (!g) return;
        for (const x of g) assert(B.has(x.s), `${lang}/${v.id} belum ada rekaman: "${x.s}" (${why})`);
        assert(!/[{}]|undefined/.test(S.text(g)), S.text(g));
        return S.text(g);
      };
    for (let i = 0; i < 6000; i++) {
      const O = menu.drinkOptions,
        mk = () => {
          const k = r();
          if (k < 0.3) return { kind: 'drink', id: any(r, menu.drinks).id, sugar: any(r, O.sugar), ice: any(r, O.ice) };
          if (k < 0.5) return { kind: 'dessert', id: any(r, menu.desserts).id };
          if (k < 0.75) return { kind: 'set', id: any(r, menu.sets).id, extra: r() < 0.2 ? [any(r, menu.toppings).id] : undefined };
          const p = menu.toppings.map((t) => t.id).sort(() => r() - 0.5);
          return {
            kind: 'diy',
            base: any(r, menu.bases).id,
            toppings: p.slice(0, 2 + Math.floor(r() * 2)),
            syrup: any(r, menu.syrups).id,
            extra: r() < 0.2 ? [p[5]] : undefined,
          };
        };
      const c = { wanted: Array.from({ length: 1 + Math.floor(r() * 4) }, mk), takeaway: r() < 0.4 },
        x = { r, crewFem: r() < 0.5, t: 600 + r() * 700, q: Math.floor(r() * 5), hello: r() < 0.7 },
        g = S.order(v, c, x),
        t = chk(g, 'order');
      if (show && i < 7) console.log(`${lang} ${v.id}:`, t);
      for (const it of c.wanted)
        for (const id of it.kind === 'diy' ? [it.base, ...it.toppings] : [it.id])
          assert(t.toLowerCase().includes(menu.by[id].label.toLowerCase()), `${id} hilang: ${t}`);
      const o = { items: c.wanted.map((it) => ({ it, mistake: r() < 0.4 })), cashierWrong: r() < 0.2 ? 1 : 0, diningWrong: r() < 0.1 };
      for (const k of o.items) k.made = k.mistake ? mutate(k.it, menu, (a) => any(r, a)) : k.it;
      const w = chk(S.complain(v, o, { ...c, askedBag: c.takeaway }, r, x.crewFem), 'complain');
      if (show && i < 3) console.log('   komplain:', w);
    }
    const X = {
      r,
      num: 12,
      long: true,
      q: 4,
      t: 800,
      bowl: true,
      daifuku: true,
      drink: true,
      dine: true,
      wrong: true,
      warm: true,
      need: 'hurry',
      pay: 'QRIS',
    };
    for (const cf of [true, false])
      for (const p of [
        'greetReply',
        'upsell.yes',
        'upsell.no',
        'pay.qris',
        'pay.debit',
        'pay.wrongMethod',
        'waiting',
        'called',
        'pickupThanks',
        'smResolved',
        'smTooLate',
        'feedback.good',
        'feedback.ok',
        'feedback.bad',
        'passerby.yes',
        'passerby.no',
        ...Object.keys(S.D.passerby.looking).map((k) => 'passerby.looking.' + k),
      ])
        for (let i = 0; i < 40; i++) {
          const s = chk(S.line(v, p, r, { ...X, crewFem: cf, num: 1 + Math.floor(r() * 45) }), p);
          if (show && i < 1 && cf) console.log('   ', p, '>', s);
        }
  }
  for (const v of CREW) {
    const B = new Set(S.bank(v));
    n += B.size;
    for (let i = 1; i <= 45; i++) for (const x of S.call(i)) assert(B.has(x.s));
  }
  console.log(lang, 'potongan suara:', n, 'huruf:', chars);
}
// File suara di src/voice harus berisi semua potongan
const dir = new URL('../src/voice/', import.meta.url);
for (const lang of ['id', 'en']) {
  const S = makeSpeech(menu, lang);
  for (const v of [...VOICES[lang], ...CREW]) {
    const b = fs.readFileSync(new URL(`${lang}-${v.id}.bin`, dir)),
      h = b.readUInt32LE(0),
      I = JSON.parse(b.subarray(4, 4 + h));
    for (const k of S.bank(v)) assert(I[k] && I[k][1] > 500 && 4 + h + I[k][0] + I[k][1] <= b.length, `${lang}-${v.id}.bin belum berisi "${k}"`);
  }
}
console.log('speech OK');
