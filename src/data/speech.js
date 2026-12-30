// Menyusun ucapan pelanggan dari customer-lines.js: memilih kalimat yang cocok dengan keadaan,
// lalu memecahnya jadi potongan yang ada rekamannya. Teks di layar dan suara selalu berasal dari potongan yang sama.
import { LINES, LINES_EN } from './customer-lines.js';
// Lima karakter suara. order dan diy = pola kalimat yang biasa dipakai karakter itu (nomor baris di LINES).
export const VOICES = {
  id: [
    { id: 'f1', fem: true, sid: 0, persona: 'casual', order: [0, 5], diy: 0, wrong: 0, num: 1 },
    { id: 'f2', fem: true, sid: 1, persona: 'teen', order: [3, 0], diy: 2, wrong: 1, num: 0 },
    { id: 'f3', fem: true, sid: 2, persona: 'parent', order: [1, 4], diy: 1, wrong: 2, num: 1 },
    { id: 'm1', fem: false, sid: 8, persona: 'casual', order: [1, 2], diy: 1, wrong: 1, num: 2 },
    { id: 'm2', fem: false, sid: 5, persona: 'office', order: [0, 5], diy: 0, wrong: 0, num: 0 },
  ],
  en: [
    { id: 'f1', fem: true, sid: 0, order: [0], diy: 2, wrong: 0, num: 1 },
    { id: 'f3', fem: true, sid: 2, order: [5], diy: 0, wrong: 2, num: 0 },
    { id: 'm1', fem: false, sid: 8, order: [1], diy: 1, wrong: 1, num: 2 },
    { id: 'm2', fem: false, sid: 5, order: [3], diy: 0, wrong: 0, num: 1 },
  ],
};
export const CREW = [
  { id: 'crewf', fem: true, sid: 3 },
  { id: 'crewm', fem: false, sid: 7 },
];
export const MAX_NUM = 45; // nomor antrean yang ada rekamannya; akhir pekan dengan greeter bisa sekitar 40 transaksi
// Kalimat yang hanya boleh muncul pada keadaan tertentu. Yang tidak disebut di sini boleh kapan saja.
const WHEN = {
  greetReply: { 1: (x) => x.t >= 900 && x.t < 1110, 2: (x) => x.menuFirst, 3: (x) => x.t >= 660 && x.t < 900, 4: () => false, 5: (x) => x.q >= 3 },
  waiting: { 0: (x) => x.long && x.num <= MAX_NUM, 1: (x) => x.long && x.num <= MAX_NUM, 2: (x) => x.long && x.num <= MAX_NUM, 3: (x) => x.q >= 3 },
  called: { 1: (x) => x.num <= MAX_NUM, 3: (x) => x.long },
  pickupThanks: { 1: (x) => x.bowl, 4: (x) => x.daifuku },
  'complain.missingTop': { 1: (x) => x.missing === 'mochi' },
  'complain.tooSweet': { 1: (x) => x.half },
  'feedback.good': { 1: (x) => x.drink, 2: (x) => x.dine },
  'feedback.ok': { 1: (x) => x.long },
  'feedback.bad': { 0: (x) => x.long, 1: (x) => x.wrong, 2: (x) => x.warm },
  'passerby.no': { 2: (x) => x.need === 'hurry' },
};
const ALL = [
  'greetReply',
  'pickupThanks',
  'called',
  'feedback.good',
  'feedback.ok',
  'feedback.bad',
  'complain.missingTop',
  'complain.tooSweet',
  'passerby.no',
];
const title = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export function makeSpeech(menu, lang = 'id') {
  const D = lang === 'en' ? LINES_EN : LINES,
    W = D.words,
    list = (p) => p.split('.').reduce((o, k) => o[k], D),
    name = (id) => title(menu.by[id].label),
    itemName = (it) => (it.kind === 'diy' ? W.bowl : name(it.id)),
    syrup = (id, short) => (short ? name(id).replace(/ Syrup$/, '') : name(id));
  // Pilihan kata per karakter. Ibu-ibu memanggil kru "mbak" atau "mas", sesuai kru yang melayani.
  const say = (v, s, crewFem = true, order = false) => {
    if (v.persona === 'office')
      return s
        .replace(/\bAku\b/g, 'Saya')
        .replace(/\baku\b/g, 'saya')
        .replace(/(pesanan|Pesanan|topping-|punya|nomor|[Aa]nak)ku\b/g, (_, a) => (a === 'topping-' ? 'topping' : a) + ' saya')
        .replace(/Nggak/g, 'Tidak')
        .replace(/nggak/g, 'tidak');
    if (v.persona === 'parent') return s.replace(/\bkak\b/g, crewFem ? 'mbak' : 'mas').replace(/\bKak\b/g, crewFem ? 'Mbak' : 'Mas');
    if (v.persona === 'teen') return (order ? s.replace(/ya kak\./, 'ya kak hehe.') : s).replace(/Makasih/, 'Makaci').replace(/makasih/, 'makaci');
    return s;
  };
  // Pola tiap karakter: daftar yang punya syarat dipakai semua, sisanya dua kalimat per karakter supaya beda orang beda kebiasaan
  const pickable = (v, p) => {
    const L = list(p),
      n = L.length,
      i = VOICES[lang].findIndex((q) => q.id === v.id);
    if (p === 'waiting') return [v.num, 3, 4];
    if (p === 'complain.wrongItem') return [v.wrong];
    if (n < 3 || ALL.includes(p)) return L.map((_, k) => k);
    return [i % n, (i + 1 + (i >> 1)) % n].filter((k, j, a) => a.indexOf(k) === j);
  };
  const seg = (s, p = '', gap = 0.05) => ({ s: s.trim(), p, gap });
  const glue = (a, b, c = '') => `${a.trim()} ${b}${/^[?,.!-]/.test(c.trim()) ? c.trim() : c ? ' ' + c.trim() : ''}`.trim();
  // Potong kalimat yang memuat nomor antrean atau nama menu, sisanya satu potongan utuh
  const cut = (v, s, x) => {
    if (s.includes('{num}')) {
      const [a, b] = s
          .replace(/^Nomor \{num\}/, '{num}')
          .replace(/nomor \{num\}/, '{num}')
          .replace(/^Number \{num\}/, '{num}')
          .split('{num}')
          .map((q) => q.trim()),
        n = W.num.replace('{n}', x.num),
        out = [];
      const pa = a.endsWith(',') ? ',' : '';
      if (a) out.push(seg(a.replace(/,$/, ''), pa, 0.03));
      const end = /^[.?!]$/.test(b);
      out.push({ ...seg(n, end ? b : b.startsWith(',') ? ',' : '', 0.03), up: !a });
      if (b && !end) out.push(seg(b.replace(/^, */, ''), '', 0));
      return out;
    }
    if (s.includes('{item}')) return s.split(/(?<=[.!]) (?=.*\{item\})/).map((q) => seg(q.replace('{item}', x.item), '', 0.15));
    return s.split(/(?<=[.!?]) /).length > 1 && s.length > 46 ? s.split(/(?<=[.!?]) /).map((q) => seg(q, '', 0.15)) : [seg(s, '', 0)];
  };
  const S = {
    lang,
    D,
    voiceOf(fem, seed) {
      const L = VOICES[lang].filter((v) => v.fem === !!fem);
      return L[(seed >>> 4) % L.length];
    },
    text: (g) =>
      g
        .map((x) => (x.up ? x.s[0].toUpperCase() + x.s.slice(1) : x.low ? x.s[0].toLowerCase() + x.s.slice(1) : x.s) + x.p)
        .join(' ')
        .replace(/(?<=[a-z,] )Debit\b/g, 'debit'),
    // Satu kalimat dari daftar. Mengembalikan null kalau tidak ada yang cocok dengan keadaan.
    line(v, path, r = Math.random, x = {}) {
      const c = WHEN[path] || {},
        ok = pickable(v, path).filter((i) => !c[i] || c[i](x));
      const own = ok.filter((i) => c[i]),
        L = own.length && r() < 0.6 ? own : ok;
      if (!L.length) return null;
      const i = L[Math.floor(r() * L.length)];
      return cut(v, say(v, list(path)[i].replace('{pay}', x.pay || ''), x.crewFem), x);
    },
    items(v, k, names, crewFem) {
      const [a, b] = say(v, D.order[k], crewFem, true).split('{items}');
      if (names.length === 1) return [seg(glue(a, names[0], b), '', 0.21)];
      return names.map((n, i) =>
        i === 0
          ? seg(glue(a, n), names.length > 2 ? ',' : '', 0.05)
          : i < names.length - 1
            ? seg(n, i < names.length - 2 ? ',' : '', 0.06)
            : seg(glue(W.and, n, b), '', 0.21),
      );
    },
    diy(v, it, crewFem) {
      const m = say(v, D.diy[v.diy], crewFem).match(/^(.*)\{base\}([,.]) (.*)\{tops\}([,.]) (.*)\{syrup\}(.*)$/),
        T = it.toppings.concat(it.extra || []).map(name),
        short = /syrup/i.test(m[5]),
        n = T.length;
      return [
        seg(glue(m[1], name(it.base)), m[2], 0.08),
        ...T.map((t, i) =>
          i === 0
            ? seg(glue(m[3], t), n > 2 ? ',' : n === 1 ? m[4] : '', 0.05)
            : i < n - 1
              ? seg(t, i < n - 2 ? ',' : '', 0.06)
              : seg(glue(W.and, t), m[4], 0.09),
        ),
        seg(glue(m[5], syrup(it.syrup, short), m[6]), '', 0.21),
      ];
    },
    // Seluruh pesanan: sapaan, dine in atau take away, DIY bowl, item lain, lalu sugar dan ice
    order(v, c, { r = Math.random, crewFem = true, t = 720, q = 1, hello = true } = {}) {
      const out = [],
        diy = c.wanted.filter((i) => i.kind === 'diy'),
        rest = c.wanted.filter((i) => i.kind !== 'diy'),
        drinks = rest.filter((i) => i.kind === 'drink'),
        mods = [];
      for (const d of drinks) {
        const L = [];
        if (d.ice === 'HOT') L.push('hot');
        else if (d.ice === '50% ICE') L.push('lessIce');
        else if (d.ice === '0% ICE') L.push('noIce');
        if (d.sugar === '50% SUGAR') L.push('lessSugar');
        else if (d.sugar === '0% SUGAR') L.push('noSugar');
        L.forEach((k, i) => {
          const g = S.line(v, 'modifier.' + k, r, { crewFem })[0];
          if (drinks.length > 1 && !i) mods.push(seg(itemName(d), ',', 0.04), { ...g, gap: 0.16, low: true });
          else mods.push({ ...g, gap: 0.16 });
        });
      }
      for (const b of rest)
        if (b.kind === 'set')
          for (const e of b.extra || []) mods.push(seg(say(v, D.modifier.extra[0].replace('{item}', name(e)), crewFem), '', 0.16));
      let K = v.order.filter((k) => !(k === 2 && rest.length < 2) && !(k === 4 && (mods.length || diy.length)));
      if (diy.length && v.diy === 0) K = K.filter((k) => k !== 0).concat(K.includes(0) && K.length < 2 ? [0] : []);
      const menuFirst = hello && K.includes(3) && rest.length && !diy.length && r() < 0.5,
        k = menuFirst ? 3 : K[Math.floor(r() * K.length)];
      if (hello) {
        const g = S.line(v, 'greetReply', menuFirst ? () => 0.1 : r, { t, q, menuFirst, crewFem });
        if (g) out.push({ ...g[0], gap: menuFirst ? 0.4 : 0.17, hello: true });
      }
      out.push({ ...S.line(v, c.takeaway ? 'mode.takeAway' : 'mode.dineIn', r, { crewFem })[0], gap: 0.2 });
      for (const d of diy) out.push(...S.diy(v, d, crewFem));
      if (rest.length) out.push(...S.items(v, k ?? v.order[0], rest.map(itemName), crewFem));
      out.push(...mods);
      return out;
    },
    // Kalimat komplain sesuai kesalahannya
    complain(v, o, c, r = Math.random, crewFem = true) {
      const L = (p, x = {}) => S.line(v, 'complain.' + p, r, { crewFem, ...x }),
        sig = menu.signature;
      if (o.cashierWrong) {
        const got = o.items.map((k) => sig(k.it)),
          w =
            c.wanted.find((i) => {
              const j = got.indexOf(sig(i));
              if (j >= 0) got.splice(j, 1);
              return j < 0;
            }) || c.wanted[0];
        return L('wrongItem', { item: itemName(w) });
      }
      const k = o.items.find((i) => i.mistake);
      if (!k) return o.diningWrong || o.packWrong ? L(c.askedBag ? 'askedBag' : 'askedTray') : L('tooLong');
      const a = k.it,
        b = k.made || a,
        la = menu.look(a),
        lb = menu.look(b);
      if (la && lb) {
        const gone = la.toppings.find((x) => !lb.toppings.includes(x));
        if (gone && lb.toppings.length < la.toppings.length) return L('missingTop', { missing: gone });
      } else if (a.id === b.id && a.kind === 'drink') {
        const n = (s) => parseInt(s, 10);
        if (n(b.sugar) > n(a.sugar)) return L('tooSweet', { half: n(a.sugar) === 50 });
      }
      if (a.id === b.id || la) return cut(v, say(v, D.complain.wrongItem[1].replace('{item}', itemName(a)), crewFem), {});
      return L('wrongItem', { item: itemName(a) });
    },
    call: (n) => cut(null, D.crew.call[0], { num: n }),
    // Semua potongan yang perlu direkam untuk satu karakter
    bank(v) {
      const K = new Set(),
        add = (g) => g && g.forEach((x) => K.add(x.s)),
        crew = v.persona === 'parent' ? [true, false] : [true],
        N = Array.from({ length: MAX_NUM }, (_, i) => i + 1),
        ids = [...menu.sets, ...menu.drinks, ...menu.desserts].map((x) => name(x.id)),
        T = menu.toppings.map((x) => x.id);
      if (!v.order) {
        for (const n of N) add(S.call(n));
        return [...K];
      }
      for (const cf of crew) {
        const each = (p) => {
          for (const i of pickable(v, p)) {
            const s = say(v, list(p)[i], cf);
            if (s.includes('{num}')) for (const n of N) add(cut(v, s, { num: n }));
            else if (s.includes('{item}')) for (const n of [...ids, W.bowl]) add(cut(v, s, { item: n }));
            else if (s.includes('{pay}')) for (const y of ['QRIS', 'Debit']) add(cut(v, s.replace('{pay}', y), {}));
            else add(cut(v, s, {}));
          }
        };
        for (const p of [
          'greetReply',
          'mode.dineIn',
          'mode.takeAway',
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
          ...Object.keys(D.passerby.looking).map((k) => 'passerby.looking.' + k),
          ...['wrongItem', 'missingTop', 'tooLong', 'tooSweet', 'askedBag', 'askedTray'].map((k) => 'complain.' + k),
          ...['lessSugar', 'lessIce', 'noIce', 'noSugar', 'hot'].map((k) => 'modifier.' + k),
        ])
          each(p);
        for (const n of [...ids, W.bowl]) add(cut(v, say(v, D.complain.wrongItem[1].replace('{item}', n), cf), {}));
        for (const t of T) add([seg(say(v, D.modifier.extra[0].replace('{item}', name(t)), cf))]);
        for (const n of ids) {
          K.add(n);
          for (const k of v.order) {
            if (k !== 2) add(S.items(v, k, [n], cf));
            add(S.items(v, k, [n, n], cf));
          }
        }
        for (const b of menu.bases) for (const s of menu.syrups) add(S.diy(v, { base: b.id, toppings: T, syrup: s.id }, cf));
        for (const t of T) {
          K.add(name(t));
          add(S.diy(v, { base: menu.bases[0].id, toppings: [t, t], syrup: menu.syrups[0].id }, cf));
        }
      }
      return [...K];
    },
  };
  return S;
}
