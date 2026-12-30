// Alat dan perlengkapan toko yang dipakai semua mall. Titik nol tiap alat ada di permukaan meja, sisi depannya (yang menghadap kru) ke arah +z.
import * as T from 'three';
import { G, mat, mesh, group } from './kit.js';
import { pile, dessert, tray, drink } from './food.js';
import { textTex } from './finish.js';

export const C = {
  steel: mat('#9b9b98', { roughness: 0.34, metalness: 0.65 }),
  blk: mat('#262322', { roughness: 0.45 }),
  brass: mat('#8a6420', { roughness: 0.4, metalness: 0.55 }),
  white: mat('#fbf8f1', { roughness: 0.42 }),
  glow: mat('#ffe9c4', { emissive: '#ffc877', emissiveIntensity: 2.2 }),
  soil: mat('#4a3a2b', { roughness: 1 }),
  glass: mat('#ffffff', { transparent: true, opacity: 0.07, roughness: 0.03, depthWrite: false, side: T.DoubleSide }),
};
const { steel, blk, white, glow, glass } = C;
let sd = 5;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const pane = (w, h, d, x, y, z) => {
  const p = mesh(new T.BoxGeometry(w, h, d), glass, x, y, z, { cast: false, recv: false });
  p.renderOrder = 5;
  return p;
};

export const sink = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.72, 0.02, 0.5, 0.01), steel, 0, 0.005, 0),
    mesh(G.box(0.56, 0.02, 0.36, 0.05), mat('#55534f', { roughness: 0.35, metalness: 0.6 }), 0, 0.012, 0.02),
    mesh(G.cyl(0.018, 0.018, 0.34, 12), steel, 0, 0.17, -0.2),
    mesh(G.tor(0.09, 0.018, Math.PI), steel, 0, 0.34, -0.11, { r: [0, Math.PI / 2, 0] }),
  );
// Jug soymilk berjajar di rak
export function jugs(n = 5, step = 0.373) {
  const g = group(),
    w = n * step + 0.05;
  g.add(mesh(G.box(w, 0.26, 0.26, 0.01), steel, 0, 0.13, 0));
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * step;
    g.add(
      mesh(G.cyl(0.14, 0.14, 0.42, 30), blk, x, 0.47, 0),
      mesh(G.cyl(0.143, 0.143, 0.03, 30), steel, x, 0.68, 0),
      mesh(G.box(0.05, 0.05, 0.06, 0.012), steel, x, 0.31, 0.15),
      mesh(G.box(0.09, 0.06, 0.004, 0.002), mat('#efe6d2', { roughness: 0.6 }), x, 0.5, 0.139),
    );
  }
  return g;
}
export function iceBin() {
  const g = group(0, 0, 0, mesh(G.box(0.62, 0.1, 0.5, 0.03), steel, 0, 0.05, 0.05));
  const ice = mat('#e9f3f6', { roughness: 0.12, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 36; i++)
    g.add(
      mesh(G.box(0.07, 0.065, 0.07, 0.016), ice, (rnd() - 0.5) * 0.5, 0.1 + rnd() * 0.05, 0.05 + (rnd() - 0.5) * 0.38, {
        r: [rnd(), rnd() * 3, rnd()],
        cast: false,
      }),
    );
  g.add(mesh(G.cap(0.012, 0.16, 8), steel, 0.2, 0.17, 0.12, { r: [0.9, 0.4, 0] }));
  return g;
}
export const fructose = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.34, 0.62, 0.42, 0.04), blk, 0, 0.31, 0),
    mesh(G.box(0.24, 0.14, 0.012, 0.005), mat('#d9d4c8', { roughness: 0.3 }), 0, 0.47, 0.212),
    mesh(G.cyl(0.02, 0.02, 0.08, 10), steel, 0, 0.2, 0.24),
    mesh(G.box(0.28, 0.02, 0.16, 0.006), steel, 0, 0.012, 0.27),
  );
export function cooker() {
  const g = group(0, 0, 0, mesh(G.box(0.58, 0.34, 0.54, 0.03), blk, 0, 0.17, 0), mesh(G.box(0.5, 0.02, 0.42, 0.01), steel, 0, 0.345, 0));
  for (const a of [-0.12, 0.12])
    for (const b of [-0.1, 0.1])
      g.add(mesh(G.cyl(0.076, 0.066, 0.09, 20), steel, a, 0.37, b), mesh(G.cap(0.011, 0.2, 8), blk, a, 0.44, b + 0.12, { r: [1.25, 0, 0] }));
  return g;
}
export const iceShaver = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.4, 0.1, 0.44, 0.03), blk, 0, 0.05, 0),
    mesh(G.box(0.14, 0.56, 0.16, 0.03), blk, 0, 0.36, -0.13),
    mesh(G.box(0.38, 0.22, 0.42, 0.05), mat('#3a3633', { roughness: 0.4 }), 0, 0.68, 0),
    mesh(
      G.lathe(
        [
          [0, 0],
          [0.09, 0],
          [0.16, 0.05],
          [0.15, 0.056],
          [0, 0.03],
        ],
        28,
      ),
      white,
      0,
      0.105,
      0.06,
    ),
    mesh(G.sph(0.115, 20, 14), mat('#f7fbfc', { roughness: 0.95 }), 0, 0.17, 0.06, { s: [1, 0.75, 1] }),
  );
export const snow = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.6, 0.56, 0.54, 0.05), blk, 0, 0.28, 0),
    mesh(G.box(0.4, 0.13, 0.012, 0.006), mat('#f3e4c4', { emissive: '#ffe1a8', emissiveIntensity: 0.6 }), 0, 0.42, 0.272),
    mesh(G.box(0.36, 0.2, 0.02, 0.01), steel, 0, 0.2, 0.265),
  );
export const handMixer = () =>
  group(
    0,
    0,
    0,
    mesh(G.cyl(0.032, 0.026, 0.2, 18), white, 0, 0.3, 0.12),
    mesh(G.cyl(0.006, 0.006, 0.18, 8), steel, 0, 0.12, 0.12),
    mesh(G.tor(0.022, 0.005), steel, 0, 0.03, 0.12, { r: [Math.PI / 2, 0, 0] }),
    mesh(G.cyl(0.05, 0.055, 0.02, 24), blk, 0, 0.01, 0.12),
    mesh(G.box(0.012, 0.34, 0.012, 0.003), blk, 0, 0.18, 0.05),
    mesh(G.box(0.05, 0.03, 0.08, 0.008), blk, 0, 0.34, 0.08),
  );
// Kotak cocoa powder dan matcha powder
export function powders(dx = 0, dz = 0.22) {
  const g = group();
  ['#5b3021', '#6f9a35'].forEach((c, i) => {
    const x = (i - 0.5) * dx,
      z = 0.06 + (i - 0.5) * dz;
    g.add(
      mesh(G.box(0.17, 0.15, 0.17, 0.02), mat('#f3ece0', { roughness: 0.35 }), x, 0.075, z),
      mesh(G.box(0.145, 0.02, 0.145, 0.008), mat(c, { roughness: 0.95 }), x, 0.148, z),
      mesh(G.box(0.1, 0.05, 0.004, 0.002), mat(c, { roughness: 0.6 }), x, 0.08, z + 0.086),
    );
  });
  return g;
}
export const shakers = () =>
  group(
    0,
    0,
    0,
    mesh(G.cyl(0.055, 0.045, 0.2, 24), steel, -0.12, 0.1, 0.12),
    mesh(G.cyl(0.036, 0.055, 0.07, 24), steel, -0.12, 0.235, 0.12),
    mesh(G.cyl(0.055, 0.045, 0.2, 24), steel, 0.06, 0.1, 0.08),
    mesh(G.cyl(0.036, 0.055, 0.07, 24), steel, 0.06, 0.235, 0.08),
    mesh(G.box(0.5, 0.012, 0.34, 0.005), blk, 0, 0.006, 0.08),
  );
export const espresso = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.58, 0.36, 0.5, 0.05), steel, 0, 0.38, -0.02),
    mesh(G.box(0.6, 0.06, 0.52, 0.02), blk, 0, 0.03, 0),
    mesh(G.box(0.5, 0.24, 0.12, 0.02), blk, 0, 0.18, -0.18),
    mesh(G.box(0.5, 0.012, 0.28, 0.004), steel, 0, 0.066, 0.1),
    ...[-0.13, 0.13].flatMap((q) => [
      mesh(G.cyl(0.036, 0.036, 0.06, 20), steel, q, 0.18, 0.15),
      mesh(G.cap(0.013, 0.13, 8), blk, q, 0.17, 0.27, { r: [Math.PI / 2, 0, 0] }),
    ]),
    mesh(G.cyl(0.026, 0.02, 0.05, 18), white, -0.13, 0.1, 0.15),
    mesh(G.cyl(0.045, 0.045, 0.012, 24), white, 0.17, 0.47, 0.232, { r: [Math.PI / 2, 0, 0] }),
    ...[0, 1, 2, 3].map((q) => mesh(G.cyl(0.03, 0.024, 0.05, 16), white, -0.2 + q * 0.08, 0.585, 0)),
  );
export const sealer = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.36, 0.72, 0.52, 0.04), blk, 0, 0.36, 0),
    mesh(G.box(0.26, 0.24, 0.05, 0.02), mat('#4a4541', { roughness: 0.4 }), 0, 0.24, 0.25),
    mesh(G.cyl(0.066, 0.052, 0.17, 24), white, 0, 0.21, 0.28),
    mesh(G.box(0.14, 0.05, 0.01, 0.004), mat('#8bb18f', { emissive: '#9fdca6', emissiveIntensity: 0.5 }), 0, 0.58, 0.262),
  );
export function cups(cols = 3, rows = 8, step = 0.215) {
  const g = group();
  for (let c = 0; c < cols; c++)
    for (let i = 0; i < rows; i++) g.add(mesh(G.cyl(0.074, 0.056, 0.03, 18), white, (c - (cols - 1) / 2) * step, 0.016 + i * 0.034, 0.05));
  return g;
}
// Dua minuman jadi, menunggu diambil
export function drinksOut(step = 0.215) {
  const g = group();
  ['tarocloud', 'matcha'].forEach((id, i) => {
    const k = drink(id);
    k.position.set((i - 0.5) * step, 0, 0.12);
    g.add(k);
  });
  return g;
}
// Layar kasir. Bagian layar menghadap kru (sisi -z), seperti di counter depan.
export const pos = () =>
  group(
    0,
    0,
    0,
    mesh(G.box(0.34, 0.025, 0.24, 0.01), white, 0, 0.012, 0),
    mesh(G.cyl(0.026, 0.034, 0.16, 12), steel, 0, 0.09, 0),
    mesh(G.box(0.5, 0.34, 0.028, 0.014), white, 0, 0.27, 0, { r: [0.5, 0, 0] }),
    mesh(G.box(0.46, 0.3, 0.004, 0.002), mat('#3450a8', { emissive: '#3450a8', emissiveIntensity: 0.5 }), 0, 0.262, -0.0165, {
      r: [0.5, 0, 0],
      cast: false,
    }),
  );
export const cardReader = () => mesh(G.box(0.1, 0.05, 0.19, 0.015), blk, 0, 0.03, 0.2, { r: [0.15, 0, 0] });
export const printer = () => mesh(G.box(0.18, 0.13, 0.2, 0.02), blk, 0, 0.065, -0.1);
// per = jumlah botol dalam satu baris
export function syrups(menu, step = 0.172, per = menu.syrups.length) {
  const g = group(),
    rows = Math.ceil(menu.syrups.length / per);
  menu.syrups.forEach((s, i) => {
    const x = ((i % per) - (per - 1) / 2) * step,
      z = (Math.floor(i / per) - (rows - 1) / 2) * step;
    g.add(
      mesh(G.cyl(0.048, 0.052, 0.2, 20), mat(s.color, { roughness: 0.15 }), x, 0.1, z),
      mesh(G.cyl(0.018, 0.026, 0.07, 14), blk, x, 0.23, z),
      mesh(G.box(0.05, 0.05, 0.003, 0.001), white, x, 0.1, z - 0.05, { cast: false }),
    );
  });
  return g;
}
// Dua wadah base: soy pudding dan grass jelly
export function bases(w = 0.38) {
  const g = group();
  ['#EEDDB0', '#1c1615'].forEach((c, i) => {
    const x = (i - 0.5) * (w + 0.04);
    g.add(
      mesh(G.box(w, 0.1, 0.4, 0.03), steel, x, 0.05, 0),
      mesh(G.box(w - 0.05, 0.03, 0.35, 0.012), mat(c, { roughness: i ? 0.12 : 0.35 }), x, 0.095, 0),
      mesh(G.cap(0.01, 0.2, 8), steel, x + w * 0.26, 0.17, -0.08, { r: [0.9, 0, 0.3] }),
    );
  });
  return g;
}
export function trayStack(n = 4) {
  const g = group();
  for (let i = 0; i < n; i++) {
    const t = tray(0.42, 0.56);
    t.position.y = 0.002 + i * 0.026;
    g.add(t);
  }
  return g;
}
// Topping bar 12 wadah. Sisi pelanggan +z, sisi kru -z. Titik nol = lantai bar di tengah topping bar.
export function toppingBar(menu, w, { y = 1.06, d = 1.55, z0 = 0.03, row = 0.36, cup = 0.32, floor = 0.24, glassZ = 0.56 } = {}) {
  const g = group();
  g.add(
    mesh(G.box(w, y - 0.03 - floor, d, 0.02), steel, 0, (y - 0.03 + floor) / 2, -d / 2 + glassZ + 0.01),
    mesh(G.box(w, 0.03, d + 0.03, 0.01), blk, 0, y - 0.015, -d / 2 + glassZ + 0.01),
  );
  menu.toppings.forEach((t, i) => {
    const c = i % 6,
      r = Math.floor(i / 6),
      x = -w / 2 + 0.2 + c * ((w - 0.4) / 5),
      z = z0 - r * row,
      k = Math.min(1, (w - 0.4) / 5 / 0.31);
    g.add(mesh(G.box(0.29 * k, 0.06, cup, 0.025), white, x, y + 0.01, z));
    const p = pile(t.id, 0.122 * k);
    p.position.set(x, y + 0.04, z);
    p.scale.set(0.98, 0.95, 1.1 * (cup / 0.32));
    g.add(p);
  });
  g.add(pane(w - 0.04, 0.44, 0.014, 0, y + 0.23, glassZ), pane(w - 0.04, 0.014, 0.36, 0, y + 0.45, glassZ - 0.18));
  for (const x of [-w / 2 + 0.03, 0, w / 2 - 0.03]) g.add(mesh(G.cyl(0.012, 0.012, 0.46, 8), steel, x, y + 0.23, glassZ));
  g.add(mesh(G.box(w, 0.02, 0.03, 0.006), steel, 0, y + 0.46, glassZ));
  return g;
}
// Display dessert rangka hitam. Titik nol = lantai bar di tengahnya.
export function showcase(w, { h0 = 0.62, h1 = 1.62, d = 1.06 } = {}) {
  const g = group();
  g.add(mesh(G.box(w, 0.05, d, 0.01), blk, 0, h1 - 0.025, 0), mesh(G.box(w, 0.06, d, 0.01), blk, 0, h0 + 0.03, 0));
  for (const x of [-w / 2 + 0.015, w / 2 - 0.015])
    for (const z of [-d / 2 + 0.015, d / 2 - 0.015]) g.add(mesh(G.box(0.03, h1 - h0, 0.03, 0.005), blk, x, (h0 + h1) / 2, z));
  const lv = [h0 + 0.09, h0 + 0.36, h0 + 0.68],
    k = d / 1.06;
  for (const y of lv.slice(1)) g.add(mesh(G.box(w - 0.06, 0.016, d - 0.16, 0.004), white, 0, y, 0));
  g.add(mesh(G.box(w - 0.1, 0.012, 0.03, 0.004), glow, 0, h1 - 0.06, d / 2 - 0.11, { cast: false }));
  g.add(pane(w - 0.04, h1 - h0 - 0.12, d - 0.06, 0, (h0 + h1) / 2, 0));
  const n = Math.max(2, Math.round(w / 0.4)),
    put = (id, y, z) => {
      for (let i = 0; i < n; i++) {
        const q = dessert(id);
        q.position.set((i - (n - 1) / 2) * 0.36, y, z * k);
        g.add(q);
      }
    };
  put('cheesecake', lv[2] + 0.01, 0.2);
  put('peanutbites', lv[2] + 0.01, -0.16);
  put('daifuku', lv[1] + 0.01, 0.22);
  put('daifuku', lv[1] + 0.01, -0.14);
  const m = Math.min(3, Math.floor((w - 0.1) / 0.44));
  ['taropillow', 'mungpillow', 'redbeanpillow'].slice(0, m).forEach((id, i) => {
    for (const z of [0.24, -0.04]) {
      const q = dessert(id);
      q.position.set((i - (m - 1) / 2) * 0.46, lv[0] + 0.02, z * k);
      g.add(q);
    }
  });
  return g;
}
// Lampu gantung kecil
export const pendant = (x, y, z, drop = 0.62, r = 0.055) => [
  mesh(G.cyl(r, r, 0.34, 18), blk, x, y, z),
  mesh(G.cyl(r * 0.8, r * 0.8, 0.012, 18), glow, x, y - 0.175, z, { cast: false }),
  mesh(G.cyl(0.004, 0.004, drop, 5), blk, x, y + 0.17 + drop / 2, z, { cast: false }),
];
// Tulisan kecil di counter
export function label(lines, w, col) {
  const t = textTex([].concat(lines), col),
    k = mesh(
      new T.PlaneGeometry(w, (w * t.image.height) / t.image.width),
      new T.MeshStandardMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        roughness: 0.7,
        emissive: '#ffffff',
        emissiveMap: t,
        emissiveIntensity: 0.25,
      }),
      0,
      0,
      0,
      { cast: false },
    );
  return k;
}
