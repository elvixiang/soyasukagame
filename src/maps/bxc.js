// =====================================================================
// SOYA SUKA GAME – Map BXC (Bintaro Xchange)
// ---------------------------------------------------------------------
// From the BXC design floor plan 1:100 (page 4) + axonometric (49 indoor
// seats, customer path) + renders. Only positions and sizes are here,
// no design images. Units: metres. Plan coordinates: x = east (right),
// y = north (up on the plan), origin = bottom-left corner of the shop.
// In Three.js: world = (x, 0, -y)  → use toWorld().
//
// Shape (meant to be the same for every map, so MOI can use it too):
//   MAP.id, name, mall, size, outline, zones{}, walls[], counter{},
//   stations{ key: { staff:[x,y], customer:[x,y]|null, label } },
//   seats[ {id, x, y, rot, table, zone} ], tables[], entry, exit,
//   queue[], paths{}, camera{}
//   buildMap(THREE) → THREE.Group (floor, walls, bar, furniture)
//
// Usage in the game:
//   import { BXC_MAP, buildMap, toWorld } from './maps/bxc.js';
//   scene.add(buildMap(THREE));
//   const p = toWorld(BXC_MAP.stations.cashier.staff); crew.position.set(p.x, 0, p.z);
// Station keys match phase2/bar-sop.js (jug, espresso, shaker, fructose,
// powder, mixer, paste, ice, cup, sealer, pickup) and the bowl/dessert SOP
// (base, topping, syrup, dessertDisplay, pickup) + cashier.
// =====================================================================

export const toWorld = ([x, y], h = 0) => ({ x, y: h, z: -y });

// Front counter: straight piece facing the mall corridor (cashier), a curve,
// then the long diagonal run up to the closed kitchen (pick up at the end).
const DIAG_A = [5.56, 1.67],
  DIAG_B = [9.55, 6.29];
const D = [DIAG_B[0] - DIAG_A[0], DIAG_B[1] - DIAG_A[1]];
const DL = Math.hypot(D[0], D[1]);
const DU = [D[0] / DL, D[1] / DL]; // along the counter
const N_STAFF = [DU[1], -DU[0]]; // towards the bar
const N_CUST = [-DU[1], DU[0]]; // towards the guests
const DIAG_ROT = Math.atan2(D[1], D[0]);
const onDiag = (t, off = 0, n = N_STAFF) => {
  const x = DIAG_A[0] + D[0] * t + n[0] * off,
    y = DIAG_A[1] + D[1] * t + n[1] * off;
  return [+x.toFixed(2), +y.toFixed(2)];
};
const diagStation = (t, label) => ({ staff: onDiag(t, 0.65), customer: onDiag(t, 0.75, N_CUST), counter: onDiag(t), label });
const back = (x, y, label) => ({ staff: [x, +(y + (y > 4 ? -0.75 : 0.75)).toFixed(2)], customer: null, counter: [x, y], label });

export const BXC_MAP = {
  id: 'bxc',
  name: 'SOYA SUKA Bintaro Xchange',
  mall: 'Bintaro Xchange',
  short: 'BXC',
  size: { w: 15.1, d: 18.1 },
  // shop boundary, anticlockwise from bottom-left (shop front is the bottom edge, open to the mall)
  outline: [
    [0, 0],
    [14.33, 0],
    [14.55, 5.61],
    [14.86, 8.34],
    [14.93, 9.85],
    [14.75, 10.28],
    [8.34, 14.55],
    [5.91, 7.28],
  ],
  shopFront: [
    [1.44, 0],
    [10.46, 0],
  ], // open side to the mall corridor
  zones: {
    dining: {
      floor: 'terrazzo',
      level: 0,
      poly: [
        [0, 0],
        [10.46, 0],
        [11.14, 6.59],
        [11.14, 8.34],
        [14.86, 8.34],
        [14.93, 9.85],
        [14.75, 10.28],
        [8.34, 14.55],
        [5.91, 7.28],
      ],
    },
    walkway: {
      floor: 'beige',
      level: 0,
      poly: [
        [1.44, 0],
        [10.46, 0],
        [10.46, 0.61],
        [6.06, 0.68],
        [5.53, 1.52],
        [9.47, 6.29],
        [11.14, 6.59],
        [11.14, 8.34],
        [9.78, 8.26],
        [8.26, 7.28],
        [3.87, 2.58],
      ],
    },
    bar: {
      floor: 'tile',
      level: 0.2,
      poly: [
        [6.06, 0.68],
        [5.68, 1.14],
        [9.55, 6.37],
        [11.14, 6.44],
        [11.14, 5.53],
        [14.55, 5.53],
        [14.33, 0.61],
        [9.7, 0.61],
        [9.7, 0.68],
      ],
    },
    kitchen: {
      floor: 'tile',
      level: 0.2,
      poly: [
        [11.14, 5.53],
        [14.55, 5.53],
        [14.78, 8.34],
        [11.14, 8.34],
      ],
      label: 'Close kitchen + storage',
      closed: true,
    },
    backRoom: {
      floor: 'tile',
      level: 0.2,
      poly: [
        [10.46, 0.61],
        [14.02, 0.61],
        [14.02, 2.8],
        [10.46, 2.8],
      ],
      label: 'Back area',
      closed: true,
    },
    terrace: {
      floor: 'wood',
      level: 0,
      poly: [
        [8.34, 14.55],
        [9.47, 18.04],
        [14.63, 14.86],
        [15.08, 13.19],
        [15.08, 10.54],
        [14.75, 10.28],
      ],
      outdoor: true,
    },
    planter: {
      floor: 'green',
      level: 0.45,
      poly: [
        [10.92, 12.73],
        [13.72, 10.69],
        [12.05, 10.54],
        [11.14, 10.92],
        [10.92, 11.82],
      ],
    },
  },
  walls: [
    // solid walls (x1,y1,x2,y2) – shop front left open
    [0, 0, 5.91, 7.28],
    [5.91, 7.28, 8.34, 14.55],
    [14.33, 0, 14.55, 5.61],
    [14.55, 5.61, 14.86, 8.34],
    [14.86, 8.34, 14.93, 9.85],
    [11.14, 5.53, 11.14, 8.34],
    [11.14, 8.34, 14.86, 8.34], // kitchen walls
    [10.46, 0.61, 10.46, 2.8],
    [10.46, 2.8, 14.02, 2.8], // back area
  ],
  glass: [[8.34, 14.55, 14.75, 10.28]], // glass line to the terrace
  partitions: [
    // half walls with benches (3.2 m)
    { a: [3.03, 0.83], b: [4.93, 2.88] },
    { a: [5.72, 3.71], b: [7.73, 5.91] },
  ],
  counter: {
    front: [[9.7, 0.68], [6.06, 0.68], [5.6, 0.95], [5.56, 1.67], DIAG_A, DIAG_B, [11.07, 6.44]],
    height: 1.05,
    depth: 0.7,
    back: [
      { x1: 11.22, y1: 4.7, x2: 14.02, y2: 5.46 },
      { x1: 9.7, y1: 2.88, x2: 14.02, y2: 3.64 },
      { x1: 9.7, y1: 0.76, x2: 10.46, y2: 2.88 },
    ],
  },
  stations: {
    cashier: { staff: [7.13, 1.35], customer: [7.13, 0.15], counter: [7.13, 0.68], label: 'Kasir' },
    dessertDisplay: { staff: [8.3, 1.35], customer: [8.3, 0.15], counter: [8.3, 0.68], label: 'Display dessert' },
    topping: diagStation(0.33, 'Topping bar'),
    paste: diagStation(0.4, 'Paste'),
    syrup: diagStation(0.52, 'Syrup'),
    base: diagStation(0.66, 'Base (pudding / jelly)'),
    pickup: { staff: [10.0, 5.75], customer: [9.6, 6.95], counter: [9.9, 6.35], label: 'PICK ME UP!' },
    jug: back(12.58, 5.08, 'Milk tea jug soy'),
    fructose: back(11.6, 5.08, 'Fructose'),
    espresso: back(10.05, 3.26, 'Mesin kopi'),
    shaker: back(10.65, 3.26, 'Shaker'),
    ice: back(11.2, 3.26, 'Ice bin'),
    sealer: back(12.15, 3.26, 'Cup sealer'),
    cup: back(12.95, 3.26, 'Cup'),
    powder: { staff: [9.35, 2.27], customer: null, counter: [10.08, 2.27], label: 'Powder (cocoa / matcha)' },
    mixer: { staff: [9.35, 1.52], customer: null, counter: [10.08, 1.52], label: 'Hand mixer' },
  },
  entry: [2.96, 0],
  exit: [1.74, 0],
  // customers enter, walk the lane between the partitions and the counter, order at the cashier
  queue: [
    [7.13, 0.15],
    [6.4, 0.15],
    [5.7, 0.2],
    [5.0, 0.3],
    [4.3, 0.4],
    [3.6, 0.5],
  ],
  paths: {
    toPickup: [
      [4.9, 1.3],
      [5.6, 2.6],
      [6.9, 4.3],
      [8.2, 5.8],
      [9.6, 6.95],
    ],
    toDining: [
      [9.6, 6.95],
      [9.0, 8.0],
      [9.6, 9.6],
      [10.6, 11.2],
    ],
  },
  camera: { pos: [11.6, 6, 1.4], look: [5.6, 0, 6.2] }, // [x, height, plan y] – from the bar towards the guests, like MOI
  palette: {
    wall: 0xe8dfd2,
    terrazzo: 0xd9d5cf,
    beige: 0xeadcc4,
    tile: 0xf3f2ee,
    wood: 0xb5835a,
    oak: 0xc8a06a,
    brass: 0xc9a25a,
    counter: 0xe3d6c2,
    cushion: 0xe9e2d6,
    stool: 0xddd6ca,
    green: 0x8aa66a,
    glass: 0xcfe3ea,
    dark: 0x3b3a38,
  },
  seatsInfo: '49 kursi indoor (sesuai desain) + teras outdoor',
};

// ---- tables & seats --------------------------------------------------
const WALL_A = [
  [0, 0],
  [5.91, 7.28],
];
const WA = [5.91 / Math.hypot(5.91, 7.28), 7.28 / Math.hypot(5.91, 7.28)];
const WA_IN = [WA[1], -WA[0]]; // from the SW wall into the room
const WALL_B_ROT = Math.atan2(14.55 - 7.28, 8.34 - 5.91);
const add = (p, v, k) => [+(p[0] + v[0] * k).toFixed(2), +(p[1] + v[1] * k).toFixed(2)];

function buildSeating() {
  const tables = [],
    seats = [];
  let n = 0;
  const seat = (p, rot, table, zone, kind) => seats.push({ id: 's' + ++n, x: p[0], y: p[1], rot, table, zone, kind });
  // A: 6 tables along the SW wall, bench on the wall + bench on the half wall (4 each = 24)
  [
    [1.62, 1.06],
    [2.87, 2.35],
    [3.29, 2.88],
    [4.44, 4.09],
    [5.56, 5.38],
    [6.02, 5.88],
  ].forEach((c, i) => {
    const id = 'A' + (i + 1);
    const rot = Math.atan2(WA[1], WA[0]);
    tables.push({ id, x: c[0], y: c[1], rot, w: 0.7, d: 0.6, zone: 'booth', kind: 'square' });
    for (const s of [-0.22, 0.22]) {
      seat(add(add(c, WA, s), WA_IN, -0.55), rot, id, 'booth', 'bench');
      seat(add(add(c, WA, s), WA_IN, 0.55), rot + Math.PI, id, 'booth', 'bench');
    }
  });
  // B: square tables + cube stools along the NW wall (4 + 6 + 4 + 3 = 17)
  [
    [9.02, 12.96, 4],
    [8.52, 10.99, 6],
    [7.81, 9.02, 4],
    [7.28, 7.35, 3],
  ].forEach(([x, y, k], i) => {
    const id = 'B' + (i + 1),
      rot = WALL_B_ROT;
    const long = k === 6;
    tables.push({ id, x, y, rot, w: 0.7, d: long ? 1.3 : 0.7, zone: 'dining', kind: 'square' });
    const u = [Math.cos(rot), Math.sin(rot)],
      v = [-u[1], u[0]];
    const spots = long
      ? [
          [0.6, -0.35],
          [0.6, 0.35],
          [-0.6, -0.35],
          [-0.6, 0.35],
          [0, 0.95],
          [0, -0.95],
        ]
      : [
          [0.6, 0],
          [-0.6, 0],
          [0, 0.6],
          [0, -0.6],
        ].slice(0, k);
    for (const [a, b] of spots) seat(add(add([x, y], v, a), u, b), Math.atan2(-(v[1] * a + u[1] * b), -(v[0] * a + u[0] * b)), id, 'dining', 'stool');
  });
  // C: booth row on the east wall above the kitchen, 2 tables × 4 = 8
  [
    [12.13, 9.1],
    [13.72, 9.1],
  ].forEach((c, i) => {
    const id = 'C' + (i + 1);
    tables.push({ id, x: c[0], y: c[1], rot: Math.PI / 2, w: 0.6, d: 1.1, zone: 'booth', kind: 'square' });
    for (const dy of [-0.25, 0.25]) {
      seat([c[0] - 0.55, c[1] + dy], 0, id, 'booth', 'bench');
      seat([c[0] + 0.55, c[1] + dy], Math.PI, id, 'booth', 'bench');
    }
  });
  // T: terrace (outdoor), 6 tables × 2 round stools – not counted in the 49
  [
    [10.84, 16.45],
    [10.01, 15.08],
    [12.81, 15.24],
    [12.28, 13.34],
    [13.57, 12.51],
    [9.32, 15.92],
  ].forEach((c, i) => {
    const id = 'T' + (i + 1);
    tables.push({ id, x: c[0], y: c[1], rot: -0.55, w: 0.6, d: 0.6, zone: 'terrace', kind: 'square', outdoor: true });
    seat([c[0] - 0.5, c[1] - 0.3], 0.9, id, 'terrace', 'round');
    seat([c[0] + 0.5, c[1] + 0.3], -2.2, id, 'terrace', 'round');
  });
  return { tables, seats };
}
const { tables, seats } = buildSeating();
BXC_MAP.tables = tables;
BXC_MAP.seats = seats;
BXC_MAP.indoorSeats = seats.filter((s) => s.zone !== 'terrace').length; // 49

// ---- 3D build ----------------------------------------------------------
export function buildMap(THREE, { terrace = true, ceiling = false } = {}) {
  const M = BXC_MAP,
    C = M.palette,
    g = new THREE.Group();
  g.name = 'map-bxc';
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const shapeFrom = (poly) => {
    const s = new THREE.Shape();
    poly.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  };
  const slab = (poly, color, h, top = 0) => {
    const geo = new THREE.ExtrudeGeometry(shapeFrom(poly), { depth: Math.max(h, 0.02), bevelEnabled: false });
    const m = new THREE.Mesh(geo, mat(color));
    m.rotation.x = -Math.PI / 2; // plan y → world -z, extrude → up
    m.position.y = top;
    m.receiveShadow = true;
    return m;
  };
  const floorColor = { terrazzo: C.terrazzo, beige: C.beige, tile: C.tile, wood: C.wood, green: C.green };
  for (const [k, z] of Object.entries(M.zones)) {
    if (k === 'terrace' && !terrace) continue;
    const h = k === 'planter' ? 0.45 : (z.level || 0) + 0.02;
    const s = slab(z.poly, floorColor[z.floor], h, k === 'walkway' ? 0.005 : 0);
    s.name = 'floor-' + k;
    g.add(s);
  }
  const box = (w, h, d, color, x, y, z, rotY = 0, o) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o));
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const seg = ([x1, y1, x2, y2], h, t, color, base = 0, o) => {
    const L = Math.hypot(x2 - x1, y2 - y1);
    return box(L, h, t, color, (x1 + x2) / 2, base + h / 2, -(y1 + y2) / 2, -Math.atan2(y2 - y1, x2 - x1), o);
  };
  M.walls.forEach((w) => seg(w, 3, 0.15, C.wall));
  M.glass.forEach((w) => seg(w, 2.6, 0.05, C.glass, 0, { transparent: true, opacity: 0.35, roughness: 0.1 }));
  M.partitions.forEach((p) => {
    // half wall + planter strip
    seg([...p.a, ...p.b], 1.1, 0.25, C.wall);
    seg([...p.a, ...p.b], 0.08, 0.15, C.green, 1.1);
  });
  // front counter: piecewise boxes along the path, brass strip on top
  const fp = M.counter.front;
  for (let i = 0; i < fp.length - 1; i++) {
    const s = [...fp[i], ...fp[i + 1]];
    seg(s, M.counter.height, M.counter.depth, C.counter, 0.2);
    seg(s, 0.04, M.counter.depth + 0.05, C.brass, 0.2 + M.counter.height, { metalness: 0.6, roughness: 0.3 });
  }
  M.counter.back.forEach((b) => box(b.x2 - b.x1, 0.9, b.y2 - b.y1, 0xcfcac2, (b.x1 + b.x2) / 2, 0.2 + 0.45, -(b.y1 + b.y2) / 2));
  // station markers (small coloured boxes on the counter, the game can swap in real props)
  for (const [k, s] of Object.entries(M.stations)) {
    const m = box(0.3, 0.25, 0.3, k === 'pickup' || k === 'cashier' ? C.brass : C.dark, s.counter[0], 0.2 + M.counter.height + 0.14, -s.counter[1]);
    m.name = 'station-' + k;
    m.userData.station = k;
  }
  // tables & seats
  for (const t of M.tables) {
    if (t.outdoor && !terrace) continue;
    const top = box(t.w, 0.05, t.d, t.outdoor ? 0x8d9196 : C.oak, t.x, 0.74, -t.y, -t.rot);
    box(0.08, 0.72, 0.08, C.brass, t.x, 0.36, -t.y, 0, { metalness: 0.5 });
    top.name = 'table-' + t.id;
  }
  for (const s of M.seats) {
    if (s.zone === 'terrace' && !terrace) continue;
    let m;
    if (s.kind === 'round') m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 20), mat(0x7d8187));
    else if (s.kind === 'stool') m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), mat(C.stool));
    else m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.5), mat(C.cushion));
    m.position.set(s.x, 0.225, -s.y);
    m.rotation.y = -s.rot;
    m.castShadow = true;
    m.name = 'seat-' + s.id;
    m.userData.seat = s.id;
    g.add(m);
  }
  if (ceiling) {
    const c = slab(M.outline, 0xf1ebe1, 0.05, 3);
    c.material.side = THREE.DoubleSide;
    g.add(c);
  }
  return g;
}
