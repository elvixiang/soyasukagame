// Menerjemahkan keadaan simulasi menjadi dunia 3D. Tidak mengubah aturan permainan.
import * as T from 'three';
import { Stage } from './stage.js';
import { buildMoi } from './store-moi.js';
import { buildBxc } from './store-bxc.js';
import { makeCharacter } from './character.js';
import { makeCrew } from './crew.js';
import { product, tray, paperBag } from './food.js';
import { rng } from '../sim/sim.js';
import { point, stacked } from '../ui/layout.js';

const BUILD = { moi: buildMoi, bxc: buildBxc };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const spots = [
  [-0.17, -0.05],
  [0.17, 0.05],
  [0.0, 0.12],
  [0.2, -0.13],
  [-0.2, 0.13],
];
const NPC = [
  ['sokaGuy', { skin: '#DCA77E', hair: '#3A241A' }],
  ['soyaGirl', { skin: '#E3B086', hair: '#3B2318', brow: '#3B2318' }],
  ['sokaGuy', { skin: '#C98E63', hair: '#1D1310' }],
  ['soyaGirl', { skin: '#F0C6A0', hair: '#4A2C1E', brow: '#4A2C1E' }],
  ['sokaGuy', { skin: '#EDBE98', hair: '#4A3022' }],
];

export class View {
  constructor(canvas, assets, menu) {
    this.canvas = canvas;
    this.assets = assets;
    this.menu = menu;
    this.stage = new Stage(canvas);
    this.scene = this.stage.scene;
    this.cam = this.stage.cam;
    this.stores = {};
    this.mode = 'bar';
    this.orbit = {};
    this.cur = { off: 0, offY: 0 };
    this.actors = new Map();
    this.props = new Map();
    this.shots = new Map();
    this.t = 0;
    this.#steam();
    this.#marks();
    this.#input();
  }
  get quality() {
    return this.stage.quality;
  }
  get w() {
    return this.stage.w;
  }
  get h() {
    return this.stage.h;
  }
  setQuality(q) {
    this.stage.setQuality(q);
  }
  resize(w, h) {
    this.stage.resize(w, h);
  }
  // Ganti mall: tokonya dibangun sekali lalu disimpan
  setMap(map) {
    if (this.map === map) return;
    if (this.store) this.scene.remove(this.store.root);
    this.map = map;
    this.store = this.stores[map.id] ||= BUILD[map.id]({ map, menu: this.menu, ...this.assets });
    this.scene.add(this.store.root);
    this.puffs.at = map.steam;
    this.setMode('bar');
  }
  setMode(m, snap = true) {
    const C = this.map.cams[m];
    this.mode = m;
    Object.assign(this.orbit, C);
    this.store.setMode(m);
    this.stage.light(C.key, this.map);
    if (snap) Object.assign(this.cur, C);
  }
  resetCam() {
    Object.assign(this.orbit, this.map.cams[this.mode]);
  }
  #input() {
    const el = this.canvas,
      P = new Map();
    let d = null,
      pinch = 0;
    const lim = () => (this.mode === 'greet' ? { p: [0.08, 0.4], d: [9, 18] } : { p: [0.42, 1.15], d: [12, 38] }),
      zoom = (k) => (this.orbit.dist = T.MathUtils.clamp(this.orbit.dist * k, ...lim().d)),
      gap = () => {
        const [a, b] = [...P.values()];
        return Math.hypot(a[0] - b[0], a[1] - b[1]);
      };
    el.addEventListener('pointerdown', (e) => {
      const p = point(e);
      P.set(e.pointerId, p);
      el.setPointerCapture(e.pointerId);
      d = P.size === 1 ? [...p, this.orbit.yaw, this.orbit.pitch] : null;
      if (P.size === 2) pinch = gap();
    });
    el.addEventListener('pointermove', (e) => {
      if (!P.has(e.pointerId)) return;
      const [x, y] = point(e);
      P.set(e.pointerId, [x, y]);
      if (P.size === 2) {
        const g = gap();
        zoom(pinch / g);
        pinch = g;
        return;
      }
      if (!d) return;
      const h = this.map.cams[this.mode];
      this.orbit.yaw = T.MathUtils.clamp(d[2] - (x - d[0]) * 0.004, h.yaw - 0.5, h.yaw + 0.5);
      this.orbit.pitch = T.MathUtils.clamp(d[3] + (y - d[1]) * 0.003, ...lim().p);
    });
    const up = (e) => {
      P.delete(e.pointerId);
      d = null;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoom(1 + e.deltaY * 0.0009);
      },
      { passive: false },
    );
  }
  isFem(seed) {
    return rng(seed)() < 0.55;
  } // sama dengan pilihan di character.js, supaya suaranya cocok

  // ---------- uap ----------
  #steam() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'),
      q = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    q.addColorStop(0, 'rgba(255,255,255,.55)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 64);
    const map = new T.CanvasTexture(c);
    this.puffs = Array.from({ length: 10 }, (_, i) => {
      const m = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 }));
      this.scene.add(m);
      return { m, o: i / 5, i };
    });
  }
  // ---------- tanda di atas kepala: senang, gelisah, kesal ----------
  #marks() {
    const S = 96,
      tex = (f) => {
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const g = c.getContext('2d');
        g.lineJoin = g.lineCap = 'round';
        f(g);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        return new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false });
      };
    this.icon = {
      love: tex((g) => {
        g.beginPath();
        g.moveTo(48, 80);
        g.bezierCurveTo(6, 50, 12, 16, 34, 18);
        g.bezierCurveTo(42, 18, 48, 26, 48, 32);
        g.bezierCurveTo(48, 26, 54, 18, 62, 18);
        g.bezierCurveTo(84, 16, 90, 50, 48, 80);
        g.lineWidth = 10;
        g.strokeStyle = '#fff8ea';
        g.stroke();
        g.fillStyle = '#c8553d';
        g.fill();
      }),
      drop: tex((g) => {
        g.beginPath();
        g.moveTo(48, 14);
        g.bezierCurveTo(70, 44, 76, 56, 70, 68);
        g.bezierCurveTo(62, 86, 34, 86, 26, 68);
        g.bezierCurveTo(20, 56, 26, 44, 48, 14);
        g.lineWidth = 9;
        g.strokeStyle = '#fff8ea';
        g.stroke();
        g.fillStyle = '#7fa6ad';
        g.fill();
      }),
      mad: tex((g) => {
        for (const [w, c] of [
          [22, '#fff8ea'],
          [11, '#b3402b'],
        ]) {
          g.lineWidth = w;
          g.strokeStyle = c;
          g.beginPath();
          for (const [a, b] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ]) {
            g.moveTo(48 + a * 32, 48 + b * 12);
            g.quadraticCurveTo(48 + a * 12, 48 + b * 12, 48 + a * 12, 48 + b * 32);
          }
          g.stroke();
        }
      }),
    };
    this.fx = [];
  }
  #mark(kind, a, life = 1.5) {
    if (this.fx.some((f) => f.a === a && f.kind === kind)) return;
    const s = new T.Sprite(this.icon[kind]);
    s.renderOrder = 9;
    s.scale.setScalar(0.001);
    this.scene.add(s);
    this.fx.push({ s, a, kind, t: 0, life });
  }

  // ---------- orang dan barang ----------
  attach(sim) {
    for (const a of this.actors.values()) this.#drop(a);
    for (const p of this.props.values()) this.scene.remove(p);
    for (const f of this.fx) this.scene.remove(f.s);
    this.fx = [];
    this.actors.clear();
    this.props.clear();
    this.sim = sim;
    this.setMap(sim.map);
    let n = this.avatar === 'soyaGirl' ? 0 : 1;
    sim.staff.forEach((s) =>
      this.#actor(s, {
        crew:
          s.me && !sim.demo
            ? [this.avatar || 'sokaGuy', { tag: (this.playerName || '').toUpperCase().slice(0, 10) || undefined }]
            : s.role === 'sm'
              ? ['soyaGirl', { tag: 'SM', skin: '#EDBE98', hair: '#2B1B14', brow: '#2B1B14', pants: '#2B231F' }]
              : [NPC[n % 5][0], { ...NPC[n++ % 5][1], tag: 'SOYA SUKA' }],
      }),
    );
    // Kalau simulasinya sudah berjalan (toko di layar awal), orang dan pesanan yang ada langsung ditampilkan
    for (const c of [...sim.customers, ...sim.passers]) this.#actor(c, { seed: c.look });
    for (const o of sim.orders) if (o.state !== 'done') for (const k of o.items) if (k.state === 'ready') this.#place(o, k);
    for (const c of sim.customers) if (['toSeat', 'eating', 'leaving'].includes(c.state) && c.order && c.carry) this.#serve(c, c.order);
    const out = (c) => {
      const a = this.actors.get(c.id);
      if (!a) return;
      this.#drop(a);
      this.actors.delete(c.id);
    };
    sim
      .on('spawn', (c) => this.#actor(c, { seed: c.look }))
      .on('passer', (c) => this.#actor(c, { seed: c.look }))
      .on('gone', out)
      .on('ready', ({ o, k }) => this.#place(o, k))
      .on('recheck', (o) => {
        this.#clear(o.uid);
        o.items.filter((k) => k.state === 'ready').forEach((k) => this.#place(o, k));
      })
      .on('merge', (o) => {
        this.#clear(o.uid);
        o.items.filter((k) => k.state === 'ready').forEach((k) => this.#place(o, k));
      })
      .on('void', (o) => this.#clear(o.uid))
      .on('lost', (c) => this.#mark('mad', c))
      .on('complaint', (i) => this.#mark('mad', i.c, 2.4))
      .on('received', ({ c, o }) => {
        this.#clear(o.uid);
        this.#serve(c, o);
        if (c.mood > 0.5) this.#mark('love', c);
      })
      .on('sit', (c) => this.#sit(c))
      .on('leaveSeat', (c) => {
        const p = this.props.get('t' + c.id);
        if (p) {
          this.scene.remove(p);
          this.props.delete('t' + c.id);
        }
        this.actors.get(c.id).cargo = null;
      });
  }
  #serve(c, o) {
    const a = this.actors.get(c.id);
    a.ch.setMood(c.mood);
    a.cargo = this.#cargo(o);
    if (c.state === 'eating') return this.#sit(c);
    a.ch.j.hold.add(a.cargo);
  }
  #sit(c) {
    const a = this.actors.get(c.id),
      s = this.map.seats[c.seat];
    if (!a.cargo) return;
    a.cargo.removeFromParent();
    a.cargo.position.set(...s.tray);
    a.cargo.rotation.y = s.face;
    a.cargo.scale.setScalar(s.tiny ? 0.6 : s.small ? 0.76 : 1);
    this.scene.add(a.cargo);
    this.props.set('t' + c.id, a.cargo);
  }
  #drop(a) {
    this.scene.remove(a.ch.root);
    a.ch.dispose?.();
  }
  #actor(a, o) {
    const ch = o.crew ? makeCrew(...o.crew) : makeCharacter(o);
    ch.root.position.set(a.x, this.map.floorY(a.x, a.z), a.z);
    ch.root.rotation.y = a.face;
    this.scene.add(ch.root);
    this.actors.set(a.id, {
      a,
      ch,
      staff: !!o.crew,
      fem: o.crew ? o.crew[0] === 'soyaGirl' : undefined,
      phone: ((o.seed || 0) >> 3) % 5 < 2,
      ox: 0,
      oz: 0,
    });
  }
  #cargo(o) {
    const g = new T.Group();
    if (o.takeaway) {
      g.add(paperBag());
      g.position.set(0, -0.1, 0.02);
      return g;
    }
    g.add(tray(0.66, 0.44));
    o.items.forEach((k, i) => {
      const p = product(k.made || k.it, this.menu, false, o.items.length === 1);
      const [x, z] = o.items.length === 1 ? [0, 0] : spots[i % 5];
      p.position.set(x, 0.02, z);
      p.scale.setScalar(o.items.length > 2 ? 0.74 : 0.86);
      g.add(p);
    });
    return g;
  }
  #place(o, k) {
    let g = this.props.get('o' + o.uid);
    if (!g) {
      const used = new Set([...this.props.entries()].filter(([n]) => n[0] === 'o').map(([, v]) => v.userData.s));
      let s = 0;
      while (used.has(s)) s++;
      g = new T.Group();
      g.userData.s = s;
      const [x, y, z, r, k = 1] = this.map.trays[s % this.map.trays.length];
      g.position.set(x, y, z);
      g.rotation.y = r;
      g.scale.setScalar(k);
      g.add(tray(0.6, 0.42));
      this.scene.add(g);
      this.props.set('o' + o.uid, g);
    }
    const i = o.items.indexOf(k),
      p = product(k.made || k.it, this.menu, o.takeaway, o.items.length === 1);
    const [x, z] = o.items.length === 1 ? [0, 0] : spots[i % 5];
    p.position.set(x * 0.92, 0.02, z);
    p.scale.setScalar(o.items.length > 2 ? 0.72 : 0.82);
    g.add(p);
  }
  #clear(no) {
    const g = this.props.get('o' + no);
    if (g) {
      this.scene.remove(g);
      this.props.delete('o' + no);
    }
  }
  // Orang yang berpapasan saling menepi sedikit. Hanya geser gambar, jalurnya di simulasi tetap.
  #apart(dt) {
    const L = this.walkers;
    for (const p of L) p.px = p.pz = 0;
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const p = L[i],
          q = L[j],
          dx = p.a.x + p.ox - q.a.x - q.ox,
          dz = p.a.z + p.oz - q.a.z - q.oz,
          d = Math.hypot(dx, dz);
        if (d > 0.52 || d < 1e-4) continue;
        const k = (0.52 - d) / d;
        // Yang sedang diam (duduk, antre, bekerja) tidak ikut bergeser
        if (p.a.moving) ((p.px += dx * k), (p.pz += dz * k));
        if (q.a.moving) ((q.px -= dx * k), (q.pz -= dz * k));
      }
    for (const p of L) {
      const l = Math.hypot(p.px, p.pz),
        m = l > 0.2 ? 0.2 / l : 1;
      p.ox = damp(p.ox, p.px * m, 6, dt);
      p.oz = damp(p.oz, p.pz * m, 6, dt);
    }
  }

  update(dt, panel) {
    this.t += dt;
    const sim = this.sim,
      at = this.puffs.at || [];
    for (const p of this.puffs) {
      const s = at[p.i % Math.max(1, at.length)],
        k = (this.t * 0.32 + p.o) % 1;
      p.m.visible = !!s;
      if (!s) continue;
      p.m.position.set(s[0] + Math.sin(k * 5 + p.o * 9) * 0.05, s[1] + k * 0.6, s[2]);
      p.m.scale.setScalar(0.12 + k * 0.26);
      p.m.material.opacity = Math.sin(k * Math.PI) * 0.3;
    }
    if (sim) {
      if (dt || !this.lit) this.stage.time(sim.t);
      this.lit = true;
      this.walkers = [...this.actors.values()];
      this.#apart(dt);
      for (const rec of this.walkers) this.#pose(rec, dt, sim);
      this.#doors(dt);
    }
    for (const f of [...this.fx]) {
      f.t += dt;
      const k = f.t / f.life,
        r = this.actors.get(f.a.id);
      if (k >= 1 || !r) {
        this.scene.remove(f.s);
        this.fx.splice(this.fx.indexOf(f), 1);
        continue;
      }
      const s = Math.min(1, f.t * 6) * (k > 0.8 ? (1 - k) * 5 : 1) * 0.3;
      f.s.scale.setScalar(Math.max(0.001, s * (1 + Math.sin(f.t * 9) * 0.05)));
      f.s.position.set(r.ch.root.position.x + 0.26, r.ch.root.position.y + 1.62 + k * 0.28, r.ch.root.position.z);
    }
    this.#camera(dt, panel);
  }
  // Pintu membuka untuk orang yang memang akan melewatinya, bukan untuk semua yang berdiri di dekatnya
  #doors(dt) {
    for (const d of this.store.doors || []) {
      const on = this.walkers.some(({ a, staff }) => {
        const l = Math.hypot(a.x - d.x, a.z - d.z);
        if (staff !== d.staff || !a.moving || l > 2.6) return false;
        return l < 0.6 || a.path.slice(0, 6).some((p) => d.side(...p) !== d.side(a.x, a.z));
      });
      d.k = damp(d.k || 0, on ? 1 : 0, on ? 7 : 2.8, dt);
      d.set(d.k);
    }
  }
  #pose(rec, dt, sim) {
    const { a, ch, staff, phone } = rec,
      root = ch.root,
      x = a.x + rec.ox,
      z = a.z + rec.oz;
    root.position.set(x, damp(root.position.y, this.map.floorY(x, z), 9, dt), z);
    let df = a.face - root.rotation.y;
    df = Math.atan2(Math.sin(df), Math.cos(df));
    root.rotation.y += df * (1 - Math.exp(-dt * 10));
    let anim = 'idle',
      carry = false,
      moving = !!a.moving;
    ch.talking = false;
    if (staff) {
      anim = a.anim === 'carry' ? 'idle' : a.anim;
      carry = !!a.carrying;
      if (a.carrying && !rec.held) {
        rec.held = product(a.carrying.made || a.carrying.it, this.menu, false);
        ch.j.hold.add(rec.held);
      }
      if (!a.carrying && rec.held) {
        rec.held.removeFromParent();
        rec.held = null;
      }
      if (a.anim === 'call' && sim.lastCalled) ch.setNumber(sim.lastCalled.no);
      ch.talking = a.anim === 'call' || a.anim === 'wave' || (a.role === 'sm' && a.anim === 'attend') || (a.me && !!sim.talkTo);
      if (sim.done && !a.moving) anim = 'cheer';
      ch.expr = a.me && sim.free && !sim.done && !sim.taskAt(a.post) ? (Math.sin(this.t * 0.4) > 0.6 ? 'thinking' : null) : null;
    } else {
      const sp = a.speechUntil > sim.sec && a.state === 'queue';
      if (a.hold > 0) {
        anim = a.mood > 0.5 ? 'happy' : a.mood < 0 ? 'impatient' : 'idle';
        ch.setMood(a.mood);
      } else if (a.state === 'called') {
        ch.setMood(a.patience > 40 ? 0.7 : 0);
      } else if (a.state === 'queue') {
        anim = sp ? 'talk' : a.patience < 38 ? 'impatient' : a !== sim.queue[0] && phone ? 'phone' : 'idle';
        ch.talking = sp;
        ch.setMood(a.patience > 55 ? 0.7 : a.patience > 30 ? 0 : -0.8);
      } else if (a.state === 'waiting') {
        anim = a.patience < 30 ? 'impatient' : phone ? 'phone' : 'idle';
        ch.setMood(a.patience > 45 ? 0.4 : a.patience > 22 ? 0 : -0.7);
      } else if (a.state === 'complaint') {
        anim = 'impatient';
        ch.setMood(sim.issue?.called && sim.issue.solve > 1.6 ? 0.3 : -1);
        ch.talking = !(sim.issue?.solve > 0.4);
      } else if (a.state === 'stop') {
        anim = 'idle';
        ch.setMood(0.3);
      } else if (a.state === 'walk') {
        ch.setMood(0.3);
      } else if (a.state === 'eating') {
        ch.setMood(a.mood > 0 ? 1 : 0.2);
        anim = phone && sim.sec - a.sat0 < 5 ? 'photo' : 'eat';
      } else if (a.state === 'toSeat' && a.path.length === 1 && this.map.seats[a.seat].slide) {
        // Bangku panjang: duduk dulu, lalu bergeser ke tempatnya
        anim = 'sit';
        moving = false;
        a.face = this.map.seats[a.seat].face;
      }
      if ((a.state === 'queue' || a.state === 'waiting') && a.patience < 30 && !a.fret) {
        a.fret = true;
        this.#mark('drop', a, 2.2);
      }
      carry = (a.state === 'toSeat' || a.state === 'leaving') && !!rec.cargo;
    }
    ch.update(dt, this.t + (a.n || 0), { moving, speed: a.speed, anim, carry });
  }
  // Kamera mendekat ke tempat kerja, dan bergeser supaya pelanggan tidak tertutup panel
  #camera(dt, panel) {
    const cu = this.cur,
      o = this.orbit,
      M = this.map,
      bar = this.mode === 'bar',
      greet = this.mode === 'greet',
      // Di layar awal, tokonya dipaskan ke bagian layar yang tidak tertutup panel
      w = this.sway ? (this.w - Math.abs(panel.x)) / (this.h - panel.y) : this.w / this.h,
      pt = stacked(this.stage),
      till = this.focus === 'till' && !greet,
      q = till ? (bar ? M.focus.till : M.focus.tillFront) : bar && M.focus[this.focus],
      wide = w < 1.5 ? Math.min(greet ? 1.3 : 1.9, 1.5 / w) : 1,
      fg = (q ? 1 : wide) * Math.max(1, cu.dist / 26);
    this.scene.fog.near = 34 * fg;
    this.scene.fog.far = 62 * fg;
    const near = Math.min(1.25, wide),
      sway = this.sway ? Math.sin(this.t * 0.09) * 0.22 : 0,
      T0 = q
        ? {
            x: q.x,
            y: q.y,
            z: q.z,
            dist: q.d * (pt && q.pd ? q.pd : near),
            pitch: (q.p ?? o.pitch) + (q.p ? (o.pitch - M.cams[this.mode].pitch) * 0.5 : 0),
            yaw: q.yaw === undefined ? o.yaw : q.yaw + o.yaw - M.cams.bar.yaw,
          }
        : { x: o.x, y: o.y, z: o.z, dist: o.dist * wide, pitch: o.pitch, yaw: o.yaw + sway };
    // Layar HP tegak: jangan mengecilkan seluruh toko, ikuti pos pemain saja
    if (!q && w < 0.8 && !this.sway && !greet && this.sim) {
      const p = this.sim.me.post === 'cashier' ? M.cashier : this.sim.me.post === 'bar' ? M.barHome : M.sendoff;
      T0.x = o.x + (p[0] - o.x) * 0.7;
      T0.z = o.z + (p[1] - o.z) * 0.7;
      T0.dist = o.dist * 1.12;
      T0.pitch = Math.min(1.15, o.pitch + 0.14);
    }
    cu.yaw = damp(cu.yaw, T0.yaw, 4, dt);
    cu.pitch = damp(cu.pitch, T0.pitch, 4, dt);
    cu.dist = damp(cu.dist, T0.dist, 3.4, dt);
    cu.x = damp(cu.x, T0.x, 3.4, dt);
    cu.y = damp(cu.y, T0.y, 3.4, dt);
    cu.z = damp(cu.z, T0.z, 3.4, dt);
    cu.off = damp(cu.off, panel.x, 5, dt);
    cu.offY = damp(cu.offY, panel.y, 5, dt);
    const cp = Math.cos(cu.pitch);
    this.cam.position.set(cu.x + Math.sin(cu.yaw) * cp * cu.dist, cu.y + Math.sin(cu.pitch) * cu.dist, cu.z + Math.cos(cu.yaw) * cp * cu.dist);
    this.cam.lookAt(cu.x, cu.y, cu.z);
    this.cam.setViewOffset(this.w, this.h, cu.off / 2, cu.offY / 2, this.w, this.h);
  }
  // Foto kecil produk untuk panel kerja, digambar sekali per isi lalu disimpan
  thumb(it, take = false) {
    const key = this.menu.key(it) + it.kind + take;
    if (!this.shots.has(key)) {
      const p = product(it, this.menu, take),
        [eye, look] =
          it.kind === 'drink'
            ? [
                [0, 0.34, 0.86],
                [0, take ? 0.14 : 0.105, 0],
              ]
            : it.kind === 'dessert'
              ? [
                  [0, 0.72, 0.8],
                  [0, 0.05, 0],
                ]
              : [
                  [0, 1.05, 0.86],
                  [0, 0.05, 0],
                ];
      this.shots.set(key, this.stage.shot(p, eye, look));
      if (this.shots.size > 160) this.shots.delete(this.shots.keys().next().value);
    }
    return this.shots.get(key);
  }
  // Menyiapkan model dan foto produk satu per satu saat senggang
  *warm() {
    const M = this.menu,
      L = [
        ...M.drinks.flatMap((d) => [
          { kind: 'drink', id: d.id, sugar: '100% SUGAR', ice: '100% ICE' },
          { kind: 'drink', id: d.id, sugar: '100% SUGAR', ice: 'HOT' },
        ]),
        ...M.desserts.map((d) => ({ kind: 'dessert', id: d.id })),
        ...M.sets.map((s) => ({ kind: 'set', id: s.id })),
      ];
    for (const it of L)
      for (const take of [false, true]) {
        this.thumb(it, take);
        yield;
      }
  }
  render() {
    this.stage.render();
  }
  project(x, y, z) {
    const v = (this.v3 ||= new T.Vector3()).set(x, y, z).project(this.cam);
    return [(v.x * 0.5 + 0.5) * this.w, (-v.y * 0.5 + 0.5) * this.h];
  }
}
