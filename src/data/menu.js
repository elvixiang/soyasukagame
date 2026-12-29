// Pembaca data menu. Data-nya sendiri ada di menu.json, tidak pernah ditulis di kode permainan.
export function loadMenu(raw) {
  const by = {};
  for (const k of ['sets', 'setOnly', 'bases', 'toppings', 'syrups', 'drinks', 'desserts']) for (const x of raw[k]) { x.group = k; by[x.id] = x; }
  const M = { ...raw, by };

  M.priceOf = (it) => {
    const extra = (it.extra || []).reduce((s, id) => s + by[id].price, 0);
    if (it.kind === 'diy') return by[it.base].price + it.toppings.reduce((s, id) => s + by[id].price, 0) + by[it.syrup].price + extra;
    return by[it.id].price + extra;
  };
  M.nameOf = (it) => (it.kind === 'diy' ? 'DESSERT BOWL' : by[it.id].esb);
  M.partsOf = (it) => { // baris tambahan di bawah nama item, seperti di struk ESB
    const p = (id) => ({ t: by[id].esb, price: by[id].price }), ex = (it.extra || []).map(p);
    if (it.kind === 'diy') return [p(it.base), ...it.toppings.map(p), p(it.syrup), ...ex];
    if (it.kind === 'drink') return [{ t: it.sugar, price: 0 }, { t: it.ice, price: 0 }]; return ex;
  };
  M.baseOf = (it) => (it.kind === 'diy' ? 0 : by[it.id].price);
  M.sayOf = (it) => { const t = (x) => x.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()); // kalimat pelanggan
    if (it.kind === 'diy') return `Dessert Bowl isi ${[it.base, ...it.toppings].map((i) => t(by[i].esb)).join(', ')}, pakai ${t(by[it.syrup].esb)}`;
    if (it.kind === 'drink') { const m = []; if (it.ice === 'HOT') m.push('yang hot'); else if (it.ice !== '100% ICE') m.push('ice ' + it.ice.split(' ')[0]); if (it.sugar !== '100% SUGAR') m.push('sugar ' + it.sugar.split(' ')[0]); return t(by[it.id].esb) + (m.length ? `, ${m.join(', ')}` : ''); } return t(by[it.id].esb); };
  const en = () => M.lang === 'en', sayEn = (it) => { const t = (x) => x.toLowerCase().replace(/(^|\s)\S/g, (q) => q.toUpperCase()), n = t(M.nameOf(it));
    if (it.kind === 'diy') return `a Dessert Bowl with ${[it.base, ...it.toppings].map((i) => t(by[i].esb)).join(', ')}, and ${t(by[it.syrup].esb)}`; if (it.kind !== 'drink') return `the ${n}`;
    const m = []; if (it.ice === 'HOT') m.push('hot'); else if (it.ice !== '100% ICE') m.push(it.ice.startsWith('0%') ? 'no ice' : it.ice.split(' ')[0] + ' ice'); if (it.sugar !== '100% SUGAR') m.push(it.sugar.startsWith('0%') ? 'no sugar' : it.sugar.split(' ')[0] + ' sugar'); return `the ${n}${m.length ? ', ' + m.join(', ') : ''}`; };
  M.sayOrder = (c) => { if (en()) { const L = c.wanted.map(sayEn), last = L.pop(); return `${c.takeaway ? 'Take away' : 'Dine in'}, please. I'd like ${L.length ? L.join('. Then ') + '. And ' : ''}${last}.`; } const L = c.wanted.map(M.sayOf), last = L.pop(); return `${c.takeaway ? 'Dibawa pulang' : 'Makan di sini'} ya, Kak. Saya mau ${L.length ? L.join('. Terus ') + '. Sama ' : ''}${last}.`; };
  // Dua item dianggap sama kalau isinya sama, apa pun urutan toppingnya.
  M.signature = (it) => {
    const ex = [...(it.extra || [])].sort().join('+');
    return it.kind === 'diy' ? `diy|${it.base}|${[...it.toppings].sort().join('+')}|${it.syrup}|${ex}` : `${it.kind}|${it.id}|${it.sugar || ''}|${it.ice || ''}|${ex}`;
  };
  // Yang penting isi mangkuk atau gelasnya, bukan apakah topping itu bawaan set atau tambahan
  M.key = (it) => { const L = M.look(it); return L ? `bowl|${L.base}|${[...new Set(L.toppings)].sort().join('+')}|${L.syrup}` : `${it.kind}|${it.id}|${it.sugar || ''}|${it.ice || ''}`; };
  M.same = (a, b) => M.key(a) === M.key(b);
  M.isi = (it) => { const L = M.look(it), n = (id) => by[id].esb; return L ? [n(L.base), ...L.toppings.map(n), n(L.syrup)] : it.kind === 'drink' ? [it.sugar, it.ice] : []; };
  M.look = (it) => (it.alt ? it.alt : it.kind === 'set' ? { base: by[it.id].base, toppings: [...by[it.id].toppings, ...(it.extra || [])], syrup: by[it.id].syrup }
    : it.kind === 'diy' ? { base: it.base, toppings: [...it.toppings, ...(it.extra || [])], syrup: it.syrup } : null);
  return M;
}
export const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
