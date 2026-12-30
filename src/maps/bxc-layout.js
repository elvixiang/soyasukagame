// Penghubung toko BXC dengan game: titik berdiri, antrean, kursi, jalur jalan, dan kamera.
// Dari BXC_MAP (bxc-map.js): urutan station, meja belakang, antrean, pintu masuk dan keluar, arah kamera.
// Dari denah desain (bxc-plan.js): dinding, counter, meja, kursi, pintu ke teras, dan pintu kru.
import { BXC_MAP as M } from './bxc.js';
import * as P from './bxc-plan.js';
import { Nav, Field, inPoly, segDist, boxDist } from './nav.js';

// Pusat toko digeser ke tengah dunia 3D, supaya lampu dan bayangan sama dengan MOI
export const CENTER = [8, 7];
export const W = ([x, y]) => [x - CENTER[0], CENTER[1] - y];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  // Arah hadap di dunia 3D, dari arah di denah
  turn = ([x, y]) => Math.atan2(x, -y),
  look = (a, b) => turn([b[0] - a[0], b[1] - a[1]]),
  segs = (L) => L.slice(1).map((p, i) => [...L[i], ...p]),
  Zn = M.zones,
  S = P.SLANT;

// ---------- station ----------
// Station di counter miring: s = jarak dari sudut, m = jarak kru dari sisi pelanggan. Topping dan paste persis di titik BXC_MAP,
// syrup dan base digeser paling jauh 30 cm supaya berdiri di atas meja, bukan di sela alat.
const slant = (s, m) => ({ staff: S.at(s, m), customer: S.at(s, -0.4), counter: S.at(s, 0.46) });
export const Q = {
  ...M.stations,
  cashier: { ...M.stations.cashier, staff: [7.13, 1.67], counter: [7.13, 0.98] },
  dessertDisplay: { ...M.stations.dessertDisplay, staff: [8.3, 1.7], counter: [8.3, 0.98] },
  topping: slant(1.81, 1.42),
  paste: slant(2.24, 1.42),
  syrup: slant(3.24, 1.28),
  base: slant(3.755, 1.28),
  pickup: slant(4.72, 1.24),
};
const gate = (P.PARTS.gate[0] + P.PARTS.gate[1]) / 2;
export const GATE = { at: S.at(gate), in: S.at(gate, 0.6), out: S.at(gate, -0.6) }; // pintu kru
export const DOOR = {
  // pintu teras
  a: P.GLASS.at(P.DOOR.from),
  b: P.GLASS.at(P.DOOR.to),
  at: P.GLASS.at((P.DOOR.from + P.DOOR.to) / 2),
};
const nearSlant = (x, y) => [(x - S.a[0]) * S.u[0] + (y - S.a[1]) * S.u[1], (x - S.a[0]) * S.n[0] + (y - S.a[1]) * S.n[1]]; // titik denah menjadi [s, m]
const inGate = (x, y) => {
  const [s, m] = nearSlant(x, y);
  return Math.abs(s - gate) < 0.3 && Math.abs(m) < 0.75;
};

// ---------- bentuk toko ----------
export const TABLES = P.TABLES;
const WALLS = [...[P.BOOTH, P.SIGN].map((l) => [...l.at(-0.3, -0.09), ...l.at(l.len + 0.12, -0.09)]), M.walls[2], M.walls[3], M.walls[5], M.walls[6]],
  FACADE = [[P.FRONT.open[1], 0.3, P.FRONT.right, 0.3]],
  GLASS = [
    [...P.GLASS.a, ...DOOR.a],
    ...segs([DOOR.b, ...P.CURVE]),
    // Daun pintu yang terbuka ke arah teras
    ...[
      [DOOR.a, 0.14],
      [DOOR.b, -0.14],
    ].map(([p, k]) => [...p, ...P.GLASS.at((p === DOOR.a ? P.DOOR.from : P.DOOR.to) + k * 0.5, -0.6)]),
  ],
  PANELS = [...segs(P.OUTER.main), ...segs(P.OUTER.end), ...segs(P.OUTER.right), ...segs(P.OUTER.display)],
  RAIL = segs(P.RAIL),
  // Daerah bar, dapur, dan ruang belakang: semua yang ada di balik counter
  BAR = [...P.OUTER.right, ...P.OUTER.main.slice(1), ...P.OUTER.end, [11.14, 8.34], [14.86, 8.34], [14.55, 5.61], [14.33, 0]],
  // Alat di balik panel: topping bar lebih dalam daripada meja, lemari pendingin punya pintu
  UNITS = [
    [...P.PARTS.topping, 1.1],
    [...P.PARTS.block, 0.94],
  ].map(([a, b, d]) => {
    const [x, y] = S.at((a + b) / 2, d / 2);
    return { x, y, w: b - a, d, rot: S.rot };
  }),
  BOX = (b) => ({ x: (b.x1 + b.x2) / 2, y: (b.y1 + b.y2) / 2, w: b.x2 - b.x1, d: b.y2 - b.y1, rot: 0 }),
  STOOL = (s) => (s.kind === 'round' ? { ...s, w: 0.3, d: 0.3 } : { ...s, w: 0.4, d: 0.4 });

// ---------- jalur jalan ----------
const R = 0.17;
const guestArea = (x, y) => (y <= 0.02 && y > -4.9) || (inPoly(P.INSIDE, x, y) && !inPoly(BAR, x, y)) || inPoly(P.DECK, x, y);
const block = new Field();
for (const w of [...WALLS, ...FACADE]) block.seg(w, w[1] === 0.3 ? 0.3 : 0.09, 0.13);
for (const g of GLASS) block.seg(g, 0.03, R - 0.03);
for (const g of RAIL) block.seg(g, 0.2, 0.13);
for (const c of [...P.COLUMNS, ...P.POSTS.map((p) => ({ ...p, d: p.w, rot: P.GLASS.rot }))]) block.box(c, 0.13);
for (const p of P.PARTITIONS) block.seg([...p.a, ...p.b], 0.1, 0.2);
for (const f of PANELS) block.seg(f, 0, R - 0.01);
block.seg([...S.at(P.PARTS.gate[0]), ...S.at(P.PARTS.gate[1])], 0, R - 0.01);
for (const p of [P.PLANTER, P.WEDGE]) block.poly(p, 0.14);
for (const t of TABLES) block.box(t, 0.12);
for (const b of P.BENCHES) block.box(b, 0.07);
for (const s of P.STOOLS) block.box(STOOL(s), 0.07);
const guestFree = (x, y) => guestArea(x, y) && !block.hit(x, y);

const crewBlock = new Field();
for (const w of M.walls.slice(2)) crewBlock.seg(w, 0.075, 0.12);
for (const f of PANELS) crewBlock.seg(f, P.PANEL, 0.1);
crewBlock.poly(P.CORNER, 0.14);
for (const u of UNITS) crewBlock.box(u, 0.14);
crewBlock.box({ ...P.DISPLAY, rot: 0 }, 0.14);
for (const b of M.counter.back) crewBlock.box(BOX(b), 0.14);
for (const k of ['kitchen', 'backRoom']) crewBlock.poly(Zn[k].poly, 0.1);
const crewFree = (x, y) => inGate(x, y) || (inPoly(BAR, x, y) && !crewBlock.hit(x, y));

const flip = (f) => (x, z) => f(x + CENTER[0], CENTER[1] - z);
let _guest, _crew;
const guest = () =>
    (_guest ||= new Nav({
      x0: -0.6 - CENTER[0],
      x1: 15.6 - CENTER[0],
      z0: CENTER[1] - 18.2,
      z1: CENTER[1] + 1.7,
      cell: 0.1,
      free: flip(guestFree),
    }).keep(...W(M.entry))),
  crew = () => (_crew ||= new Nav({ x0: -2.6, x1: 6.7, z0: -0.4, z1: 6.6, cell: 0.08, free: flip(crewFree) }).keep(...W([9.0, 3.4])));

const entry = W([M.entry[0], -0.4]),
  exitIn = W([M.exit[0], 0.05]),
  exitOut = W([M.exit[0], -0.5]);
const queue = M.queue.map(W),
  pickup = W(Q.pickup.customer);

// ---------- kursi ----------
// Orang berdiri di titik bebas terdekat, lalu masuk ke kursinya. Untuk bangku panjang, bagian terakhir sambil duduk dan bergeser di bangku.
const slip = new Field();
for (const w of [...WALLS, ...FACADE]) slip.seg(w, 0.09, 0.02);
for (const g of [...GLASS, ...RAIL]) slip.seg(g, 0.03, 0.05);
for (const p of P.PARTITIONS) slip.seg([...p.a, ...p.b], 0.08, 0.02);
for (const t of TABLES) slip.box(t, 0.02);
for (const p of [P.PLANTER, P.WEDGE]) slip.poly(p, 0.03);
// Sandaran bangku kayu di area sofa
for (const x of [11.39, 13.03, 14.65]) slip.box({ x, y: 9.165, w: 0.16, d: 1.33, rot: 0 }, 0.02);
const lim = (v, m) => Math.max(-m, Math.min(m, v));
let _seats;
const buildSeats = () => {
  const N = guest(),
    T = Object.fromEntries(TABLES.map((t) => [t.id, t]));
  return P.SEATS.map((s, i) => {
    const t = T[s.table],
      p = W([s.x, s.y]),
      bench = s.kind === 'bench';
    let best = null;
    const reach = bench ? 2.4 : 1.4;
    for (let dx = -reach; dx <= reach; dx += 0.07)
      for (let dy = -reach; dy <= reach; dy += 0.07) {
        const d = Math.hypot(dx, dy),
          q = [s.x + dx, s.y + dy];
        if (d > reach || (best && d >= best.d) || !N.reach(...W(q)) || !guestFree(...q)) continue;
        let ok = true;
        for (let i = 0, n = Math.ceil(d / 0.06); i <= n && ok; i++) if (slip.hit(...mix(q, [s.x, s.y], i / n))) ok = false;
        if (ok) best = { d, q };
      }
    if (!best) throw new Error(`kursi ${s.table} ke-${i + 1} tidak bisa dijangkau`);
    // Nampan di sisi meja yang dekat dengan orangnya, mengikuti kemiringan meja
    const c = Math.cos(t.rot),
      n = Math.sin(t.rot),
      a = lim((s.x - t.x) * c + (s.y - t.y) * n, t.w / 2 - Math.min(0.17, t.w * 0.26)),
      b = lim((s.y - t.y) * c - (s.x - t.x) * n, t.d / 2 - 0.17),
      tray = W([t.x + a * c - b * n, t.y + a * n + b * c]);
    return {
      x: p[0],
      z: p[1],
      face: bench ? turn(s.dir) : look([s.x, s.y], [t.x, t.y]),
      tray: [tray[0], 0.775, tray[1]],
      small: true,
      tiny: true,
      table: s.table,
      zone: s.zone,
      door: W(best.q),
      slide: bench && best.d > 0.5,
    };
  });
};

const N = Math.PI,
  st = (q, h, face) => ({ at: W(q.staff), face: face ?? look(q.staff, q.counter), label: [W(q.counter)[0], h, W(q.counter)[1]] });
const pathTo = (c, p) => guest().path([c.x, c.z], p);
const inside = turn(S.n); // menghadap ke dalam bar
const OUT = turn(S.n.map((v) => -v)); // menghadap pelanggan di counter miring

export const BXC = {
  id: 'bxc',
  short: M.short,
  mall: M.mall,
  store: 'SOYA SUKA BXC',
  queue,
  queueFace: (i) => (i ? N / 2 : N),
  cashier: W(Q.cashier.staff),
  pickup,
  pickupFace: inside,
  sendoff: W(Q.pickup.staff),
  pass: W(S.at(4.05, 1.3)),
  smHome: W([13.5, 4.17]),
  smSpot: W(S.at(5.3, 0.95)),
  // Tempat menunggu nomor dipanggil: ruang kosong di antara pick up dan area makan
  waits: [
    [9.55, 7.25],
    [10.1, 7.1],
    [10.65, 7.1],
    [9.35, 7.85],
    [9.95, 7.75],
    [10.55, 7.7],
    [10.1, 8.3],
    [10.7, 8.25],
  ].map(W),
  waitFace: (i) => {
    const p = BXC.waits[i],
      q = W(Q.pickup.counter);
    return Math.atan2(q[0] - p[0], q[1] - p[1]);
  },
  slots: {
    bowl: [Q.topping, Q.base].map((q) => [...W(q.staff), OUT]),
    drink: [Q.fructose, Q.shaker].map((q) => [...W(q.staff), look(q.staff, q.counter)]),
    dessert: [[...W(Q.dessertDisplay.staff), 0]],
  },
  staffHome: [
    [10.45, 4.2],
    [8.55, 2.75],
    [8.85, 1.75],
  ].map(W),
  barHome: W([9.0, 3.4]),
  tillAside: W([6.68, 1.9]),
  sendoffAside: W([10.4, 5.2]),
  greeter: W([3.7, -1.15]),
  face: { cashier: 0, sendoff: OUT, bar: OUT, prep: OUT, sm: OUT, greeter: 0 },
  stations: {
    jug: st(Q.jug, 2.0),
    fructose: st(Q.fructose, 1.96),
    espresso: st(Q.espresso, 1.9),
    ice: st(Q.ice, 1.5),
    sealer: st(Q.sealer, 2.05),
    cup: st(Q.cup, 1.6),
    powder: st(Q.powder, 1.5),
    mixer: st(Q.mixer, 1.7),
    paste: st(Q.paste, 1.55, OUT),
    base: st(Q.base, 1.45, OUT),
    topping: st(Q.topping, 1.75, OUT),
    syrup: st(Q.syrup, 1.6, OUT),
    dessert: st(Q.dessertDisplay, 1.95, 0),
  },
  get seats() {
    return (_seats ||= buildSeats());
  },
  floorY(x, z) {
    const px = x + CENTER[0],
      py = CENTER[1] - z,
      [s, m] = nearSlant(px, py);
    // Lantai bar 20 cm lebih tinggi, turunnya satu langkah di pintu kru
    if (Math.abs(s - gate) < 0.46 && m > -0.2 && m < 0.4) return 0.025 + 0.195 * Math.max(0, Math.min(1, (m + 0.1) / 0.45));
    if (inPoly(BAR, px, py)) return 0.22;
    return py > 0 ? 0.025 : 0;
  },
  spawnFrom: [
    [-8, -2.5],
    [-8, -3.1],
    [19.5, -2.7],
  ].map(W),
  away: [
    [-8.6, -3.5],
    [20.5, -3.5],
  ].map(W),
  passers: {
    near: [-2.35, -3.05].map((y) => [W([-8.6, y]), W([19.5, y])]),
    far: [-4.0, -4.5].map((y) => [W([-8.6, y]), W([20.5, y])]),
    max: 8,
  },
  go: {
    enter: (i) => [entry, ...guest().path(entry, queue[i])],
    // Yang belum sampai pintu tetap lewat pintu, yang sudah di dalam langsung maju
    shift: (c, i) =>
      c.path[0] === entry || (c.path[0] && c.path[0][0] === entry[0] && c.path[0][1] === entry[1])
        ? [entry, ...guest().path(entry, queue[i])]
        : pathTo(c, queue[i]),
    quit: (c, home) => [...pathTo(c, W([c.x + CENTER[0] - 0.4, -0.75])), W([2.6, -1.1]), home],
    wait: (c, w) => {
      // Keluar dari antrean lewat sisi mall, lalu masuk lorong ke pick up
      const side = W([Math.max(4.75, c.x + CENTER[0] - 0.5), -0.42]),
        lane = W([4.62, 0.95]);
      return [side, ...guest().path(side, lane), ...guest().path(lane, BXC.waits[w])];
    },
    pickup: (c) => pathTo(c, pickup),
    seat: (c, i) => [...pathTo(c, BXC.seats[i].door), [BXC.seats[i].x, BXC.seats[i].z]],
    fromSeat: (i, home) => [BXC.seats[i].door, ...guest().path(BXC.seats[i].door, exitIn), exitOut, home],
    fromPickup: (c, home) => [...pathTo(c, exitIn), exitOut, home],
    crew: (s, x, z) => crew().path([s.x, s.z], [x, z]),
    greetOut: (s) => [...crew().path([s.x, s.z], W(GATE.in)), W(GATE.out), ...guest().path(W(GATE.out), BXC.greeter)],
    greetBack: (s, h) => [...guest().path([s.x, s.z], W(GATE.out)), W(GATE.in), ...crew().path(W(GATE.in), h)],
    aside: (s, p) => crew().path([s.x, s.z], p),
    unaside: (s) => crew().path([s.x, s.z], s.home),
    smIn: (s) => crew().path([s.x, s.z], BXC.smSpot),
    smOut: (s) => crew().path([s.x, s.z], BXC.smHome),
  },
  solids: {
    guest: [
      { name: 'bar', hit: flip((x, y) => inPoly(BAR, x, y)) },
      ...WALLS.map((w) => ({ name: 'dinding', hit: flip((x, y) => segDist(x, y, ...w) < 0.09) })),
      { name: 'tampak depan', hit: flip((x, y) => x > P.FRONT.open[1] && x < P.FRONT.right && y > 0 && y < 0.56) },
      ...GLASS.map((w) => ({ name: 'kaca atau pintu teras', hit: flip((x, y) => segDist(x, y, ...w) < 0.03) })),
      ...RAIL.map((w) => ({ name: 'pagar teras', hit: flip((x, y) => segDist(x, y, ...w) < 0.19) })),
      ...P.COLUMNS.map((c) => ({ name: 'kolom', hit: flip((x, y) => boxDist(x, y, c) < 0) })),
      ...P.PARTITIONS.map((p) => ({ name: 'partisi', hit: flip((x, y) => segDist(x, y, ...p.a, ...p.b) < 0.08) })),
      ...TABLES.map((t) => ({ name: 'meja ' + t.id, hit: flip((x, y) => boxDist(x, y, t) < 0) })),
      ...[P.PLANTER, P.WEDGE].map((k) => ({ name: 'bak tanaman', hit: flip((x, y) => inPoly(k, x, y)) })),
    ],
    crew: [
      ...PANELS.map((f) => ({ name: 'counter depan', hit: flip((x, y) => segDist(x, y, ...f) < P.PANEL) })),
      { name: 'meja sudut', hit: flip((x, y) => inPoly(P.CORNER, x, y)) },
      ...UNITS.map((u) => ({ name: 'topping bar atau lemari', hit: flip((x, y) => boxDist(x, y, u) < 0) })),
      { name: 'display dessert', hit: flip((x, y) => boxDist(x, y, { ...P.DISPLAY, rot: 0 }) < 0) },
      ...M.counter.back.map((b) => ({ name: 'meja belakang', hit: flip((x, y) => x > b.x1 && x < b.x2 && y > b.y1 && y < b.y2) })),
    ],
  },
  cams: (() => {
    // Arah kamera utama dari BXC_MAP.camera, jaraknya disesuaikan dengan lensa game
    const [cx, h, cy] = M.camera.pos,
      [lx, ly, lz] = M.camera.look,
      dx = cx - lx,
      dz = -(cy - lz),
      yaw = Math.atan2(dx, dz),
      pitch = Math.atan2(h - ly, Math.hypot(dx, dz)),
      [x, z] = W([lx + 1.7, lz + 0.3]);
    return {
      bar: { yaw, pitch: pitch + 0.06, dist: 31.4, x: x + 0.32, y: 0.5, z: z - 0.4, key: [9, 13, 7] },
      front: { yaw: 0.42, pitch: 0.74, dist: 30, x: x + 0.2, y: 0.5, z: z - 0.4, key: [9, 13, 9] },
      greet: { yaw: 0.56, pitch: 0.2, dist: 14, x: W([4.2, 0])[0], y: 1.25, z: W([0, -1.5])[1], key: [9, 11, 9] },
    };
  })(),
  focus: {
    till: { x: W([7.0, 0])[0], y: 1.45, z: W([0, 0.5])[1], d: 9.2, p: 0.5, yaw: 2.76 },
    tillFront: { x: W([7.13, 0])[0], y: 1.45, z: W([0, 0.6])[1], d: 11 },
    drink: { x: W([10.9, 0])[0], y: 1.35, z: W([0, 4.0])[1], d: 10.5, p: 0.5, yaw: 0.7, pd: 0.95 },
    seal: { x: W([12.2, 0])[0], y: 1.35, z: W([0, 3.9])[1], d: 9.5, p: 0.5, yaw: 0.7, pd: 0.95 },
    bowl: { x: W([7.6, 0])[0], y: 1.05, z: W([0, 3.7])[1], d: 9, p: 0.8, yaw: 1.1, pd: 1 },
    dessert: { x: W([8.2, 0])[0], y: 1.1, z: W([0, 0.95])[1], d: 8.5, p: 0.62, yaw: 2.7, pd: 1 },
    check: { x: W(S.at(4.7, 0.5))[0], y: 1.2, z: W(S.at(4.7, 0.5))[1], d: 8.5, p: 0.6, yaw: 2.2, pd: 1 },
  },
  // Denah mini di layar awal
  mini: {
    box: [W([-0.6, 0])[0], W([0, 18.7])[1], W([15.6, 0])[0], W([0, -0.6])[1]],
    shapes: [
      ['deck', P.DECK.map(W)],
      ['floor', P.INSIDE.map(W)],
      ['bar', BAR.map(W)],
      ['room', Zn.kitchen.poly.map(W)],
      ['room', Zn.backRoom.poly.map(W)],
      ['plant', P.PLANTER.map(W)],
      ['plant', P.WEDGE.map(W)],
      ['counter', P.OUTER.main.map(W), 0.6],
      ['counter', P.OUTER.end.map(W), 0.3],
      ['counter', P.OUTER.right.map(W), 0.3],
      ...M.counter.back.map((b) => ['counter', [W([b.x1, (b.y1 + b.y2) / 2]), W([b.x2, (b.y1 + b.y2) / 2])], b.y2 - b.y1]),
      ...P.PARTITIONS.map((p) => ['wall', [W(p.a), W(p.b)], 0.3]),
      ...TABLES.map((t) => ['table', t.d > t.w ? [W([t.x, t.y - 0.35]), W([t.x, t.y + 0.35])] : [W([t.x - 0.32, t.y]), W([t.x + 0.32, t.y])], 0.62]),
      ...WALLS.map((w) => ['wall', [W(w.slice(0, 2)), W(w.slice(2))], 0.24]),
      ['glass', [W(P.GLASS.a), W(DOOR.a)], 0.24],
      ['glass', [DOOR.b, ...P.CURVE].map(W), 0.16],
    ],
  },
  sealSide: ['jug', 'fructose', 'sealer', 'cup'],
  // Nampan pesanan jadi: empat tempat di meja pick up, sisanya di tingkat atasnya
  trays: [
    [4.78, 0.3],
    [4.31, 0.3],
    [4.78, 0.64],
    [4.31, 0.64],
    [4.78, 0.3],
    [4.31, 0.3],
  ].map(([s, m], i) => {
    const [x, z] = W(S.at(s, m));
    return [x, 1.13 + (i > 3 ? 0.16 : 0), z, S.rot, 0.78];
  }),
  lamps: [
    [7.6, 3.4],
    [10.9, 4.2],
    [8.6, 10.6],
    [3.4, 2.6],
  ].map((p, i) => [W(p)[0], 2.6, W(p)[1], [5, 5, 6, 5][i]]),
  steam: [[W([10.05, 0])[0], 1.85, W([0, 3.26])[1]]],
};
