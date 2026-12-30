// Tekstur bahan bangunan yang dipakai semua mall: batu bertabur, ubin, serat kayu, tulisan, papan menu.
import * as T from 'three';
import { canvasTex } from './kit.js';

let sd = 5;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const speck = (base, cols, n = 3000, r0 = 1, r1 = 4) =>
  canvasTex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 0.5;
      // Digambar per warna supaya cepat: satu jalur berisi banyak serpihan
      const per = Math.round(n / 4 / cols.length);
      for (const c of cols) {
        g.fillStyle = c;
        g.beginPath();
        for (let i = 0; i < per; i++) {
          const x = rnd() * w,
            y = rnd() * h,
            r = (r0 + rnd() * r1) * 0.62;
          for (let k = 0; k < 5; k++) {
            const q = r * (0.6 + rnd() * 0.6),
              px = x + Math.cos(k * 1.26) * q,
              py = y + Math.sin(k * 1.26) * q;
            k ? g.lineTo(px, py) : g.moveTo(px, py);
          }
          g.closePath();
        }
        g.fill();
      }
    },
    { repeat: [1, 1] },
  );
export const tiles = (cols, line, nx, ny, grain) =>
  canvasTex(
    1024,
    1024,
    (g, w, h) => {
      const a = w / nx,
        b = h / ny;
      g.fillStyle = line;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < nx; i++)
        for (let k = 0; k < ny; k++) {
          g.save();
          g.beginPath();
          g.rect(i * a + 2, k * b + 2, a - 4, b - 4);
          g.clip();
          g.fillStyle = cols[Math.floor(rnd() * cols.length)];
          g.fillRect(i * a, k * b, a, b);
          for (let q = 0; q < 9; q++) {
            g.globalAlpha = 0.07 + rnd() * 0.12;
            g.fillStyle = grain[Math.floor(rnd() * grain.length)];
            g.beginPath();
            g.ellipse(i * a + rnd() * a, k * b + rnd() * b, a * (0.1 + rnd() * 0.4), b * (0.05 + rnd() * 0.2), rnd(), 0, 7);
            g.fill();
          }
          g.restore();
        }
    },
    { repeat: [1, 1] },
  );
export const grainTex = (base, dark) =>
  canvasTex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = dark;
      for (let i = 0; i < 200; i++) {
        g.globalAlpha = 0.04 + rnd() * 0.12;
        g.lineWidth = 0.6 + rnd() * 2;
        const y = rnd() * h;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 14, w * 0.7, y + (rnd() - 0.5) * 14, w, y);
        g.stroke();
      }
    },
    { repeat: [1, 1] },
  );
// Plester halus dengan awan warna tipis, tanpa sambungan di tepinya
export const cloud = (base, tones, fleck = [], n = 90) =>
  canvasTex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const x = rnd() * w,
          y = rnd() * h,
          r = 40 + rnd() * 90,
          c = tones[i % tones.length];
        g.globalAlpha = 0.05 + rnd() * 0.07;
        for (const [a, b] of [
          [0, 0],
          [x < r ? w : x > w - r ? -w : 0, 0],
          [0, y < r ? h : y > h - r ? -h : 0],
        ].filter(([p, q], k) => !k || p || q)) {
          const q = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, r);
          q.addColorStop(0, c);
          q.addColorStop(1, c + '00');
          g.fillStyle = q;
          g.fillRect(x + a - r, y + b - r, r * 2, r * 2);
        }
      }
      fleck.forEach((c) => {
        g.fillStyle = c;
        g.globalAlpha = 0.16;
        for (let i = 0; i < 900; i++) g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.6, 1 + rnd() * 1.6);
      });
    },
    { repeat: [1, 1] },
  );
// Batu travertine: urat mendatar dan pori-pori kecil
export const travertine = (base, veins, pore) =>
  canvasTex(
    1024,
    512,
    (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 230; i++) {
        const y = rnd() * h;
        g.strokeStyle = veins[i % veins.length];
        g.globalAlpha = 0.05 + rnd() * 0.16;
        g.lineWidth = 0.8 + rnd() * rnd() * 11;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 16, w * 0.7, y + (rnd() - 0.5) * 16, w, y);
        g.stroke();
      }
      g.fillStyle = pore;
      for (let i = 0; i < 420; i++) {
        g.globalAlpha = 0.12 + rnd() * 0.25;
        g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 16, 0.8 + rnd() * 1.6);
      }
    },
    { repeat: [1, 1] },
  );
// Bahan yang ukuran teksturnya mengikuti meter di dunia, jadi polanya sama besar di semua benda
export const world = (tex, size, o = {}) => {
  const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.7, ...o });
  m.userData.tile = size;
  return m;
};
export const texOf = (img) => {
  const t = new T.Texture(img);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};
export const tint = (img, col) => {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = col;
  g.fillRect(0, 0, c.width, c.height);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
export const textTex = (lines, col, font = '600 120px Figtree, sans-serif') =>
  canvasTex(1024, 150 * lines.length + 30, (g, W) => {
    g.fillStyle = col;
    g.font = font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W / 2, 90 + i * 150, W - 20));
  });
// Papan menu. Nama dan harga selalu dari menu.json.
export const boardTex = (rows) =>
  canvasTex(
    620,
    1040,
    (g, w, h) => {
      g.fillStyle = '#fbf8f1';
      g.fillRect(0, 0, w, h);
      let y = 84;
      for (const [t, items] of rows) {
        g.font = '700 46px Figtree, sans-serif';
        g.fillStyle = '#a65f38';
        g.fillText(t, 44, y);
        y += 50;
        g.font = '500 25px Figtree, sans-serif';
        for (const [n, p] of items) {
          g.fillStyle = '#3e342a';
          g.fillText(n, 44, y, 470);
          g.textAlign = 'right';
          g.fillText(p / 1000 + 'K', w - 40, y);
          g.textAlign = 'left';
          y += 41;
        }
        y += 44;
      }
    },
    { full: true },
  );
export const haloTex = () =>
  canvasTex(256, 256, (g) => {
    const q = g.createRadialGradient(128, 128, 50, 128, 128, 126);
    q.addColorStop(0, 'rgba(255,214,130,1)');
    q.addColorStop(0.7, 'rgba(255,196,100,.5)');
    q.addColorStop(1, 'rgba(255,190,100,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });

// Lantai dan pertokoan mall. Dibuat umum, tidak meniru toko tertentu.
export const MALL = () => ({
  mall: world(tiles(['#ecdfca', '#e8d9c1', '#efe4d1', '#eadcc6'], '#d3c1a4', 4, 4, ['#fff', '#d9c7a9']), 5.2, { roughness: 0.36 }),
  stone: world(speck('#d9c9b0', ['#c9b699', '#e8dac4', '#bfaa8b'], 3000, 1, 4), 2.6, { roughness: 0.6 }),
  walnut: world(grainTex('#46331f', '#221809'), 1.4, { roughness: 0.5 }),
});
