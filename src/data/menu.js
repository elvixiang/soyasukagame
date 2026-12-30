// Pembaca data menu. Data-nya sendiri ada di menu.json, tidak pernah ditulis di kode permainan.
export function loadMenu(raw) {
  const by = {};
  for (const k of ['sets', 'setOnly', 'bases', 'toppings', 'syrups', 'drinks', 'desserts'])
    for (const x of raw[k]) {
      x.group = k;
      by[x.id] = x;
    }
  const M = { ...raw, by };

  M.priceOf = (it) => {
    const extra = (it.extra || []).reduce((s, id) => s + by[id].price, 0);
    if (it.kind === 'diy') return by[it.base].price + it.toppings.reduce((s, id) => s + by[id].price, 0) + by[it.syrup].price + extra;
    return by[it.id].price + extra;
  };
  M.nameOf = (it) => (it.kind === 'diy' ? 'DESSERT BOWL' : by[it.id].label);
  M.partsOf = (it) => {
    // baris tambahan di bawah nama item, seperti di struk
    const p = (id) => ({ t: by[id].label, price: by[id].price }),
      ex = (it.extra || []).map(p);
    if (it.kind === 'diy') return [p(it.base), ...it.toppings.map(p), p(it.syrup), ...ex];
    if (it.kind === 'drink')
      return [
        { t: it.sugar, price: 0 },
        { t: it.ice, price: 0 },
      ];
    return ex;
  };
  M.baseOf = (it) => (it.kind === 'diy' ? 0 : by[it.id].price);
  // Dua item dianggap sama kalau isinya sama, apa pun urutan toppingnya.
  M.signature = (it) => {
    const ex = [...(it.extra || [])].sort().join('+');
    return it.kind === 'diy'
      ? `diy|${it.base}|${[...it.toppings].sort().join('+')}|${it.syrup}|${ex}`
      : `${it.kind}|${it.id}|${it.sugar || ''}|${it.ice || ''}|${ex}`;
  };
  // Yang penting isi mangkuk atau gelasnya, bukan apakah topping itu bawaan set atau tambahan
  M.key = (it) => {
    const L = M.look(it);
    return L ? `bowl|${L.base}|${[...new Set(L.toppings)].sort().join('+')}|${L.syrup}` : `${it.kind}|${it.id}|${it.sugar || ''}|${it.ice || ''}`;
  };
  M.same = (a, b) => M.key(a) === M.key(b);
  M.isi = (it) => {
    const L = M.look(it),
      n = (id) => by[id].label;
    return L ? [n(L.base), ...L.toppings.map(n), n(L.syrup)] : it.kind === 'drink' ? [it.sugar, it.ice] : [];
  };
  M.look = (it) =>
    it.alt
      ? it.alt
      : it.kind === 'set'
        ? { base: by[it.id].base, toppings: [...by[it.id].toppings, ...(it.extra || [])], syrup: by[it.id].syrup }
        : it.kind === 'diy'
          ? { base: it.base, toppings: [...it.toppings, ...(it.extra || [])], syrup: it.syrup }
          : null;
  return M;
}
export const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
