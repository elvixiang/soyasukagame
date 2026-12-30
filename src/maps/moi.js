// Denah asli: 260427_SOYA_SUKA_MOI_R.3.pdf halaman 5 (skala 1:50). Koordinat = piksel halaman itu, 1 px = 10,62 mm.
export const U = 0.014337;
export const X = (px) => (px - 1197) * U,
  Z = (py) => (py - 844) * U,
  P = (px, py) => [X(px), Z(py)];
export const S = {
  sink: 880,
  canisters: 945,
  ice: 1012,
  sugar: 1069,
  cooker: 1130,
  shaved: 1182,
  snow: 1232,
  sealer: 1384,
  cashier: 905,
  dessert: 1237,
  topping: 1105,
  pickup: 1372,
}; // x peralatan
const zq = Z(768),
  zw = Z(815),
  hub = [X(1357), Z(962)],
  gate = [P(1446, 800), P(1446, 905), P(1412, 958)],
  low = Z(1207);
const out = [
  [hub[0], low],
  [X(1190), low],
];
const L = {
  laneZ: Z(790),
  crewZ: Z(585),
  street: [X(545), Z(796)], // mulut jalur masuk di sisi kiri
  spawnFrom: [
    [X(420), 9.5],
    [X(420), -9.5],
  ],
  door: P(1173, 1236),
  exits: [[X(1173), Z(1335)]],
  away: [
    [-13.5, Z(1372)],
    [13.5, Z(1372)],
  ],
  cashier: P(S.cashier, 626),
  queue: Array.from({ length: 6 }, (_, i) => [X(S.cashier - 66 * i), zq]),
  pickup: P(S.pickup, 768),
  sendoff: P(S.pickup + 32, 626),
  pass: P(S.pickup - 48, 626),
  smHome: P(1470, 640),
  smSpot: P(S.pickup - 14, 624),
  waits: Array.from({ length: 8 }, (_, i) => [X(1335 - 47 * i), zw]),
  slots: {
    bowl: [
      [...P(1078, 600), 0],
      [...P(1134, 600), 0],
    ],
    drink: [
      [...P(S.sugar, 549), Math.PI],
      [...P(S.ice - 10, 549), Math.PI],
    ],
    dessert: [[...P(S.dessert, 628), 0]],
  },
  staffHome: [P(1140, 612), P(1040, 575), P(1250, 616)],
  barHome: P(1120, 580),
  tillAside: P(S.cashier + 74, 590),
  sendoffAside: P(1450, 590),
  greeter: P(560, 838),
  greeterOut: [P(905, 592), P(1475, 592), P(1475, 760), P(1440, 806), P(760, 818), P(600, 826), P(560, 838)],
};
const toDining = [[X(1400), L.laneZ], ...gate];
const seat = (px, py, face, tray, inn, back, o = {}) => ({ x: X(px), z: Z(py), face, tray, in: [...toDining, ...inn], out: [...back, ...out], ...o });
const list = [],
  top = Z(962);
export const PLAN = {
  table: [868, 1282, 1028, 1141],
  stoolsX: [930, 1002, 1076, 1148, 1221],
  booths: [782, 1022, 1262],
  circle: { x: 1521, y: 983 },
  tableAngles: [-66.6, -23, 22.7, 66.5, 107].map((d) => (d * Math.PI) / 180),
};
for (const x of PLAN.stoolsX) {
  list.push(seat(x, 1002, 0, [X(x), 0.79, Z(1046)], [hub, [X(x), top]], [[X(x), top], hub]));
  list.push(seat(x, 1167, Math.PI, [X(x), 0.79, Z(1123)], [hub, [hub[0], low], [X(x), low]], [[X(x), low]]));
}
list.push(seat(1308, 1084, -Math.PI / 2, [X(1262), 0.79, Z(1084)], [hub, [hub[0], Z(1084)]], [[hub[0], Z(1084)]], { small: true }));
list.push(
  seat(842, 1084, Math.PI / 2, [X(888), 0.79, Z(1084)], [hub, [X(785), top], [X(785), Z(1084)]], [[X(785), Z(1084)], [X(785), top], hub], {
    small: true,
  }),
);
for (const b of PLAN.booths)
  for (const s of [-1, 1]) {
    const x = b + s * 67;
    list.push(seat(x, 910, (-s * Math.PI) / 2, [X(b + s * 14), 0.79, Z(910)], [hub, [X(x), top]], [[X(x), top], hub], { small: true }));
  }
for (const [py, f] of [
  [1034, 0],
  [1134, Math.PI],
])
  list.push(
    seat(686, py, f, [X(686), 0.76, Z(1084 + (f ? 7 : -7))], [hub, [X(738), top], [X(738), Z(py)]], [[X(738), Z(py)], [X(738), top], hub], {
      small: true,
    }),
  );
const C = PLAN.circle,
  at = (a, r) => P(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r);
for (const t of PLAN.tableAngles)
  for (const s of [-1, 1]) {
    const a = t + s * 0.165,
      [x, z] = at(a, 207),
      go = [P(1400, 978), P(1521, 992), at(a, 128)];
    list.push({
      x,
      z,
      face: Math.atan2(-Math.cos(a), -Math.sin(a)),
      tray: [at(t + s * 0.04, 158)[0], 0.77, at(t + s * 0.04, 158)[1]],
      small: true,
      tiny: true,
      in: [...toDining, hub, ...go],
      out: [...[...go].reverse(), hub, ...out],
    });
  }
export const circleAt = at;
// Kursi yang satu meja diberi nama meja yang sama. Meja panjang dipakai bersama, jadi tiap bangku berdiri sendiri.
list.forEach((s, i) => (s.table = i < 12 ? 'panjang' + i : 'meja' + Math.floor((i - 12) / 2)));

const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
function floorY(x, z) {
  // bar dan jalur antre naik 20 cm, dua anak tangga di kiri, ramp turun ke area makan
  if (z < Z(733) && z > -6 && x > X(652) && x < X(1784)) return 0.2;
  if (z < Z(846) && z >= Z(733)) return x < X(730) ? 0 : x > X(1502) ? 0 : lerp(0, 0.2, (x - X(730)) / (X(772) - X(730)));
  if (x > X(1390) && x < X(1502) && z < Z(938) && z >= Z(846)) return lerp(0.2, 0, (z - Z(846)) / (Z(938) - Z(846)));
  return 0;
}
const box = (name, a, b, c, d) => ({ name, hit: (x, z) => x > X(a) && x < X(b) && z > Z(c) && z < Z(d) });
const N = Math.PI,
  back = (px, y) => ({ at: P(px, 549), face: N, label: [X(px), y, Z(487)] }),
  front = (px, z = 600) => ({ at: P(px, z), face: 0, label: [X(px), 1.5, Z(690)] });
const walkOut = [...list[1].in.slice(0, 6), [L.door[0] + 0.24, list[1].in[5][1]]];
const kaki = Math.PI + 0.16;

export const MOI = {
  id: 'moi',
  short: 'MOI',
  mall: 'Mall of Indonesia',
  store: 'SOYA SUKA MOI',
  ...L,
  seats: list,
  floorY,
  face: { cashier: 0, sendoff: 0, bar: 0, prep: 0, sm: 0, greeter: -Math.PI / 2 },
  queueFace: (i) => (i ? Math.PI / 2 : N),
  waitFace: () => N,
  pickupFace: N,
  // Titik berdiri kru, arah hadap, dan letak label tiap alat
  stations: {
    jug: back(925, 1.96),
    ice: back(1012, 1.5),
    mixer: back(1041, 1.72),
    fructose: back(1069, 1.96),
    powder: back(1097, 1.48),
    sealer: back(1384, 2.0),
    cup: back(1428, 1.56),
    espresso: back(1474, 1.98),
    paste: front(1120),
    base: front(1056),
    topping: front(1106),
    syrup: front(1008),
    dessert: front(1237, 628),
  },
  passers: {
    near: [455, 395].map((x) => [
      [X(x), -9.5],
      [X(x), 9.5],
    ]),
    far: [1385, 1440].map((z) => [
      [-13, Z(z)],
      [13, Z(z)],
    ]),
    max: 6,
  },
  go: {
    enter: (i) => [L.street, [L.queue[i][0] - 0.3, L.laneZ], [...L.queue[i]]],
    shift: (c, i) => {
      const [x, z] = L.queue[i];
      return !c.arrived && c.path.length > 2 ? [...c.path.slice(0, -2), [x - 0.3, L.laneZ], [x, z]] : [[x, z]];
    },
    quit: (c, home) => [[c.x, Math.max(c.z, L.laneZ + 0.35)], L.street, home],
    wait: (c, w) => {
      const [x, z] = L.waits[w];
      return [
        [c.x + 0.35, L.laneZ],
        [x, L.laneZ],
        [x, z],
      ];
    },
    pickup: (c) => [[c.x, L.laneZ], [L.pickup[0], L.laneZ], L.pickup],
    seat: (c, i) => [...list[i].in, [list[i].x, list[i].z]],
    fromSeat: (i, home) => [...list[i].out, L.door, ...L.exits, home],
    fromPickup: (c, home) => [...walkOut, L.door, ...L.exits, home],
    crew: (s, x, z) =>
      Math.abs(s.x - x) > 0.7
        ? [
            [s.x, L.crewZ],
            [x, L.crewZ],
            [x, z],
          ]
        : [[x, z]],
    greetOut: (s) => [[s.x, L.greeterOut[0][1]], ...L.greeterOut.slice(1)],
    greetBack: (s, h) => [...L.greeterOut.slice(1, -1).reverse(), [h[0], L.greeterOut[0][1]], h],
    aside: (s, p) => [[s.x, p[1]], p],
    unaside: (s) => [[s.home[0], s.z], s.home],
    smIn: (s) => [[L.smSpot[0], s.z], L.smSpot],
    smOut: () => [[L.smHome[0], L.smSpot[1]], L.smHome],
  },
  // Tempat yang tidak boleh diinjak pelanggan (guest) dan kru (crew). Dipakai pengujian.
  solids: {
    guest: [
      box('counter', 840, 1448, 646, 730),
      box('dinding booth', 655, 1390, 846, 880),
      box('meja panjang', 868, 1282, 1030, 1139),
      box('dinding ubin', 1503, 1511, 731, 943),
      box('pagar depan kiri', 745, 1124, 1230, 1238),
      box('pagar depan kanan', 1223, 1784, 1230, 1238),
      box('pagar kiri', 630, 652, 850, 1130),
      box('dapur', 1512, 1784, 449, 728),
    ],
    crew: [box('counter', 840, 1448, 646, 730)],
  },
  // Kamera: dari dalam bar, dari depan, dan dari mall saat jadi greeter
  cams: {
    bar: { yaw: kaki, pitch: 0.7, dist: 25, x: 0, y: 0.7, z: 0.7, key: [-7, 13, -8.5] },
    front: { yaw: 0.1, pitch: 0.72, dist: 25.5, x: 0, y: 0.6, z: 0.2, key: [7.5, 13, 10] },
    greet: { yaw: -1.32, pitch: 0.17, dist: 13.5, x: -8.3, y: 1.75, z: -0.2, key: [-11, 11, 6] },
  },
  // Kamera mendekat ke tempat kerja. pd = jarak di layar HP
  focus: {
    till: { x: X(890), y: 1.45, z: Z(742), d: 9, p: 0.36, yaw: kaki + 0.3 },
    tillFront: { x: X(890), y: 1.45, z: Z(760), d: 11 },
    drink: { x: X(1010), y: 1.35, z: Z(520), d: 10.5, p: 0.42, yaw: kaki + 0.06, pd: 0.9 },
    seal: { x: X(1420), y: 1.35, z: Z(520), d: 9, p: 0.42, yaw: kaki - 0.1, pd: 0.9 },
    bowl: { x: X(1105), y: 1.05, z: Z(660), d: 8.5, p: 0.78, yaw: kaki + 0.34, pd: 1 },
    dessert: { x: X(1237), y: 1.1, z: Z(660), d: 8.5, p: 0.6, yaw: kaki + 0.3, pd: 1 },
    check: { x: X(1372), y: 1.2, z: Z(690), d: 9, p: 0.55, yaw: kaki + 0.3, pd: 1 },
  },
  // Denah mini di layar awal
  mini: {
    box: [X(600), Z(430), X(1812), Z(1262)],
    shapes: [
      ['floor', [P(652, 449), P(1784, 449), P(1784, 1235), P(741, 1235), P(670, 1206), P(641, 1135), P(641, 560)]],
      ['bar', [P(652, 449), P(1784, 449), P(1784, 728), P(840, 728), P(714, 722), P(652, 652)]],
      ['counter', [P(840, 488), P(1500, 488)], 1.05],
      ['counter', [P(840, 688), P(1448, 688)], 1.15],
      ['wall', [P(655, 863), P(1390, 863)], 0.42],
      ['table', [P(868, 1084), P(1282, 1084)], 1.5],
      ['wall', Array.from({ length: 25 }, (_, i) => at(((-87 + (211 * i) / 24) * Math.PI) / 180, 236)), 0.34],
      ['wall', [P(1784, 449), P(1784, 1235)], 0.3],
      ['wall', [P(652, 449), P(1784, 449)], 0.3],
      ['wall', [P(741, 1235), P(1118, 1235)], 0.22],
      ['wall', [P(1229, 1235), P(1784, 1235)], 0.22],
    ],
  },
  sealSide: ['sealer', 'cup', 'espresso'],
  trays: [0, 1, 2, 3, 4, 5].map((s) => [X(1350) - 0.42 + (s % 3) * 0.62, 1.12 + (s > 2 ? 0.02 : 0), Z(690) + (s > 2 ? -0.24 : 0.12), 0]),
  lamps: [
    [X(930), 2.6, Z(590), 5],
    [X(1180), 2.6, Z(590), 5],
    [X(1420), 2.6, Z(590), 5],
    [X(1560), 2.2, Z(980), 6],
  ],
  steam: [
    [X(1130), 1.62, Z(487)],
    [X(1474), 1.75, Z(487)],
  ],
};
