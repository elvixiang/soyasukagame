// Pencari jalur jalan kaki di denah. Dipakai mall yang bentuknya tidak kotak (BXC), supaya tidak ada yang menembus dinding, meja, atau partisi.
// Denah dibagi kotak kecil, lalu dicari jalur terpendek yang memilih tengah lorong, dan belokannya dihaluskan.
const D8 = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

export class Nav {
  // free(x, z) = true kalau badan orang muat berdiri di titik itu
  constructor({ x0, z0, x1, z1, cell = 0.12, free }) {
    Object.assign(this, { x0, z0, cell, free });
    const w = (this.w = Math.ceil((x1 - x0) / cell) + 1),
      h = (this.h = Math.ceil((z1 - z0) / cell) + 1),
      n = w * h;
    this.ok = new Uint8Array(n);
    this.cost = new Float32Array(n);
    this.g = new Float32Array(n);
    this.from = new Int32Array(n);
    this.mark = new Uint32Array(n);
    this.shut = new Uint32Array(n);
    this.run = 0;
    this.memo = new Map();
    const dist = new Float32Array(n);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) dist[j * w + i] = (this.ok[j * w + i] = free(x0 + i * cell, z0 + j * cell) ? 1 : 0) ? 99 : 0;
    // Jarak ke halangan terdekat, supaya jalur tidak menempel ke dinding
    const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 99 : dist[j * w + i]);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        dist[j * w + i] = Math.min(dist[j * w + i], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.41, at(i + 1, j - 1) + 1.41);
    for (let j = h - 1; j >= 0; j--)
      for (let i = w - 1; i >= 0; i--)
        dist[j * w + i] = Math.min(dist[j * w + i], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + 1.41, at(i - 1, j + 1) + 1.41);
    for (let k = 0; k < n; k++) this.cost[k] = 1 + 1.6 * Math.max(0, 1 - (dist[k] * cell) / 0.42);
    this.dist = dist;
  }
  // Hanya kotak yang tersambung dari titik ini yang boleh dipakai; celah buntu di antara kursi dan dinding dibuang
  keep(x, z) {
    const { w, h, ok } = this,
      seen = new Uint8Array(w * h),
      Q = [this.near(x, z)];
    seen[Q[0]] = 1;
    while (Q.length) {
      const k = Q.pop(),
        i = k % w,
        j = Math.floor(k / w);
      for (const [dx, dy] of D8.slice(0, 4)) {
        const a = i + dx,
          b = j + dy,
          q = b * w + a;
        if (a >= 0 && b >= 0 && a < w && b < h && ok[q] && !seen[q]) {
          seen[q] = 1;
          Q.push(q);
        }
      }
    }
    this.ok = seen;
    return this;
  }
  reach(x, z) {
    return !!this.ok[this.#cell(x, z)];
  }
  #cell(x, z) {
    const i = Math.max(0, Math.min(this.w - 1, Math.round((x - this.x0) / this.cell))),
      j = Math.max(0, Math.min(this.h - 1, Math.round((z - this.z0) / this.cell)));
    return j * this.w + i;
  }
  #xy(k) {
    return [this.x0 + (k % this.w) * this.cell, this.z0 + Math.floor(k / this.w) * this.cell];
  }
  // Kotak bebas terdekat dari sebuah titik (titik kursi atau counter sering berada di dalam halangan)
  near(x, z, max = 2) {
    const k = this.#cell(x, z);
    if (this.ok[k]) return k;
    const i0 = k % this.w,
      j0 = Math.floor(k / this.w),
      R = Math.ceil(max / this.cell);
    let best = -1,
      bd = Infinity;
    for (let j = Math.max(0, j0 - R); j <= Math.min(this.h - 1, j0 + R); j++)
      for (let i = Math.max(0, i0 - R); i <= Math.min(this.w - 1, i0 + R); i++) {
        if (!this.ok[j * this.w + i]) continue;
        const d = (i - i0) ** 2 + (j - j0) ** 2;
        if (d < bd) ((bd = d), (best = j * this.w + i));
      }
    return best;
  }
  point(x, z, max) {
    const k = this.near(x, z, max);
    return k < 0 ? null : this.#xy(k);
  }
  clear(a, b) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.06);
    for (let i = 1; i < n; i++) if (!this.free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
    return true;
  }
  // Titik-titik belokan dari a ke b, tanpa titik a. Hasilnya disimpan karena tujuan di toko selalu itu-itu saja.
  path(a, b) {
    const key = `${a[0].toFixed(1)},${a[1].toFixed(1)}>${b[0].toFixed(2)},${b[1].toFixed(2)}`,
      hit = this.memo.get(key);
    if (hit) return hit.map((p) => [...p]);
    const out = this.#solve(a, b);
    if (this.memo.size > 3000) this.memo.clear();
    this.memo.set(key, out);
    return out.map((p) => [...p]);
  }
  #solve(a, b) {
    if (this.clear(a, b)) return [[...b]];
    const s = this.near(a[0], a[1]),
      t = this.near(b[0], b[1]);
    if (s < 0 || t < 0) return [[...b]];
    const { w, g, from, mark, shut, ok, cost, cell } = this,
      run = ++this.run,
      tx = t % w,
      ty = Math.floor(t / w),
      est = (k) => {
        const dx = Math.abs((k % w) - tx),
          dy = Math.abs(Math.floor(k / w) - ty);
        return Math.max(dx, dy) + 0.41421 * Math.min(dx, dy);
      };
    const heap = [],
      key = [];
    const push = (k, f) => {
        let i = heap.length;
        heap.push(k);
        key.push(f);
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (key[p] <= f) break;
          heap[i] = heap[p];
          key[i] = key[p];
          i = p;
        }
        heap[i] = k;
        key[i] = f;
      },
      pop = () => {
        const r = heap[0],
          k = heap.pop(),
          f = key.pop(),
          n = heap.length;
        if (n) {
          let i = 0;
          for (;;) {
            let c = 2 * i + 1;
            if (c >= n) break;
            if (c + 1 < n && key[c + 1] < key[c]) c++;
            if (key[c] >= f) break;
            heap[i] = heap[c];
            key[i] = key[c];
            i = c;
          }
          heap[i] = k;
          key[i] = f;
        }
        return r;
      };
    g[s] = 0;
    mark[s] = run;
    from[s] = -1;
    push(s, est(s));
    let found = false;
    while (heap.length) {
      const k = pop();
      if (shut[k] === run) continue;
      shut[k] = run;
      if (k === t) {
        found = true;
        break;
      }
      const i = k % w,
        j = Math.floor(k / w);
      for (const [dx, dy, l] of D8) {
        const x = i + dx,
          y = j + dy;
        if (x < 0 || y < 0 || x >= w || y >= this.h) continue;
        const q = y * w + x;
        if (!ok[q] || shut[q] === run || (dx && dy && !(ok[j * w + x] && ok[y * w + i]))) continue;
        const v = g[k] + l * cost[q];
        if (mark[q] !== run || v < g[q]) {
          mark[q] = run;
          g[q] = v;
          from[q] = k;
          push(q, v + est(q));
        }
      }
    }
    if (!found) return [[...b]];
    const pts = [];
    for (let k = t; k >= 0; k = from[k]) pts.push(this.#xy(k));
    pts.reverse();
    // Tarik lurus selama tidak menabrak, dan jangan lewat terlalu dekat halangan kalau jalur aslinya punya ruang
    const out = [];
    let i = 0;
    while (i < pts.length - 1) {
      let j = Math.min(pts.length - 1, i + 1);
      for (let k = Math.min(pts.length - 1, i + Math.ceil(6 / cell)); k > i + 1; k--)
        if (this.clear(pts[i], pts[k]) && this.#roomy(pts, i, k)) {
          j = k;
          break;
        }
      out.push(pts[j]);
      i = j;
    }
    const last = out.at(-1);
    if (!last || Math.hypot(last[0] - b[0], last[1] - b[1]) > 0.02) out.push([...b]);
    else out[out.length - 1] = [...b];
    return out;
  }
  #roomy(pts, i, k) {
    let straight = 0,
      own = 0;
    const n = k - i;
    for (let q = 0; q <= n; q += 3) {
      const x = pts[i][0] + ((pts[k][0] - pts[i][0]) * q) / n,
        z = pts[i][1] + ((pts[k][1] - pts[i][1]) * q) / n;
      straight = Math.max(straight, this.cost[this.#cell(x, z)]);
      own = Math.max(own, this.cost[this.#cell(...pts[i + q])]);
    }
    return straight <= own + 0.35;
  }
}

// ---------- bentuk halangan ----------
export const inPoly = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  return c;
};
export const segDist = (x, y, x1, y1, x2, y2) => {
  const dx = x2 - x1,
    dy = y2 - y1,
    t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x1 - dx * t, y - y1 - dy * t);
};
// Kotak miring: pusat, lebar, dalam, sudut
export const boxDist = (x, y, b) => {
  const c = Math.cos(-b.rot),
    s = Math.sin(-b.rot),
    dx = x - b.x,
    dy = y - b.y,
    u = Math.abs(dx * c - dy * s) - b.w / 2,
    v = Math.abs(dx * s + dy * c) - b.d / 2;
  return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v);
};

// Kumpulan halangan dengan jarak aman masing-masing. Dibagi per petak 1 meter supaya pengecekan satu titik hanya melihat halangan di dekatnya.
export class Field {
  #grid = new Map();
  #add(x0, y0, x1, y1, r, dist) {
    const o = { r, dist, x0: x0 - r, y0: y0 - r, x1: x1 + r, y1: y1 + r };
    for (let i = Math.floor(o.x0); i <= Math.floor(o.x1); i++)
      for (let j = Math.floor(o.y0); j <= Math.floor(o.y1); j++) {
        const k = i * 4096 + j;
        if (!this.#grid.has(k)) this.#grid.set(k, []);
        this.#grid.get(k).push(o);
      }
    return this;
  }
  // t = setengah tebal benda, r = jarak aman dari permukaannya
  seg([x1, y1, x2, y2], t, r) {
    return this.#add(
      Math.min(x1, x2) - t,
      Math.min(y1, y2) - t,
      Math.max(x1, x2) + t,
      Math.max(y1, y2) + t,
      r,
      (x, y) => segDist(x, y, x1, y1, x2, y2) - t,
    );
  }
  box(b, r) {
    const h = Math.hypot(b.w, b.d) / 2;
    return this.#add(b.x - h, b.y - h, b.x + h, b.y + h, r, (x, y) => boxDist(x, y, b));
  }
  poly(P, r) {
    const xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]);
    return this.#add(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), r, (x, y) =>
      inPoly(P, x, y) ? -1 : Math.min(...P.map((p, i) => segDist(x, y, ...p, ...P[(i + 1) % P.length]))),
    );
  }
  hit(x, y) {
    const L = this.#grid.get(Math.floor(x) * 4096 + Math.floor(y));
    if (L) for (const o of L) if (x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1 && o.dist(x, y) < o.r) return true;
    return false;
  }
}
