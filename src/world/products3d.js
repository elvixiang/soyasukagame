// Model produk SOYA SUKA dari products3d.js (berdasarkan foto produk Elvi, 29 Des 2026). Satuan meter, diperbesar di food.js.
import * as THREE from 'three';
import { mat } from './kit.js';

export const PRODUCTS = [
  // drinks
  { id: 'creamySoy',     name: 'Creamy Soy Signature', recap: 'Original Soymilk Drink', cat: 'drink' },
  { id: 'cocoaSilk',     name: 'Cocoa Silk',           recap: 'Choco Soymilk',          cat: 'drink' },
  { id: 'matchaSilk',    name: 'Matcha Silk',          recap: 'Matcha Soymilk',         cat: 'drink' },
  { id: 'soyaCloudLatte',name: 'Soya Cloud Latte',     recap: 'Soymilk Latte',          cat: 'drink' },
  { id: 'blackSesameSoy',name: 'Black Sesame Soy Milk',recap: 'Black Sesame Soymilk',   cat: 'drink' },
  { id: 'taroCloud',     name: 'Taro Cloud',           recap: 'Taro Cloud',             cat: 'drink' },
  { id: 'redBeanVelvet', name: 'Red Bean Rice Velvet', recap: 'Red Bean Rice Velvet',   cat: 'drink' },
  // desserts
  { id: 'soyaDaifuku',   name: 'Soya Suka Daifuku',          recap: 'Soya Suka Daifuku',            cat: 'dessert' },
  { id: 'taroDaifuku',   name: 'Soya Suka Taro Daifuku',     recap: 'Soya Suka Taro Pillows',       cat: 'dessert' },
  { id: 'mungDaifuku',   name: 'Golden Mung Daifuku',        recap: 'Golden Mung Pillows',          cat: 'dessert' },
  { id: 'redBeanDaifuku',name: 'Red Bean Purple Rice Daifuku',recap: 'Red Bean Purple Rice Pillows', cat: 'dessert' },
  { id: 'peanutMochi',   name: 'Golden Peanut Mochi Bites',  recap: 'Golden Peanut Mochi Bites',    cat: 'dessert' },
  { id: 'tofuCheesecake',name: 'Tofu Cloud Cheesecake',      recap: 'Tofu Cheesecake',              cat: 'dessert' },
  // sets
  { id: 'harmonyBowl',   name: 'Soya Suka Harmony Bowl', recap: 'Soya Suka Harmony Bowl', cat: 'set' },
  { id: 'midnightBowl',  name: 'Midnight Treasure Bowl', recap: 'Midnight Treasure Bowl', cat: 'set' },
  // bases
  { id: 'soyaSilk',      name: 'Soya Silk',      recap: 'Soy Pudding', cat: 'base' },
  { id: 'midnightJelly', name: 'Midnight Jelly', recap: 'Grass Jelly', cat: 'base' },
  // toppings
  { id: 'trio',          name: 'Soya Suka Trio',          recap: 'SOYA SUKA TRIO',             cat: 'topping' },
  { id: 'mochiSnow',     name: 'Chewy Mochi Snow',        recap: 'Mochi',                      cat: 'topping' },
  { id: 'sesameRibbon',  name: 'Black Sesame Ribbons',    recap: 'Black Sesame Ribbon',        cat: 'topping' },
  { id: 'pandanRibbon',  name: 'Green Pandan Ribbons',    recap: 'Green Pandan Ribbon',        cat: 'topping' },
  { id: 'taroPaste',     name: 'Purple Taro Paste',       recap: 'Taro Paste',                 cat: 'topping' },
  { id: 'redBeanPaste',  name: 'Red Bean Purple Rice Paste', recap: 'Red Bean Purple Rice Paste', cat: 'topping' },
  { id: 'mungPaste',     name: 'Golden Mung Paste',       recap: 'Mungbean Paste',             cat: 'topping' },
  { id: 'amberJelly',    name: 'Amber Sugar Jelly',       recap: 'Brown Sugar Jelly',          cat: 'topping' },
  { id: 'roseJelly',     name: 'Blush Rose Jelly',        recap: 'Rose Jelly',                 cat: 'topping' },
  { id: 'osmanthusJelly',name: 'Golden Osmanthus Jelly',  recap: 'Osmanthus Jelly',            cat: 'topping' },
  { id: 'coconutJelly',  name: 'Coconut Cloud Jelly',     recap: 'Coconut Jelly',              cat: 'topping' },
  { id: 'crystalBoba',   name: 'Crystal Popping Boba',    recap: 'Popping Boba',               cat: 'topping' },
];
export const SYRUPS = {
  brownSugar: { name: 'Brown Sugar Syrup', color: '#5A2E14' },
  osmanthus:  { name: 'Osmanthus Syrup',   color: '#E2B44E' },
  ginger:     { name: 'Ginger Syrup',      color: '#C98A2E' },
  coconut:    { name: 'Coconut Syrup',     color: '#F1EADB' },
};
// ---------------------------------------------------------------- helpers
const C = {
  cream: '#F3ECDD', porcelain: '#FAF8F3', wood: '#4E3424', woodLight: '#7A5538',
  soySilk: '#EEDDB0', midnight: '#141010', cocoa: '#7E5C63', matcha: '#A3B57E',
  coffee: '#9A6E48', taro: '#A99BD2', redBean: '#4A1C33', sesame: '#2E2B2A',
};
const std = (color, rough = .5, extra = {}) => mat(color, { roughness: rough, ...extra });
// Bahan transmisi diganti transparan biasa, karena transmisi menggambar ulang seluruh toko tiap frame
const jellyMat = (color, opacity = .78) => mat(color, { roughness: .1, transparent: true, opacity: Math.min(.96, opacity + .1) });
const glassMat = () => mat('#FFFFFF', { roughness: .04, transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false });
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function add(parent, geo, mt, pos = [0, 0, 0], rot, scale) {
  const m = new THREE.Mesh(geo, mt); m.position.set(...pos);
  if (rot) m.rotation.set(...rot); if (scale) m.scale.set(...scale);
  m.castShadow = !mt.transparent; m.receiveShadow = true; if (mt.depthWrite === false) m.renderOrder = 3; parent.add(m); return m;
}
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------------------------------------------------------------- tableware
function plate(r = .1, rim = .012, color = C.porcelain) {
  return lathe([[0, 0], [r * .7, 0], [r * .75, .004], [r, rim], [r * .98, rim + .003], [r * .72, .007], [0, .007]]);
}
function pedestalPlate(g, r = .09) {
  add(g, lathe([[0, 0], [.035, 0], [.03, .01], [.022, .035], [.03, .04], [0, .04]]), std(C.porcelain, .3), [0, 0, 0]);
  add(g, plate(r), std(C.porcelain, .3), [0, .04, 0]);
  return .047;
}
function smallBowl(g, color = '#E9E2D3') {
  add(g, lathe([[0, 0], [.025, 0], [.03, .004], [.042, .03], [.045, .045], [.042, .046], [.038, .032], [.025, .008], [0, .008]]),
      std(color, .55, { side: THREE.DoubleSide }));
  return .03;
}
function footCup(g) { // stemmed jelly cup
  add(g, lathe([[0, 0], [.022, 0], [.012, .006], [.008, .02], [.02, .028], [.036, .04], [.04, .065], [.037, .066], [.033, .042], [.012, .03], [0, .03]]),
      std(C.porcelain, .25, { side: THREE.DoubleSide }));
  return .045;
}
function woodTray(g, w = .2, d = .1) {
  add(g, new THREE.BoxGeometry(w, .012, d), std(C.wood, .75), [0, .006, 0]);
  for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(w, .008, .006), std(C.wood, .75), [0, .016, s * (d / 2 - .003)]);
  return .012;
}
function bigBowlPlate(g) { // the textured white set plate
  const tex = canvasTex(256, 32, (x, w, h) => { x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, w, h); x.fillStyle = '#E8E3DA';
    for (let i = 0; i < 64; i++) { x.beginPath(); x.arc(i * 4 + 2, h / 2, 1.4, 0, 7); x.fill(); } });
  tex.repeat.set(4, 1);
  add(g, lathe([[0, 0], [.07, 0], [.09, .008], [.13, .028], [.135, .033], [.13, .034], [.088, .014], [.07, .009], [0, .009]], 64),
      new THREE.MeshStandardMaterial({ map: tex, roughness: .4, side: THREE.DoubleSide }));
  return .012;
}

// ---------------------------------------------------------------- drinks
const DRINKS = {
  creamySoy:      { layers: [[1, C.cream]] },
  cocoaSilk:      { layers: [[1, C.cocoa]] },
  matchaSilk:     { layers: [[1, C.matcha]] },
  soyaCloudLatte: { layers: [[1, C.cream]], swirl: C.coffee },
  blackSesameSoy: { layers: [[.2, C.sesame], [1, C.cream]], speckle: C.sesame },
  taroCloud:      { layers: [[.38, C.taro], [1, C.cream]] },
  redBeanVelvet:  { layers: [[.4, C.redBean], [1, C.cream]], bumpy: true },
};
export function drinkModel(id, { ice: iced = true } = {}) {
  const spec = DRINKS[id], g = new THREE.Group();
  const H = .12, r0 = .036, r1 = .045, fill = .1;        // tapered rocks glass
  const rAt = y => r0 + (r1 - r0) * (y / H);
  // liquid layers (slightly inside the glass)
  let y0 = .006;
  for (const [top, col] of spec.layers) {
    const y1 = .006 + fill * top, h = y1 - y0;
    let mt = std(col, .45);
    if (spec.swirl && top === 1) mt = new THREE.MeshStandardMaterial({ roughness: .45, map: canvasTex(256, 128, (x, w, hh) => {
      x.fillStyle = C.cream; x.fillRect(0, 0, w, hh); x.strokeStyle = spec.swirl; x.lineCap = 'round';
      const r = rnd(9); for (let i = 0; i < 14; i++) { x.lineWidth = 3 + r() * 9; x.globalAlpha = .5 + r() * .5; x.beginPath();
        let px = r() * w, py = r() * hh * .3; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 60; py += 18 + r() * 14; x.lineTo(px, py); } x.stroke(); } }) });
    if (spec.speckle && top === 1) mt = new THREE.MeshStandardMaterial({ roughness: .45, map: canvasTex(256, 128, (x, w, hh) => {
      x.fillStyle = C.cream; x.fillRect(0, 0, w, hh); const r = rnd(3); x.fillStyle = spec.speckle;
      for (let i = 0; i < 260; i++) { x.globalAlpha = .4 + r() * .6; x.beginPath(); x.ellipse(r() * w, hh * (.25 + r() * .75), 1 + r() * 4, 1 + r() * 2.5, r() * 3, 0, 7); x.fill(); } }) });
    if (spec.bumpy && top < 1) mt = std(col, .7);
    add(g, new THREE.CylinderGeometry(rAt(y1) - .002, rAt(y0) - .002, h, 40), mt, [0, y0 + h / 2, 0]);
    y0 = y1;
  }
  // ice cubes on top
  const ice = jellyMat('#FFFFFF', .55), r = rnd(id.length * 7);
  if (iced) for (let i = 0; i < 5; i++) {
    const a = r() * 6.28, d = r() * .02;
    add(g, new THREE.BoxGeometry(.018, .016, .018), ice, [Math.cos(a) * d, .101 + r() * .006, Math.sin(a) * d], [r(), r(), r()]);
  }
  // glass with a thick base
  add(g, lathe([[0, 0], [r0, 0], [r1, H], [r1 - .0015, H], [r0 - .0015, .006], [0, .006]], 48), glassMat());
  return g;
}

// ---------------------------------------------------------------- toppings
function pasteMound(g, color, y, bumpy = false, r = .03) {
  const geo = new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const pos = geo.attributes.position, rr = rnd(5);
  for (let i = 0; i < pos.count; i++) { const k = 1 + (rr() - .5) * (bumpy ? .25 : .08); pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * .55 * k, pos.getZ(i) * k); }
  geo.computeVertexNormals();
  return add(g, geo, std(color, bumpy ? .75 : .55), [0, y, 0]);
}
function jellyCubes(g, color, y, n = 9, size = .014, opacity = .8, flecks) {
  const m = jellyMat(color, opacity), r = rnd(n * 13);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = r() * .02;
    add(g, new THREE.BoxGeometry(size, size, size), m, [Math.cos(a) * d, y + size / 2 + (i > 5 ? size * .8 : 0), Math.sin(a) * d], [r() * .5, r() * 3, r() * .5]);
  }
  if (flecks) { const fm = std(flecks, .5); for (let i = 0; i < 14; i++) add(g, new THREE.SphereGeometry(.0015, 6, 4), fm, [(r() - .5) * .04, y + r() * .025, (r() - .5) * .04]); }
}
function balls(g, colors, y, n = 8, rad = .009, mk) {
  const r = rnd(n * 17);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = r() * .022, c = colors[i % colors.length];
    add(g, new THREE.SphereGeometry(rad * (0.9 + r() * .2), 16, 12), mk ? mk(c) : std(c, .45), [Math.cos(a) * d, y + rad + (i > 5 ? rad : 0), Math.sin(a) * d]);
  }
}
function ribbons(g, color, y) {
  const m = std(color, .3), r = rnd(color.length * 3);
  for (let i = 0; i < 6; i++) {
    const pts = []; const a0 = r() * 6.28;
    for (let k = 0; k < 8; k++) { const a = a0 + k * .7; pts.push(new THREE.Vector3(Math.cos(a) * (.008 + r() * .016), y + .004 + r() * .012, Math.sin(a) * (.008 + r() * .016))); }
    const tube = add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .0045, 6), m); tube.scale.set(1, .6, 1);
  }
}
function trioCubes(g, y, n = 9, size = .011) {
  const cols = ['#9B7BC0', '#E3A548', '#C9B6DF'], r = rnd(21);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * .022;
    add(g, new THREE.BoxGeometry(size, size * .8, size * 1.2), std(cols[i % 3], .55), [Math.cos(a) * d, y + size * .4 + (i > 5 ? size * .7 : 0), Math.sin(a) * d], [0, r() * 3, 0]); }
}
// draws a topping portion centred at the origin, sitting on y
export function toppingPortion(id, g, y, scale = 1) {
  const p = new THREE.Group(); p.position.y = y; p.scale.setScalar(scale); g.add(p);
  switch (id) {
    case 'trio': trioCubes(p, 0); break;
    case 'mochiSnow': balls(p, ['#F7F5EF'], 0, 8, .01, c => std(c, .35)); break;
    case 'sesameRibbon': ribbons(p, '#3A3836', 0); break;
    case 'pandanRibbon': ribbons(p, '#5FD24E', 0); break;
    case 'taroPaste': pasteMound(p, '#8C72C4', 0); break;
    case 'redBeanPaste': pasteMound(p, '#4B1530', 0, true); break;
    case 'mungPaste': pasteMound(p, '#EBCB60', 0, true); break;
    case 'amberJelly': jellyCubes(p, '#5A2410', 0, 9, .015, .9); break;
    case 'roseJelly': jellyCubes(p, '#E0515A', 0, 9, .015, .85); break;
    case 'osmanthusJelly': jellyCubes(p, '#F1DE9A', 0, 9, .015, .7, '#D9A23A'); break;
    case 'coconutJelly': jellyCubes(p, '#F4F7F8', 0, 10, .012, .75); break;
    case 'konjac': jellyCubes(p, '#DDE8E3', 0, 11, .0115, .7); break; // belum ada di file produk, dibuat dari foto SYSK
    case 'chocotang': for (const s of [-1, 1]) add(p, new THREE.SphereGeometry(.015, 20, 14), std('#EFE4D4', .3), [s * .014, .013, s * .004], null, [1, .86, 1]); break;
    case 'crystalBoba': balls(p, ['#F2EBD6'], 0, 10, .008, c => jellyMat(c, .75)); break;
  }
  return p;
}
const TOPPING_VESSEL = { amberJelly: 'foot', roseJelly: 'foot', osmanthusJelly: 'foot' };
function topping(id) {
  const g = new THREE.Group();
  const y = TOPPING_VESSEL[id] === 'foot' ? footCup(g) : smallBowl(g, ['taroPaste', 'redBeanPaste', 'mungPaste'].includes(id) ? '#DCD8C4' : '#E4DCCB');
  toppingPortion(id, g, y);
  return g;
}

// ---------------------------------------------------------------- bases
function basePiece(id, g, y, s = 1) {
  if (id === 'soyaSilk') {
    const geo = new THREE.BoxGeometry(.05 * s, .022 * s, .05 * s, 4, 2, 4);
    return add(g, geo, std(C.soySilk, .35), [0, y + .011 * s, 0]);
  }
  // midnight jelly dome with cross-hatch
  const dome = add(g, new THREE.SphereGeometry(.03 * s, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    std(C.midnight, .1), [0, y, 0], null, [1, .75, 1]);
  const lm = std('#2A2422', .3);
  for (const rot of [0, Math.PI / 2]) for (const o of [-.4, 0, .4]) {
    const t = add(g, new THREE.TorusGeometry(.03 * s * Math.cos(o * 1.1), .0006 * s, 4, 40, Math.PI), lm, [0, y, 0]);
    t.rotation.set(0, rot, 0); t.position.x = rot ? o * .03 * s : 0; t.position.z = rot ? 0 : o * .03 * s; t.scale.y = .75;
  }
  return dome;
}
function base(id) { const g = new THREE.Group(); add(g, plate(.075), std(C.porcelain, .3)); basePiece(id, g, .007); return g; }

// ---------------------------------------------------------------- desserts
function mascotFaceTex() {
  return canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#F6EED8'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2A1A12'; x.beginPath(); x.arc(40, 56, 7, 0, 7); x.arc(88, 56, 7, 0, 7); x.fill();
    x.strokeStyle = '#2A1A12'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(50, 72); x.quadraticCurveTo(57, 86, 64, 73); x.quadraticCurveTo(71, 86, 78, 72); x.stroke(); });
}
export function soyaDaifuku(ware = true) {
  const g = new THREE.Group(); const y = ware ? pedestalPlate(g, .075) : 0;
  const mochi = std('#F6EED8', .45);
  // melted base
  add(g, new THREE.CylinderGeometry(.045, .05, .006, 32), mochi, [0, y + .003, 0], null, [1.15, 1, .9]);
  // tofu cube body with a face on the front
  const body = new THREE.BoxGeometry(.055, .04, .045, 6, 4, 6);
  // wajah maskot jadi panel sendiri supaya semua bagian bisa digabung per bahan
  const m = new THREE.Group(); m.position.set(0, y + .026, 0); m.rotation.y = -.25; g.add(m); add(m, body, mochi); add(m, new THREE.PlaneGeometry(.055, .04), new THREE.MeshStandardMaterial({ map: mascotFaceTex(), roughness: .45 }), [0, 0, .0228]);
  // corner "feet"
  for (const [x, z] of [[-.035, .02], [.035, .02], [-.035, -.02], [.035, -.02]]) add(g, new THREE.SphereGeometry(.009, 12, 8), mochi, [x, y + .005, z], null, [1.4, .5, 1]);
  return g;
}
export function rollTray(fill, ware = true) {
  const g = new THREE.Group(); const y = ware ? woodTray(g, .21, .11) : 0;
  const skin = std('#F7F2E6', .5), filling = std(fill, .65);
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4), col = i % 4;
    const p = new THREE.Group(); p.position.set(-.07 + col * .047, y + .013, -.022 + row * .045); p.rotation.y = -.6; g.add(p);
    add(p, new THREE.CapsuleGeometry(.012, .022, 6, 14), skin, [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 1.15]);
    add(p, new THREE.CylinderGeometry(.0085, .0085, .002, 20), filling, [.0235, 0, 0], [0, 0, Math.PI / 2]);
    add(p, new THREE.CylinderGeometry(.0085, .0085, .002, 20), filling, [-.0235, 0, 0], [0, 0, Math.PI / 2]);
  }
  return g;
}
export function peanutMochi(ware = true) {
  const g = new THREE.Group(); if (ware) add(g, lathe([[0, 0], [.03, 0], [.022, .03], [.03, .034], [.07, .05], [.075, .056], [.07, .057], [.028, .04], [0, .04]]), std(C.porcelain, .3, { side: THREE.DoubleSide }));
  if (!ware) g.position.y = -.036; const crumbTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#C79E66'; x.fillRect(0, 0, w, h); const r = rnd(4);
    for (let i = 0; i < 160; i++) { x.fillStyle = r() > .5 ? '#9C7342' : '#E2C08A'; x.fillRect(r() * w, r() * h, 2, 2); } });
  const m = new THREE.MeshStandardMaterial({ map: crumbTex, roughness: .9 }), r = rnd(11);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .05, h = .045 + (.05 - d) * .5 + r() * .01;
    add(g, new THREE.SphereGeometry(.0125, 14, 12), m, [Math.cos(a) * d, h, Math.sin(a) * d]); }
  return g;
}
export function cheesecake(ware = true) {
  const g = new THREE.Group(); if (ware) add(g, plate(.085), std(C.porcelain, .3));
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(.075, -.024); shape.lineTo(.075, .024); shape.closePath();
  const wedge = (h, col, y, rough) => { const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2); return add(g, geo, std(col, rough), [-.035, y, 0]); };
  wedge(.01, '#B0855A', .008, .9);       // biscoff crust
  wedge(.032, '#F5EFE2', .019, .5);      // tofu cheese layer
  // berry sauce smear
  const sauce = add(g, new THREE.CylinderGeometry(.012, .012, .002, 24), std('#3B1530', .12), [-.01, .008, .045], null, [3.2, 1, .7]);
  return g;
}

// ---------------------------------------------------------------- bowls
const SLOT_ANGLES = n => Array.from({ length: n }, (_, i) => -Math.PI / 2 + i * (Math.PI * 2 / n));
function syrupPool(g, syrup, y) {
  if (!syrup) return;
  const col = SYRUPS[syrup]?.color || syrup;
  add(g, new THREE.CylinderGeometry(.09, .09, .003, 48), mat(col, { roughness: .08, transparent: true, opacity: .8 }), [0, y, 0]);
}
/**
 * DIY / set bowl builder.
 * opts = { base:'soyaSilk'|'midnightJelly', toppings:[ids], syrup:'brownSugar'|..., crumble:true }
 * returns a Group; group.userData.addTopping(id) / setSyrup(id) / setBase(id) update it live.
 */
export function createDiyBowl(opts = {}) {
  const g = new THREE.Group(); g.name = 'DIY Dessert Bowl';
  const y = opts.ware === false ? .012 : bigBowlPlate(g);
  const content = new THREE.Group(); g.add(content);
  const state = { base: opts.base || null, toppings: [...(opts.toppings || [])], syrup: opts.syrup || null, crumble: !!opts.crumble };
  function rebuild() {
    content.clear();
    syrupPool(content, state.syrup, y + .004);
    const n = Math.max(state.toppings.length, 1), ring = .072;
    SLOT_ANGLES(n).forEach((a, i) => { const id = state.toppings[i]; if (!id) return;
      const p = toppingPortion(id, content, y + .002, n > 5 ? .95 : 1.18); p.position.x = Math.cos(a) * ring; p.position.z = Math.sin(a) * ring; });
    if (state.base) basePiece(state.base, content, y + .003, 1.1);
    if (state.crumble) { const m = std('#C49A5E', .9), r = rnd(2); for (let i = 0; i < 30; i++) add(content, new THREE.BoxGeometry(.003, .002, .003), m, [(r() - .5) * .04, y + .03 + r() * .004, (r() - .5) * .04]); }
  }
  Object.assign(g.userData, {
    state,
    addTopping: id => { state.toppings.push(id); rebuild(); },
    setBase: id => { state.base = id; rebuild(); },
    setSyrup: id => { state.syrup = id; rebuild(); },
    clear: () => { state.base = null; state.toppings = []; state.syrup = null; rebuild(); },
  });
  rebuild(); return g;
}
export function soymilkPitcher() {
  const g = new THREE.Group();
  add(g, lathe([[0, 0], [.022, 0], [.026, .02], [.024, .04], [.026, .042], [0, .042]]), std(C.porcelain, .25, { side: THREE.DoubleSide }));
  add(g, new THREE.CylinderGeometry(.023, .023, .002, 28), std(C.cream, .4), [0, .036, 0]);
  add(g, new THREE.CylinderGeometry(.004, .004, .03, 10), std(C.porcelain, .25), [.036, .025, 0], [0, 0, Math.PI / 2 + .2]);
  return g;
}
