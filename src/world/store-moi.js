// SOYA SUKA MOI sesuai 260427_SOYA_SUKA_MOI_R.3.pdf (denah hal. 5, potongan hal. 6, render hal. 9 sampai 16).
// Dibagi 4 kelompok: base selalu tampil, tall = dinding tinggi (kamera depan), low = dinding dipotong (kamera dari dalam bar), canopy = plafon dan fascia (kamera mall).
import * as T from 'three';
import { G, mat, mesh, group, bake, bush as bushOf, tree as treeOf } from './kit.js';
import * as P from './props.js';
import { arcade } from './mall.js';
import { MALL, texOf, tint, world, speck, tiles, grainTex, textTex, boardTex, haloTex } from './finish.js';
import { X, Z, U, S, PLAN, circleAt } from '../maps/moi.js';

let sd = 5;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
  V2 = (a, b) => new T.Vector2(a, b);

export function buildMoi({ menu, mascot, wordmark }) {
  const root = group(),
    sets = { base: group(), tall: group(), low: group(), canopy: group() },
    live = { base: group(), tall: group(), low: group(), canopy: group() };
  let cur = 'base';
  const add = (...a) => sets[cur].add(...a);
  const M = {
    sandH: world(tiles(['#ecd5b0', '#e4c79c', '#f0ddbd', '#dfc093', '#e9d0a9'], '#a98d68', 4, 12, ['#c99a62', '#fff3dc', '#d9b183']), 1.7),
    sandV: world(tiles(['#ecd5b0', '#e2c497', '#f0ddbd', '#dcbb8c', '#e9d0a9'], '#a98d68', 12, 4, ['#c99a62', '#fff3dc', '#d9b183']), 1.9),
    terra: world(
      tiles(['#b8783f', '#a5835f', '#c4823f', '#97806a', '#ad7440', '#a88b6c'], '#4a3f36', 14, 4, ['#d58b3f', '#8d8377', '#c97a34']),
      2.0,
      { roughness: 0.6 },
    ),
    white: world(tiles(['#f4f1ea', '#efece4', '#f7f5ef'], '#d9d3c8', 6, 6, ['#fff', '#e6e0d4']), 2.0, { roughness: 0.4 }),
    dark: world(speck('#6d5e52', ['#57493f', '#857465', '#9b8a79', '#4b3f36', '#b8a795']), 3.2, { roughness: 0.42 }),
    tan: world(speck('#c39e79', ['#a98463', '#d9ba98', '#96714f', '#e6cdb0']), 2.6, { roughness: 0.55 }),
    plaster: world(speck('#dcc2a2', ['#cfb08c', '#e6d1b5', '#c5a47e'], 5200, 1, 3), 2.2, { roughness: 0.95 }),
    wall: world(speck('#efe0ca', ['#e3d0b5', '#f7ecdb', '#dcc6a8'], 5200, 1, 3), 2.4, { roughness: 0.95 }),
    canopy: world(grainTex('#6d5328', '#40300f'), 2.4, { roughness: 0.55 }),
    blackWood: world(grainTex('#322f2d', '#171514'), 1.2, { roughness: 0.55 }),
    ...MALL(),
  };
  const { steel, blk, brass, glow, soil } = P.C,
    must = mat('#8f5f1a', { roughness: 0.92 }),
    cush = mat('#e9e0c0', { roughness: 0.95 }),
    door = mat('#9a7420', { roughness: 0.5 }),
    smoke = mat('#4b3f36', { transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: T.DoubleSide });
  // Kotak dan pita dinding langsung dari piksel denah
  const box = (a, b, c, d, h0, h1, m, r = 0.02, o) => {
    const k = mesh(G.box((b - a) * U, h1 - h0, (d - c) * U, r), m, X((a + b) / 2), (h0 + h1) / 2, Z((c + d) / 2), o);
    add(k);
    return k;
  };
  const cyl = (px, py, r0, r1, h0, h1, m, o) => {
    const k = mesh(G.cyl(r1, r0, h1 - h0, 30), m, X(px), (h0 + h1) / 2, Z(py), o);
    add(k);
    return k;
  };
  const arc = (cx, cy, r, d0, d1, n = 14) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = ((d0 + ((d1 - d0) * i) / n) * Math.PI) / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
  const extrude = (pts, h0, h1, m, o = {}) => {
    const s = new T.Shape(pts.map(([x, y]) => V2(X(x), -Z(y)))),
      bv = o.bevel ?? 0.02,
      g = new T.ExtrudeGeometry(s, {
        depth: Math.max(0.001, h1 - h0 - bv * 2),
        bevelEnabled: bv > 0,
        bevelSize: bv,
        bevelThickness: bv,
        bevelSegments: bv > 0.06 ? 4 : 1,
        curveSegments: 1,
      });
    g.rotateX(-Math.PI / 2);
    const k = mesh(g, m, 0, h0 + bv, 0, o);
    add(k);
    return k;
  };
  const ribbon = (pts, w, h0, h1, m, o) => {
    const L = [],
      R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      L.push([p[0] - (dy / l) * (w / 2), p[1] + (dx / l) * (w / 2)]);
      R.push([p[0] + (dy / l) * (w / 2), p[1] - (dx / l) * (w / 2)]);
    });
    return extrude([...L, ...R.reverse()], h0, h1, m, o);
  };
  const decal = (img, w, x, y, z, ry = 0, e = 0.35, c = '#ffffff') => {
    const im = img.image,
      m = mesh(
        new T.PlaneGeometry(w, (w * im.height) / im.width),
        new T.MeshStandardMaterial({
          map: img,
          transparent: true,
          roughness: 0.7,
          color: c,
          emissive: '#ffffff',
          emissiveMap: img,
          emissiveIntensity: e,
        }),
        x,
        y,
        z,
        { cast: false, r: [0, ry, 0] },
      );
    live[cur].add(m);
    return m;
  };
  const text = (lines, w, x, y, z, ry, col, font) => decal(textTex([].concat(lines), col, font), w, x, y, z, ry, 0.5);
  const mt = texOf(mascot);

  // ---------- LANTAI ----------
  {
    const k = mesh(new T.PlaneGeometry(90, 90), M.mall, 0, -0.03, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
    add(k);
  }
  box(610, 1790, 449, 1240, -0.12, 0, M.tan, 0.01, { cast: false });
  extrude([[655, 939], [1784, 939], [1784, 1229], [740, 1229], ...arc(740, 1144, 85, 90, 180), [655, 1144]], -0.05, 0.012, M.dark, {
    bevel: 0,
    cast: false,
  });
  box(652, 1512, 449, 731, 0, 0.2, M.white, 0.01, { cast: false });
  box(766, 1503, 731, 845, 0, 0.2, M.dark, 0.015);
  box(738, 768, 742, 845, 0, 0.1, M.dark, 0.015);
  box(1512, 1784, 449, 722, 0, 0.2, M.white, 0.01, { cast: false });
  {
    const s = new T.Shape([V2(Z(845), 0), V2(Z(845), 0.2), V2(Z(938), 0.012), V2(Z(938), 0)]),
      g = new T.ExtrudeGeometry(s, { depth: 112 * U, bevelEnabled: false });
    g.rotateY(-Math.PI / 2);
    g.translate(X(1502), 0, 0);
    add(mesh(g, M.dark, 0, 0, 0, { cast: false }));
  }
  for (const [r0, r1, m, y] of [
    [0, 85, M.dark, 0.016],
    [85, 131, M.tan, 0.018],
    [131, 190, M.dark, 0.016],
  ]) {
    const g = new T.RingGeometry(r0 * U, r1 * U, 72);
    g.rotateX(-Math.PI / 2);
    add(mesh(g, m, X(PLAN.circle.x), y, Z(PLAN.circle.y), { cast: false }));
  }

  // ---------- MALL ----------
  add(
    ...arcade(M, {
      shops: [
        [-13, 6.6, '#8a6a4c', 0.5],
        [-6.2, 6.4, '#6f7a5c', 0.7],
        [0.6, 6.6, '#a8795a', 0.6],
        [7.4, 6.4, '#5f5348', 0.7],
        [14.2, 6.6, '#907f66', 0.5],
      ],
      cols: [
        [-9.6, 11.9],
        [4, 11.9],
        [17.6, 11.9],
      ],
      benches: [
        [-3.6, 10.9],
        [9.4, 10.9],
      ],
      pots: [
        [-5.6, 10.9],
        [-1.6, 10.9],
        [7.4, 10.9],
        [11.4, 10.9],
        [-10.4, 9.9],
      ],
    }),
  );

  // ---------- OPEN BAR ----------
  const bt = 1.12,
    bz = Z(487);
  box(840, 1502, 449, 524, 0.2, bt - 0.05, M.blackWood);
  box(840, 1502, 449, 527, bt - 0.05, bt, steel, 0.015);
  for (let i = 0; i < 7; i++) {
    const a = 846 + i * 94;
    box(a, a + 88, 523, 527, 0.32, bt - 0.12, i % 3 === 2 ? steel : M.walnut, 0.01);
    add(mesh(G.cap(0.012, 0.24, 8), brass, X(a + 44), bt - 0.22, Z(529), { r: [0, 0, Math.PI / 2] }));
  }
  extrude([[652, 449], [713, 449], [713, 661], [831, 661], [831, 722], [722, 722], ...arc(722, 652, 70, 90, 180, 10), [652, 652]], 0.2, 1.1, steel);
  const eq = (px, g, z = 0) => {
    g.position.set(X(px), bt, bz + z);
    add(g);
  };
  eq(S.sink, P.sink());
  eq(924, P.jugs(5), Z(459) - bz);
  eq(S.ice, P.iceBin());
  eq(S.sugar, P.fructose());
  eq(S.cooker, P.cooker());
  eq(S.shaved, P.iceShaver());
  eq(S.snow, P.snow());
  // Alat dari SOP yang tidak digambar di denah: hand mixer, kotak powder, shaker, mesin kopi. Posisinya sementara. Lima tabung hitam di denah dipakai sebagai jug soymilk.
  eq(1041, P.handMixer());
  eq(1097, P.powders());
  eq(1300, P.shakers());
  eq(1341.5, P.drinksOut());
  eq(1474, P.espresso());
  eq(S.sealer, P.sealer());
  eq(1433, P.cups());

  // ---------- COUNTER DEPAN ----------
  const ct = 1.12,
    cz = Z(688),
    fz = Z(730);
  for (const [a, b] of [
    [840, 1030],
    [1295, 1448],
  ]) {
    box(a, b, 646, 730, 0.2, ct - 0.1, M.sandH, 0.03);
    box(a - 1, b + 1, 645, 733, ct - 0.14, ct, M.sandH, 0.05);
    box(a + 1, b - 1, 730, 736, ct - 0.4, ct - 0.17, M.walnut, 0.01);
    box(a + 2, b - 2, 731, 732, ct - 0.16, ct - 0.15, glow, 0.004, { cast: false });
  }
  box(1030, 1295, 652, 730, 0.2, 0.62, M.sandH, 0.03);
  text('cashier', 0.82, X(880), ct - 0.285, fz + 0.095, 0, '#cbb294');
  text('pick me up!', 1.15, X(1392), ct - 0.285, fz + 0.095, 0, '#cbb294');
  const on = (px, g, y = ct, z = cz) => {
    g.position.add(new T.Vector3(X(px), y, z));
    add(g);
  };
  on(934, P.pos());
  on(966, P.cardReader());
  on(862, P.printer());
  on(1237, P.showcase(112 * U), 0);
  on(1105, P.toppingBar(menu, 142 * U), 0, Z(688));
  on(1006, P.syrups(menu), ct, Z(658));
  on(1430, P.trayStack(), ct, Z(676));
  box(1452, 1500, 727, 731, 0.24, 1.12, M.walnut, 0.01); // pintu kecil kru

  // ---------- JALUR ANTRE, BOOTH ----------
  {
    const y = 1.2,
      s = new T.Shape([
        V2(Z(845), 0),
        V2(Z(845), y - 0.13),
        V2(Z(848), y - 0.05),
        V2(Z(854), y),
        V2(Z(871), y),
        V2(Z(877), y - 0.05),
        V2(Z(880), y - 0.13),
        V2(Z(880), 0),
      ]),
      g = new T.ExtrudeGeometry(s, { depth: 735 * U, bevelEnabled: false });
    g.rotateY(-Math.PI / 2);
    g.translate(X(1390), 0, 0);
    add(mesh(g, M.sandH));
  }
  for (const q of [909, 1069, 1229, 1389]) add(...P.pendant(X(q), 2.2, Z(834)));
  for (const b of PLAN.booths) {
    box(b - 26, b + 26, 881, 937, 0.69, 0.76, M.sandH, 0.02);
    box(b - 26, b - 17, 881, 937, 0, 0.7, M.sandH, 0.015);
    box(b + 17, b + 26, 881, 937, 0, 0.7, M.sandH, 0.015);
    for (const s of [-1, 1]) {
      const x = X(b + s * 69);
      add(
        mesh(G.box(0.6, 0.07, 0.68, 0.02), M.blackWood, x, 0.42, Z(910)),
        mesh(G.box(0.58, 0.09, 0.66, 0.04), must, x, 0.49, Z(910)),
        mesh(G.cyl(0.028, 0.028, 0.4, 12), brass, x, 0.2, Z(910)),
        mesh(G.cyl(0.02, 0.02, 0.55, 10), brass, X(b + s * 46), 0.2, Z(910), { r: [0, 0, Math.PI / 2] }),
      );
    }
  }

  // ---------- MEJA PANJANG ----------
  {
    const [a, b, c, d] = PLAN.table;
    box(a, b, c, 1068, 0.7, 0.77, M.walnut, 0.015);
    box(a, b, 1101, d, 0.7, 0.77, M.walnut, 0.015);
    box(a, a + 46, 1068, 1101, 0.7, 0.77, M.walnut, 0.01);
    box(b - 46, b, 1068, 1101, 0.7, 0.77, M.walnut, 0.01);
    box(a + 44, b - 44, 1067, 1102, 0.0, 1.06, M.walnut, 0.02);
    add(mesh(G.box(330 * U, 0.02, 29 * U, 0.004), soil, X((a + b) / 2), 1.055, Z(1084.5), { cast: false }));
    for (const x of [894, 1256]) for (const y of [1049, 1120]) box(x - 7, x + 7, y - 7, y + 7, 0, 0.7, M.walnut, 0.01);
  }
  const stool = (px, py) =>
    add(
      mesh(G.box(0.5, 0.36, 0.5, 0.03), M.blackWood, X(px), 0.23, Z(py)),
      mesh(G.box(0.52, 0.1, 0.52, 0.045), cush, X(px), 0.445, Z(py)),
      mesh(G.box(0.4, 0.05, 0.4, 0.005), brass, X(px), 0.025, Z(py)),
    );
  for (const x of PLAN.stoolsX) {
    stool(x, 1004);
    stool(x, 1165);
  }
  stool(845, 1084);
  stool(1306, 1084);
  for (const [py, s] of [
    [1030, -1],
    [1138, 1],
  ]) {
    const x = X(685),
      z = Z(py),
      c = mat('#c39a6c', { roughness: 0.7 });
    add(mesh(G.cyl(0.27, 0.25, 0.06, 30), c, x, 0.46, z));
    const bk = mesh(
      new T.CylinderGeometry(0.31, 0.29, 0.36, 26, 1, true, s < 0 ? Math.PI - 0.95 : -0.95, 1.9),
      mat('#c39a6c', { roughness: 0.7, side: T.DoubleSide }),
      x,
      0.72,
      z,
    );
    add(bk);
    for (const a of [0.8, 2.35, 3.95, 5.5]) add(mesh(G.cyl(0.016, 0.013, 0.45, 8), blk, x + Math.cos(a) * 0.2, 0.225, z + Math.sin(a) * 0.2));
  }
  const gtable = (x, z, r = 0.31) =>
    add(
      mesh(G.cyl(r, r, 0.035, 40), brass, x, 0.735, z),
      mesh(G.cyl(r - 0.045, r - 0.045, 0.006, 40), mat('#a98a55', { roughness: 0.4 }), x, 0.755, z, { cast: false }),
      mesh(G.cyl(0.05, 0.05, 0.6, 18), brass, x, 0.43, z),
      mesh(G.cyl(0.13, 0.13, 0.22, 26), brass, x, 0.11, z),
    );
  gtable(X(685), Z(1084), 0.3);

  // ---------- AREA BUNDAR ----------
  const cx = PLAN.circle.x,
    cy = PLAN.circle.y;
  for (const a of PLAN.tableAngles) {
    const [x, z] = circleAt(a, 155);
    gtable(x, z);
  }
  const ring = (r0, r1, d0, d1, h0, h1, m, o) => extrude([...arc(cx, cy, r1, d0, d1, 44), ...arc(cx, cy, r0, d1, d0, 44)], h0, h1, m, o);
  ring(192, 226, -87, 124, 0, 0.4, M.terra, { bevel: 0.005 });
  ring(182, 226, -87, 124, 0.4, 0.49, M.blackWood);
  extrude([[1512, 734], [1782, 734], [1782, 1229], [1393, 1229], [1393, 1169], ...arc(cx, cy, 227, 124, -87, 50)], 0, 0.98, M.terra, {
    bevel: 0.004,
  });
  extrude([[1512, 734], [1782, 734], [1782, 1229], [1393, 1229], [1393, 1169], ...arc(cx, cy, 226, 124, -87, 50)], 0.98, 1.04, M.plaster);
  ring(246, 262, -70, 70, 1.04, 1.05, soil, { bevel: 0, cast: false });
  {
    const p = [
      [1507, 731],
      [1507, 936],
    ];
    ribbon(p, 10, 0, 1.12, M.terra, { bevel: 0.004 });
    ribbon(p, 13, 1.12, 1.17, M.plaster);
    cyl(1507, 937, 0.09, 0.09, 0, 1.16, M.plaster);
  }
  box(1784, 1800, 449, 1240, 0, 2.95, M.terra, 0.01);
  box(1783, 1784, 736, 1228, 1.05, 1.07, glow, 0.003, { cast: false });
  decal(mt, 1.55, X(1784) - 0.05, 1.98, Z(985), -Math.PI / 2, 0.55);
  const bush = (...o) => add(...bushOf(...o)),
    tree = (...o) => add(...treeOf(...o));
  for (let i = 0; i < 12; i++) bush(X(922 + i * 28), 1.06, Z(1084), 0.17 + rnd() * 0.05, 40);
  for (const [p, h] of [
    [945, 1.0],
    [1062, 0.75],
    [1190, 1.1],
  ])
    tree(X(p), 1.06, Z(1084), h);
  for (const [a, b, s] of [
    [1635, 754, 0.24],
    [1676, 752, 0.24],
    [1752, 790, 0.32],
    [1757, 850, 0.32],
    [1760, 912, 0.3],
    [1766, 1037, 0.26],
    [1766, 1087, 0.24],
    [1757, 1132, 0.28],
    [1672, 1204, 0.28],
    [1716, 1184, 0.34],
  ])
    bush(X(a), 1.03, Z(b), s, 66);
  tree(X(1712), 1.03, Z(772), 1.35);
  tree(X(1746), 1.03, Z(1190), 1.4);

  // ---------- PAGAR DEPAN MELENGKUNG ----------
  const railL = [[641, 850], ...arc(741, 1135, 100, 180, 90, 18), [1118, 1235]],
    railR = [
      [1229, 1235],
      [1783, 1235],
    ];
  for (const r of [railL, railR]) {
    ribbon(r, 12, 0.3, 1.1, M.plaster, { bevel: 0.03 });
  }
  ribbon([[633, 850], ...arc(741, 1135, 108, 180, 90, 18), [1112, 1243]], 14, 0.9, 0.94, brass, { bevel: 0.01 });
  ribbon(
    [
      [1236, 1243],
      [1783, 1243],
    ],
    14,
    0.9,
    0.94,
    brass,
    { bevel: 0.01 },
  );
  for (const [a, b] of [
    [641, 880],
    [641, 1000],
    [641, 1110],
    [672, 1206],
    [760, 1235],
    [880, 1235],
    [1000, 1235],
    [1110, 1235],
    [1236, 1235],
    [1360, 1235],
  ])
    cyl(a, b, 0.022, 0.022, 0, 0.32, brass);

  // ---------- RUANG SAMPING KASIR (dinding melengkung) ----------
  const bay = (y0) => [[636, y0], ...arc(714, 657, 78, 180, 90, 14), [838, 735]];
  ribbon(bay(449), 26, 0, 1.13, M.sandV, { bevel: 0.012 });
  ribbon([[618, 449], ...arc(718, 657, 100, 180, 90, 16), [742, 757]], 14, 0, 0.12, M.sandV, { bevel: 0.05 });
  text('order this way', 1.05, X(655) - 0.36, 0.9, Z(716) + 0.32, -Math.PI / 4, '#5b4535', '600 110px Figtree, sans-serif');
  cur = 'tall';
  ribbon(
    [
      [636, 449],
      [636, 562],
    ],
    26,
    1.13,
    2.95,
    M.sandV,
    { bevel: 0.01 },
  );
  ribbon(bay(562), 26, 2.55, 2.95, M.sandV, { bevel: 0.01 });
  ribbon(
    [
      [826, 735],
      [840, 735],
    ],
    26,
    1.13,
    2.95,
    M.sandV,
    { bevel: 0.01 },
  );
  {
    const k = ribbon(bay(562), 3, 1.13, 2.55, smoke, { bevel: 0, cast: false });
    sets.tall.remove(k);
    k.renderOrder = 4;
    live.tall.add(k);
  }
  box(833, 839, 449, 730, 2.5, 2.56, M.walnut, 0.01);
  for (let i = 0; i < 3; i++)
    add(
      mesh(
        G.box(0.02, 1.35, 1.12, 0.006),
        mat('#f1e9da', { roughness: 1, emissive: '#e9dcc4', emissiveIntensity: 0.45 }),
        X(836),
        1.84,
        Z(498 + i * 84),
      ),
    );
  // Dinding belakang, papan menu, dapur tertutup
  box(610, 1800, 436, 449, 0, 2.95, M.wall, 0.01);
  for (let i = 0; i < 8; i++) box(858 + i * 92, 860 + i * 92, 449, 450.5, 1.2, 2.95, brass, 0.003);
  const board = (px, rows) => {
    const t = boardTex(rows);
    box(px - 27, px + 27, 449, 452, 1.42, 2.72, blk, 0.01);
    add(
      mesh(
        new T.PlaneGeometry(0.71, 1.23),
        mat('#ffffff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.4 }),
        X(px),
        2.07,
        Z(452) + 0.012,
        { cast: false },
      ),
    );
  };
  const li = (a) => a.map((x) => [x.label, x.price]);
  board(1056, [
    ['Bowls', [...li(menu.sets), ...li(menu.bases)]],
    ['Desserts', li(menu.desserts)],
  ]);
  board(1142, [
    ['Drinks', li(menu.drinks)],
    ['Syrups', li(menu.syrups)],
  ]);
  box(1503, 1512, 449, 731, 0.2, 2.95, M.wall, 0.01);
  box(1512, 1784, 722, 732, 1.0, 2.95, M.terra, 0.008);
  box(1500, 1503, 545, 616, 0.2, 2.35, door, 0.02);
  for (const y of [1.2, 1.62, 2.02])
    add(mesh(G.cyl(0.12, 0.12, 0.05, 26), mat('#d8d2c4', { roughness: 0.2 }), X(1500), y, Z(580), { r: [0, 0, Math.PI / 2] }));
  cur = 'low';
  ribbon(
    [
      [1507, 449],
      [1507, 545],
    ],
    9,
    0.2,
    1.15,
    M.wall,
    { bevel: 0.01 },
  );
  ribbon(
    [
      [1507, 616],
      [1507, 731],
    ],
    9,
    0.2,
    1.15,
    M.wall,
    { bevel: 0.01 },
  );
  box(1512, 1784, 722, 732, 0.2, 1.12, M.terra, 0.008);
  box(610, 1800, 442, 449, 0, 0.5, M.wall, 0.01);
  for (const [a, b, c, d] of [
    [1520, 1640, 452, 492],
    [1735, 1782, 460, 640],
  ]) {
    for (const y of [0.45, 0.8, 1.1]) box(a, b, c, d, y, y + 0.025, steel, 0.005);
    for (const x of [a + 2, b - 2]) for (const y of [c + 2, d - 2]) cyl(x, y, 0.014, 0.014, 0.2, 1.13, steel);
    for (let i = 0; i < 14; i++) {
      const x = a + 10 + rnd() * (b - a - 20),
        y = c + 8 + rnd() * (d - c - 16),
        l = [0.475, 0.825, 1.125][i % 3];
      add(mesh(G.box(0.2, 0.17, 0.18, 0.015), mat(['#cdb08a', '#e8ddc8', '#a9835a'][i % 3], { roughness: 0.9 }), X(x), l + 0.085, Z(y)));
    }
  }
  box(1560, 1690, 570, 640, 1.0, 1.04, steel, 0.01);
  for (const x of [1566, 1684]) for (const y of [576, 634]) cyl(x, y, 0.018, 0.018, 0.2, 1.0, steel);

  // ---------- SISI MALL: PAPAN SILUET, FASCIA, PLAFON ----------
  cur = 'tall';
  {
    const w = 1.32,
      h = (w * mascot.height) / mascot.width,
      z = Z(507),
      x = X(622) - 0.03,
      hc = haloTex(),
      halo = new T.Mesh(new T.PlaneGeometry(w * 1.5, h * 1.5), new T.MeshBasicMaterial({ map: hc, transparent: true, depthWrite: false }));
    halo.position.set(x + 0.01, 1.45, z);
    halo.rotation.y = -Math.PI / 2;
    live.tall.add(halo);
    const m = decal(tint(mascot, '#2b2420'), w, x - 0.02, 1.45, z, -Math.PI / 2, 0);
    m.material.alphaTest = 0.4;
    text(['a refined soy experience,', 'made to slow you down'], 0.62, x - 0.035, 1.47, z, -Math.PI / 2, '#c9a27a', '600 92px Figtree, sans-serif');
  }
  cur = 'canopy';
  const rr = (a, b, c, d, r) => [[b, c], [b, d], [a + r, d], ...arc(a + r, d - r, r, 90, 180, 16), [a, c]];
  extrude(rr(596, 1800, 449, 1272, 150), 3.72, 4.7, M.plaster, { bevel: 0.16 });
  extrude(rr(622, 1560, 452, 868, 110), 2.96, 3.7, M.canopy, { bevel: 0.07 });
  extrude(
    [[1300, 975], [1300, 1180], ...arc(1240, 1120, 60, 0, 1), [900, 1180], ...arc(900, 1077, 103, 90, 270, 18), [1300, 974]],
    3.05,
    3.7,
    M.canopy,
    { bevel: 0.07 },
  );
  extrude([[1790, 700], [1790, 1240], ...arc(1560, 1100, 130, 90, 180, 12), [1430, 700]], 2.98, 3.7, M.canopy, { bevel: 0.07 });
  ribbon([[622, 460], ...arc(732, 758, 114, 180, 90, 14), [1500, 872]], 4, 3.66, 3.7, glow, { bevel: 0, cast: false });
  decal(mt, 0.95, X(596) - 0.2, 4.24, Z(868), -Math.PI / 2, 0.5);
  decal(tint(wordmark, '#c9822f'), 3.0, X(596) - 0.2, 4.2, Z(1024), -Math.PI / 2, 0.55);

  for (const k in sets) {
    root.add(bake(sets[k], { still: true }), live[k]);
    sets[k] = [root.children.at(-2), live[k]];
  }
  const show = { bar: ['base', 'low'], front: ['base', 'tall'], greet: ['base', 'tall', 'canopy'] };
  return {
    root,
    setMode(m) {
      for (const k in sets) for (const g of sets[k]) g.visible = show[m].includes(k);
    },
  };
}
