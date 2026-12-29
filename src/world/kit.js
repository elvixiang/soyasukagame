// Alat dasar: material bersama, tekstur prosedural, dan bentuk halus.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const cache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o, (key, v) => (v && v.isTexture ? v.uuid : v)); if (cache.has(k)) return cache.get(k);
  const { phys, ...rest } = o; const m = new (phys ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)({ color, roughness: 0.75, metalness: 0, ...rest }); cache.set(k, m); return m;
}
export function canvasTex(w, h, draw, { repeat, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c);
  if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
export const woodTex = (base, dark, repeat = [1, 1]) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const y = rnd() * h, a = 0.03 + rnd() * 0.1; g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = 0.6 + rnd() * 2.4; g.beginPath(); const f = 1 + rnd(), p = rnd() * 6; for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 * Math.round(f) + p) * 3); g.stroke(); } g.globalAlpha = 1;
}, { repeat });
export const plasterTex = (base, repeat = [3, 2]) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.globalAlpha = 0.025; g.fillStyle = rnd() > 0.5 ? '#fff' : '#a58c68'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 44, 4 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); } }, { repeat });
export const floorTex = (repeat) => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#c9b18c'; g.fillRect(0, 0, w, h); const cols = ['#b0946b', '#dccbaa', '#a08258', '#bfa57c', '#e6d8bd', '#8e7048']; for (let i = 0; i < 2600; i++) { g.fillStyle = cols[Math.floor(rnd() * 6)]; g.globalAlpha = 0.55; g.beginPath(); const x = rnd() * w, y = rnd() * h, r = 1.5 + rnd() * 5; for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(k * 1.26) * r * (0.6 + rnd() * 0.6), y + Math.sin(k * 1.26) * r * (0.6 + rnd() * 0.6)); g.fill(); }
  g.globalAlpha = 0.5; g.strokeStyle = '#a98d64'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
}, { repeat });
export const hammerTex = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 5 + rnd() * 9, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(90,90,90,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }, { repeat: [4, 2], srgb: false });

export function mesh(geo, m, x = 0, y = 0, z = 0, o = {}) {
  const k = new T.Mesh(geo, m); k.position.set(x, y, z); if (o.r) k.rotation.set(...o.r); if (o.s) Array.isArray(o.s) ? k.scale.set(...o.s) : k.scale.setScalar(o.s); k.castShadow = o.cast !== false; k.receiveShadow = o.recv !== false; return k;
}
const geoCache = new Map(); const memo = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };
export const G = {
  box: (w, h, d, r = 0.03, seg = 3) => memo(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01))),
  cyl: (a, b, h, s = 32) => memo(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s)),
  sph: (r, a = 24, b = 18) => memo(`s${r},${a},${b}`, () => new T.SphereGeometry(r, a, b)),
  cap: (r, l, s = 14) => memo(`p${r},${l},${s}`, () => new T.CapsuleGeometry(r, l, 6, s)),
  tor: (r, t, arc = Math.PI * 2) => memo(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 10, 36, arc)),
  lathe: (pts, s = 40, a = 0, l = Math.PI * 2) => memo('l' + JSON.stringify(pts) + s + a + l, () => new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), s, a, l)),
};
export const group = (x = 0, y = 0, z = 0, ...kids) => { const g = new T.Group(); g.position.set(x, y, z); if (kids.length) g.add(...kids); return g; };

// Menggabung semua benda diam per material supaya jumlah gambar per frame tetap rendah.
export function bake(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), out = new T.Group();
  root.traverse((o) => { if (!o.isMesh || o.userData.live || !o.geometry.attributes.uv) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); g.applyMatrix4(inv.clone().multiply(o.matrixWorld)); const ws = o.material.userData.tile; if (ws) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)); if (y > x && y > z) uv.setXY(i, p.getX(i) / ws, p.getZ(i) / ws); else if (x > z) uv.setXY(i, p.getZ(i) / ws, p.getY(i) / ws); else uv.setXY(i, p.getX(i) / ws, p.getY(i) / ws); } } const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!by.has(k)) by.set(k, { m: o.material, c: o.castShadow, r: o.receiveShadow, ro: o.renderOrder, g: [] }); by.get(k).g.push(g); });
  for (const b of by.values()) { const m = new T.Mesh(mergeGeometries(b.g), b.m); m.castShadow = b.c; m.receiveShadow = b.r; m.renderOrder = b.ro; out.add(m); } return out;
}

// Menggabung bagian diam di tiap sendi karakter per material, supaya satu orang cukup belasan gambar.
export function condense(root, skip = []) {
  const no = new Set(skip.filter(Boolean)), groups = []; root.traverse((o) => { for (let p = o; p; p = p.parent) if (no.has(p)) return; if (!o.isMesh) groups.push(o); });
  for (const g of groups) { const by = new Map(); for (const c of [...g.children]) { if (!c.isMesh || no.has(c) || c.children.length || !c.visible || c.isSprite) continue; const k = c.material.uuid + c.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(c); }
    for (const l of by.values()) { if (l.length < 2) continue; const geo = l.map((m) => { m.updateMatrix(); const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); return q.applyMatrix4(m.matrix); }); const m = new T.Mesh(mergeGeometries(geo), l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; l.forEach((x) => g.remove(x)); g.add(m); } }
}
