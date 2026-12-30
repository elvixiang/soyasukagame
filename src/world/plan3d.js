// Membangun bentuk 3D langsung dari titik denah [x, y] dalam meter. Dipakai toko yang dindingnya tidak lurus dan tidak siku.
import * as T from 'three';
import { G, mesh } from './kit.js';

export const planTools = (W, [cx, cy]) => {
  // Kotak tegak lurus denah, dari (x1, y1) ke (x2, y2), setinggi h0 sampai h1
  const box = (x1, y1, x2, y2, h0, h1, m, r = 0.02, o) => {
    const [a, b] = W([(x1 + x2) / 2, (y1 + y2) / 2]);
    return mesh(G.box(Math.abs(x2 - x1), h1 - h0, Math.abs(y2 - y1), r), m, a, (h0 + h1) / 2, b, o);
  };
  // Dinding atau balok sepanjang garis dari p ke q
  const seg = (p, q, h0, h1, t, m, r = 0.02, o = {}) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      [a, b] = W([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    return mesh(G.box(l + (o.over ?? 0), h1 - h0, t, r), m, a, (h0 + h1) / 2, b, { ...o, r: [0, Math.atan2(q[1] - p[1], q[0] - p[0]), 0] });
  };
  // Bidang denah yang ditebalkan ke atas
  const slab = (poly, h0, h1, m, bevel = 0, o) => {
    const g = new T.ExtrudeGeometry(new T.Shape(poly.map(([x, y]) => new T.Vector2(x - cx, y - cy))), {
      depth: Math.max(0.001, h1 - h0 - bevel * 2),
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelOffset: -bevel,
      bevelSegments: 1,
      curveSegments: 1,
    });
    g.rotateX(-Math.PI / 2);
    return mesh(g, m, 0, h0 + bevel, 0, o);
  };
  // Garis sejajar: digeser sejauh d ke kanan arah jalannya, sudut belokannya tetap rapat
  const shift = (pts, d) =>
    pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        n1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1,
        n2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1,
        u = [(p[0] - a[0]) / n1 + (b[0] - p[0]) / n2, (p[1] - a[1]) / n1 + (b[1] - p[1]) / n2],
        l = Math.hypot(...u) || 1,
        c = i && i < pts.length - 1 ? ((p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1])) / (n1 * n2) : 1,
        k = Math.min(1.5, 1 / Math.sqrt((1 + c) / 2 || 1)) * d;
      return [p[0] + (u[1] / l) * k, p[1] - (u[0] / l) * k];
    });
  // Pita mengikuti garis, dari jarak d0 sampai d1 di sisi kanannya
  const ribbon = (pts, d0, d1, h0, h1, m, bevel = 0, o) => slab([...shift(pts, d0), ...shift(pts, d1).reverse()], h0, h1, m, bevel, o);
  // Benda dengan arah: sumbu x-nya sejajar arah rot di denah, sumbu z-nya ke sisi kanan arah itu
  const put = (g, [x, y], h = 0, rot = 0) => {
    const [a, b] = W([x, y]);
    g.position.set(a, h, b);
    g.rotation.y = rot;
    return g;
  };
  return { box, seg, slab, shift, ribbon, put };
};

const memo = new Map(),
  once = (k, f) => (memo.has(k) || memo.set(k, f()), memo.get(k));
const rounded = (w, d, r, n = 4) => {
  const s = new T.Shape(),
    x = w / 2 - r,
    y = d / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2, false);
  s.absarc(-x, y, r, Math.PI / 2, Math.PI, false);
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5, false);
  s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2, false);
  s.userData = n;
  return s;
};
// Lempeng mendatar dengan sudut membulat, permukaan atasnya di y = 0
export const plate = (w, d, h, r = 0.05) =>
  once(`plate${w},${d},${h},${r}`, () =>
    new T.ExtrudeGeometry(rounded(w, d, r), { depth: h, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, -h, 0),
  );
// Profil [z, y] yang ditarik sepanjang sumbu x
export const prism = (pts, len) =>
  once('prism' + JSON.stringify(pts) + len, () =>
    new T.ExtrudeGeometry(new T.Shape(pts.map((p) => new T.Vector2(...p))), { depth: len, bevelEnabled: false, curveSegments: 1 })
      .translate(0, 0, -len / 2)
      .rotateY(-Math.PI / 2),
  );
// Bentuk bebas menghadap +z, bisa berlubang
export const cut = (outer, holes, depth, bevel = 0) => {
  const s = new T.Shape(outer.map((p) => new T.Vector2(...p)));
  s.holes = holes.map((h) => new T.Path(h.map((p) => new T.Vector2(...p))));
  return new T.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
};
// Garis tertutup yang mulus melewati titik-titik
export const smooth = (pts, n = 48) =>
  new T.CatmullRomCurve3(
    pts.map(([x, y]) => new T.Vector3(x, y, 0)),
    true,
  )
    .getPoints(n)
    .slice(0, -1)
    .map((p) => [p.x, p.y]);
// Bentuk lonjong sepanjang l yang lebarnya berubah menurut tinggi: profil [jari-jari, tinggi]. Untuk kaki partisi yang melebar di lantai.
export const flare = (l, prof, n = 10) => {
  const P = [],
    I = [],
    ring = (n + 1) * 2;
  for (const [r, y] of prof)
    for (const e of [1, -1])
      for (let i = 0; i <= n; i++) {
        const a = -Math.PI / 2 + (Math.PI * i) / n;
        P.push(e * (l / 2 + Math.cos(a) * r), y, e * Math.sin(a) * r);
      }
  for (let j = 0; j < prof.length - 1; j++)
    for (let i = 0; i < ring; i++) {
      const a = j * ring + i,
        b = j * ring + ((i + 1) % ring);
      I.push(a, a + ring, b, b, a + ring, b + ring);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
};
