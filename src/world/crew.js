// Crew SOYA SUKA dari crew3d.js: Soka Guy dan Soya Girl. Kemeja krem, celemek pinggang cokelat bermotif tofu.
import * as THREE from 'three';
import { PALETTE, faceShell } from './face.js';
import { bake, skin as rigSkin, mat as shared } from './kit.js';

export const CREW = {
  sokaGuy: {
    name: 'Soka Guy',
    tag: 'SOKA GUY',
    hairStyle: 'curly',
    skin: '#F2C7A2',
    hair: '#2A1C15',
    eye: '#4A2A18',
    brow: '#2A1C15',
    pants: '#2B231F',
    lashes: false,
  },
  soyaGirl: {
    name: 'Soya Girl',
    tag: 'SOYA GIRL',
    hairStyle: 'bun',
    skin: '#F6CFAE',
    hair: '#5A3524',
    eye: '#5A3420',
    brow: '#4A2A1C',
    pants: '#4A2C20',
    lashes: true,
  },
};

// ---------------------------------------------------------------- helpers
const mat = (color, rough = 0.72, extra = {}) => shared(color, { roughness: rough, ...extra });
function mesh(geo, material, parent, pos = [0, 0, 0], scale) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  if (scale) m.scale.set(...scale);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { tex: t, cv, g };
}
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// small tofu cube doodle (used on apron + logo)
function tofuDoodle(g, x, y, s, color, face = true) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  g.lineWidth = s * 0.09;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-s * 0.45, -s * 0.2);
  g.lineTo(-s * 0.2, -s * 0.45);
  g.lineTo(s * 0.45, -s * 0.45);
  g.lineTo(s * 0.45, s * 0.25);
  g.lineTo(s * 0.25, s * 0.45);
  g.lineTo(-s * 0.45, s * 0.45);
  g.closePath();
  g.stroke();
  g.beginPath();
  g.moveTo(-s * 0.45, -s * 0.2);
  g.lineTo(s * 0.25, -s * 0.2);
  g.lineTo(s * 0.45, -s * 0.45);
  g.moveTo(s * 0.25, -s * 0.2);
  g.lineTo(s * 0.25, s * 0.45);
  g.stroke();
  if (face) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(-s * 0.2, s * 0.1, s * 0.05, 0, 7);
    g.arc(s * 0.05, s * 0.1, s * 0.05, 0, 7);
    g.fill();
  }
  g.restore();
}

// Celemek, logo, dan papan nama digambar di satu lembar, jadi tiap kru cukup satu tekstur
const SHEET = 512,
  sheets = new Map();
function sheet(tag) {
  if (sheets.has(tag)) return sheets.get(tag);
  const { tex } = canvasTex(SHEET, SHEET, (g) => {
    g.fillStyle = PALETTE.apron;
    g.fillRect(0, 0, 512, 256);
    // pocket outline
    g.strokeStyle = PALETTE.apronDark;
    g.lineWidth = 4;
    g.strokeRect(512 * 0.3, 256 * 0.12, 512 * 0.4, 256 * 0.55);
    const r = seeded(7);
    for (let i = 0; i < 12; i++) tofuDoodle(g, 512 * 0.33 + r() * 512 * 0.34, 256 * 0.18 + r() * 256 * 0.45, 18 + r() * 8, PALETTE.doodle, r() > 0.3);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = PALETTE.doodle;
      g.beginPath();
      g.arc(512 * 0.32 + r() * 512 * 0.36, 256 * 0.15 + r() * 256 * 0.5, 2, 0, 7);
      g.fill();
    }
    // logo di dada
    g.save();
    g.translate(0, 256);
    g.fillStyle = PALETTE.shirt;
    g.fillRect(0, 0, 256, 256);
    tofuDoodle(g, 128, 70, 90, '#5B3A22', false);
    g.fillStyle = '#5B3A22';
    g.font = 'bold 34px sans-serif';
    g.textAlign = 'center';
    g.fillText('SOYA SUKA', 128, 170);
    g.restore();
    // papan nama
    g.save();
    g.translate(256, 256);
    g.fillStyle = PALETTE.gold;
    g.fillRect(0, 0, 256, 80);
    g.fillStyle = '#FFF6E4';
    g.fillRect(8, 8, 240, 64);
    g.fillStyle = '#3B2A1D';
    g.font = 'bold 36px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(tag, 128, 42, 232);
    g.restore();
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
  sheets.set(tag, m);
  return m;
}
// Mengambil sebagian lembar di atas: x, y, lebar, tinggi dalam piksel
function part(geo, x, y, w, h) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * w) / SHEET, 1 - (y + (1 - uv.getY(i)) * h) / SHEET);
  geo.userData.keep = true;
  return geo;
}

function buildCurlyHair(head, color) {
  const m = mat(color, 0.9),
    geo = new THREE.SphereGeometry(1, 6, 4),
    rnd = seeded(42);
  const N = 260,
    R = 0.3;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2,
      rad = Math.sqrt(1 - y * y),
      th = i * 2.399963;
    const d = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad);
    const front = d.z > 0.35,
      side = Math.abs(d.x) > 0.7;
    let ok = d.y > 0.3 || (d.z < -0.15 && d.y > -0.6) || (side && d.y > 0.05 && d.z < 0.45);
    if (front && d.y < 0.5) ok = false;
    if (side && d.y < 0.12 && d.z > -0.2) ok = false; // keep ears visible
    if (!ok) continue;
    const s = 0.07 + rnd() * 0.035,
      lift = d.y > 0.5 ? 0.05 + rnd() * 0.04 : 0.015;
    mesh(geo, m, head, [d.x * (R + lift), 0.28 + d.y * (R + lift) * 1.02, d.z * (R + lift) * 0.95], [s, s, s]);
  }
  // fluffy top layer
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2,
      r = rnd() * 0.2,
      s = 0.08 + rnd() * 0.04;
    mesh(geo, m, head, [Math.cos(a) * r, 0.62 + rnd() * 0.05, Math.sin(a) * r * 0.9 - 0.02], [s, s, s]);
  }
}
function buildBunHair(head, color) {
  const m = mat(color, 0.55);
  // cap over the top
  mesh(new THREE.SphereGeometry(0.318, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.4), m, head, [0, 0.28, 0], [1, 1.04, 0.97]);
  // back of head (down to the nape)
  mesh(new THREE.SphereGeometry(0.322, 40, 24, Math.PI, Math.PI, 0, Math.PI * 0.78), m, head, [0, 0.28, -0.005], [1, 1.03, 0.98]);
  // side sweeps over the temples
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.12, 20, 14), m, head, [s * 0.2, 0.45, 0.15], [1.2, 0.7, 0.9]).rotation.z = s * 0.6;
  }
  // swept fringe
  const fr = mesh(new THREE.CapsuleGeometry(0.07, 0.34, 6, 14), m, head, [-0.03, 0.5, 0.22], [1, 1, 0.6]);
  fr.rotation.z = Math.PI / 2 - 0.35;
  fr.rotation.x = -0.35;
  // bun + band
  mesh(new THREE.SphereGeometry(0.15, 28, 20), m, head, [0, 0.66, -0.08], [1, 0.9, 1]);
  mesh(new THREE.TorusGeometry(0.1, 0.025, 10, 24), mat('#3E2216', 0.6), head, [0, 0.56, -0.06]).rotation.x = Math.PI / 2 - 0.3;
  // loose strands by the cheeks
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.25, 0.42, 0.12),
      new THREE.Vector3(s * 0.3, 0.25, 0.14),
      new THREE.Vector3(s * 0.27, 0.1, 0.1),
      new THREE.Vector3(s * 0.31, -0.02, 0.06),
    ]);
    mesh(new THREE.TubeGeometry(curve, 20, 0.022, 8), m, head);
  }
}

const made = {},
  CARD = new THREE.PlaneGeometry(0.3, 0.22);
function inHand(name, build) {
  if (!made[name]) {
    const g = new THREE.Group();
    build(g);
    made[name] = bake(g);
  }
  return made[name].clone();
}
export function makeCrew(key = 'sokaGuy', overrides = {}) {
  const c = { ...CREW[key], ...overrides };
  const skin = mat(c.skin, 0.55),
    shirt = mat(PALETTE.shirt, 0.8),
    pants = mat(c.pants, 0.85);
  const root = new THREE.Group();
  root.name = c.name;
  const rig = { root };

  // ---- hips & legs
  const hips = new THREE.Group();
  hips.position.y = 0.8;
  root.add(hips);
  rig.hips = hips;
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.x = s * 0.1;
    hips.add(leg);
    mesh(new THREE.CapsuleGeometry(0.09, 0.42, 8, 16), pants, leg, [0, -0.32, 0]);
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.72, 0.04);
    leg.add(shoe);
    mesh(new THREE.CapsuleGeometry(0.085, 0.13, 8, 16).rotateX(Math.PI / 2), mat(PALETTE.shoe, 0.5), shoe, [0, 0, 0], [1.05, 0.8, 1]);
    mesh(new THREE.BoxGeometry(0.17, 0.03, 0.3), mat(PALETTE.sole, 0.6), shoe, [0, -0.055, 0]);
    rig[s < 0 ? 'legR' : 'legL'] = leg;
  }

  // ---- torso
  const torso = new THREE.Group();
  hips.add(torso);
  rig.torso = torso;
  mesh(new THREE.CapsuleGeometry(0.2, 0.3, 10, 24), shirt, torso, [0, 0.3, 0], [1, 1, 0.78]);
  // collar
  for (const s of [-1, 1]) {
    const col = mesh(new THREE.BoxGeometry(0.1, 0.05, 0.02), shirt, torso, [s * 0.055, 0.6, 0.12]);
    col.rotation.set(-0.4, 0, s * -0.5);
  }
  // buttons
  for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(0.011, 8, 6), mat('#F7F1E6', 0.4), torso, [0, 0.53 - i * 0.085, 0.157]);
  // name tag (character's right chest) + logo (left chest)
  const print = sheet(c.tag);
  mesh(new THREE.BoxGeometry(0.115, 0.04, 0.008), mat(PALETTE.gold, 0.4), torso, [-0.09, 0.47, 0.154]).rotation.y = -0.25;
  mesh(part(new THREE.PlaneGeometry(0.11, 0.035), 256, 256, 256, 80), print, torso, [-0.0912, 0.47, 0.1592]).rotation.y = -0.25;
  mesh(part(new THREE.PlaneGeometry(0.09, 0.07), 8, 258, 240, 190), print, torso, [0.095, 0.47, 0.1575]).rotation.y = 0.3;
  // apron: waistband + curved front panel + ties
  mesh(new THREE.CylinderGeometry(0.208, 0.208, 0.07, 32), mat(PALETTE.apronDark, 0.8), torso, [0, 0.08, 0], [1, 1, 0.8]);
  mesh(
    part(new THREE.CylinderGeometry(0.212, 0.25, 0.5, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9), 0, 0, 512, 256),
    print,
    torso,
    [0, -0.2, 0.004],
    [1, 1, 0.82],
  );
  for (const s of [-1, 1]) {
    const tie = mesh(new THREE.BoxGeometry(0.03, 0.16, 0.015), mat(PALETTE.apronDark, 0.8), torso, [s * 0.03, -0.01, -0.17]);
    tie.rotation.z = s * 0.25;
  }
  mesh(new THREE.SphereGeometry(0.03, 10, 8), mat(PALETTE.apronDark, 0.8), torso, [0, 0.07, -0.17]);

  // ---- arms
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * 0.23, 0.52, 0);
    torso.add(sh);
    mesh(new THREE.CapsuleGeometry(0.075, 0.12, 8, 16), shirt, sh, [0, -0.1, 0]);
    mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 20), mat(PALETTE.shirtShade, 0.8), sh, [0, -0.2, 0]).rotation.x = Math.PI / 2;
    const el = new THREE.Group();
    el.position.y = -0.22;
    sh.add(el);
    mesh(new THREE.CapsuleGeometry(0.055, 0.14, 8, 16), skin, el, [0, -0.1, 0]);
    const hand = new THREE.Group();
    hand.position.y = -0.24;
    el.add(hand);
    mesh(new THREE.SphereGeometry(0.068, 16, 12), skin, hand, [0, 0, 0], [1, 1.05, 0.85]);
    const thumb = mesh(new THREE.CapsuleGeometry(0.022, 0.04, 6, 10), skin, hand, [-s * 0.045, 0.03, 0.03]);
    thumb.rotation.z = s * 0.5;
    const side = s < 0 ? 'R' : 'L';
    rig['shoulder' + side] = sh;
    rig['elbow' + side] = el;
    rig['hand' + side] = hand;
  }

  // ---- head
  mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 16), skin, torso, [0, 0.68, 0]);
  const head = new THREE.Group();
  head.position.y = 0.72;
  torso.add(head);
  rig.head = head;
  mesh(new THREE.SphereGeometry(0.3, 48, 36), skin, head, [0, 0.28, 0], [1, 1.02, 0.95]);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.065, 16, 12), skin, head, [s * 0.29, 0.25, -0.01], [0.6, 1, 0.8]);
  const face = faceShell(c, 0.3, 384);
  face.mesh.position.y = 0.28;
  head.add(face.mesh);
  const hair = new THREE.Group();
  head.add(hair);
  if (c.hairStyle === 'curly') buildCurlyHair(hair, c.hair);
  else buildBunHair(hair, c.hair);

  // ---- properti di tangan. Bentuknya dibuat sekali dan dipakai semua kru.
  const shaker = inHand('shaker', (g) => {
    mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.2, 20), mat('#C9CED2', 0.2, { metalness: 0.9 }), g);
    mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.07, 20), mat('#AEB4B8', 0.2, { metalness: 0.9 }), g, [0, 0.13, 0]);
  });
  shaker.position.set(-0.02, -0.06, 0.06);
  shaker.rotation.x = 0.3;
  rig.handR.add(shaker);
  const spoon = inHand('spoon', (g) =>
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8), mat('#C9CED2', 0.2, { metalness: 0.9 }), g, [0, -0.08, 0]),
  );
  spoon.position.set(0, -0.05, 0.05);
  rig.handR.add(spoon);
  const no = canvasTex(220, 160, () => {}),
    card = new THREE.Mesh(CARD, new THREE.MeshStandardMaterial({ map: no.tex, side: THREE.DoubleSide, roughness: 0.8 }));
  card.position.set(0.06, 0.16, 0.05);
  rig.handR.add(card);
  const sample = inHand('sample', (g) => {
    mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.025, 28), mat('#8A5A2B', 0.5), g);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05,
        x = Math.cos(a) * 0.115,
        z = Math.sin(a) * 0.115;
      mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.07, 14), mat('#FBF8F2', 0.35), g, [x, 0.046, z]);
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 12), mat(['#F3E6CC', '#7DAA5C', '#5B2C3C'][i % 3], 0.4), g, [x, 0.08, z]);
    }
  });
  sample.position.set(0, 0.03, 0.12);
  rig.handL.add(sample);
  const hold = new THREE.Group();
  hold.position.set(0, 0.23, 0.44);
  hold.scale.setScalar(1.28);
  torso.add(hold);

  const joints = ['hips', 'torso', 'head', 'legL', 'legR', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR'],
    drop = rigSkin(
      root,
      ['root', ...joints].map((n) => rig[n]),
      [face.mesh, shaker, spoon, card, sample, hold],
    ),
    target = {};
  joints.forEach((j) => (target[j] = new THREE.Euler()));
  let t = Math.random() * 9,
    hipY = 0.8,
    blinkT = 2.5,
    number = -1;
  const self = { root, j: { hold }, k: 0.78, talking: false, expr: null };
  root.scale.setScalar(0.78);
  self.setMood = () => {};
  self.setNumber = (n) => {
    if (n === number) return;
    number = n;
    const g = no.g;
    g.fillStyle = '#FBF1E1';
    g.fillRect(0, 0, 220, 160);
    g.fillStyle = '#3B2414';
    g.font = 'bold 74px Figtree, sans-serif';
    g.textAlign = 'center';
    g.fillText(String(n).padStart(3, '0'), 110, 106);
    no.tex.needsUpdate = true;
  };
  self.update = (dt, _t, { moving = false, speed = 1.9, anim = 'idle', carry = false } = {}) => {
    t += dt;
    blinkT -= dt;
    if (blinkT < -0.12) blinkT = 2 + Math.random() * 3;
    joints.forEach((j) => target[j].set(0, 0, 0));
    const T = target;
    let hy = 0.8 + Math.sin(t * 2) * 0.006,
      expr = 'neutral';
    T.shoulderL.z = 0.12;
    T.shoulderR.z = -0.12;
    T.elbowL.x = T.elbowR.x = -0.15;
    T.torso.x = Math.sin(t * 2) * 0.01;
    T.head.z = Math.sin(t * 0.9) * 0.03;
    T.head.y = Math.sin(t * 0.43) * 0.22;
    if (moving) {
      const f = 3.4 + speed * 1.9,
        w = Math.sin(t * f);
      T.legL.x = w * 0.55;
      T.legR.x = -w * 0.55;
      T.shoulderL.x = -w * 0.45;
      T.shoulderR.x = w * 0.45;
      T.elbowL.x = T.elbowR.x = -0.35 - (speed > 3 ? 0.7 : 0);
      hy = 0.8 + Math.abs(Math.cos(t * f)) * 0.035;
      T.torso.y = w * 0.06;
      T.torso.x = speed > 3 ? 0.14 : 0.03;
      T.head.y = -w * 0.04;
    } else
      switch (anim) {
        case 'type':
          T.shoulderL.set(-0.75, 0, 0.2);
          T.elbowL.x = -0.75;
          T.shoulderR.set(-0.85, 0, -0.15);
          T.elbowR.x = -0.55 - Math.max(0, Math.sin(t * 9)) * 0.3;
          T.head.x = 0.28;
          T.head.y = 0;
          T.torso.x = 0.06;
          break;
        case 'attend':
          T.shoulderL.set(-0.5, 0, -0.12);
          T.shoulderR.set(-0.5, 0, 0.12);
          T.elbowL.x = T.elbowR.x = -0.95;
          T.torso.x = 0.08;
          T.head.y = 0;
          T.head.x = Math.max(0, Math.sin(t * 2.2)) * 0.14;
          expr = 'happy';
          break;
        case 'wave':
          T.shoulderR.set(-0.3, 0, -2.4);
          T.elbowR.x = -0.5 + Math.sin(t * 13) * 0.38;
          T.head.z = 0.1;
          T.head.y = 0;
          expr = 'happy';
          break;
        case 'offer':
          T.shoulderL.set(-1.0, 0, -0.05);
          T.elbowL.x = -0.62;
          T.handL.x = 1.55;
          T.shoulderR.set(-0.7 + Math.sin(t * 2.6) * 0.16, 0, -0.45);
          T.elbowR.x = -0.8;
          T.head.y = Math.sin(t * 0.8) * 0.3;
          expr = Math.sin(t * 0.7) > -0.2 ? 'happy' : 'neutral';
          break;
        case 'shake': {
          const q = Math.sin(t * 18) * 0.22;
          T.shoulderL.set(-0.95 + q, 0, -0.25);
          T.elbowL.x = -1.65;
          T.shoulderR.set(-1.05 + q, 0, 0.3);
          T.elbowR.x = -1.55;
          T.head.z = Math.sin(t * 9) * 0.08;
          T.head.y = 0;
          T.torso.z = Math.sin(t * 9) * 0.03;
          expr = 'happy';
          break;
        }
        case 'scoop':
          T.shoulderL.set(-0.55, 0, -0.1);
          T.elbowL.x = -0.75;
          T.shoulderR.set(-0.75 + Math.sin(t * 5) * 0.1, Math.cos(t * 5) * 0.15, -0.05);
          T.elbowR.x = -0.9;
          T.head.x = 0.4;
          T.head.y = 0;
          T.torso.x = 0.12;
          expr = 'focus';
          break;
        case 'pour': {
          const q = Math.sin(t * 2.4) * 0.06;
          T.shoulderL.set(-0.85, 0, -0.12);
          T.elbowL.x = -0.95;
          T.shoulderR.set(-1.25 + q, 0, 0.12);
          T.elbowR.x = -0.85;
          T.handR.z = 1.15 + q;
          T.head.x = 0.3;
          T.head.y = 0.1;
          T.torso.x = 0.08;
          expr = 'focus';
          break;
        }
        case 'stir': {
          const q = t * 8;
          T.shoulderL.set(-0.8, 0, -0.12);
          T.elbowL.x = -1.0;
          T.shoulderR.set(-0.95 + Math.sin(q) * 0.12, Math.cos(q) * 0.16, 0.08);
          T.elbowR.x = -1.0;
          T.head.x = 0.32;
          T.head.y = 0;
          T.torso.x = 0.08;
          expr = 'focus';
          break;
        }
        case 'press':
          T.shoulderR.set(-1.35 + Math.max(0, Math.sin(t * 4)) * 0.3, 0, -0.05);
          T.elbowR.x = -0.45;
          T.shoulderL.set(-0.5, 0, 0.1);
          T.elbowL.x = -0.7;
          T.head.x = 0.18;
          T.head.y = 0;
          T.torso.x = 0.1;
          expr = 'focus';
          break;
        case 'give':
          T.shoulderL.set(-1.05, 0, -0.12);
          T.shoulderR.set(-1.05, 0, 0.12);
          T.elbowL.x = T.elbowR.x = -0.35;
          T.torso.x = 0.2;
          T.head.x = 0.05;
          T.head.y = 0;
          expr = 'happy';
          break;
        case 'cheer': {
          const q = Math.abs(Math.sin(t * 6));
          T.shoulderL.set(-0.2, 0, 2.5);
          T.shoulderR.set(-0.2, 0, -2.5);
          T.elbowL.x = T.elbowR.x = -0.35;
          hy = 0.8 + q * 0.1;
          T.head.x = -0.12;
          T.head.y = 0;
          expr = 'happy';
          break;
        }
        case 'call':
          T.shoulderR.set(-2.5, 0, -0.25);
          T.elbowR.x = -0.45;
          T.handR.x = 0.3;
          T.shoulderL.set(-0.2, 0, 0.2);
          hy = 0.8 + Math.max(0, Math.sin(t * 6)) * 0.03;
          T.head.z = -0.1;
          T.head.x = -0.08;
          T.head.y = 0;
          expr = 'happy';
          break;
      }
    if (carry) {
      T.shoulderL.set(-0.72, 0, -0.04);
      T.shoulderR.set(-0.72, 0, 0.04);
      T.elbowL.x = T.elbowR.x = -0.85;
    }
    const k = 1 - Math.exp(-14 * dt);
    joints.forEach((j) => {
      const r = rig[j].rotation,
        g = T[j];
      r.x += (g.x - r.x) * k;
      r.y += (g.y - r.y) * k;
      r.z += (g.z - r.z) * k;
    });
    hipY += (hy - hipY) * k;
    hips.position.y = hipY;
    shaker.visible = !moving && (anim === 'shake' || anim === 'pour');
    spoon.visible = !moving && (anim === 'scoop' || anim === 'stir');
    card.visible = !moving && anim === 'call';
    sample.visible = !moving && anim === 'offer';
    face.paint(self.expr || expr, blinkT < 0, self.talking && Math.sin(t * 14) > -0.1);
  };
  self.dispose = () => {
    drop();
    face.dispose();
    no.tex.dispose();
    card.material.dispose();
  };
  return self;
}
