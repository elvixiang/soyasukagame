// Koridor mall di seberang toko: etalase, kolom, bangku, dan pot tanaman. Dibuat umum, bukan meniru toko tertentu.
import * as T from 'three';
import { G, mat, mesh, bush, tree, canvasTex } from './kit.js';
import { C } from './props.js';

// Isi etalase: baju, buku dan kado, kosmetik, tanaman dan rumah. Empat gambar dalam satu tekstur, jadi semua etalase cukup sekali gambar.
let sd = 9;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
  any = (a) => a[Math.floor(rnd() * a.length)];
const CW = 1024,
  CH = 512;
const displays = () => {
  sd = 9;
  return canvasTex(CW * 2, CH * 2, (g) => {
    const rr = (x, y, w, h, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.fill();
      },
      oval = (x, y, a, b, c, t = 0) => {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x, y, a, b, t, 0, 7);
        g.fill();
      },
      room = (wall, floor) => {
        const q = g.createLinearGradient(0, 0, 0, CH);
        q.addColorStop(0, wall[0]);
        q.addColorStop(0.8, wall[1]);
        g.fillStyle = q;
        g.fillRect(0, 0, CW, CH);
        g.fillStyle = floor;
        g.fillRect(0, 430, CW, CH - 430);
        for (let x = 96; x < CW; x += 166) {
          const s = g.createRadialGradient(x, 0, 8, x, 60, 230);
          s.addColorStop(0, 'rgba(255,240,208,.75)');
          s.addColorStop(1, 'rgba(255,240,208,0)');
          g.fillStyle = s;
          g.fillRect(x - 230, 0, 460, 330);
        }
      },
      shelf = (x, y, w) => {
        rr(x, y, w, 9, 3, '#8a6545');
        g.fillStyle = 'rgba(60,40,24,.16)';
        g.fillRect(x, y + 9, w, 12);
      };
    const cell = (i, f) => {
      g.save();
      g.beginPath();
      g.rect((i % 2) * CW, Math.floor(i / 2) * CH, CW, CH);
      g.clip();
      g.translate((i % 2) * CW, Math.floor(i / 2) * CH);
      f();
      g.restore();
    };
    // Baju
    cell(0, () => {
      room(['#e9d9c2', '#cdb595'], '#9c7f60');
      const W = ['#efe7da', '#c9b79f', '#8e7f6d', '#b98d6b', '#6d7a6a', '#d9c3a8', '#a9b0a6'];
      for (const x0 of [60, 610]) {
        rr(x0, 128, 330, 6, 3, '#6b4c33');
        for (let i = 0; i < 9; i++) {
          const x = x0 + 14 + i * 35,
            h = 120 + rnd() * 70;
          g.fillStyle = any(W);
          g.beginPath();
          g.moveTo(x + 8, 136);
          g.lineTo(x + 22, 136);
          g.lineTo(x + 33, 158);
          g.lineTo(x + 31, 136 + h);
          g.lineTo(x - 1, 136 + h);
          g.lineTo(x - 3, 158);
          g.fill();
        }
      }
      for (const [x, c, d] of [
        [470, '#d8c6ab', '#7d6a55'],
        [560, '#8a6f58', '#c8b69d'],
      ]) {
        oval(x, 150, 17, 22, '#e6d3bb');
        rr(x - 38, 178, 76, 130, 24, c);
        rr(x - 32, 290, 64, 130, 8, d);
        rr(x - 40, 420, 80, 14, 6, '#7b5d44');
      }
      rr(90, 390, 260, 44, 10, '#b89672');
      rr(660, 380, 220, 54, 10, '#a98560');
      for (const x of [690, 760, 826]) rr(x, 352, 46, 28, 5, any(W));
    });
    // Buku dan kado
    cell(1, () => {
      room(['#dfcfb4', '#bfa680'], '#8d6f50');
      const K = ['#a8543a', '#d9b36c', '#5f7264', '#e8dcc4', '#8a5b45', '#6f7f8a', '#c48c5a', '#3f4a44'];
      for (const y of [120, 212, 304]) {
        for (const x0 of [40, 380, 720]) {
          let x = x0 + 8;
          while (x < x0 + 246) {
            const w = 9 + rnd() * 13,
              h = 46 + rnd() * 26;
            if (rnd() < 0.12) x += 18;
            rr(x, y - h, w, h, 2, any(K));
            x += w + 1.5;
          }
          shelf(x0, y, 264);
        }
      }
      rr(300, 372, 430, 18, 6, '#7a5639');
      for (const x of [330, 690]) rr(x, 390, 14, 60, 3, '#6b4a30');
      for (const [x, w, h, c] of [
        [350, 90, 52, '#c9a36b'],
        [452, 70, 74, '#e9dcc6'],
        [534, 84, 44, '#a8543a'],
        [630, 60, 62, '#6f7f73'],
      ]) {
        rr(x, 372 - h, w, h, 5, c);
        g.fillStyle = 'rgba(255,250,238,.7)';
        g.fillRect(x + w / 2 - 4, 372 - h, 8, h);
      }
    });
    // Kosmetik
    cell(2, () => {
      room(['#f1e4d6', '#dcc5ae'], '#b09478');
      const K = ['#f4ebe0', '#d9a98c', '#c7b7a3', '#9fae98', '#e7cdb8', '#b57f66'];
      for (const y of [150, 246, 342])
        for (const x0 of [50, 690]) {
          for (let x = x0 + 14; x < x0 + 260; x += 30) {
            const h = 34 + rnd() * 30;
            rr(x, y - h, 20, h, 5, any(K));
            rr(x + 6, y - h - 9, 8, 10, 2, '#8a6d4f');
          }
          shelf(x0, y, 284);
        }
      for (const [x, r] of [
        [440, 62],
        [580, 62],
      ]) {
        oval(x, 190, r + 7, r + 7, '#b98f5c');
        oval(x, 190, r, r, '#dfe3e0');
        oval(x - 16, 172, r * 0.5, r * 0.36, 'rgba(255,255,255,.55)', -0.5);
      }
      rr(376, 318, 270, 116, 12, '#ead8c4');
      rr(376, 318, 270, 14, 6, '#c9ab8a');
      for (const x of [420, 470, 520, 572]) rr(x, 286, 22, 32, 5, any(K));
    });
    // Tanaman dan rumah
    cell(3, () => {
      room(['#e4d8c1', '#c6b290'], '#97795a');
      const leaf = ['#64794f', '#7f9465', '#54684a', '#93a677'];
      for (const [x, y, s] of [
        [120, 300, 1.2],
        [890, 290, 1.3],
        [560, 330, 0.8],
      ]) {
        for (let i = 0; i < 26; i++) {
          const a = -Math.PI * (0.1 + rnd() * 0.8),
            r = (40 + rnd() * 90) * s;
          oval(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r, 34 * s, 11 * s, any(leaf), a);
        }
        rr(x - 36 * s, y, 72 * s, 440 - y, 12, '#d9c4a6');
      }
      for (const [x, c] of [
        [300, '#c98f5a'],
        [380, '#efe6d6'],
        [700, '#8f8a76'],
      ]) {
        rr(x - 30, 350, 60, 84, 5, '#b7946c');
        oval(x, 326, 22, 28, c);
        rr(x - 8, 286, 16, 22, 4, c);
      }
      for (const x of [330, 470, 690]) {
        g.fillStyle = '#6b4c33';
        g.fillRect(x - 1, 0, 2, 96);
        oval(x, 112, 38, 24, '#f7e6c4');
      }
      rr(440, 160, 110, 84, 4, '#7a5a3f');
      rr(448, 168, 94, 68, 3, '#e9dcc4');
      oval(495, 206, 24, 16, '#c98f5a');
    });
  });
};
let _show;
const showcase = () => {
  if (!_show) {
    const map = displays();
    _show = new T.MeshStandardMaterial({ map, roughness: 0.4, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.34 });
  }
  return _show;
};

export function arcade(M, { zf = 13.2, shops, cols, benches, pots }) {
  const out = [];
  shops.forEach(([x, w, c, warm], n) => {
    const m = mat(c, { roughness: 0.7 }),
      li = mat('#ffe7c2', { emissive: '#ffd49a', emissiveIntensity: warm }),
      win = new T.PlaneGeometry(w - 0.44, 2.86).rotateY(Math.PI),
      uv = win.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, (uv.getX(i) + (n % 2)) / 2, (uv.getY(i) + 1 - (Math.floor(n / 2) % 2)) / 2);
    out.push(
      mesh(G.box(w, 0.95, 0.5, 0.04), m, x, 3.55, zf),
      mesh(G.box(w - 0.5, 0.05, 0.06, 0.01), li, x, 3.05, zf - 0.27, { cast: false }),
      mesh(G.cyl(0.2, 0.2, 0.04, 28), C.brass, x, 3.55, zf - 0.26, { r: [Math.PI / 2, 0, 0], cast: false }),
      mesh(win, showcase(), x, 1.62, zf + 0.06, { cast: false }),
      mesh(G.box(w - 0.4, 2.9, 0.06, 0.01), mat('#5a4c3f'), x, 1.5, zf + 0.12, { cast: false }),
      mesh(G.box(w, 0.22, 0.4, 0.02), m, x, 0.1, zf),
    );
    for (const q of [-1, 1]) out.push(mesh(G.box(0.24, 4, 0.5, 0.03), m, x + q * (w / 2 - 0.12), 2, zf));
    for (let i = 1; i < 4; i++) out.push(mesh(G.box(0.05, 2.9, 0.09, 0.01), m, x - w / 2 + (w * i) / 4, 1.5, zf - 0.02, { cast: false }));
  });
  for (const [x, z] of cols) out.push(mesh(G.box(0.9, 5, 0.9, 0.06), M.stone, x, 2.47, z), mesh(G.box(1.02, 0.22, 1.02, 0.04), M.walnut, x, 0.1, z));
  for (const [x, z] of benches)
    out.push(
      mesh(G.box(2.6, 0.12, 0.7, 0.05), M.walnut, x, 0.44, z),
      mesh(G.box(0.12, 0.4, 0.6, 0.02), C.blk, x - 1, 0.2, z),
      mesh(G.box(0.12, 0.4, 0.6, 0.02), C.blk, x + 1, 0.2, z),
    );
  for (const p of pots) out.push(...pot(M.stone, ...p));
  return out;
}
export const pot = (m, x, z, s = 1) => [
  mesh(G.cyl(0.34 * s, 0.26 * s, 0.6 * s, 30), m, x, 0.3 * s, z),
  mesh(G.cyl(0.3 * s, 0.3 * s, 0.02, 30), C.soil, x, 0.59 * s, z),
  ...bush(x, 0.6 * s, z, 0.34 * s, 70),
  ...tree(x, 0.6 * s, z, 1.5 * s),
];
