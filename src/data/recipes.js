// Langkah kerja peran Bar. Hanya urutan alatnya. Takaran, waktu, dan angka SOP jangan ditulis di sini, karena halaman game bisa dibaca siapa pun.
// act: fill = tahan sampai garis, hold = tahan sampai penuh, tap = shake, choice = pilih isi, auto = jalan sendiri
export const STATIONS = {
  jug: { name: 'Jug soymilk', px: 925, y: 1.96, back: 1 },
  ice: { name: 'Ice bin', px: 1012, y: 1.5, back: 1 },
  mixer: { name: 'Hand mixer', px: 1041, y: 1.72, back: 1 },
  fructose: { name: 'Liquid sugar', px: 1069, y: 1.96, back: 1 },
  powder: { name: 'Kotak powder', px: 1097, y: 1.48, back: 1 },
  sealer: { name: 'Cup sealer', px: 1384, y: 2.0, back: 1 },
  cup: { name: 'Gelas saji', px: 1428, y: 1.56, back: 1 },
  espresso: { name: 'Mesin kopi', px: 1474, y: 1.98, back: 1 },
  shaker: { name: 'Shaker', hand: 1 },
  paste: { name: 'Paste', px: 1120 },
  base: { name: 'Base', px: 1056 },
  topping: { name: 'Topping bar', px: 1106 },
  syrup: { name: 'Syrup', px: 1008 },
  dessert: { name: 'Display dessert', px: 1237, z: 628 },
};
export const STATION_SETS = {
  drink: ['jug', 'powder', 'fructose', 'mixer', 'shaker', 'ice', 'paste', 'cup', 'espresso', 'sealer'],
  bowl: ['base', 'topping', 'syrup'],
  dessert: ['dessert'],
};
const POWDER = { choco: ['cocoa', 'Cocoa powder'], matcha: ['matcha', 'Matcha powder'] },
  PASTE = {
    sesamemilk: ['sesame', 'Black sesame paste'],
    tarocloud: ['taro', 'Taro paste'],
    redbeanvelvet: ['redbean', 'Red bean purple rice paste'],
  };
const opts = (o) => Object.values(o).map(([id, t]) => ({ id, t }));

export function stepsFor(it, M) {
  if (it.kind === 'dessert')
    return [
      {
        st: 'dessert',
        act: 'choice',
        pick: 'dessert',
        label: 'Ambil dessert dari display',
        options: M.desserts.map((d) => ({ id: d.id, t: d.label })),
      },
    ];
  if (it.kind !== 'drink')
    return [
      { st: 'base', act: 'choice', pick: 'base', label: 'Taruh base di bowl', options: M.bases.map((b) => ({ id: b.id, t: b.label })) },
      {
        st: 'topping',
        act: 'choice',
        pick: 'toppings',
        multi: true,
        label: 'Tambah topping',
        options: [...M.toppings, ...M.setOnly].map((t) => ({ id: t.id, t: t.label })),
      },
      { st: 'syrup', act: 'choice', pick: 'syrup', label: 'Tuang syrup', options: M.syrups.map((s) => ({ id: s.id, t: s.label })) },
    ];
  const pow = POWDER[it.id],
    pas = PASTE[it.id];
  return [
    { st: 'jug', act: 'fill', anim: 'pour', label: 'Tuang soymilk ke shaker' },
    pow && { st: 'powder', act: 'choice', pick: 'powder', label: 'Ambil powder dari kotaknya', options: opts(POWDER) },
    { st: 'fructose', act: 'choice', pick: 'sugar', label: 'Tambah liquid sugar', options: M.drinkOptions.sugar.map((s) => ({ id: s, t: s })) },
    pow
      ? { st: 'mixer', act: 'hold', anim: 'stir', label: 'Hand mixer sampai larut' }
      : { st: 'shaker', act: 'hold', anim: 'stir', label: 'Aduk dengan bar spoon sampai rata' },
    { st: 'ice', act: 'choice', pick: 'ice', label: 'Tambah es', options: M.drinkOptions.ice.map((s) => ({ id: s, t: s })) },
    { st: 'shaker', act: 'tap', anim: 'shake', label: 'Tutup rapat, lalu shake' },
    pas && { st: 'paste', act: 'choice', pick: 'paste', label: 'Lapisi dinding gelas dengan paste', options: opts(PASTE) },
    { st: 'cup', act: 'auto', anim: 'pour', sec: 0.7, label: 'Tuang ke gelas saji' },
    it.id === 'latte' && { st: 'espresso', act: 'fill', anim: 'pour', label: 'Tuang espresso di atasnya' },
    { st: 'sealer', act: 'auto', anim: 'press', sec: 0.9, label: 'Seal cup' },
  ].filter(Boolean);
}
// Hasil racikan dari pilihan pemain
export function assemble(it, p, M) {
  if (it.kind === 'dessert') return { ...it, id: p.dessert };
  if (it.kind === 'drink') {
    const f = (o, v) => Object.keys(o).find((k) => o[k][0] === v);
    return { ...it, id: p.powder ? f(POWDER, p.powder) : p.paste ? f(PASTE, p.paste) : it.id, sugar: p.sugar, ice: p.ice };
  }
  const alt = { base: p.base, toppings: p.toppings, syrup: p.syrup },
    made = { ...it, alt };
  return M.same(made, it) ? { ...it } : made;
}
// Kesalahan yang wajar terjadi: satu bagian tertukar
export function mutate(it, M, any) {
  if (it.kind === 'dessert') return { ...it, id: any(M.desserts.filter((d) => d.id !== it.id)).id };
  if (it.kind === 'drink') {
    const O = M.drinkOptions,
      k = any(['sugar', 'ice', 'id']);
    return { ...it, [k]: k === 'id' ? any(M.drinks.filter((d) => d.id !== it.id)).id : any(O[k].filter((v) => v !== it[k])) };
  }
  const L = M.look(it),
    alt = { base: L.base, toppings: [...L.toppings], syrup: L.syrup },
    k = any(['topping', 'topping', 'missing', 'syrup']);
  if (k === 'syrup') alt.syrup = any(M.syrups.filter((s) => s.id !== L.syrup)).id;
  else {
    const i = Math.floor(alt.toppings.length * 0.5);
    if (k === 'missing') alt.toppings.splice(i, 1);
    else alt.toppings[i] = any(M.toppings.filter((t) => !L.toppings.includes(t.id))).id;
  }
  return { ...it, alt };
}
