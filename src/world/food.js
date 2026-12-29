// Produk di dunia game. Bentuknya dari products3d.js; di sini hanya ukuran, kemasan, dan penyimpanan salinannya.
import { G, mat, mesh, group, bake } from './kit.js';
import * as P from './products3d.js';

const white = () => mat('#fcfaf6', { roughness: 0.3 }), BOWL = 1.95, DRINK = 1.7, SWEET = 1.75;
// id menu.json ke id di products3d.js
const DR = { original: 'creamySoy', choco: 'cocoaSilk', latte: 'soyaCloudLatte', matcha: 'matchaSilk', sesamemilk: 'blackSesameSoy', tarocloud: 'taroCloud', redbeanvelvet: 'redBeanVelvet' };
const TP = { trio: 'trio', mochi: 'mochiSnow', pandan: 'pandanRibbon', popping: 'crystalBoba', brownjelly: 'amberJelly', osmanthus: 'osmanthusJelly', coconut: 'coconutJelly', konjac: 'konjac', mung: 'mungPaste', redbean: 'redBeanPaste', taro: 'taroPaste', sesame: 'sesameRibbon', chocotang: 'chocotang' };
const BS = { soypudding: 'soyaSilk', grassjelly: 'midnightJelly' }, SY = { brown_s: 'brownSugar', osmanthus_s: 'osmanthus', ginger_s: 'ginger', coconut_s: 'coconut' };
const ROLL = { taropillow: '#9C82CC', mungpillow: '#EBCB60', redbeanpillow: '#4B1530' };
const scaled = (o, k) => { const g = group(); o.scale.setScalar(k); g.add(o); return g; };

// Topping di wadah topping bar, sama persis dengan yang masuk ke mangkuk
export function pile(id, r = 0.1) { const g = group(), k = r / 0.034, paste = ['mung', 'redbean', 'taro'].includes(id); for (const [x, z, q, a] of paste ? [[0, 0, 1.12, 0]] : [[0, -0.34, 0.92, 0], [0.02, 0.36, 0.92, 2.1], [0, 0, 1, 4]]) { const p = P.toppingPortion(TP[id], g, 0, k * q); p.position.set(x * r, 0, z * r); p.rotation.y = a; } return g; }
export function bowl({ base, toppings, syrup }, takeaway = false, set = false) {
  const g = group(), b = P.createDiyBowl({ base: BS[base], toppings: toppings.map((t) => TP[t]), syrup: SY[syrup], crumble: set, ware: !takeaway }); if (!takeaway) { g.add(scaled(b, BOWL)); return bake(g); }
  g.add(mesh(G.lathe([[0, 0.0], [0.135, 0], [0.15, 0.01], [0.2, 0.125], [0.208, 0.13], [0.2, 0.135], [0.19, 0.125], [0.142, 0.02], [0, 0.018]]), white())); const q = scaled(b, 1.72); q.position.y = 0.07; g.add(q); return bake(g);
}
export function drink(id, takeaway = false, ice = true) {
  const g = group(), d = scaled(P.drinkModel(DR[id], { ice }), DRINK); g.add(d); if (takeaway) { d.scale.set(0.86, 1.05, 0.86); const y = 0.12 * DRINK * 1.05, R1 = 0.045 * DRINK * 0.86; g.add(mesh(G.cyl(R1 + 0.006, R1 + 0.006, 0.012, 32), white(), 0, y + 0.012, 0), mesh(G.cyl(0.007, 0.007, 0.15, 10), mat('#c9a77a'), 0.012, y + 0.065, 0, { r: [0, 0, -0.12] })); } return bake(g);
}
const sweet = (id, ware) => (id === 'cheesecake' ? P.cheesecake(ware) : id === 'daifuku' ? P.soyaDaifuku(ware) : id === 'peanutbites' ? P.peanutMochi(ware) : P.rollTray(ROLL[id], ware));
export function dessert(id, takeaway = false) {
  const g = group(), d = scaled(sweet(id, !takeaway), takeaway ? 1.45 : SWEET); if (takeaway) { g.add(mesh(G.box(0.34, 0.02, 0.26, 0.01), white(), 0, 0.01, 0), mesh(G.box(0.34, 0.05, 0.012, 0.005), white(), 0, 0.03, 0.125), mesh(G.box(0.34, 0.05, 0.012, 0.005), white(), 0, 0.03, -0.125)); d.position.y = 0.02; } g.add(d); return bake(g);
}
const protos = new Map();
// solo = item ini sendirian di tray, jadi teko soymilk pendamping set bowl muat di sampingnya
export function product(it, menu, takeaway, solo = false) {
  const jug = solo && !takeaway && it.kind === 'set', k = menu.key(it) + takeaway + jug + (it.kind === 'set'); if (!protos.has(k)) { const p = it.kind === 'drink' ? drink(it.id, takeaway, it.ice !== 'HOT' && it.ice !== '0% ICE') : it.kind === 'dessert' ? dessert(it.id, takeaway) : bowl(menu.look(it), takeaway, it.kind === 'set'); if (jug) { const j = bake(scaled(P.soymilkPitcher(), 1.7)); j.position.set(-0.3, 0, 0.1); p.add(j); } protos.set(k, p); } return protos.get(k).clone();
}
export function tray(w = 0.72, d = 0.46) { const m = mat('#b07a44', { roughness: 0.55 }); return group(0, 0, 0, mesh(G.box(w, 0.018, d, 0.009), m, 0, 0.009, 0), mesh(G.box(w, 0.035, 0.018, 0.008), m, 0, 0.026, d / 2), mesh(G.box(w, 0.035, 0.018, 0.008), m, 0, 0.026, -d / 2), mesh(G.box(0.018, 0.035, d, 0.008), m, w / 2, 0.026, 0), mesh(G.box(0.018, 0.035, d, 0.008), m, -w / 2, 0.026, 0)); }
export function paperBag() { return group(0, 0, 0, mesh(G.box(0.24, 0.27, 0.14, 0.008), mat('#d9c09a', { roughness: 0.95 }), 0, 0.135, 0), mesh(G.tor(0.045, 0.006, Math.PI), mat('#b99766'), 0, 0.268, 0.05), mesh(G.tor(0.045, 0.006, Math.PI), mat('#b99766'), 0, 0.268, -0.05)); }
