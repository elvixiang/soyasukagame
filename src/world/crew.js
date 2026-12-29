// Crew SOYA SUKA dari crew3d.js: Soka Guy dan Soya Girl. Kemeja krem, celemek pinggang cokelat bermotif tofu.
import * as THREE from 'three';
import { PALETTE, faceShell } from './face.js';
import { bake, condense, mat as shared } from './kit.js';

export const CREW = {
  sokaGuy: { name: 'Soka Guy', tag: 'SOKA GUY', hairStyle: 'curly', skin: '#F2C7A2', hair: '#2A1C15',
             eye: '#4A2A18', brow: '#2A1C15', pants: '#2B231F', lashes: false },
  soyaGirl:{ name: 'Soya Girl', tag: 'SOYA GIRL', hairStyle: 'bun', skin: '#F6CFAE', hair: '#5A3524',
             eye: '#5A3420', brow: '#4A2A1C', pants: '#4A2C20', lashes: true },
};

// ---------------------------------------------------------------- helpers
const mat = (color, rough = 0.72, extra = {}) => shared(color, { roughness: rough, ...extra });
function mesh(geo, material, parent, pos = [0, 0, 0], scale) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos); if (scale) m.scale.set(...scale);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, cv, g };
}
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// small tofu cube doodle (used on apron + logo)
function tofuDoodle(g, x, y, s, color, face = true) {
  g.save(); g.translate(x, y); g.strokeStyle = color; g.lineWidth = s * 0.09; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-s * .45, -s * .2); g.lineTo(-s * .2, -s * .45); g.lineTo(s * .45, -s * .45);
  g.lineTo(s * .45, s * .25); g.lineTo(s * .25, s * .45); g.lineTo(-s * .45, s * .45); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(-s * .45, -s * .2); g.lineTo(s * .25, -s * .2); g.lineTo(s * .45, -s * .45);
  g.moveTo(s * .25, -s * .2); g.lineTo(s * .25, s * .45); g.stroke();
  if (face) { g.fillStyle = color; g.beginPath(); g.arc(-s * .2, s * .1, s * .05, 0, 7); g.arc(s * .05, s * .1, s * .05, 0, 7); g.fill(); }
  g.restore();
}

function apronTexture() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = PALETTE.apron; g.fillRect(0, 0, w, h);
    // pocket outline
    g.strokeStyle = PALETTE.apronDark; g.lineWidth = 4; g.strokeRect(w * .3, h * .12, w * .4, h * .55);
    const r = seeded(7);
    for (let i = 0; i < 12; i++) {
      tofuDoodle(g, w * .33 + r() * w * .34, h * .18 + r() * h * .45, 18 + r() * 8, PALETTE.doodle, r() > .3);
    }
    for (let i = 0; i < 18; i++) { g.fillStyle = PALETTE.doodle; g.beginPath(); g.arc(w * .32 + r() * w * .36, h * .15 + r() * h * .5, 2, 0, 7); g.fill(); }
  }).tex;
}
function nameTagTexture(text) {
  return canvasTex(256, 80, (g, w, h) => {
    g.fillStyle = PALETTE.gold; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFF6E4'; g.fillRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#3B2A1D'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2, w - 24);
  }).tex;
}
function logoTexture() {
  return canvasTex(256, 200, (g, w, h) => {
    g.clearRect(0, 0, w, h); tofuDoodle(g, w / 2, 70, 90, '#5B3A22', false);
    g.fillStyle = '#5B3A22'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('SOYA SUKA', w / 2, 170);
  }).tex;
}

function buildCurlyHair(head, color) {
  const m = mat(color, .9), geo = new THREE.SphereGeometry(1, 8, 6), rnd = seeded(42);
  const N = 260, R = .3;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
    const d = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad);
    const front = d.z > .35, side = Math.abs(d.x) > .7;
    let ok = d.y > .3 || (d.z < -.15 && d.y > -.6) || (side && d.y > .05 && d.z < .45);
    if (front && d.y < .5) ok = false;
    if (side && d.y < .12 && d.z > -.2) ok = false;          // keep ears visible
    if (!ok) continue;
    const s = .07 + rnd() * .035, lift = d.y > .5 ? .05 + rnd() * .04 : .015;
    mesh(geo, m, head, [d.x * (R + lift), .28 + d.y * (R + lift) * 1.02, d.z * (R + lift) * .95], [s, s, s]);
  }
  // fluffy top layer
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, r = rnd() * .2, s = .08 + rnd() * .04;
    mesh(geo, m, head, [Math.cos(a) * r, .62 + rnd() * .05, Math.sin(a) * r * .9 - .02], [s, s, s]);
  }
}
function buildBunHair(head, color) {
  const m = mat(color, .55);
  // cap over the top
  mesh(new THREE.SphereGeometry(.318, 40, 24, 0, Math.PI * 2, 0, Math.PI * .4), m, head, [0, .28, 0], [1, 1.04, .97]);
  // back of head (down to the nape)
  mesh(new THREE.SphereGeometry(.322, 40, 24, Math.PI, Math.PI, 0, Math.PI * .78), m, head, [0, .28, -.005], [1, 1.03, .98]);
  // side sweeps over the temples
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(.12, 20, 14), m, head, [s * .2, .45, .15], [1.2, .7, .9]).rotation.z = s * .6;
  }
  // swept fringe
  const fr = mesh(new THREE.CapsuleGeometry(.07, .34, 6, 14), m, head, [-.03, .5, .22], [1, 1, .6]);
  fr.rotation.z = Math.PI / 2 - .35; fr.rotation.x = -.35;
  // bun + band
  mesh(new THREE.SphereGeometry(.15, 28, 20), m, head, [0, .66, -.08], [1, .9, 1]);
  mesh(new THREE.TorusGeometry(.1, .025, 10, 24), mat('#3E2216', .6), head, [0, .56, -.06]).rotation.x = Math.PI / 2 - .3;
  // loose strands by the cheeks
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * .25, .42, .12), new THREE.Vector3(s * .3, .25, .14),
      new THREE.Vector3(s * .27, .1, .1), new THREE.Vector3(s * .31, -.02, .06)]);
    mesh(new THREE.TubeGeometry(curve, 20, .022, 8), m, head);
  }
}

export function makeCrew(key = 'sokaGuy', overrides = {}) {
  const c = { ...CREW[key], ...overrides };
  const skin = mat(c.skin, .55), shirt = mat(PALETTE.shirt, .8), pants = mat(c.pants, .85);
  const root = new THREE.Group(); root.name = c.name;
  const rig = { root };

  // ---- hips & legs
  const hips = new THREE.Group(); hips.position.y = .8; root.add(hips); rig.hips = hips;
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.x = s * .1; hips.add(leg);
    mesh(new THREE.CapsuleGeometry(.09, .42, 8, 16), pants, leg, [0, -.32, 0]);
    const shoe = new THREE.Group(); shoe.position.set(0, -.72, .04); leg.add(shoe);
    mesh(new THREE.CapsuleGeometry(.085, .13, 8, 16).rotateX(Math.PI / 2), mat(PALETTE.shoe, .5), shoe, [0, 0, 0], [1.05, .8, 1]);
    mesh(new THREE.BoxGeometry(.17, .03, .3), mat(PALETTE.sole, .6), shoe, [0, -.055, 0]);
    rig[s < 0 ? 'legR' : 'legL'] = leg;
  }

  // ---- torso
  const torso = new THREE.Group(); hips.add(torso); rig.torso = torso;
  mesh(new THREE.CapsuleGeometry(.2, .3, 10, 24), shirt, torso, [0, .3, 0], [1, 1, .78]);
  // collar
  for (const s of [-1, 1]) {
    const col = mesh(new THREE.BoxGeometry(.1, .05, .02), shirt, torso, [s * .055, .6, .12]);
    col.rotation.set(-.4, 0, s * -.5);
  }
  // buttons
  for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(.011, 8, 6), mat('#F7F1E6', .4), torso, [0, .53 - i * .085, .157]);
  // name tag (character's right chest) + logo (left chest)
  mesh(new THREE.BoxGeometry(.11, .035, .01), new THREE.MeshStandardMaterial({ map: nameTagTexture(c.tag), roughness: .4, metalness: .3 }),
       torso, [-.09, .47, .155]).rotation.y = -.25;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(.09, .07), new THREE.MeshStandardMaterial({ map: logoTexture(), transparent: true, roughness: .8 }));
  logo.position.set(.095, .47, .157); logo.rotation.y = .3; torso.add(logo);
  // apron: waistband + curved front panel + ties
  mesh(new THREE.CylinderGeometry(.208, .208, .07, 32), mat(PALETTE.apronDark, .8), torso, [0, .08, 0], [1, 1, .8]);
  const apron = mesh(new THREE.CylinderGeometry(.212, .25, .5, 32, 1, true, -Math.PI * .45, Math.PI * .9),
    new THREE.MeshStandardMaterial({ map: apronTexture(), roughness: .85, side: THREE.DoubleSide }), torso, [0, -.2, .004], [1, 1, .82]);
  for (const s of [-1, 1]) {
    const tie = mesh(new THREE.BoxGeometry(.03, .16, .015), mat(PALETTE.apronDark, .8), torso, [s * .03, -.01, -.17]);
    tie.rotation.z = s * .25;
  }
  mesh(new THREE.SphereGeometry(.03, 10, 8), mat(PALETTE.apronDark, .8), torso, [0, .07, -.17]);

  // ---- arms
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .23, .52, 0); torso.add(sh);
    mesh(new THREE.CapsuleGeometry(.075, .12, 8, 16), shirt, sh, [0, -.1, 0]);
    mesh(new THREE.TorusGeometry(.07, .022, 8, 20), mat(PALETTE.shirtShade, .8), sh, [0, -.2, 0]).rotation.x = Math.PI / 2;
    const el = new THREE.Group(); el.position.y = -.22; sh.add(el);
    mesh(new THREE.CapsuleGeometry(.055, .14, 8, 16), skin, el, [0, -.1, 0]);
    const hand = new THREE.Group(); hand.position.y = -.24; el.add(hand);
    mesh(new THREE.SphereGeometry(.068, 16, 12), skin, hand, [0, 0, 0], [1, 1.05, .85]);
    const thumb = mesh(new THREE.CapsuleGeometry(.022, .04, 6, 10), skin, hand, [-s * .045, .03, .03]);
    thumb.rotation.z = s * .5;
    const side = s < 0 ? 'R' : 'L';
    rig['shoulder' + side] = sh; rig['elbow' + side] = el; rig['hand' + side] = hand;
  }

  // ---- head
  mesh(new THREE.CylinderGeometry(.06, .07, .1, 16), skin, torso, [0, .68, 0]);
  const head = new THREE.Group(); head.position.y = .72; torso.add(head); rig.head = head;
  mesh(new THREE.SphereGeometry(.3, 48, 36), skin, head, [0, .28, 0], [1, 1.02, .95]);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.065, 16, 12), skin, head, [s * .29, .25, -.01], [.6, 1, .8]);
  const face = faceShell(c, .3, 512); face.mesh.position.y = .28; head.add(face.mesh);
  const hair = new THREE.Group(); head.add(hair); if (c.hairStyle === 'curly') buildCurlyHair(hair, c.hair); else buildBunHair(hair, c.hair); const merged = bake(hair); head.remove(hair); head.add(merged);

  // ---- properti di tangan
  const shaker = new THREE.Group(); mesh(new THREE.CylinderGeometry(.055, .045, .2, 20), mat('#C9CED2', .2, { metalness: .9 }), shaker); mesh(new THREE.CylinderGeometry(.04, .055, .07, 20), mat('#AEB4B8', .2, { metalness: .9 }), shaker, [0, .13, 0]); shaker.position.set(-.02, -.06, .06); shaker.rotation.x = .3; rig.handR.add(shaker);
  const spoon = new THREE.Group(); mesh(new THREE.CylinderGeometry(.008, .008, .2, 8), mat('#C9CED2', .2, { metalness: .9 }), spoon, [0, -.08, 0]); spoon.position.set(0, -.05, .05); rig.handR.add(spoon);
  const no = canvasTex(220, 160, () => {}), card = new THREE.Mesh(new THREE.PlaneGeometry(.3, .22), new THREE.MeshStandardMaterial({ map: no.tex, side: THREE.DoubleSide, roughness: .8 })); card.position.set(.06, .16, .05); rig.handR.add(card);
  const sample = new THREE.Group(); mesh(new THREE.CylinderGeometry(.19, .18, .025, 28), mat('#8A5A2B', .5), sample); for (let i = 0; i < 6; i++) { const a = i * 1.05; mesh(new THREE.CylinderGeometry(.036, .028, .07, 14), mat('#FBF8F2', .35), sample, [Math.cos(a) * .115, .046, Math.sin(a) * .115]); mesh(new THREE.CylinderGeometry(.03, .03, .012, 12), mat(['#F3E6CC', '#7DAA5C', '#5B2C3C'][i % 3], .4), sample, [Math.cos(a) * .115, .08, Math.sin(a) * .115]); } sample.position.set(0, .03, .12); rig.handL.add(sample);
  const hold = new THREE.Group(); hold.position.set(0, .23, .44); hold.scale.setScalar(1.28); torso.add(hold);

  condense(root, [face.mesh, shaker, spoon, card, sample, hold]);
  const joints = ['hips', 'torso', 'head', 'legL', 'legR', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR'], target = {}; joints.forEach((j) => (target[j] = new THREE.Euler()));
  let t = Math.random() * 9, hipY = .8, blinkT = 2.5, number = -1; const self = { root, j: { hold }, k: .78, talking: false, expr: null }; root.scale.setScalar(.78);
  self.setMood = () => {}; self.setNumber = (n) => { if (n === number) return; number = n; const g = no.g; g.fillStyle = '#FBF1E1'; g.fillRect(0, 0, 220, 160); g.fillStyle = '#3B2414'; g.font = 'bold 74px Figtree, sans-serif'; g.textAlign = 'center'; g.fillText(String(n).padStart(3, '0'), 110, 106); no.tex.needsUpdate = true; };
  self.update = (dt, _t, { moving = false, speed = 1.9, anim = 'idle', carry = false } = {}) => {
    t += dt; blinkT -= dt; if (blinkT < -.12) blinkT = 2 + Math.random() * 3; joints.forEach((j) => target[j].set(0, 0, 0)); const T = target; let hy = .8 + Math.sin(t * 2) * .006, expr = 'neutral';
    T.shoulderL.z = .12; T.shoulderR.z = -.12; T.elbowL.x = T.elbowR.x = -.15; T.torso.x = Math.sin(t * 2) * .01; T.head.z = Math.sin(t * .9) * .03; T.head.y = Math.sin(t * .43) * .22;
    if (moving) { const f = 3.4 + speed * 1.9, w = Math.sin(t * f); T.legL.x = w * .55; T.legR.x = -w * .55; T.shoulderL.x = -w * .45; T.shoulderR.x = w * .45; T.elbowL.x = T.elbowR.x = -.35 - (speed > 3 ? .7 : 0); hy = .8 + Math.abs(Math.cos(t * f)) * .035; T.torso.y = w * .06; T.torso.x = speed > 3 ? .14 : .03; T.head.y = -w * .04; }
    else switch (anim) {
      case 'type': T.shoulderL.set(-.75, 0, .2); T.elbowL.x = -.75; T.shoulderR.set(-.85, 0, -.15); T.elbowR.x = -.55 - Math.max(0, Math.sin(t * 9)) * .3; T.head.x = .28; T.head.y = 0; T.torso.x = .06; break;
      case 'attend': T.shoulderL.set(-.5, 0, -.12); T.shoulderR.set(-.5, 0, .12); T.elbowL.x = T.elbowR.x = -.95; T.torso.x = .08; T.head.y = 0; T.head.x = Math.max(0, Math.sin(t * 2.2)) * .14; expr = 'happy'; break;
      case 'wave': T.shoulderR.set(-.3, 0, -2.4); T.elbowR.x = -.5 + Math.sin(t * 13) * .38; T.head.z = .1; T.head.y = 0; expr = 'happy'; break;
      case 'offer': T.shoulderL.set(-1.0, 0, -.05); T.elbowL.x = -.62; T.handL.x = 1.55; T.shoulderR.set(-.7 + Math.sin(t * 2.6) * .16, 0, -.45); T.elbowR.x = -.8; T.head.y = Math.sin(t * .8) * .3; expr = Math.sin(t * .7) > -.2 ? 'happy' : 'neutral'; break;
      case 'shake': { const q = Math.sin(t * 18) * .22; T.shoulderL.set(-.95 + q, 0, -.25); T.elbowL.x = -1.65; T.shoulderR.set(-1.05 + q, 0, .3); T.elbowR.x = -1.55; T.head.z = Math.sin(t * 9) * .08; T.head.y = 0; T.torso.z = Math.sin(t * 9) * .03; expr = 'happy'; break; }
      case 'scoop': T.shoulderL.set(-.55, 0, -.1); T.elbowL.x = -.75; T.shoulderR.set(-.75 + Math.sin(t * 5) * .1, Math.cos(t * 5) * .15, -.05); T.elbowR.x = -.9; T.head.x = .4; T.head.y = 0; T.torso.x = .12; expr = 'focus'; break;
      case 'pour': { const q = Math.sin(t * 2.4) * .06; T.shoulderL.set(-.85, 0, -.12); T.elbowL.x = -.95; T.shoulderR.set(-1.25 + q, 0, .12); T.elbowR.x = -.85; T.handR.z = 1.15 + q; T.head.x = .3; T.head.y = .1; T.torso.x = .08; expr = 'focus'; break; }
      case 'stir': { const q = t * 8; T.shoulderL.set(-.8, 0, -.12); T.elbowL.x = -1.0; T.shoulderR.set(-.95 + Math.sin(q) * .12, Math.cos(q) * .16, .08); T.elbowR.x = -1.0; T.head.x = .32; T.head.y = 0; T.torso.x = .08; expr = 'focus'; break; }
      case 'press': T.shoulderR.set(-1.35 + Math.max(0, Math.sin(t * 4)) * .3, 0, -.05); T.elbowR.x = -.45; T.shoulderL.set(-.5, 0, .1); T.elbowL.x = -.7; T.head.x = .18; T.head.y = 0; T.torso.x = .1; expr = 'focus'; break;
      case 'give': T.shoulderL.set(-1.05, 0, -.12); T.shoulderR.set(-1.05, 0, .12); T.elbowL.x = T.elbowR.x = -.35; T.torso.x = .2; T.head.x = .05; T.head.y = 0; expr = 'happy'; break;
      case 'cheer': { const q = Math.abs(Math.sin(t * 6)); T.shoulderL.set(-.2, 0, 2.5); T.shoulderR.set(-.2, 0, -2.5); T.elbowL.x = T.elbowR.x = -.35; hy = .8 + q * .1; T.head.x = -.12; T.head.y = 0; expr = 'happy'; break; }
      case 'call': T.shoulderR.set(-2.5, 0, -.25); T.elbowR.x = -.45; T.handR.x = .3; T.shoulderL.set(-.2, 0, .2); hy = .8 + Math.max(0, Math.sin(t * 6)) * .03; T.head.z = -.1; T.head.x = -.08; T.head.y = 0; expr = 'happy'; break;
    }
    if (carry) { T.shoulderL.set(-.72, 0, -.04); T.shoulderR.set(-.72, 0, .04); T.elbowL.x = T.elbowR.x = -.85; }
    const k = 1 - Math.exp(-14 * dt); joints.forEach((j) => { const r = rig[j].rotation, g = T[j]; r.x += (g.x - r.x) * k; r.y += (g.y - r.y) * k; r.z += (g.z - r.z) * k; }); hipY += (hy - hipY) * k; hips.position.y = hipY;
    shaker.visible = !moving && (anim === 'shake' || anim === 'pour'); spoon.visible = !moving && (anim === 'scoop' || anim === 'stir'); card.visible = !moving && anim === 'call'; sample.visible = !moving && anim === 'offer'; face.paint(self.expr || expr, blinkT < 0, self.talking && Math.sin(t * 14) > -.1);
  };
  self.dispose = () => face.dispose(); return self;
}
