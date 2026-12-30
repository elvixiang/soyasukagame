// Ukuran toko BXC, diukur dari denah desain skala 1:100 dan dicocokkan dengan gambar rendernya.
// Koordinatnya sama dengan BXC_MAP: meter, x ke kanan, y ke atas, titik nol di pojok kiri depan toko. Kalau desainnya direvisi, cukup ubah angka di sini.
const DEG = Math.PI / 180;

// Garis dari a ke b. at(s, m) = titik sejauh s dari a, lalu m ke sisi kanan arah jalannya. Untuk semua garis di file ini, sisi kanan = sisi dalam toko.
export const line = (a, b) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    n = [u[1], -u[0]];
  return { a, b, len, u, n, rot: Math.atan2(u[1], u[0]), at: (s, m = 0) => [a[0] + u[0] * s + n[0] * m, a[1] + u[1] * s + n[1] * m] };
};
export const arc = ([x, y], r, from, to, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (from + ((to - from) * i) / n) * DEG;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

// ---------- dinding dan kaca ----------
export const BOOTH = line([0.381, 0.929], [5.782, 6.856]); // sisi dalam dinding booth yang bercermin
export const SIGN = line([6.36, 7.45], [8.44, 14.5]); // sisi dalam dinding mascot dan tulisan S O Y A S U K A
export const COLUMNS = [
  { x: -0.05, y: 0.63, w: 0.86, d: 0.86, rot: BOOTH.rot },
  { x: 5.93, y: 7.28, w: 0.6, d: 0.6, rot: BOOTH.rot },
];
// Garis kaca ke teras, dari pojok kiri ke kanan. s dihitung dari titik awalnya.
export const GLASS = line([8.42, 14.646], [13.78, 11.17]);
export const DOOR = { from: 1.737, to: 3.024 }; // pintu kaca ganda ke teras; sebelum itu dindingnya padat
export const POSTS = [
  { x: 8.3, y: 14.66, w: 0.3 },
  { x: 11.1, y: 12.87, w: 0.3 },
]; // tiang hitam di garis kaca
export const CURVE = [
  [13.78, 11.17],
  [14.24, 10.85],
  [14.54, 10.55],
  [14.73, 10.3],
  [14.87, 9.95],
  [14.95, 9.33],
  [14.92, 8.42],
]; // kaca melengkung di pojok kanan

// ---------- counter ----------
// Counter miring yang menghadap booth. m = 0 di sisi pelanggan, makin besar makin ke dalam bar.
export const SLANT = line([5.45, 2.05], [9.43, 6.4]);
export const PANEL = 0.13; // tebal panel travertine di sisi pelanggan
export const PARTS = {
  corner: [0, 1.34],
  topping: [1.4, 2.93],
  block: [3.05, 5.02],
  gate: [5.02, 5.92], // pintu ayun kru, 90 cm, panel terakhir sebelum counter membelok ke dapur
};
const TURN = SLANT.rot / DEG + 90; // arah keluar dari counter miring
export const OUTER = {
  right: [
    [10.49, 0.56],
    [8.94, 0.56],
  ],
  display: [
    [8.94, 0.56],
    [7.65, 0.56],
  ], // di bawah display dessert
  main: [[7.65, 0.56], ...arc([6.14, 1.47], 0.91, -90, TURN - 360, 16), SLANT.at(1.4), SLANT.at(PARTS.gate[0])],
  gate: PARTS.gate.map((s) => SLANT.at(s)),
  end: [SLANT.at(PARTS.gate[1]), ...arc([9.84, 6.097], 0.51, TURN, 90, 7), [11.14, 6.607]],
};
// Meja kerja di balik panel, dari sisi kasir ke sudut lalu ke counter miring
export const CORNER = [
  [7.65, 0.56 + PANEL],
  ...arc([6.14, 1.47], 0.91 - PANEL, -90, TURN - 360, 16),
  SLANT.at(PARTS.corner[1], PANEL),
  SLANT.at(PARTS.corner[1], 0.8),
  [6.1, 1.575],
  [6.065, 1.49],
  [6.085, 1.4],
  [6.16, 1.36],
  [7.65, 1.36],
];
export const DISPLAY = { x: 8.295, y: 0.99, w: 1.2, d: 0.76 };

// ---------- partisi di tengah ----------
export const PARTITIONS = [line([3.036, 0.824], [4.812, 2.783]), line([5.816, 3.835], [7.572, 5.818])];
export const FOOT = 0.285; // setengah lebar kaki baja yang melebar di lantai

// ---------- lantai ----------
export const INSIDE = [
  [-0.3, 0],
  [14.33, 0],
  [14.55, 5.61],
  [14.86, 8.34],
  ...CURVE.slice(0, -1).reverse(),
  GLASS.a,
  SIGN.b,
  SIGN.a,
  BOOTH.b,
  BOOTH.a,
];
export const BEIGE = [
  [1.35, 0],
  [10.49, 0],
  [10.49, 0.7],
  [6.2, 0.9],
  [6, 1.6],
  [9.3, 6.2],
  [11.14, 6.5],
  [11.14, 8.35],
  [10, 8.35],
  [9.5, 8.27],
  [9, 8.07],
  [8.45, 7.72],
  [7.9, 7.18],
];
export const BAND = [[10.93, 12.98], [10.93, 11.5], ...arc([11.86, 11.5], 0.93, 180, 270, 8), [14.55, 10.57], [14.24, 10.85], [13.78, 11.17]]; // lantai krem di sekeliling pot tanaman dalam
export const PLANTER = [[11.57, 12.5], ...arc([11.89, 11.52], 0.32, 180, 270, 6), [13.63, 11.2]];
export const BRASS = { x: 12.04, y: 11.95, w: 0.44, rot: GLASS.rot }; // kolom berlapis kuningan di dalam pot
export const DECK = [[8.52, 14.68], [10.3, 17.35], [14.31, 14.83], [14.52, 14.58], [14.6, 14.22], [14.42, 10.78], CURVE[0], GLASS.at(0.3)];
export const WEDGE = [
  [8.42, 14.75],
  [9.4, 17.9],
  [10.3, 17.35],
  [8.6, 14.62],
]; // bak tanaman di ujung teras
export const RAIL = [[9.53, 18.33], [14.2, 15.34], ...arc([14.1, 14.5], 0.86, 60, -8, 7), [14.755, 10.375]];

// ---------- meja dan kursi ----------
const T = (id, zone, x, y, w, d, rot) => ({ id, zone, x, y, w, d, rot });
const SQ = 0.68,
  STOOL_ROT = -16.3 * DEG,
  DECK_ROT = -32 * DEG;
export const TABLES = [
  T('A1', 'booth', 1.695, 1.057, SQ, SQ, BOOTH.rot),
  T('A2', 'booth', 3.068, 2.567, 1.365, SQ, BOOTH.rot),
  T('A3', 'booth', 4.459, 4.091, SQ, SQ, BOOTH.rot),
  T('A4', 'booth', 5.841, 5.602, 1.365, SQ, BOOTH.rot),
  T('B1', 'dining', 9.047, 12.958, SQ, SQ, STOOL_ROT),
  T('B2', 'dining', 8.438, 11.0, SQ, 1.39, STOOL_ROT),
  T('B3', 'dining', 7.824, 9.042, SQ, SQ, STOOL_ROT),
  T('B4', 'dining', 7.327, 7.418, SQ, SQ, STOOL_ROT),
  T('C1', 'sofa', 12.235, 9.165, 0.43, 1.33, 0),
  T('C2', 'sofa', 13.815, 9.165, 0.43, 1.33, 0),
  T('T1', 'terrace', 10.94, 16.534, SQ, SQ, DECK_ROT),
  T('T2', 'terrace', 9.875, 15.194, 1.365, SQ, DECK_ROT),
  T('T3', 'terrace', 12.88, 15.286, SQ, SQ, DECK_ROT),
  T('T4', 'terrace', 12.32, 13.41, SQ, SQ, DECK_ROT),
  T('T5', 'terrace', 13.673, 12.553, SQ, SQ, DECK_ROT),
];
// Bangku panjang. dir = arah hadap orang yang duduk, seats = letak orangnya di sepanjang bangku.
const wall = (table, s0, s1) => {
  const c = (s0 + s1) / 2,
    [x, y] = BOOTH.at(c, 0.22);
  return { table, style: 'plaster', x, y, w: s1 - s0, d: 0.44, rot: BOOTH.rot, dir: BOOTH.n, seats: [-0.45, 0.45] };
};
const sofa = (table, x, side) => ({
  table,
  style: 'oak',
  x,
  y: 9.165,
  w: 1.33,
  d: 0.45,
  rot: 90 * DEG,
  dir: [side, 0],
  seats: [-0.45, 0.005, 0.455],
});
const out = GLASS.n.map((v) => -v);
export const BENCHES = [
  wall('A1', 0, 1.847),
  wall('A2', 2.123, 3.92),
  wall('A3', 4.173, 5.961),
  wall('A4', 6.224, 8.019),
  ...PARTITIONS.map((p, i) => {
    const [x, y] = [
      [3.673, 2.043],
      [6.429, 5.069],
    ][i];
    return {
      table: ['A2', 'A4'][i],
      style: 'plaster',
      x,
      y,
      w: 1.79,
      d: 0.46,
      rot: BOOTH.rot,
      dir: BOOTH.n.map((v) => -v),
      seats: [-0.45, 0.45],
    };
  }),
  sofa('C1', 11.74, 1),
  sofa('C1', 12.73, -1),
  sofa('C2', 13.32, 1),
  sofa('C2', 14.31, -1),
  { table: 'T4', style: 'stone', x: 11.965, y: 12.843, w: 1.4, d: 0.5, rot: GLASS.rot, dir: out, seats: [0] },
  { table: 'T5', style: 'stone', x: 13.315, y: 11.967, w: 1.4, d: 0.5, rot: GLASS.rot, dir: out, seats: [0] },
];
const byId = Object.fromEntries(TABLES.map((t) => [t.id, t])),
  // Bangku kubus di sekeliling meja B: a dan b mengikuti kemiringan mejanya
  cube = (id, L) =>
    L.map(([a, b]) => {
      const t = byId[id],
        c = Math.cos(t.rot),
        s = Math.sin(t.rot);
      return { table: id, zone: 'dining', kind: 'cube', x: t.x + c * a - s * b, y: t.y + s * a + c * b, rot: t.rot };
    }),
  round = (id, L) => L.map(([x, y]) => ({ table: id, zone: 'terrace', kind: 'round', x, y, rot: 0 }));
export const STOOLS = [
  ...cube('B1', [
    [-0.63, 0],
    [0, 0.65],
    [0, -0.65],
  ]),
  ...cube('B2', [
    [-0.64, 0.35],
    [-0.64, -0.35],
    [0.64, 0.35],
    [0.64, -0.35],
  ]),
  ...cube('B3', [
    [-0.63, 0],
    [0.65, 0],
    [0, 0.66],
    [0, -0.66],
  ]),
  ...cube('B4', [
    [-0.65, 0],
    [0.65, 0],
  ]),
  ...round('T1', [
    [10.41, 16.87],
    [11.46, 16.19],
  ]),
  ...round('T2', [
    [9.914, 15.905],
    [10.51, 15.53],
    [9.237, 14.84],
    [9.822, 14.459],
  ]),
  ...round('T3', [
    [12.338, 15.63],
    [13.4, 14.94],
  ]),
  ...round('T4', [[12.7, 13.975]]),
  ...round('T5', [[14.055, 13.123]]),
];
// Semua tempat duduk: 49, sama dengan catatan di denah desain
export const SEATS = [
  ...BENCHES.flatMap((b) =>
    b.seats.map((s) => ({
      table: b.table,
      zone: byId[b.table].zone,
      kind: 'bench',
      x: b.x + Math.cos(b.rot) * s,
      y: b.y + Math.sin(b.rot) * s,
      dir: b.dir,
    })),
  ),
  ...STOOLS,
];

// ---------- hiasan dinding, dihitung dari ujung kiri dinding masing-masing ----------
export const DECOR = {
  bays: [1.97, 4.02, 6.06], // garis kuningan di dinding booth
  mirrors: [1.08, 3.03, 5.04, 7.12],
  lamps: ['A1', 'A2', 'A3', 'A4'], // lampu gantung di atas meja booth
  mascot: 2.3,
  led: 4.92,
  niches: [4.96, 7.3],
};
// Dua bentuk cermin organik di dinding booth: garis luar bingkai kayu dan garis kacanya, dalam meter dari tengah cermin.
// Urutan dari pintu masuk: bentuk 1, bentuk 2, bentuk 2 dibalik, bentuk 2.
export const MIRRORS = [
  {
    frame: [
      [-0.319, 0.445],
      [-0.312, 0.492],
      [-0.28, 0.511],
      [-0.148, 0.52],
      [0.016, 0.534],
      [0.101, 0.508],
      [0.171, 0.414],
      [0.249, 0.344],
      [0.319, 0.227],
      [0.35, 0.056],
      [0.335, -0.076],
      [0.273, -0.217],
      [0.265, -0.294],
      [0.202, -0.349],
      [0.148, -0.419],
      [0.07, -0.497],
      [-0.039, -0.531],
      [-0.257, -0.525],
      [-0.304, -0.435],
      [-0.347, -0.302],
      [-0.35, -0.107],
      [-0.327, 0.111],
      [-0.28, 0.227],
      [-0.273, 0.336],
      [-0.307, 0.391],
    ],
    glass: [
      [-0.055, 0.441],
      [0.039, 0.43],
      [0.125, 0.36],
      [0.179, 0.22],
      [0.226, 0.033],
      [0.223, -0.092],
      [0.179, -0.217],
      [0.101, -0.326],
      [-0.008, -0.357],
      [-0.117, -0.333],
      [-0.171, -0.232],
      [-0.218, -0.061],
      [-0.226, 0.126],
      [-0.21, 0.282],
      [-0.148, 0.407],
    ],
  },
  {
    frame: [
      [-0.252, 0.516],
      [-0.151, 0.531],
      [-0.026, 0.536],
      [0.067, 0.503],
      [0.114, 0.453],
      [0.176, 0.36],
      [0.246, 0.321],
      [0.269, 0.235],
      [0.308, 0.142],
      [0.347, 0.017],
      [0.344, -0.076],
      [0.308, -0.201],
      [0.254, -0.31],
      [0.176, -0.403],
      [0.098, -0.497],
      [0.02, -0.536],
      [-0.136, -0.52],
      [-0.276, -0.5],
      [-0.318, -0.45],
      [-0.307, -0.388],
      [-0.268, -0.341],
      [-0.273, -0.248],
      [-0.307, -0.139],
      [-0.33, 0.002],
      [-0.346, 0.157],
      [-0.343, 0.313],
      [-0.307, 0.422],
    ],
    glass: [
      [0.005, 0.36],
      [0.098, 0.336],
      [0.168, 0.266],
      [0.215, 0.165],
      [0.234, 0.048],
      [0.223, -0.076],
      [0.192, -0.201],
      [0.153, -0.326],
      [0.09, -0.411],
      [0.005, -0.442],
      [-0.104, -0.419],
      [-0.167, -0.349],
      [-0.21, -0.232],
      [-0.223, -0.076],
      [-0.22, 0.079],
      [-0.195, 0.196],
      [-0.151, 0.305],
      [-0.089, 0.347],
    ],
  },
];
// Tampak depan (sisi mall): bukaan toko, poster, dan jendela ruang belakang
export const FRONT = {
  open: [0, 10.49],
  right: 14.33,
  sign: [5.87, 8.36],
  cashier: 6.9,
  poster: 11.0,
  window: { x: 12.75, w: 2.43, y0: 1.22, y1: 2.82 },
};
export const PICKUP_TEXT = 4.32; // letak tulisan PICK ME UP! di counter miring
export const KITCHEN_DOOR = [5.73, 6.46]; // pintu kayu dapur di dinding x = 11,14
