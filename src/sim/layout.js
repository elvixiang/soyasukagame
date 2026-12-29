// Denah asli: 260427_SOYA_SUKA_MOI_R.3.pdf halaman 5 (skala 1:50). Koordinat = piksel halaman itu, 1 px = 10,62 mm.
export const U = 0.014337;
export const X = (px) => (px - 1197) * U, Z = (py) => (py - 844) * U, P = (px, py) => [X(px), Z(py)];
export const S = { sink: 880, canisters: 945, ice: 1012, sugar: 1069, cooker: 1130, shaved: 1182, snow: 1232, sealer: 1384, cashier: 905, dessert: 1237, topping: 1105, pickup: 1372 }; // x peralatan
const zq = Z(768), zw = Z(815), hub = [X(1357), Z(962)], gate = [P(1446, 800), P(1446, 905), P(1412, 958)], low = Z(1207);
const out = [[hub[0], low], [X(1190), low]];
export const L = {
  laneZ: Z(790), crewZ: Z(585),
  street: [X(545), Z(796)], // mulut jalur masuk di sisi kiri
  spawnFrom: [[X(420), 9.5], [X(420), -9.5]],
  door: P(1173, 1236), exits: [[X(1173), Z(1335)]], away: [[-13.5, Z(1372)], [13.5, Z(1372)]],
  cashier: P(S.cashier, 626),
  queue: Array.from({ length: 6 }, (_, i) => [X(S.cashier - 66 * i), zq]),
  pickup: P(S.pickup, 768), sendoff: P(S.pickup + 32, 626), pass: P(S.pickup - 48, 626), smHome: P(1470, 640), smSpot: P(S.pickup - 14, 624),
  waits: Array.from({ length: 8 }, (_, i) => [X(1335 - 47 * i), zw]),
  slots: { bowl: [[...P(1078, 600), 0], [...P(1134, 600), 0]], drink: [[...P(S.sugar, 549), Math.PI], [...P(S.ice - 10, 549), Math.PI]], dessert: [[...P(S.dessert, 628), 0]] },
  staffHome: [P(1140, 612), P(1040, 575), P(1250, 616)],
  barHome: P(1120, 580), tillAside: P(S.cashier + 74, 590), sendoffAside: P(1450, 590),
  greeter: P(560, 838), greeterOut: [P(905, 592), P(1475, 592), P(1475, 760), P(1440, 806), P(760, 818), P(600, 826), P(560, 838)],
  passLanes: [X(455), X(395)], frontLanes: [Z(1385), Z(1440)],
};
const toDining = [[X(1400), L.laneZ], ...gate];
const seat = (px, py, face, tray, inn, back, o = {}) => ({ x: X(px), z: Z(py), face, tray, in: [...toDining, ...inn], out: [...back, ...out], ...o });
const list = [], top = Z(962);
export const PLAN = { table: [868, 1282, 1028, 1141], stoolsX: [930, 1002, 1076, 1148, 1221], booths: [782, 1022, 1262], circle: { x: 1521, y: 983 }, tableAngles: [-66.6, -23, 22.7, 66.5, 107].map((d) => (d * Math.PI) / 180) };
for (const x of PLAN.stoolsX) {
  list.push(seat(x, 1002, 0, [X(x), 0.79, Z(1046)], [hub, [X(x), top]], [[X(x), top], hub]));
  list.push(seat(x, 1167, Math.PI, [X(x), 0.79, Z(1123)], [hub, [hub[0], low], [X(x), low]], [[X(x), low]]));
}
list.push(seat(1308, 1084, -Math.PI / 2, [X(1262), 0.79, Z(1084)], [hub, [hub[0], Z(1084)]], [[hub[0], Z(1084)]], { small: true }));
list.push(seat(842, 1084, Math.PI / 2, [X(888), 0.79, Z(1084)], [hub, [X(785), top], [X(785), Z(1084)]], [[X(785), Z(1084)], [X(785), top], hub], { small: true }));
for (const b of PLAN.booths) for (const s of [-1, 1]) { const x = b + s * 67; list.push(seat(x, 910, (-s * Math.PI) / 2, [X(b + s * 14), 0.79, Z(910)], [hub, [X(x), top]], [[X(x), top], hub], { small: true })); }
for (const [py, f] of [[1034, 0], [1134, Math.PI]]) list.push(seat(686, py, f, [X(686), 0.76, Z(1084 + (f ? 7 : -7))], [hub, [X(738), top], [X(738), Z(py)]], [[X(738), Z(py)], [X(738), top], hub], { small: true }));
const C = PLAN.circle, at = (a, r) => P(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r);
for (const t of PLAN.tableAngles) for (const s of [-1, 1]) { const a = t + s * 0.165, [x, z] = at(a, 207), go = [P(1400, 978), P(1521, 992), at(a, 128)]; list.push({ x, z, face: Math.atan2(-Math.cos(a), -Math.sin(a)), tray: [at(t + s * 0.04, 158)[0], 0.77, at(t + s * 0.04, 158)[1]], small: true, tiny: true, in: [...toDining, hub, ...go], out: [...[...go].reverse(), hub, ...out] }); }
export const seats = list; export const circleAt = at;
const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
export function floorY(x, z) { // bar dan jalur antre naik 20 cm, dua anak tangga di kiri, ramp turun ke area makan
  if (z < Z(733) && z > -6 && x > X(652) && x < X(1784)) return 0.2;
  if (z < Z(846) && z >= Z(733)) return x < X(730) ? 0 : x > X(1502) ? 0 : lerp(0, 0.2, (x - X(730)) / (X(772) - X(730)));
  if (x > X(1390) && x < X(1502) && z < Z(938) && z >= Z(846)) return lerp(0.2, 0, (z - Z(846)) / (Z(938) - Z(846))); return 0;
}
const B = (a, b, c, d) => ({ x0: X(a), x1: X(b), z0: Z(c), z1: Z(d) });
export const SOLID = { counter: B(840, 1448, 646, 730), 'dinding booth': B(655, 1390, 846, 880), 'meja panjang': B(868, 1282, 1030, 1139), 'dinding ubin': B(1503, 1511, 731, 943), 'pagar depan kiri': B(745, 1124, 1230, 1238), 'pagar depan kanan': B(1223, 1784, 1230, 1238), 'pagar kiri': B(630, 652, 850, 1130), dapur: B(1512, 1784, 449, 728) };
