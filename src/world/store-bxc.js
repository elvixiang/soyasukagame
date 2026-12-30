// SOYA SUKA BXC, mengikuti denah dan render desainnya. Ukurannya ada di maps/bxc-plan.js, letak station di maps/bxc-layout.js.
// Lantai bar, dinding dapur, dan meja belakang tetap dari buildMap() di bxc-map.js.
import * as T from 'three';
import { buildMap, BXC_MAP as B } from '../maps/bxc.js';
import { CENTER, W, Q, GATE, DOOR } from '../maps/bxc-layout.js';
import * as D from '../maps/bxc-plan.js';
import { G, mat, mesh, group, bake, bush, tree, reseed, canvasTex } from './kit.js';
import { planTools, plate, prism, cut, smooth, flare } from './plan3d.js';
import * as P from './props.js';
import { arcade } from './mall.js';
import { MALL, texOf, tint, world, speck, tiles, grainTex, cloud, travertine } from './finish.js';

const TOP = 1.12, // tinggi meja kerja disamakan dengan MOI supaya pas dengan ukuran karakter
  RIM = 1.2, // panel travertine sedikit lebih tinggi daripada mejanya
  FLOOR = 0.22;
const { box, seg, slab, ribbon, put } = planTools(W, CENTER);

export function buildBxc({ menu, mascot, wordmark, poster }) {
  reseed(23);
  const root = group(),
    sets = { base: group(), low: group(), tall: group(), canopy: group(), across: group() },
    live = { base: group(), low: group(), tall: group(), canopy: group(), across: group() };
  let cur = 'base';
  const add = (...a) => sets[cur].add(...a.flat(3)),
    show = (...a) => live[cur].add(...a.flat());
  const { steel, blk, glow, soil } = P.C,
    band = mat('#b8aea2', { roughness: 0.34, metalness: 0.42 }), // pita baja di counter dan kaki partisi
    pale = mat('#b9b4ab', { roughness: 0.36, metalness: 0.5 }), // permukaan meja kerja
    plinth = mat('#8f877c', { roughness: 0.7 }),
    brass = mat('#cf9f57', { roughness: 0.32, metalness: 0.48 }),
    black = mat('#35322f', { roughness: 0.55, metalness: 0.15 }),
    dark = mat('#453b33', { roughness: 0.7 }),
    taupe = mat('#b19f89', { roughness: 0.95 }),
    cushion = mat('#ddd2c3', { roughness: 0.96 }),
    boucle = mat('#d3c7b6', { roughness: 0.98 }),
    metal = mat('#8d9297', { roughness: 0.5, metalness: 0.35 }),
    seam = mat('#b09c7e', { roughness: 0.9 }),
    cabinet = mat('#cfc9bf', { roughness: 0.55 }),
    mirror = mat('#a9b3b7', { roughness: 0.12, metalness: 0.55 }),
    stone = mat('#ddd3c5', { roughness: 0.85 }),
    glass = mat('#cfe0e4', { transparent: true, opacity: 0.15, roughness: 0.05, depthWrite: false, side: T.DoubleSide }),
    M = {
      terrazzo: world(speck('#cbc5bb', ['#8b8378', '#efe9df', '#6c645a', '#b39f85', '#ddd6ca', '#9e9589'], 2300, 2, 7), 2.3, {
        color: '#eae3d8',
        roughness: 0.42,
      }),
      beige: world(tiles(['#ecdcc2', '#e9d8bb', '#efe0c8', '#e7d5b7'], '#d8c4a2', 2, 4, ['#fff6e4', '#dcc79f']), 2.4, {
        color: '#f6ead6',
        roughness: 0.42,
      }),
      tile: world(tiles(['#f3f2ee', '#ecebe5', '#f7f6f2'], '#d9d6cd', 6, 6, ['#fff', '#e4e1d8']), 2.0, { color: '#e6e0d6', roughness: 0.4 }),
      deck: world(tiles(['#a56f4b', '#986141', '#ae7853', '#905b3c', '#a26a46'], '#5f3d29', 2, 11, ['#be8a63', '#7f4f33']), 1.7, { roughness: 0.68 }),
      plaster: world(cloud('#c8bcac', ['#e2d8ca', '#a99c8b', '#d8cdbd', '#b5a897'], ['#8f8373', '#efe7da']), 3.4, { roughness: 0.95 }),
      panel: world(cloud('#dcc7a3', ['#f1e2c5', '#c3a97f', '#e9d6b3', '#cdb48c'], ['#b0956b', '#f7ecd6']), 2.4, { roughness: 0.9 }),
      trav: world(travertine('#e4d5bd', ['#cdb795', '#f3e8d6', '#bfa782', '#dcc9ab', '#fbf3e5'], '#8d7650'), 2.2, { roughness: 0.55 }),
      oak: world(grainTex('#cda878', '#8f6536'), 1.3, { color: '#f2e2cc', roughness: 0.5 }),
      walnut: MALL().walnut,
      mall: MALL().mall,
    };
  M.stone = M.plaster;
  const on = (line, s, m = 0, h = 0, ...kids) => put(group(0, 0, 0, ...kids.flat()), line.at(s, m), h, line.rot);

  // ---------- LANTAI ----------
  const raw = buildMap(T, { terrace: false, ceiling: false }),
    size = (o) => o.geometry.parameters;
  for (const o of raw.children) {
    if (o.geometry.type !== 'ExtrudeGeometry') o.rotation.y *= -1; // buildMap memutar benda miring ke arah sebaliknya, file aslinya tidak diubah
    o.position.x -= CENTER[0];
    o.position.z += CENTER[1];
  }
  for (const k of ['bar', 'kitchen', 'backRoom']) {
    const o = raw.children.find((q) => q.name === 'floor-' + k),
      f = mesh(o.geometry, M.tile, o.position.x, o.position.y, o.position.z, { cast: false });
    f.rotation.copy(o.rotation);
    add(f);
  }
  const flat = { cast: false };
  add(
    slab(D.INSIDE, -0.02, 0.02, M.terrazzo, 0, flat),
    slab(D.BEIGE, 0, 0.024, M.beige, 0, flat),
    slab(D.BAND, 0, 0.024, M.beige, 0, flat),
    slab(D.DECK, -0.02, 0.02, M.deck, 0, flat),
    // Garis marmer hitam dan jalur batu di batas toko dengan mall
    box(-0.35, -0.13, 14.4, 0, -0.02, 0.022, mat('#24201d', { roughness: 0.22 }), 0.002, flat),
    box(-1.3, -0.62, 15, -0.13, -0.02, 0.006, mat('#cdb48e', { roughness: 0.35 }), 0.002, flat),
  );

  // ---------- DINDING BOOTH: panel krem, garis kuningan, sandaran, cermin ----------
  const WALL = 3;
  {
    const L = D.BOOTH,
      shapes = D.MIRRORS.map((q) => {
        const hole = smooth(q.glass, 40);
        return {
          frame: cut(smooth(q.frame, 72), [hole], 0.03, 0.008),
          glass: new T.ShapeGeometry(new T.Shape(hole.map((p) => new T.Vector2(...p)))),
        };
      });
    add(
      seg(L.at(-0.55, -0.09), L.at(L.len + 0.2, -0.09), 0, WALL, 0.18, M.panel),
      seg(L.at(-0.55, -0.09), L.at(L.len + 0.2, -0.09), WALL, WALL + 0.035, 0.2, dark, 0.008),
      seg(L.at(0.02, 0.012), L.at(L.len, 0.012), WALL - 0.05, WALL - 0.015, 0.02, glow, 0.004, flat),
      // Sandaran punggung sepanjang dinding dan plint
      seg(L.at(0, 0.035), L.at(L.len, 0.035), 0.62, 0.84, 0.07, taupe, 0.02),
      seg(L.at(0, 0.012), L.at(L.len, 0.012), 0, 0.1, 0.024, plinth, 0.004),
    );
    for (const s of D.DECOR.bays) add(seg(L.at(s - 0.011, 0.008), L.at(s + 0.011, 0.008), 0.84, WALL - 0.02, 0.018, brass, 0.004));
    D.DECOR.mirrors.forEach((s, i) => {
      const { frame, glass } = shapes[i ? 1 : 0],
        g = on(L, s, 0.012, 1.71, mesh(frame, M.oak), mesh(glass, mirror, 0, 0, 0.008, flat));
      if (i === 2) g.scale.x = -1;
      add(g);
    });
  }
  // Kolom di kedua ujung dinding booth
  for (const c of D.COLUMNS)
    add(
      put(
        group(
          0,
          0,
          0,
          mesh(G.box(c.w, WALL + 0.02, c.d, 0.015), taupe, 0, (WALL + 0.02) / 2, 0),
          mesh(G.box(c.w + 0.02, 0.1, c.d + 0.02, 0.006), plinth, 0, 0.05, 0),
        ),
        [c.x, c.y],
        0,
        c.rot,
      ),
    );

  // ---------- DINDING MASCOT: papan mascot, tagline, garis lampu, kotak S O Y A S U K A ----------
  {
    const L = D.SIGN,
      [n0, n1] = D.DECOR.niches;
    add(
      seg(L.at(-0.1, -0.09), L.at(L.len + 0.14, -0.09), 0, WALL, 0.18, M.plaster),
      seg(L.at(-0.1, -0.09), L.at(L.len + 0.14, -0.09), WALL, WALL + 0.035, 0.2, dark, 0.008),
      seg(L.at(0.2, 0.012), L.at(n0, 0.012), 0, 0.1, 0.024, plinth, 0.004),
      seg(L.at(n0, 0.05), L.at(n1, 0.05), 0, WALL, 0.1, M.panel, 0.006),
      seg(L.at(D.DECOR.led - 0.012, 0.03), L.at(D.DECOR.led + 0.012, 0.03), 0.05, WALL - 0.02, 0.05, glow, 0.004, flat),
      ...[0.78, 1.48, 2.18].map((h) => seg(L.at(n0, 0.101), L.at(n1, 0.101), h, h + 0.008, 0.004, seam, 0.001, flat)),
    );
    // Mascot, tagline, dan kotak huruf digambar di satu bidang supaya cukup satu kali gambar
    const w = 6.3,
      h = 1.26,
      s0 = 1.0,
      art = canvasTex(
        2048,
        410,
        (g, X, Y) => {
          const k = X / w,
            at = (s, y) => [(s - s0) * k, Y - (y - 0.98) * k],
            [mx, my] = at(D.DECOR.mascot, 1.68),
            mw = 0.78 * k,
            mh = (mw * mascot.height) / mascot.width;
          g.drawImage(mascot, mx - mw / 2, my - mh / 2, mw, mh);
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillStyle = '#8a5a24';
          g.font = `600 ${Math.round(0.115 * k)}px Figtree, sans-serif`;
          g.fillText('a refined soy experience made to slow you down', mx, at(0, 1.1)[1]);
          ['SOYA', 'SUKA'].forEach((t, r) =>
            [...t].forEach((c, i) => {
              const [x, y] = at((n0 + n1) / 2 + (i - 1.5) * 0.38, 1.68 - r * 0.38),
                q = 0.25 * k,
                f = g.createLinearGradient(x - q / 2, 0, x + q / 2, 0);
              f.addColorStop(0, '#5d5a58');
              f.addColorStop(0.5, '#6d4a22');
              f.addColorStop(1, '#a8752f');
              g.fillStyle = '#d9a354';
              g.fillRect(x - q / 2 - 3, y - q / 2 - 3, q + 6, q + 6);
              g.fillStyle = f;
              g.fillRect(x - q / 2, y - q / 2, q, q);
              g.fillStyle = '#ffd99a';
              g.font = `500 ${Math.round(0.2 * k)}px Figtree, sans-serif`;
              g.fillText(c, x, y + 4);
            }),
          );
        },
        { full: true },
      ),
      m = new T.MeshStandardMaterial({
        map: art,
        transparent: true,
        depthWrite: false,
        roughness: 0.6,
        emissive: '#ffffff',
        emissiveMap: art,
        emissiveIntensity: 0.42,
      });
    show(on(L, s0 + w / 2, 0.112, 0.98 + h / 2, mesh(new T.PlaneGeometry(w, h), m, 0, 0, 0, flat)));
  }

  // ---------- KACA DAN PINTU KE TERAS ----------
  const doors = [],
    leaf = (parts, at, rot, angle, line, staff, [x, y]) => {
      const g = put(bake(group(0, 0, 0, ...parts)), at, 0, rot),
        [cx, cz] = W([x, y]);
      show(g);
      // side = di sisi mana sebuah titik berada: true berarti di dalam
      doors.push({
        x: cx,
        z: cz,
        staff,
        side: (px, pz) => (px - cx) * line.n[0] - (pz - cz) * line.n[1] > 0,
        set: (k) => (g.rotation.y = rot + angle * k),
      });
    };
  {
    const L = D.GLASS,
      { from, to } = D.DOOR,
      H = 2.52,
      pane = (p, q, h0 = 0.09, h1 = H) => {
        const k = seg(p, q, h0, h1, 0.02, glass, 0.001, { cast: false, recv: false });
        k.renderOrder = 4;
        show(k);
      },
      post = (x, y, w = 0.11, h = WALL) => add(put(mesh(G.box(w, h, w, 0.01), black, 0, 0, 0), [x, y], h / 2, L.rot));
    // Bagian padat di sebelah pintu: sisi dalamnya gelap, sisi luarnya plester
    add(
      seg(L.at(-0.08, 0.02), L.at(from - 0.03, 0.02), 0, WALL, 0.05, dark, 0.006),
      seg(L.at(-0.08, -0.06), L.at(from - 0.03, -0.06), 0, WALL, 0.11, M.plaster, 0.006),
      seg(L.at(-0.08), L.at(from), WALL, WALL + 0.035, 0.2, dark, 0.008),
    );
    for (const p of D.POSTS) post(p.x, p.y, p.w);
    // Kusen, balok atas, dan ambang pintu
    post(...L.at(from - 0.02), 0.07, H + 0.14);
    add(
      seg(L.at(from - 0.05), L.at(to + 0.06), H + 0.02, H + 0.14, 0.12, black, 0.01),
      seg(L.at(from - 0.05, -0.09), L.at(to + 0.06, -0.09), H + 0.2, H + 0.31, 0.05, M.oak, 0.01),
      seg(L.at(from, 0), L.at(to, 0), 0.018, 0.03, 0.16, brass, 0.003, flat),
      // Keset di depan pintu, sisi dalam
      put(mesh(plate(1.1, 0.6, 0.014, 0.04), mat('#8d8073', { roughness: 1 }), 0, 0, 0, flat), L.at((from + to) / 2, 0.42), 0.036, L.rot),
    );
    // Dua daun pintu kaca tanpa bingkai, dengan pegangan baja panjang
    const w = (to - from) / 2 - 0.012,
      door = (k) => {
        const g = mesh(G.box(w, H - 0.05, 0.016, 0.002), glass, (k * w) / 2, (H - 0.05) / 2 + 0.03, 0, { cast: false, recv: false }),
          bar = (z) => [
            mesh(G.cyl(0.017, 0.017, 1.55, 12), band, k * (w - 0.07), 1.22, z),
            ...[0.62, 1.82].map((y) => mesh(G.cyl(0.011, 0.011, Math.abs(z), 8), band, k * (w - 0.07), y, z / 2, { r: [Math.PI / 2, 0, 0] })),
          ];
        g.renderOrder = 4;
        return [
          g,
          ...bar(0.055),
          ...bar(-0.055),
          ...[0.055, H - 0.045].map((y) => mesh(G.box(w - 0.004, 0.05, 0.03, 0.004), black, (k * w) / 2, y, 0)),
          mesh(G.box(0.016, H - 0.05, 0.024, 0.003), black, k * 0.01, (H - 0.05) / 2 + 0.03, 0),
          mesh(G.box(0.01, H - 0.05, 0.02, 0.002), band, k * (w - 0.004), (H - 0.05) / 2 + 0.03, 0),
        ];
      };
    leaf(door(1), DOOR.a, L.rot, 1.45, L, false, DOOR.at);
    leaf(door(-1), DOOR.b, L.rot, -1.45, L, false, DOOR.at);
    // Kaca di kanan pintu, dengan balok hitam dan bilah kayu di atasnya
    const C = D.CURVE,
      run = [DOOR.b, L.at(4.72), L.b],
      frame = (pts, h0, h1) => ribbon(pts, -0.05, 0.05, h0, h1, black, 0.008);
    for (let i = 1; i < run.length; i++) pane(run[i - 1], run[i]);
    for (const p of [L.at(4.72), L.b]) post(...p, 0.1);
    const edge = [L.at(to + 0.1), L.b];
    add(frame(edge, 2.3, 2.42), frame(edge, 0, 0.09), frame(edge, WALL - 0.06, WALL + 0.02));
    for (const h of [2.5, 2.66, 2.82]) add(ribbon([L.at(to + 0.05), L.b], -0.12, -0.075, h, h + 0.09, M.oak, 0.008));
    // Kaca yang melengkung ke dinding timur ada di sisi kamera, jadi dipotong rendah seperti dinding dapur
    const bend = (h) => {
      C.slice(1).forEach((p, i) => pane(C[i], p, i > 1 ? 0.42 : 0.09, h));
      add(frame(C, h - 0.03, h + 0.03), frame(C.slice(0, 4), 0, 0.09), ribbon(C.slice(3), -0.07, 0.07, 0, 0.42, M.plaster, 0.01));
      for (const p of [C[3], C[5], C[6]]) post(...p, 0.09, h);
    };
    cur = 'low';
    bend(1.1);
    cur = 'tall';
    bend(2.9);
    cur = 'base';
  }

  // ---------- COUNTER TRAVERTINE ----------
  const face = (pts, foot = 0.13) => {
    const base = Math.max(foot, 0.024),
      out = [
        ribbon(pts, 0, D.PANEL, base, 0.75, M.trav),
        ribbon(pts, 0.012, D.PANEL, 0.75, 0.93, dark),
        ribbon(pts, 0, D.PANEL, 0.93, RIM, M.trav, 0.006),
        ribbon(pts, -0.035, 0.03, 0.748, 0.812, band, 0.016),
        ribbon(pts, -0.035, 0.03, 0.866, 0.93, band, 0.016),
        ribbon(pts, -0.014, 0.03, 0.817, 0.861, glow, 0, flat),
      ];
    if (foot > 0.05) out.push(ribbon(pts, 0.07, D.PANEL, 0.02, foot, plinth), ribbon(pts, 0.05, 0.075, foot - 0.03, foot - 0.008, glow, 0, flat));
    return out;
  };
  const line = (x, y, h0, h1, rot, off = -0.0015) =>
    put(group(0, 0, 0, mesh(G.box(0.007, h1 - h0, 0.004, 0.001), seam, 0, (h0 + h1) / 2, off, flat)), [x, y], 0, rot);
  add(face(D.OUTER.right), face(D.OUTER.main), face(D.OUTER.end));
  // Sisi dalam panel yang tidak tertutup meja
  add(
    ribbon(D.OUTER.right, D.PANEL, D.PANEL + 0.02, FLOOR, RIM - 0.01, cabinet),
    ribbon(D.OUTER.end, D.PANEL, D.PANEL + 0.02, FLOOR, RIM - 0.01, cabinet),
  );
  // Cahaya lampu bawah yang jatuh ke lantai, makin jauh makin pudar
  for (const pts of [[D.OUTER.right[0], ...D.OUTER.main.slice(1)], D.OUTER.end])
    [
      ['#f3e1bf', 0.05],
      ['#efdfc2', 0.11],
    ].forEach(([c, d], i) => add(ribbon(pts, -d, 0.1, 0.0252 - i * 0.0004, 0.0256 - i * 0.0004, mat(c, { roughness: 0.5 }), 0, flat)));
  add(
    ribbon(D.OUTER.display, 0, D.PANEL, 0.13, 0.75, M.trav),
    ribbon(D.OUTER.display, 0.07, D.PANEL, 0.02, 0.13, plinth),
    ribbon(D.OUTER.display, 0.05, 0.075, 0.1, 0.122, glow, 0, flat),
  );
  for (const s of [0.08, 1.31, 2.55, 3.78])
    for (const h of [
      [0.13, 0.75],
      [0.93, RIM],
    ])
      add(line(...D.SLANT.at(s), ...h, D.SLANT.rot));
  for (const x of [6.14, 8.94, 9.7])
    for (const h of [
      [0.13, 0.75],
      [0.93, RIM],
    ])
      add(line(x, 0.56, ...h, Math.PI));
  // Tulisan di counter
  const word = (t, w, at, rot, face) => {
    const k = P.label([t], w, '#3a2d22');
    k.position.set(0, 1.06, face ? -0.008 : 0.008);
    k.rotation.y = face;
    show(put(group(0, 0, 0, k), at, 0, rot));
  };
  word('CASHIER', 0.83, [D.FRONT.cashier, 0.56], 0, 0);
  word('PICK ME UP!', 0.76, D.SLANT.at(D.PICKUP_TEXT), D.SLANT.rot, Math.PI);

  // Pintu ayun kru: panel terakhir counter miring, menyambung sampai lantai, engselnya di sisi dapur
  {
    const w = D.PARTS.gate[1] - D.PARTS.gate[0] - 0.024,
      b = (h0, h1, z0, z1, m, r = 0.004) => mesh(G.box(w, h1 - h0, z1 - z0, r), m, -w / 2 - 0.012, (h0 + h1) / 2, (z0 + z1) / 2);
    leaf(
      [
        b(0.03, 0.75, 0, 0.06, M.trav),
        b(0.93, RIM, 0, 0.06, M.trav),
        b(0.75, 0.93, 0.012, 0.06, dark),
        b(0.05, RIM - 0.01, 0.06, 0.085, M.oak),
        b(0.748, 0.812, -0.035, 0.03, band, 0.016),
        b(0.866, 0.93, -0.035, 0.03, band, 0.016),
        b(0.817, 0.861, -0.014, 0.03, glow),
        mesh(G.cyl(0.013, 0.013, 0.26, 10), band, -w + 0.08, 0.98, 0.12),
        ...[0.88, 1.08].map((y) => mesh(G.cyl(0.009, 0.009, 0.04, 8), band, -w + 0.08, y, 0.1, { r: [Math.PI / 2, 0, 0] })),
        mesh(G.box(0.02, RIM - 0.04, 0.09, 0.004), black, -0.004, RIM / 2, 0.045),
      ],
      D.SLANT.at(D.PARTS.gate[1]),
      D.SLANT.rot,
      -1.5,
      D.SLANT,
      true,
      GATE.at,
    );
    // Anak tangga di balik pintu kru, karena lantai bar 20 cm lebih tinggi
    const [a, c] = D.PARTS.gate;
    add(slab([D.SLANT.at(a, 0.13), D.SLANT.at(c, 0.13), D.SLANT.at(c, 0.4), D.SLANT.at(a, 0.4)], 0, 0.125, M.beige, 0.006));
  }

  // ---------- MEJA KERJA DI BALIK PANEL ----------
  add(
    slab(D.CORNER, FLOOR, TOP - 0.04, cabinet),
    slab(D.CORNER, TOP - 0.04, TOP, pale, 0.006),
    // Lemari pendingin di bawah meja syrup dan base
    seg(D.SLANT.at(3.05, 0.47), D.SLANT.at(5.02, 0.47), FLOOR, TOP - 0.04, 0.68, cabinet, 0.008),
    seg(D.SLANT.at(3.05, 0.47), D.SLANT.at(5.02, 0.47), TOP - 0.04, TOP, 0.7, pale, 0.008),
    ...[0, 1, 2].map((i) => seg(D.SLANT.at(3.08 + i * 0.65, 0.835), D.SLANT.at(3.69 + i * 0.65, 0.835), FLOOR + 0.1, TOP - 0.07, 0.05, black, 0.01)),
    ...[0, 1, 2].map((i) => seg(D.SLANT.at(3.2 + i * 0.65, 0.872), D.SLANT.at(3.56 + i * 0.65, 0.872), 0.93, 0.95, 0.022, steel, 0.004)),
  );
  const out = D.SLANT.rot + Math.PI; // alat di counter miring: sisi pelanggannya ke luar
  add(
    put(P.toppingBar(menu, 1.53, { d: 0.95, z0: 0.16, row: 0.37, cup: 0.33, glassZ: 0.42, floor: FLOOR, y: 1.1 }), D.SLANT.at(2.165, 0.56), 0, out),
    put(P.syrups(menu, 0.17, 2), D.SLANT.at(3.24, 0.44), TOP, out),
    put(P.bases(0.26), D.SLANT.at(3.755, 0.46), TOP, out),
    put(P.trayStack(5), D.SLANT.at(0.72, 0.47), TOP, out),
    // Kasir: layar digeser sedikit ke samping supaya wajah pelanggan tetap kelihatan dari dalam bar
    put(P.pos(), [6.66, 1.02], TOP, 0.35),
    put(group(0, 0, 0, P.cardReader()), [7.02, 0.96], TOP, 0),
    put(group(0, 0, 0, P.printer()), [6.2, 1.1], TOP, 0.5),
    put(P.showcase(D.DISPLAY.w, { d: D.DISPLAY.d, h0: 0.74, h1: 1.68 }), [D.DISPLAY.x, D.DISPLAY.y], 0, 0),
    box(7.7, 0.69, 8.89, 1.34, FLOOR, 0.74, cabinet, 0.01),
  );

  // ---------- MEJA BELAKANG ----------
  for (const o of raw.children.filter((k) => size(k)?.height === 0.9)) {
    const p = size(o);
    add(
      mesh(G.box(p.width, TOP - 0.05 - FLOOR, p.depth - 0.04, 0.015), cabinet, o.position.x, (TOP - 0.05 + FLOOR) / 2, o.position.z),
      mesh(G.box(p.width, 0.05, p.depth, 0.012), pale, o.position.x, TOP - 0.025, o.position.z),
      mesh(G.box(p.width - 0.02, 0.1, p.depth - 0.1, 0.006), blk, o.position.x, FLOOR + 0.05, o.position.z),
    );
  }
  const cupboards = (x1, x2, y, dir, n) => {
    for (let i = 0; i < n; i++) {
      const s = (x2 - x1) / n,
        [a, b] = W([x1 + (i + 0.5) * s, y]);
      add(mesh(G.box(s - 0.03, 0.62, 0.02, 0.006), M.oak, a, 0.68, b), mesh(G.box(0.18, 0.014, 0.02, 0.004), brass, a, 0.92, b + dir * 0.016));
    }
  };
  cupboards(9.75, 13.98, 3.63, -1, 6);
  cupboards(11.26, 13.98, 4.71, 1, 4);
  const back = (q, g, dx = 0) => {
    const [cx, cy] = q.counter,
      [sx, sy] = q.staff;
    add(put(g, [cx + dx, cy], TOP, Math.atan2(sx - cx, -(sy - cy))));
  };
  back(Q.jug, P.jugs(4, 0.34));
  back(Q.fructose, P.fructose());
  back(Q.espresso, P.espresso());
  back(Q.shaker, P.shakers());
  back(Q.ice, P.iceBin());
  back(Q.ice, P.drinksOut(0.17), 0.52);
  back(Q.sealer, P.sealer());
  back(Q.cup, P.cups(3, 8, 0.2));
  back(Q.cup, P.iceShaver(), 0.68);
  back(Q.powder, P.powders(0.26, 0));
  back(Q.mixer, P.handMixer());
  add(put(P.cooker(), [10.1, 1.05], TOP, -Math.PI / 2), put(P.sink(), [13.68, 5.08], TOP, 0));

  // ---------- PARTISI ----------
  for (const L of D.PARTITIONS) {
    const c = L.at(L.len / 2),
      pill = (r, h0, h1, m, o) => put(mesh(plate(L.len + r * 2, r * 2, h1 - h0, r - 0.001), m, 0, 0, 0, o), c, h1, L.rot),
      shoe = [
        [0.285, 0],
        [0.283, 0.018],
        [0.245, 0.032],
        [0.185, 0.055],
        [0.135, 0.092],
        [0.105, 0.14],
        [0.092, 0.2],
        [0.088, 0.24],
      ].map(([r, y]) => [r, y + 0.024]);
    add(
      put(mesh(flare(L.len, shoe, 12), band), c, 0, L.rot),
      pill(0.08, 0.24, 1.08, M.plaster),
      pill(0.045, 1.08, 1.086, mat('#e0b878', { emissive: '#ffcb86', emissiveIntensity: 0.4 }), flat),
    );
  }

  // ---------- BANGKU PANJANG ----------
  const plaster = (d) => [
    [-d / 2, 0],
    [d / 2 + 0.03, 0],
    [d / 2 - 0.05, 0.33],
    [-d / 2, 0.33],
  ];
  for (const b of D.BENCHES) {
    const n = [Math.sin(b.rot), -Math.cos(b.rot)],
      f = Math.sign(n[0] * b.dir[0] + n[1] * b.dir[1]), // +1 kalau orangnya menghadap sumbu z bangku
      g = group();
    if (b.style === 'oak') {
      g.add(
        mesh(G.box(b.w, 0.3, b.d - 0.06, 0.015), M.oak, 0, 0.17, 0),
        mesh(G.box(b.w, 0.045, b.d, 0.012), M.oak, 0, 0.345, 0),
        ...[-1, 0, 1].map((i) => mesh(G.box(b.w / 3 - 0.012, 0.09, b.d - 0.02, 0.035), cushion, (i * b.w) / 3, 0.41, 0.005)),
      );
    } else {
      const k = b.seats.length;
      g.add(mesh(prism(plaster(b.d), b.w - 0.04), b.style === 'stone' ? stone : M.plaster, 0, 0.022, 0));
      if (b.style === 'stone') g.add(mesh(plate(b.w, b.d, 0.07, 0.03), stone, 0, 0.42, 0));
      else {
        g.add(mesh(G.box(b.w - 0.03, 0.05, b.d - 0.07, 0.008), plinth, 0, 0.045, 0.02), mesh(plate(b.w, b.d, 0.045, 0.03), M.oak, 0, 0.395, 0));
        for (let i = 0; i < k; i++) g.add(mesh(G.box(b.w / k - 0.014, 0.085, b.d - 0.03, 0.035), cushion, ((i - (k - 1) / 2) * b.w) / k, 0.435, 0));
      }
    }
    const h = put(group(0, 0, 0, g), [b.x, b.y], 0, b.rot);
    if (f < 0) g.rotation.y = Math.PI;
    add(h);
  }
  // Sandaran tinggi dari kayu di area sofa: tebal di bawah, tipis di atas
  for (const [x, w, k] of [
    [11.39, 0.2, 1],
    [13.03, 0.2, 0],
    [14.65, 0.2, -1],
  ]) {
    const a = k ? 0.05 * k : 0;
    add(
      put(
        mesh(
          prism(
            [
              [-w / 2 - 0.05, 0],
              [w / 2 + 0.05, 0],
              [0.045 - a, 1.12],
              [-0.045 - a, 1.12],
            ],
            1.36,
          ),
          M.oak,
          0,
          0.02,
          0,
        ),
        [x, 9.165],
        0,
        Math.PI / 2,
      ),
    );
  }

  // ---------- MEJA ----------
  for (const t of D.TABLES) {
    const g = group(),
      two = Math.max(t.w, t.d) > 1,
      along = t.w > t.d;
    if (t.zone === 'sofa') {
      g.add(mesh(plate(t.w, t.d, 0.035, 0.05), M.oak, 0, 0.75, 0), mesh(plate(t.w - 0.012, t.d - 0.012, 0.018, 0.05), brass, 0, 0.715, 0));
      for (const z of [-0.44, 0.44]) {
        g.add(mesh(G.box(0.3, 0.012, 0.2, 0.004), brass, 0, 0.03, z));
        for (const x of [-0.08, 0.08])
          g.add(mesh(G.cyl(0.014, 0.014, 0.67, 10), brass, x, 0.365, z - 0.05), mesh(G.cyl(0.014, 0.014, 0.67, 10), brass, x, 0.365, z + 0.05));
      }
    } else {
      const deck = t.zone === 'terrace',
        top = deck ? metal : M.oak;
      for (const k of two ? [-0.5, 0.5] : [0]) {
        const x = along ? k * (t.w / 2 + 0.002) : 0,
          z = along ? 0 : k * (t.d / 2 + 0.002);
        g.add(
          mesh(plate(two && along ? t.w / 2 - 0.004 : t.w, two && !along ? t.d / 2 - 0.004 : t.d, 0.045, 0.045), top, x, 0.75, z),
          mesh(G.box(0.25, 0.55, 0.25, 0.02), top, x, 0.43, z),
          mesh(G.box(0.27, 0.14, 0.27, 0.02), deck ? metal : band, x, 0.09, z),
        );
      }
    }
    add(put(g, [t.x, t.y], 0, t.rot));
  }
  // ---------- BANGKU KUBUS DAN BANGKU TERAS ----------
  for (const s of D.STOOLS) {
    const g = group();
    if (s.kind === 'cube') g.add(mesh(G.box(0.42, 0.38, 0.42, 0.055), boucle, 0, 0.27, 0), mesh(G.box(0.36, 0.07, 0.36, 0.01), M.oak, 0, 0.055, 0));
    else {
      g.add(mesh(G.cyl(0.18, 0.18, 0.03, 28), metal, 0, 0.45, 0), mesh(G.tor(0.13, 0.008), band, 0, 0.33, 0, { r: [Math.PI / 2, 0, 0] }));
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        g.add(
          mesh(G.cyl(0.01, 0.01, 0.44, 7), band, Math.cos(a) * 0.145, 0.22, Math.sin(a) * 0.145, { r: [Math.sin(a) * 0.13, 0, -Math.cos(a) * 0.13] }),
        );
      }
    }
    add(put(g, [s.x, s.y], 0, s.rot));
  }

  // ---------- LAMPU GANTUNG DI ATAS MEJA BOOTH ----------
  const wood = mat('#c99a62', { roughness: 0.6 });
  for (const id of D.DECOR.lamps) {
    const t = D.TABLES.find((q) => q.id === id),
      [a, b] = W([t.x, t.y]);
    add(
      mesh(G.cyl(0.036, 0.036, 0.26, 16), wood, a, 2.12, b),
      mesh(G.cyl(0.028, 0.028, 0.012, 16), glow, a, 1.987, b, flat),
      mesh(G.cyl(0.004, 0.004, 0.85, 5), blk, a, 2.67, b, flat),
    );
  }

  // ---------- POT TANAMAN DALAM ----------
  const greens = ['#7d8f5c', '#94a470', '#69794a', '#a9b586'];
  {
    const [a, b] = W([D.BRASS.x, D.BRASS.y]);
    add(slab(D.PLANTER, 0, 0.48, M.plaster, 0.012), slab(D.PLANTER, 0.46, 0.5, mat('#6b7447', { roughness: 1 }), 0.03, flat));
    add(mesh(G.box(D.BRASS.w, WALL, D.BRASS.w, 0.01), brass, a, WALL / 2, b, { r: [0, D.BRASS.rot, 0] }));
    for (const [x, y, s] of [
      [11.72, 11.45, 0.13],
      [12.45, 11.38, 0.14],
      [12.95, 11.33, 0.12],
      [11.74, 12.1, 0.12],
    ])
      add(bush(W([x, y])[0], 0.5, W([x, y])[1], s, 40, greens));
    for (const [x, y, h] of [
      [11.78, 11.5, 1.05],
      [12.5, 11.45, 1.25],
    ])
      add(tree(W([x, y])[0], 0.5, W([x, y])[1], h, { n: 46, stems: 6, spread: 1.25, tones: greens }));
  }

  // ---------- TERAS ----------
  {
    const R = D.RAIL;
    add(slab(D.WEDGE, 0, 0.44, M.plaster, 0.012), slab(D.WEDGE, 0.42, 0.46, soil, 0.03, flat));
    for (const [x, y, h] of [
      [8.92, 15.5, 1.6],
      [9.2, 16.2, 2.0],
      [9.6, 17.2, 1.8],
    ]) {
      const [a, b] = W([x, y]);
      add(tree(a, 0.44, b, h, { n: 52, stems: 6, spread: 0.95, tones: greens }), bush(a + 0.1, 0.46, b, 0.17, 44, greens));
    }
    // Pagar: tiang hitam, kaca, pegangan, bibir lebar di atas, dan tiga bilah kayu di luar
    add(
      ribbon(R, -0.19, 0.19, 1.0, 1.06, pale, 0.012),
      ribbon(R, 0.2, 0.235, 0.8, 0.835, band),
      ...[0.03, 0.17, 0.31].map((h) => ribbon(R, -0.24, -0.2, h, h + 0.1, M.oak, 0.006)),
      ribbon(R, -0.2, 0.19, -0.1, 0.018, pale),
    );
    const len = [0];
    for (let i = 1; i < R.length; i++) len.push(len[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
    for (let s = 0.35; s < len.at(-1); s += 1.24) {
      const i = len.findIndex((q) => q > s),
        t = (s - len[i - 1]) / (len[i] - len[i - 1]),
        p = [R[i - 1][0] + (R[i][0] - R[i - 1][0]) * t, R[i - 1][1] + (R[i][1] - R[i - 1][1]) * t];
      add(put(mesh(G.box(0.06, 1, 0.12, 0.008), black), p, 0.5, Math.atan2(R[i][1] - R[i - 1][1], R[i][0] - R[i - 1][0])));
    }
    const pane = ribbon(R, -0.02, 0, 0.08, 0.98, glass, 0, { cast: false, recv: false });
    pane.renderOrder = 4;
    show(pane);
  }

  // ---------- MALL ----------
  const next = mat('#d3c4ac', { roughness: 0.95 });
  add(
    mesh(new T.PlaneGeometry(90, 40).rotateX(-Math.PI / 2), M.mall, 0, -0.03, 27, flat),
    // Bidang polos di bawah unit tetangga dan di luar teras, tidak digambar isinya
    mesh(new T.PlaneGeometry(160, 100).rotateX(-Math.PI / 2), next, 0, -0.045, -43, flat),
  );
  // Pertokoan di seberang disembunyikan di kamera greeter, karena kameranya berdiri di koridor itu
  cur = 'across';
  add(
    arcade(M, {
      zf: 13.4,
      shops: [
        [-13, 6.6, '#8a6a4c', 0.5],
        [-6.2, 6.4, '#6f7a5c', 0.7],
        [0.6, 6.6, '#a8795a', 0.6],
        [7.4, 6.4, '#5f5348', 0.7],
        [14.2, 6.6, '#907f66', 0.5],
      ],
      cols: [
        [-9.6, 12.6],
        [4, 12.6],
        [17.6, 12.6],
      ],
      benches: [],
      pots: [],
    }),
  );

  // ---------- DAPUR DAN RUANG BELAKANG ----------
  // Dinding di sisi kamera dipotong rendah supaya bar kelihatan. Di kamera greeter tingginya penuh.
  const [k0, k1] = D.KITCHEN_DOOR,
    closed = (h) => {
      const w = B.walls;
      for (const i of [2, 3, 6, 7, 8]) add(seg(w[i].slice(0, 2), w[i].slice(2), 0, h, 0.15, M.plaster));
      // Dinding dapur yang menghadap bar, dengan pintu kayu
      add(
        seg([11.14, 5.53], [11.14, k0], 0, h, 0.15, M.plaster),
        seg([11.14, k1], [11.14, 8.34], 0, h, 0.15, M.plaster),
        seg([11.14, k0], [11.14, k1], FLOOR, Math.min(h, 2.15), 0.05, M.oak, 0.008),
      );
    };
  cur = 'low';
  closed(1.1);
  add(box(10.49, 0.02, 14.33, 0.56, 0, 1.1, M.plaster, 0.02));
  const rack = (x1, y1, x2, y2) => {
    for (const h of [0.45, 0.78, 1.06]) add(box(x1, y1, x2, y2, h, h + 0.025, steel, 0.005));
    for (const x of [x1 + 0.03, x2 - 0.03])
      for (const y of [y1 + 0.03, y2 - 0.03]) add(box(x - 0.014, y - 0.014, x + 0.014, y + 0.014, FLOOR, 1.09, steel, 0.003));
    for (let i = 0; i < 9; i++) {
      const [a, b] = W([x1 + 0.2 + ((i * 0.37) % 1) * (x2 - x1 - 0.4), y1 + 0.17 + ((i * 0.61) % 1) * (y2 - y1 - 0.34)]);
      add(
        mesh(
          G.box(0.2, 0.17, 0.18, 0.015),
          mat(['#cdb08a', '#e8ddc8', '#a9835a'][i % 3], { roughness: 0.9 }),
          a,
          [0.475, 0.805, 1.085][i % 3] + 0.085,
          b,
        ),
      );
    }
  };
  rack(11.32, 7.72, 13.2, 8.18);
  rack(13.9, 6.0, 14.45, 7.6);
  rack(10.66, 0.72, 12.4, 1.12);
  add(box(11.9, 6.2, 13.3, 6.95, 0.98, 1.02, steel, 0.01));
  for (const x of [11.97, 13.23]) for (const y of [6.27, 6.88]) add(box(x - 0.018, y - 0.018, x + 0.018, y + 0.018, FLOOR, 0.98, steel, 0.003));

  // ---------- TAMPAK DEPAN (kamera greeter) ----------
  cur = 'tall';
  closed(WALL);
  {
    const F = D.FRONT,
      win = F.window,
      x0 = F.open[1],
      cx = (x0 + F.right) / 2,
      r = 0.24,
      wx = win.x - cx,
      hole = [
        [wx - win.w / 2 + r, win.y0 + r, 180, 270],
        [wx + win.w / 2 - r, win.y0 + r, 270, 360],
        [wx + win.w / 2 - r, win.y1 - r, 0, 90],
        [wx - win.w / 2 + r, win.y1 - r, 90, 180],
      ].flatMap(([x, y, a, b]) => D.arc([x, y], r, a, b, 6)),
      w = F.right - x0,
      wall = [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, 2.98],
        [-w / 2, 2.98],
      ],
      z = 0.5;
    add(put(mesh(cut(wall, [hole.slice().reverse()], z), M.plaster), [cx, z], 0, 0));
    // Isi jendela: ubin, pintu kayu berjendela mascot, rak, dan lampu bulat
    add(
      box(10.6, 2.68, 14.0, 2.72, FLOOR, WALL, M.tile, 0.004),
      box(12.46, 2.62, 13.28, 2.68, FLOOR, 2.3, M.oak, 0.01),
      box(12.42, 2.6, 13.32, 2.64, 2.3, 2.36, M.oak, 0.006),
      ...[1.42, 1.86].map((h) => box(13.45, 1.2, 14.1, 2.5, h, h + 0.04, M.oak, 0.006)),
      mesh(G.sph(0.44, 28, 20), mat('#fff0d2', { emissive: '#ffe6bd', emissiveIntensity: 1.1 }), W([12.55, 0])[0], 2.86, W([0, 1.25])[1], flat),
    );
    const peep = mesh(
      new T.ShapeGeometry(
        new T.Shape(
          smooth(
            [
              [-0.16, -0.13],
              [0.15, -0.13],
              [0.19, -0.06],
              [0.13, 0],
              [0.1, 0.13],
              [-0.02, 0.16],
              [-0.13, 0.1],
              [-0.14, -0.04],
            ],
            28,
          ).map((p) => new T.Vector2(...p)),
        ),
      ),
      mirror,
      0,
      0,
      0,
      flat,
    );
    add(put(peep, [12.87, 2.61], 1.62, 0));
    const pane = box(win.x - win.w / 2, 0.06, win.x + win.w / 2, 0.08, win.y0, win.y1, glass, 0.001, { cast: false, recv: false });
    pane.renderOrder = 4;
    show(pane);
    // Poster produk di samping jendela
    add(box(F.poster - 0.4, -0.035, F.poster + 0.4, 0.01, 1.34, 2.73, blk, 0.006));
    if (poster) {
      const t = texOf(poster);
      show(
        put(
          mesh(
            new T.PlaneGeometry(0.74, 1.33),
            new T.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35 }),
            0,
            0,
            0,
            flat,
          ),
          [F.poster, -0.041],
          2.035,
          0,
        ),
      );
    }
  }
  cur = 'canopy';
  {
    // Dinding mall di kiri dan kanan toko: panel terang polos seperti di render
    const clad = mat('#e3ddd2', { roughness: 0.55 }),
      gap = mat('#b9b1a4', { roughness: 0.9 });
    for (const [x0, x1] of [
      [-34, -1.34],
      [15.12, 34],
    ]) {
      add(box(x0, 0.05, x1, 0.45, 0, 4.4, clad, 0.01), box(x0, 0.02, x1, 0.06, 0, 0.14, plinth, 0.004));
      for (const h of [1.5, 3.0]) add(box(x0, 0.044, x1, 0.052, h, h + 0.012, gap, 0.001, flat));
      for (let x = x0 < 0 ? x1 - 2.4 : x0 + 2.4; x > x0 && x < x1; x += x0 < 0 ? -2.4 : 2.4)
        add(box(x, 0.044, x + 0.012, 0.052, 0.14, 4.4, gap, 0.001, flat));
    }
    // Bingkai plester abu-abu krem, tulisan SOYA SUKA, dan kanopi kayu di atas bar
    const F = D.FRONT,
      L = D.SLANT;
    add(
      box(-1.32, -0.14, 15.1, 0.5, 2.96, 3.86, M.plaster, 0.06),
      box(-1.32, -0.12, -0.34, 0.5, 0, 3, M.plaster, 0.05),
      box(F.right, -0.12, 15.1, 0.5, 0, 3, M.plaster, 0.05),
      slab(D.INSIDE, WALL + 0.04, WALL + 0.08, M.plaster, 0, { cast: false, recv: false }),
    );
    const roof = [
        [10.49, 0.52],
        [6.3, 0.5],
        ...D.arc([6.3, 1.62], 1.12, -90, -222.4, 14),
        L.at(5.9, -0.14),
        [9.9, 7.4],
        [11.14, 7.4],
        [11.14, 5.5],
        [14.3, 5.5],
        [14.3, 2.9],
        [10.49, 2.9],
      ],
      g = new T.ExtrudeGeometry(new T.Shape(roof.map(([x, y]) => new T.Vector2(x - CENTER[0], y - CENTER[1]))), {
        depth: 0.16,
        bevelEnabled: true,
        bevelSize: 0.14,
        bevelOffset: -0.14,
        bevelThickness: 0.14,
        bevelSegments: 5,
        curveSegments: 1,
      }).rotateX(-Math.PI / 2);
    add(
      mesh(g, M.oak, 0, 2.56, 0, flat),
      ribbon(
        [[10.2, 0.95], [6.5, 0.95], ...D.arc([6.4, 1.72], 0.77, -90, -222.4, 10), L.at(5.6, 0.32)],
        0,
        0.05,
        2.408,
        2.418,
        mat('#ffdf8a', { emissive: '#ffcf5e', emissiveIntensity: 2 }),
        0,
        flat,
      ),
      slab(
        [
          [10.1, 1.5],
          [7.1, 1.5],
          [6.75, 1.95],
          [9.75, 5.2],
          [10.1, 5.2],
        ],
        2.404,
        2.416,
        mat('#fff3dd', { emissive: '#ffedcf', emissiveIntensity: 1.3 }),
        0,
        flat,
      ),
      // Lampu cincin marmer di atas area makan
      mesh(G.tor(1.5, 0.15), mat('#fff1da', { emissive: '#ffeccb', emissiveIntensity: 1.25 }), ...((p) => [p[0], 2.72, p[1]])(W([9.6, 10.1])), {
        ...flat,
        r: [Math.PI / 2, 0, 0],
      }),
    );
    const w = F.sign[1] - F.sign[0],
      x = W([(F.sign[0] + F.sign[1]) / 2, 0])[0],
      z = W([0, -0.155])[1],
      h = (w * wordmark.height) / wordmark.width,
      ink = tint(wordmark, '#b97a2a'),
      halo = canvasTex(
        1000,
        200,
        (q) => {
          q.shadowColor = 'rgba(255,190,96,1)';
          q.shadowBlur = 26;
          q.shadowOffsetX = 2000;
          for (let i = 0; i < 2; i++) q.drawImage(ink.image, 50 - 2000, 50, 900, 100);
        },
        { full: true },
      );
    show(
      mesh(
        new T.PlaneGeometry(w / 0.9, h * 2),
        new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false }),
        x,
        3.43,
        z - 0.004,
        flat,
      ),
      mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshStandardMaterial({ map: ink, transparent: true, roughness: 0.6, emissive: '#ffffff', emissiveMap: ink, emissiveIntensity: 0.6 }),
        x,
        3.43,
        z + 0.012,
        flat,
      ),
    );
  }
  cur = 'base';

  for (const k in sets) {
    root.add(bake(sets[k], { still: true }), live[k]);
    sets[k] = [root.children.at(-2), live[k]];
  }
  const views = { bar: ['base', 'low', 'across'], front: ['base', 'low', 'across'], greet: ['base', 'tall', 'canopy'] };
  return {
    root,
    doors,
    setMode(m) {
      for (const k in sets) for (const g of sets[k]) g.visible = views[m].includes(k);
    },
  };
}
