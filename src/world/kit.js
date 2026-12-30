// Alat dasar dunia 3D: bahan, tekstur prosedural, bentuk halus, dan penggabung benda.
// Kunci performanya: semua benda berwarna polos memakai SATU bahan, warnanya disimpan di titik-titik bentuknya. Ratusan benda jadi satu kali gambar.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
// HP dan tablet memakai tekstur setengah ukuran
export const SMALL = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
const TEX = SMALL ? 0.5 : 1;

// ---------- bahan ----------
const cache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o, (key, v) => (v && v.isTexture ? v.uuid : v));
  if (!cache.has(k)) cache.set(k, new T.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o }));
  return cache.get(k);
}
export function canvasTex(w, h, draw, { repeat, srgb = true, aniso = 8, full = false } = {}) {
  const c = document.createElement('canvas'),
    k = full ? 1 : TEX;
  c.width = w * k;
  c.height = h * k;
  const g = c.getContext('2d');
  g.scale(k, k);
  draw(g, w, h);
  const t = new T.CanvasTexture(c);
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = SMALL ? 2 : aniso;
  if (repeat) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

// ---------- bentuk ----------
// Kotak dengan tepi serong. Arah cahayanya dihaluskan di tepi, jadi terlihat membulat walau hanya 44 segitiga.
function chamfer(w, h, d, r) {
  const x = w / 2,
    y = h / 2,
    z = d / 2,
    P = [],
    N = [],
    UV = [],
    I = [],
    id = (sx, sy, sz, a) => ((sx > 0 ? 1 : 0) + (sy > 0 ? 2 : 0) + (sz > 0 ? 4 : 0)) * 3 + a;
  for (const sz of [-1, 1])
    for (const sy of [-1, 1])
      for (const sx of [-1, 1])
        for (let a = 0; a < 3; a++) {
          const p = [sx * (x - (a === 0 ? 0 : r)), sy * (y - (a === 1 ? 0 : r)), sz * (z - (a === 2 ? 0 : r))];
          P.push(...p);
          N.push(a === 0 ? sx : 0, a === 1 ? sy : 0, a === 2 ? sz : 0);
          UV.push(a === 0 ? p[2] / d + 0.5 : p[0] / w + 0.5, a === 1 ? p[2] / d + 0.5 : p[1] / h + 0.5);
        }
  const tri = (a, b, c, n) => {
      // Pastikan sisi luar selalu menghadap keluar
      const q = (i) => new T.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]),
        A = q(a),
        f = q(b).sub(A).cross(q(c).sub(A));
      f.dot(n) > 0 ? I.push(a, b, c) : I.push(a, c, b);
    },
    quad = (a, b, c, e, n) => (tri(a, b, c, n), tri(a, c, e, n));
  const S = [-1, 1];
  for (const s of S) {
    quad(id(s, -1, -1, 0), id(s, 1, -1, 0), id(s, 1, 1, 0), id(s, -1, 1, 0), new T.Vector3(s, 0, 0));
    quad(id(-1, s, -1, 1), id(1, s, -1, 1), id(1, s, 1, 1), id(-1, s, 1, 1), new T.Vector3(0, s, 0));
    quad(id(-1, -1, s, 2), id(1, -1, s, 2), id(1, 1, s, 2), id(-1, 1, s, 2), new T.Vector3(0, 0, s));
    for (const q of S) {
      quad(id(s, q, -1, 0), id(s, q, 1, 0), id(s, q, 1, 1), id(s, q, -1, 1), new T.Vector3(s, q, 0));
      quad(id(s, -1, q, 0), id(s, 1, q, 0), id(s, 1, q, 2), id(s, -1, q, 2), new T.Vector3(s, 0, q));
      quad(id(-1, s, q, 1), id(1, s, q, 1), id(1, s, q, 2), id(-1, s, q, 2), new T.Vector3(0, s, q));
      for (const e of S) tri(id(s, q, e, 0), id(s, q, e, 1), id(s, q, e, 2), new T.Vector3(s, q, e));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
  g.setIndex(I);
  return g;
}
const geoCache = new Map();
const memo = (k, f) => {
  if (!geoCache.has(k)) geoCache.set(k, f());
  return geoCache.get(k);
};
export const G = {
  box: (w, h, d, r = 0.03) =>
    memo(`b${w},${h},${d},${r}`, () => {
      const q = Math.min(r, w / 2.02, h / 2.02, d / 2.02);
      return q >= 0.045 ? new RoundedBoxGeometry(w, h, d, 2, q) : chamfer(w, h, d, q);
    }),
  cyl: (a, b, h, s = 32) => memo(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s)),
  sph: (r, a = 24, b = 18, ...o) => memo(`s${r},${a},${b},${o}`, () => new T.SphereGeometry(r, a, b, ...o)),
  cap: (r, l, s = 14) => memo(`p${r},${l},${s}`, () => new T.CapsuleGeometry(r, l, 5, s)),
  tor: (r, t, arc = TAU) => memo(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 10, 36, arc)),
  lathe: (pts, s = 40, a = 0, l = TAU) =>
    memo(
      'l' + JSON.stringify(pts) + s + a + l,
      () =>
        new T.LatheGeometry(
          pts.map((p) => new T.Vector2(...p)),
          s,
          a,
          l,
        ),
    ),
};
export function mesh(geo, m, x = 0, y = 0, z = 0, o = {}) {
  const k = new T.Mesh(geo, m);
  k.position.set(x, y, z);
  if (o.r) k.rotation.set(...o.r);
  if (o.s) Array.isArray(o.s) ? k.scale.set(...o.s) : k.scale.setScalar(o.s);
  k.castShadow = o.cast !== false;
  k.receiveShadow = o.recv !== false;
  return k;
}
export const group = (x = 0, y = 0, z = 0, ...kids) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  if (kids.length) g.add(...kids);
  return g;
};

// Mengurangi jumlah sisi bentuk bulat sesuai ukuran aslinya di layar. Selisihnya di bawah setengah piksel saat kamera paling dekat.
const slimmed = new WeakMap();
export function slim(g, s = 1, k = 62) {
  const p = g.parameters;
  if (!p || g.userData.keep) return g;
  const n = (R, have, part = 1, min = 6) =>
    Math.min(have, Math.max(Math.ceil(min * part), Math.ceil(k * Math.sqrt(Math.max(1e-4, Math.abs(R) * s)) * part), 1));
  let a, make;
  switch (g.type) {
    case 'SphereGeometry':
      a = [n(p.radius, p.widthSegments, p.phiLength / TAU, 6), Math.max(2, n(p.radius, p.heightSegments, p.thetaLength / TAU, 6))];
      make = () => new T.SphereGeometry(p.radius, a[0], a[1], p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
      break;
    case 'CylinderGeometry':
      a = [n(Math.max(p.radiusTop, p.radiusBottom), p.radialSegments, p.thetaLength / TAU, 6)];
      make = () => new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, a[0], 1, p.openEnded, p.thetaStart, p.thetaLength);
      break;
    case 'CapsuleGeometry':
      a = [Math.max(2, Math.min(p.capSegments, Math.ceil(n(p.radius, 99) / 4))), n(p.radius, p.radialSegments)];
      make = () => new T.CapsuleGeometry(p.radius, p.length, a[0], a[1]);
      break;
    case 'TorusGeometry':
      a = [n(p.tube, p.radialSegments, 1, 4), n(p.radius, p.tubularSegments, p.arc / TAU, 8)];
      make = () => new T.TorusGeometry(p.radius, p.tube, a[0], a[1], p.arc);
      break;
    case 'LatheGeometry':
      a = [n(Math.max(...p.points.map((q) => q.x)), p.segments, p.phiLength / TAU, 8)];
      make = () => new T.LatheGeometry(p.points, a[0], p.phiStart, p.phiLength);
      break;
    case 'TubeGeometry':
      a = [Math.min(p.tubularSegments, Math.max(5, Math.ceil(k * 0.34 * Math.sqrt(p.path.getLength() * s)))), n(p.radius, p.radialSegments, 1, 4)];
      make = () => new T.TubeGeometry(p.path, a[0], p.radius, a[1], p.closed);
      break;
    case 'BoxGeometry':
      if (p.widthSegments * p.heightSegments * p.depthSegments === 1 || p.width === 1) return g;
      a = [1];
      make = () => new T.BoxGeometry(p.width, p.height, p.depth);
      break;
    default:
      return g;
  }
  if (!slimmed.has(g)) slimmed.set(g, new Map());
  const L = slimmed.get(g),
    key = a.join();
  if (!L.has(key)) L.set(key, make());
  return L.get(key);
}

// ---------- satu bahan untuk semua benda polos ----------
const plain = (m) => m.isMeshStandardMaterial && !m.map && !m.emissiveMap && !m.alphaTest && !m.userData.tile;
const paints = new Map();
function paintMat({ side = T.FrontSide, transparent = false, depthWrite = true, leaf = false }) {
  const key = `${side}${transparent}${depthWrite}${leaf}`;
  if (paints.has(key)) return paints.get(key);
  const m = new T.MeshStandardMaterial({ side, transparent, depthWrite });
  if (side === T.DoubleSide) m.shadowSide = T.BackSide;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 tint;\nattribute vec4 surf;\nvarying vec3 vTint;\nvarying vec4 vSurf;\nvec3 lin(vec3 c){return mix(pow((c+0.055)/1.055,vec3(2.4)),c/12.92,step(c,vec3(0.04045)));}',
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTint=lin(tint.rgb);vSurf=surf;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTint;\nvarying vec4 vSurf;')
      .replace('#include <color_fragment>', `diffuseColor.rgb*=vTint;${transparent ? 'diffuseColor.a*=vSurf.w;' : ''}`)
      // Daun: sisi belakangnya disinari sama seperti sisi depan, supaya tanaman tidak kelihatan hitam
      .replace('#include <normal_fragment_begin>', (m) =>
        leaf ? T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0') : m,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vSurf.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vSurf.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vTint*vSurf.z*4.0;');
  };
  m.customProgramCacheKey = () => 'cat' + key;
  m.userData.paint = true;
  paints.set(key, m);
  return m;
}
const C0 = new T.Color();
const byte = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);
const swatches = new WeakMap();
function swatch(m) {
  if (swatches.has(m)) return swatches.get(m);
  const lit = m.emissiveIntensity > 0 && m.emissive.r + m.emissive.g + m.emissive.b > 0;
  C0.copy(lit && m.emissiveIntensity > 0.9 ? m.emissive : m.color).convertLinearToSRGB();
  const v = [
    byte(C0.r),
    byte(C0.g),
    byte(C0.b),
    255,
    byte(m.roughness),
    byte(m.metalness),
    byte(lit ? m.emissiveIntensity / 4 : 0),
    byte(m.transparent ? m.opacity : 1),
  ];
  swatches.set(m, v);
  return v;
}

const nm = new T.Matrix3();
// Menggabung daftar { g, m, mat, bone } jadi satu bentuk. painted = simpan warna di titik, bones = untuk karakter bersendi, tile = tekstur mengikuti ukuran dunia.
function pack(list, { painted = false, bones = false, tile = 0 } = {}) {
  let nv = 0,
    ni = 0;
  for (const q of list) {
    nv += q.g.attributes.position.count;
    ni += q.g.index ? q.g.index.count : q.g.attributes.position.count;
  }
  const P = new Float32Array(nv * 3),
    N = new Float32Array(nv * 3),
    I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni),
    A = painted ? new Uint8Array(nv * 4) : null,
    B = painted ? new Uint8Array(nv * 4) : null,
    UV = painted ? null : new Float32Array(nv * 2),
    SI = bones ? new Uint8Array(nv * 4) : null,
    SW = bones ? new Uint8Array(nv * 4) : null;
  let v = 0,
    t = 0;
  for (const q of list) {
    const pa = q.g.attributes.position,
      na = q.g.attributes.normal,
      ua = q.g.attributes.uv,
      n = pa.count,
      e = q.m.elements,
      ne = nm.getNormalMatrix(q.m).elements,
      sw = painted ? swatch(q.mat) : null;
    for (let i = 0; i < n; i++) {
      const x = pa.getX(i),
        y = pa.getY(i),
        z = pa.getZ(i),
        a = na.getX(i),
        b = na.getY(i),
        c = na.getZ(i),
        o = v + i,
        o3 = o * 3,
        o4 = o * 4;
      P[o3] = e[0] * x + e[4] * y + e[8] * z + e[12];
      P[o3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      P[o3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = ne[0] * a + ne[3] * b + ne[6] * c,
        ny = ne[1] * a + ne[4] * b + ne[7] * c,
        nz = ne[2] * a + ne[5] * b + ne[8] * c,
        l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      N[o3] = nx * l;
      N[o3 + 1] = ny * l;
      N[o3 + 2] = nz * l;
      if (painted) {
        A[o4] = sw[0];
        A[o4 + 1] = sw[1];
        A[o4 + 2] = sw[2];
        A[o4 + 3] = 255;
        B[o4] = sw[4];
        B[o4 + 1] = sw[5];
        B[o4 + 2] = sw[6];
        B[o4 + 3] = sw[7];
      } else if (tile) {
        const ax = Math.abs(N[o3]),
          ay = Math.abs(N[o3 + 1]),
          az = Math.abs(N[o3 + 2]);
        const [s, r] = ay > ax && ay > az ? [P[o3], P[o3 + 2]] : ax > az ? [P[o3 + 2], P[o3 + 1]] : [P[o3], P[o3 + 1]];
        UV[o * 2] = s / tile;
        UV[o * 2 + 1] = r / tile;
      } else if (ua) {
        UV[o * 2] = ua.getX(i);
        UV[o * 2 + 1] = ua.getY(i);
      }
      if (bones) {
        SI[o4] = q.bone;
        SW[o4] = 255;
      }
    }
    const ix = q.g.index,
      m = ix ? ix.count : n,
      flip = q.m.determinant() < 0;
    for (let i = 0; i < m; i += 3) {
      const a = ix ? ix.getX(i) : i,
        b = ix ? ix.getX(i + 1) : i + 1,
        c = ix ? ix.getX(i + 2) : i + 2;
      I[t++] = v + a;
      I[t++] = v + (flip ? c : b);
      I[t++] = v + (flip ? b : c);
    }
    v += n;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('normal', new T.BufferAttribute(N, 3));
  if (painted) {
    g.setAttribute('tint', new T.BufferAttribute(A, 4, true));
    g.setAttribute('surf', new T.BufferAttribute(B, 4, true));
  } else g.setAttribute('uv', new T.BufferAttribute(UV, 2));
  if (bones) {
    g.setAttribute('skinIndex', new T.BufferAttribute(SI, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(SW, 4, true));
  }
  g.setIndex(new T.BufferAttribute(I, 1));
  return g;
}
const scaleOf = (m) => m.getMaxScaleOnAxis();
// Bentuk dari extrude tidak punya parameter bulat, bentuk tanpa normal dilewati
const usable = (o) => o.isMesh && o.geometry.attributes.normal && !o.userData.live;

// Kembaran tanpa warna dari semua benda diam. Dipakai untuk bayangan, dan digambar lebih dulu supaya bagian yang tertutup tidak ikut dihitung warnanya.
const depthOnly = [T.FrontSide, T.DoubleSide].map((side) => {
  const m = new T.MeshBasicMaterial({
    colorWrite: false,
    side,
    shadowSide: T.BackSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  if (side === T.DoubleSide) m.shadowSide = T.DoubleSide;
  return m;
});
function ghost(list, two) {
  let nv = 0,
    ni = 0;
  for (const g of list) {
    nv += g.attributes.position.count;
    ni += g.index.count;
  }
  const P = new Float32Array(nv * 3),
    I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0,
    t = 0;
  for (const g of list) {
    P.set(g.attributes.position.array, v * 3);
    for (const i of g.index.array) I[t++] = v + i;
    v += g.attributes.position.count;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setIndex(new T.BufferAttribute(I, 1));
  const m = new T.Mesh(g, depthOnly[two ? 1 : 0]);
  m.castShadow = true;
  m.renderOrder = -10;
  return m;
}
// Menggabung semua benda diam menjadi beberapa gambar saja: satu untuk semua benda polos, satu untuk tiap tekstur.
export function bake(root, { k = 62, side, still = false } = {}) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    by = new Map(),
    out = new T.Group();
  root.traverse((o) => {
    if (!usable(o)) return;
    const m = inv.clone().multiply(o.matrixWorld),
      p = plain(o.material),
      q = o.material,
      key = (p ? `p${side ?? q.side}${q.transparent}${q.depthWrite}${q.userData.leaf}` : q.uuid) + o.castShadow + o.receiveShadow + o.renderOrder;
    if (!by.has(key)) by.set(key, { p, o, l: [] });
    by.get(key).l.push({ g: slim(o.geometry, scaleOf(m), k), m, mat: q });
  });
  for (const { p, o, l } of by.values()) {
    const r = new T.Mesh(
      pack(l, { painted: p, tile: o.material.userData.tile }),
      p
        ? paintMat({
            side: side ?? o.material.side,
            transparent: o.material.transparent,
            depthWrite: o.material.depthWrite,
            leaf: o.material.userData.leaf,
          })
        : o.material,
    );
    r.castShadow = o.castShadow;
    r.receiveShadow = o.receiveShadow;
    r.renderOrder = o.renderOrder;
    out.add(r);
  }
  if (still) {
    // Bangunan toko: tidak pernah bergerak, dan bayangannya cukup satu kali gambar
    const L = out.children.filter((m) => m.castShadow && !m.material.transparent),
      two = (m) => m.material.side === T.DoubleSide;
    for (const m of L) m.castShadow = false;
    for (const f of [false, true]) {
      const q = L.filter((m) => two(m) === f).map((m) => m.geometry);
      if (q.length) out.add(ghost(q, f));
    }
    for (const m of [out, ...out.children]) {
      m.matrixAutoUpdate = false;
      m.updateMatrix();
    }
  }
  return out;
}

// Mengubah karakter bersendi menjadi satu gambar. joints[0] harus akarnya sendiri. keep = bagian yang tetap terpisah (wajah, benda di tangan).
export function skin(root, joints, keep = [], k = 62) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    no = new Set(keep.filter(Boolean)),
    at = new Map(joints.map((j, i) => [j, i])),
    by = new Map(),
    drop = [];
  (function walk(o, bone) {
    if (no.has(o)) return;
    const b = at.has(o) ? at.get(o) : bone;
    if (o.isMesh) {
      const m = inv.clone().multiply(o.matrixWorld),
        p = plain(o.material),
        key = p ? 'p' : o.material.uuid;
      if (!by.has(key)) by.set(key, { p, mat: o.material, l: [] });
      by.get(key).l.push({ g: slim(o.geometry, scaleOf(m), k), m, mat: o.material, bone: b });
      drop.push(o);
    }
    for (const c of o.children) walk(c, b);
  })(root, 0);
  for (const o of drop) o.removeFromParent();
  const sk = new T.Skeleton(joints),
    made = [];
  for (const { p, mat: m, l } of by.values()) {
    const r = new T.SkinnedMesh(pack(l, { painted: p, bones: true }), p ? paintMat({ side: T.DoubleSide }) : m);
    r.castShadow = r.receiveShadow = true;
    r.boundingSphere = new T.Sphere(new T.Vector3(0, 0.85, 0), 1.35);
    root.add(r);
    r.updateMatrixWorld(true);
    r.bind(sk, r.matrixWorld);
    made.push(r);
  }
  return () => {
    made.forEach((r) => r.geometry.dispose());
    sk.dispose();
  };
}

// ---------- tanaman ----------
let sd = 11;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const reseed = (n) => (sd = n);
// Daun berupa lembar terlipat. Arah cahayanya mengikuti gumpalan tanaman, jadi terlihat lembut dan rimbun.
function leaves(list, center) {
  const P = [],
    N = [],
    I = [],
    v = new T.Vector3(),
    n = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler();
  for (const { p, r, w, l } of list) {
    q.setFromEuler(e.set(...r));
    const o = P.length / 3;
    for (const [x, y, z] of [
      [0, 0, 0],
      [-w, 0.12 * l, l * 0.42],
      [0, 0, l * 0.46],
      [w, 0.12 * l, l * 0.42],
      [0, -0.1 * l, l],
    ]) {
      v.set(x, y, z).applyQuaternion(q);
      P.push(p.x + v.x, p.y + v.y, p.z + v.z);
      n.set(x / w || 0, 1.6, 0)
        .applyQuaternion(q)
        .normalize();
      v.set(p.x - center.x + v.x, (p.y - center.y + v.y) * 1.3 + 0.03, p.z - center.z + v.z).normalize();
      n.lerp(v, 0.62).normalize();
      N.push(n.x, n.y, n.z);
    }
    I.push(o, o + 2, o + 1, o, o + 3, o + 2, o + 1, o + 2, o + 4, o + 2, o + 3, o + 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return g;
}
const GREENS = ['#54704a', '#688658', '#456040', '#7b9867'],
  PALE = ['#97a06f', '#a9ae82', '#858f5e'],
  leafMat = (c, r = 0.62) => {
    const m = mat(c, { roughness: r, side: T.DoubleSide, name: 'daun' });
    m.userData.leaf = true;
    return m;
  };
// size = panjang daun terhadap ukuran tanamannya
export function bush(x, y, z, s, n = 60, tones = GREENS, size = 1) {
  const out = [],
    by = tones.map(() => []),
    c = new T.Vector3(x, y, z);
  out.push(mesh(G.sph(0.5, 10, 6), leafMat(tones[2 % tones.length]), x, y + s * 0.12, z, { s: [s * 1.35, s * 0.8, s * 1.35] }));
  for (let i = 0; i < n; i++) {
    const v = new T.Vector3(rnd() - 0.5, rnd() * 0.72, rnd() - 0.5).normalize(),
      r = s * (0.5 + rnd() * 0.42);
    by[i % tones.length].push({
      p: { x: x + v.x * r, y: y + v.y * r * 0.95, z: z + v.z * r },
      r: [-Math.asin(v.y) * 0.8 + 0.15 + (rnd() - 0.5) * 0.9, Math.atan2(v.x, v.z) + (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7, 'YXZ'],
      w: (0.026 + s * 0.09 + rnd() * 0.02) * size,
      l: (0.09 + s * (0.34 + rnd() * 0.24)) * size,
    });
  }
  by.forEach((l, i) => l.length && out.push(mesh(leaves(l, c), leafMat(tones[i]))));
  return out;
}
export function tree(x, y, z, h, { spread = 1, n = 30, tones = PALE, stems = 5 } = {}) {
  const br = mat('#6d5a3f', { roughness: 0.9 }),
    out = [],
    by = tones.map(() => []);
  for (let b = 0; b < stems; b++) {
    const a = b * (TAU / stems) + rnd(),
      lean = (0.18 + rnd() * 0.26) * spread,
      l = h * (0.7 + rnd() * 0.4),
      dx = Math.cos(a) * lean,
      dz = Math.sin(a) * lean;
    const c = new T.CatmullRomCurve3([
      new T.Vector3(x, y, z),
      new T.Vector3(x + dx * l * 0.4, y + l * 0.5, z + dz * l * 0.4),
      new T.Vector3(x + dx * l * 1.1, y + l, z + dz * l * 1.1),
    ]);
    out.push(mesh(new T.TubeGeometry(c, 6, 0.009, 4), br));
    for (let i = 0; i < n; i++) {
      const p = c.getPoint(0.34 + rnd() * 0.66);
      by[i % tones.length].push({
        p: { x: p.x + (rnd() - 0.5) * 0.3, y: p.y + (rnd() - 0.4) * 0.2, z: p.z + (rnd() - 0.5) * 0.3 },
        r: [0.35 + (rnd() - 0.5) * 1.1, rnd() * 6.3, (rnd() - 0.5) * 0.8, 'YXZ'],
        w: 0.014 + rnd() * 0.012,
        l: 0.09 + rnd() * 0.08,
      });
    }
  }
  const c = new T.Vector3(x, y + h * 0.7, z);
  by.forEach((l, i) => l.length && out.push(mesh(leaves(l, c), leafMat(tones[i], 0.8))));
  return out;
}
