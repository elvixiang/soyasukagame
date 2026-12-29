// Menerjemahkan keadaan simulasi menjadi dunia 3D. Tidak mengubah aturan permainan.
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildStore } from './store.js';
import { makeCharacter } from './character.js';
import { rng } from '../sim/sim.js';
import { makeCrew } from './crew.js';
import { product, tray, paperBag } from './food.js';
import { X, Z, seats, floorY } from '../sim/layout.js';

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// Tiga sudut kamera: dari dalam bar, dari depan, dan dari mall saat jadi greeter
const CAMS = { bar: { yaw: Math.PI + 0.16, pitch: 0.7, dist: 25, x: 0, y: 0.7, z: 0.7, key: [-7, 13, -8.5] }, front: { yaw: 0.1, pitch: 0.72, dist: 25.5, x: 0, y: 0.6, z: 0.2, key: [7.5, 13, 10] }, greet: { yaw: -1.32, pitch: 0.17, dist: 13.5, x: -8.3, y: 1.75, z: -0.2, key: [-11, 11, 6] } };
// Kamera mendekat ke tempat kerja: meja minuman, topping bar, display dessert, dan pick up
const FOCUS = { drink: { x: X(1010), y: 1.35, z: Z(520), d: 10.5, p: 0.42, a: 0.06, m: 0.9 }, seal: { x: X(1420), y: 1.35, z: Z(520), d: 9, p: 0.42, a: -0.1, m: 0.9 }, bowl: { x: X(1105), y: 1.05, z: Z(660), d: 8.5, p: 0.78, a: 0.34, m: 1 }, dessert: { x: X(1237), y: 1.1, z: Z(660), d: 8.5, p: 0.6, a: 0.3, m: 1 }, check: { x: X(1372), y: 1.2, z: Z(690), d: 9, p: 0.55, a: 0.3, m: 1 } };
const spots = [[-0.17, -0.05], [0.17, 0.05], [0.0, 0.12], [0.2, -0.13], [-0.2, 0.13]];

export class View {
  constructor(canvas, assets) {
    this.canvas = canvas; this.assets = assets; const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.98;
    const s = (this.scene = new T.Scene()); s.background = new T.Color('#e6d3b4'); s.fog = new T.Fog('#e6d3b4', 34, 62); const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture; s.environmentIntensity = 0.3;
    s.add(new T.HemisphereLight('#fff3df', '#b8976c', 0.72)); const key = (this.key = new T.DirectionalLight('#ffe2ba', 2.5)); key.target.position.set(0, 0, 0.3); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); const c = key.shadow.camera; c.left = -13; c.right = 13; c.top = 12; c.bottom = -12; c.near = 1; c.far = 42; key.shadow.radius = 5; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.022; s.add(key, key.target);
    this.fill = new T.DirectionalLight('#e9e4dc', 0.42); s.add(this.fill); for (const [x, y, z, i] of [[X(930), 2.6, Z(590), 5], [X(1180), 2.6, Z(590), 5], [X(1420), 2.6, Z(590), 5], [X(1560), 2.2, Z(980), 6]]) { const p = new T.PointLight('#ffcb8c', i, 6, 1.7); p.position.set(x, y, z); s.add(p); }
    this.cam = new T.PerspectiveCamera(25, 1, 1, 90); this.mode = 'bar'; this.orbit = { ...CAMS.bar }; this.cur = { ...this.orbit, off: 0, offY: 0 }; this.actors = new Map(); this.props = new Map(); this.t = 0; this.quality = 'high'; this.fx = [];
    this.#input();
  }
  setMenu(menu) { this.menu = menu; this.store = buildStore({ menu, ...this.assets }); this.scene.add(this.store.root); this.setMode('bar', true); this.#steam(); }
  setMode(m, snap = true) { this.mode = m; Object.assign(this.orbit, CAMS[m]); this.store.setMode(m); this.key.position.set(...CAMS[m].key); this.fill.position.set(-CAMS[m].key[0], 7, -CAMS[m].key[2]); if (snap) Object.assign(this.cur, CAMS[m]); }
  #steam() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const map = new T.CanvasTexture(c);
    this.puffs = []; for (const [x, y] of [[X(1130), 1.62], [X(1474), 1.75]]) for (let i = 0; i < 6; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); this.scene.add(m); this.puffs.push({ m, x, y, o: i / 6 }); }
  }
  #input() {
    let d = null; const el = this.canvas; el.addEventListener('pointerdown', (e) => { d = [e.clientX, e.clientY, this.orbit.yaw, this.orbit.pitch]; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', (e) => { if (!d) return; const h = CAMS[this.mode]; this.orbit.yaw = T.MathUtils.clamp(d[2] - (e.clientX - d[0]) * 0.004, h.yaw - 0.45, h.yaw + 0.45); this.orbit.pitch = T.MathUtils.clamp(d[3] + (e.clientY - d[1]) * 0.003, this.mode === 'greet' ? 0.08 : 0.42, this.mode === 'greet' ? 0.4 : 1.15); }); const up = () => (d = null); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.orbit.dist = T.MathUtils.clamp(this.orbit.dist * (1 + e.deltaY * 0.0009), this.mode === 'greet' ? 9 : 12, this.mode === 'greet' ? 18 : 32); }, { passive: false });
  }
resetCam() { Object.assign(this.orbit, CAMS[this.mode]); }
  isFem(seed) { return rng(seed)() < 0.55; } // sama dengan pilihan di character.js, supaya suaranya cocok
  resize(w, h) {
    this.w = w; this.h = h; const pr = Math.min(devicePixelRatio || 1, this.quality === 'high' ? 1.75 : 1.25); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.composer?.dispose(); if (this.quality === 'high') { const rt = new T.WebGLRenderTarget(w * pr, h * pr, { type: T.HalfFloatType, samples: 4 }); const c = (this.composer = new EffectComposer(this.r, rt)); c.setPixelRatio(pr); c.setSize(w, h); c.addPass(new RenderPass(this.scene, this.cam)); const ao = (this.ao = new GTAOPass(this.scene, this.cam, w, h)); ao.blendIntensity = 0.85; ao.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 0.7, scale: 1.05, samples: 12, screenSpaceRadius: false }); const ov = ao.overrideVisibility.bind(ao); ao.overrideVisibility = () => { ov(); this.scene.traverse((o) => { if (o.isSprite || (o.isMesh && o.material.transparent)) o.visible = false; }); }; c.addPass(ao); c.addPass(new OutputPass()); } else this.composer = null;
  }
  setQuality(q) { if (this.quality === q) return; this.quality = q; this.key.shadow.mapSize.setScalar(q === 'high' ? 4096 : 2048); this.key.shadow.map?.dispose(); this.key.shadow.map = null; this.resize(this.w, this.h); }

  attach(sim) {
    for (const a of this.actors.values()) { this.scene.remove(a.ch.root); a.ch.dispose?.(); } for (const p of this.props.values()) this.scene.remove(p); this.actors.clear(); this.props.clear(); this.sim = sim;
    const V = [['sokaGuy', { skin: '#DCA77E', hair: '#3A241A' }], ['soyaGirl', { skin: '#E3B086', hair: '#3B2318', brow: '#3B2318' }], ['sokaGuy', { skin: '#C98E63', hair: '#1D1310' }], ['soyaGirl', { skin: '#F0C6A0', hair: '#4A2C1E', brow: '#4A2C1E' }], ['sokaGuy', { skin: '#EDBE98', hair: '#4A3022' }]]; let n = this.avatar === 'soyaGirl' ? 0 : 1;
    sim.staff.forEach((s) => this.#actor(s, { crew: s.me ? [this.avatar || 'sokaGuy', { tag: (this.playerName || '').toUpperCase().slice(0, 10) || undefined }] : s.role === 'sm' ? ['soyaGirl', { tag: 'SM', skin: '#EDBE98', hair: '#2B1B14', brow: '#2B1B14', pants: '#2B231F' }] : [V[n % 5][0], { ...V[n++ % 5][1], tag: 'SOYA SUKA' }] }));
    sim.on('spawn', (c) => this.#actor(c, { seed: c.look })); sim.on('passer', (c) => this.#actor(c, { seed: c.look })); sim.on('gone', (c) => { const a = this.actors.get(c.id); if (a) { this.scene.remove(a.ch.root); a.ch.dispose?.(); this.actors.delete(c.id); } });
    sim.on('ready', ({ o, k }) => this.#place(o, k)); sim.on('recheck', (o) => { this.#clear(o.uid); o.items.filter((k) => k.state === 'ready').forEach((k) => this.#place(o, k)); });
    sim.on('merge', (o) => { this.#clear(o.uid); o.items.filter((k) => k.state === 'ready').forEach((k) => this.#place(o, k)); }).on('void', (o) => this.#clear(o.uid));
    sim.on('received', ({ c, o }) => { this.#clear(o.uid); const a = this.actors.get(c.id); a.ch.setMood(c.mood); a.cargo = this.#cargo(o); a.ch.j.hold.add(a.cargo); });
    sim.on('sit', (c) => { const a = this.actors.get(c.id), s = seats[c.seat]; if (!a.cargo) return; a.cargo.removeFromParent(); a.cargo.position.set(s.tray[0], s.tray[1], s.tray[2]); a.cargo.rotation.y = s.face; if (s.small) a.cargo.scale.setScalar(s.tiny ? 0.6 : 0.76); this.scene.add(a.cargo); this.props.set('t' + c.id, a.cargo); });
    sim.on('leaveSeat', (c) => { const p = this.props.get('t' + c.id); if (p) { this.scene.remove(p); this.props.delete('t' + c.id); } this.actors.get(c.id).cargo = null; });
  }
  #actor(a, o) { const ch = o.crew ? makeCrew(...o.crew) : makeCharacter(o); ch.root.position.set(a.x, floorY(a.x, a.z), a.z); ch.root.rotation.y = a.face; this.scene.add(ch.root); this.actors.set(a.id, { a, ch, staff: !!o.crew, phone: ((o.seed || 0) >> 3) % 5 < 2 }); }
  #cargo(o) { const g = new T.Group(); if (o.takeaway) { g.add(paperBag()); g.position.set(0, -0.1, 0.02); return g; } g.add(tray(0.66, 0.44)); o.items.forEach((k, i) => { const p = product(k.made || k.it, this.menu, false, o.items.length === 1); const [x, z] = o.items.length === 1 ? [0, 0] : spots[i % 5]; p.position.set(x, 0.02, z); p.scale.setScalar(o.items.length > 2 ? 0.74 : 0.86); g.add(p); }); return g; }
  #place(o, k) {
    let g = this.props.get('o' + o.uid); if (!g) { const used = new Set([...this.props.entries()].filter(([n]) => n[0] === 'o').map(([, v]) => v.userData.s)); let s = 0; while (used.has(s)) s++; g = new T.Group(); g.userData.s = s; const S = this.store; g.position.set(S.pickX - 0.42 + (s % 3) * 0.62, S.counterY + (s > 2 ? 0.02 : 0), S.pickZ + (s > 2 ? -0.24 : 0.12)); const t = tray(0.6, 0.42); g.add(t); this.scene.add(g); this.props.set('o' + o.uid, g); }
    const i = o.items.indexOf(k), p = product(k.made || k.it, this.menu, o.takeaway, o.items.length === 1); const [x, z] = o.items.length === 1 ? [0, 0] : spots[i % 5]; p.position.set(x * 0.92, 0.02, z); p.scale.setScalar(o.items.length > 2 ? 0.72 : 0.82); g.add(p);
  }
  #clear(no) { const g = this.props.get('o' + no); if (g) { this.scene.remove(g); this.props.delete('o' + no); } }

  update(dt, panel) {
    this.t += dt; for (const p of this.puffs) { const k = (this.t * 0.32 + p.o) % 1; p.m.position.set(p.x + Math.sin(k * 5 + p.o * 9) * 0.05, p.y + k * 0.6, Z(487)); p.m.scale.setScalar(0.12 + k * 0.26); p.m.material.opacity = Math.sin(k * Math.PI) * 0.3; } const sim = this.sim, cu = this.cur, o = this.orbit; if (sim) for (const { a, ch, staff, phone, ...rest } of this.actors.values()) {
      const root = ch.root; const py = root.position.y; root.position.set(a.x, damp(py, floorY(a.x, a.z), 9, dt), a.z); let df = a.face - root.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); root.rotation.y += df * (1 - Math.exp(-dt * 10)); let anim = 'idle', carry = false; ch.talking = false;
      if (staff) { anim = a.anim === 'carry' ? 'idle' : a.anim; carry = !!a.carrying; const rec = this.actors.get(a.id); if (a.carrying && !rec.held) { rec.held = product(a.carrying.made || a.carrying.it, this.menu, false); ch.j.hold.add(rec.held); } if (!a.carrying && rec.held) { rec.held.removeFromParent(); rec.held = null; } if (a.anim === 'call' && sim.lastCalled) ch.setNumber(sim.lastCalled.no); ch.talking = a.anim === 'call' || a.anim === 'wave' || (a.role === 'sm' && a.anim === 'attend') || (a.me && !!sim.talkTo); if (sim.done && !a.moving) anim = 'cheer'; ch.expr = a.me && sim.free && !sim.done && !sim.taskAt(a.post) ? (Math.sin(this.t * 0.4) > 0.6 ? 'thinking' : null) : null; }
      else {
        const sp = a.speechUntil > sim.sec && a.state === 'queue'; if (a.hold > 0) { anim = a.mood > 0.5 ? 'happy' : a.mood < 0 ? 'impatient' : 'idle'; ch.setMood(a.mood); } else if (a.state === 'called') { ch.setMood(a.patience > 40 ? 0.7 : 0); } else if (a.state === 'queue') { anim = sp ? 'talk' : a.patience < 38 ? 'impatient' : a !== sim.queue[0] && phone ? 'phone' : 'idle'; ch.talking = sp; ch.setMood(a.patience > 55 ? 0.7 : a.patience > 30 ? 0 : -0.8); } else if (a.state === 'waiting') { anim = a.patience < 30 ? 'impatient' : phone ? 'phone' : 'idle'; ch.setMood(a.patience > 45 ? 0.4 : a.patience > 22 ? 0 : -0.7); } else if (a.state === 'complaint') { anim = 'impatient'; ch.setMood(sim.issue?.called && sim.issue.solve > 1.6 ? 0.3 : -1); ch.talking = !(sim.issue?.solve > 0.4); } else if (a.state === 'stop') { anim = 'idle'; ch.setMood(0.3); } else if (a.state === 'walk') { ch.setMood(0.3); } else if (a.state === 'eating') { ch.setMood(a.mood > 0 ? 1 : 0.2); anim = phone && sim.sec - a.sat0 < 5 ? 'photo' : 'eat'; }
        carry = (a.state === 'toSeat' || a.state === 'leaving') && !!this.actors.get(a.id).cargo; }
      ch.update(dt, this.t + (a.n || 0), { moving: !!a.moving, speed: a.speed, anim, carry });
    }
    // Kamera: mendekat ke kasir saat melayani, dan bergeser supaya pelanggan tidak tertutup layar POS
    const f = this.focus === 'till' && this.mode !== 'greet', q = this.mode === 'bar' && FOCUS[this.focus], w = this.w / this.h, pt = this.w <= 820; const bar = this.mode === 'bar', wide = w < 1.5 ? Math.min(this.mode === 'greet' ? 1.3 : 1.9, 1.5 / w) : 1; const fg = f || q ? 1 : wide, near = Math.min(1.25, wide), tx = q ? q.x : f ? X(890) : o.x, tz = q ? q.z : f ? Z(bar ? 742 : 760) : o.z, ty = q ? q.y + (pt ? q.pt || 0 : 0) : f ? (pt ? 1.5 : 1.45) : o.y, td = q ? q.d * (pt ? q.m || 1 : near) : f ? (bar ? 9 : 11) * near : o.dist * wide, tp = q ? q.p : f && bar ? 0.36 : o.pitch, tyaw = q ? CAMS.bar.yaw + q.a : f && bar ? o.yaw + 0.3 : o.yaw; this.scene.fog.near = 34 * fg; this.scene.fog.far = 62 * fg;
    cu.yaw = damp(cu.yaw, tyaw, 4, dt); cu.pitch = damp(cu.pitch, tp, 4, dt); cu.dist = damp(cu.dist, td, 3.4, dt); cu.x = damp(cu.x, tx, 3.4, dt); cu.y = damp(cu.y, ty, 3.4, dt); cu.z = damp(cu.z, tz, 3.4, dt); cu.off = damp(cu.off, panel.x, 5, dt); cu.offY = damp(cu.offY, panel.y, 5, dt);
    const cp = Math.cos(cu.pitch); this.cam.position.set(cu.x + Math.sin(cu.yaw) * cp * cu.dist, cu.y + Math.sin(cu.pitch) * cu.dist, cu.z + Math.cos(cu.yaw) * cp * cu.dist); this.cam.lookAt(cu.x, cu.y, cu.z); this.cam.setViewOffset(this.w, this.h, cu.off / 2, cu.offY / 2, this.w, this.h);
  }
  // Foto kecil produk untuk panel kerja, digambar sekali per isi lalu disimpan
  thumb(it, take = false) {
    const key = this.menu.key(it) + it.kind + take; this.shots ||= new Map(); if (this.shots.has(key)) return this.shots.get(key);
    if (!this.studio) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(220, 220, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.82; const s = new T.Scene(); s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.05).texture; s.environmentIntensity = 0.32; s.add(new T.HemisphereLight('#fff3df', '#b8976c', 0.85)); const k = new T.DirectionalLight('#fff0d8', 2.2); k.position.set(-1, 2, 1.4); s.add(k); this.studio = { r, s, c: new T.PerspectiveCamera(24, 1, 0.1, 10) }; }
    const { r, s, c } = this.studio, p = product(it, this.menu, take), drink = it.kind === 'drink'; p.position.set(0, 0, 0); p.scale.setScalar(1); s.add(p); if (drink) { c.position.set(0, 0.34, 0.86); c.lookAt(0, take ? 0.14 : 0.105, 0); } else if (it.kind === 'dessert') { c.position.set(0, 0.72, 0.8); c.lookAt(0, 0.05, 0); } else { c.position.set(0, 1.05, 0.86); c.lookAt(0, 0.05, 0); } r.render(s, c); const u = r.domElement.toDataURL(); s.remove(p); this.shots.set(key, u); return u;
  }
  render() { if (this.composer) this.composer.render(); else this.r.render(this.scene, this.cam); }
  lineup(items, takeaway) { items.forEach((it, i) => { const p = product(it, this.menu, takeaway); p.position.set((i % 7) * 0.62 - 1.9, 0.02, 7.4 + Math.floor(i / 7) * 0.62); this.scene.add(p); }); } // dipakai untuk memeriksa model produk
  project(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam); return [(v.x * 0.5 + 0.5) * this.w, (-v.y * 0.5 + 0.5) * this.h]; }
}
