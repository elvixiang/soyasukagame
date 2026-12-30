// Karakter dengan sendi (bahu, siku, pinggul, lutut, leher) dan ekspresi wajah.
import * as T from 'three';
import { G, mat, mesh, group, skin as rig } from './kit.js';
import { rng } from '../sim/sim.js';
import { faceShell } from './face.js';

const SKIN = ['#f1c9a5', '#e6b48a', '#d79f73', '#c48a5e', '#f5d5b8', '#b57a50'];
const HAIR = ['#2a1d18', '#1d1512', '#3d2a20', '#5a3a26', '#241a1a'];
const TOPS = ['#8d9a78', '#7c8fa0', '#e9dcc5', '#6f7f8c', '#b5654a', '#d9b36c', '#54614f', '#a7a093', '#7b5a4a', '#c7b7a0', '#93a5a8', '#d8c9b2'];
const PANTS = ['#4c4a4d', '#5b6472', '#8a7358', '#3c3a3a', '#a89878', '#6b5a4c'];
const lerp = (a, b, k) => a + (b - a) * k;

export function makeCharacter({ seed = 1, staff = false, player = false } = {}) {
  const r = rng(seed),
    any = (a) => a[Math.floor(r() * a.length)];
  const fem = r() < 0.55,
    hijab = !staff && fem && r() < 0.34;
  const skin = mat(any(SKIN), { roughness: 0.68 }),
    hair = mat(any(HAIR), { roughness: 0.6 }),
    topC = staff ? '#f1e8d8' : any(TOPS),
    top = mat(topC, { roughness: 0.9 }),
    pants = mat(staff ? '#5c4a3c' : any(PANTS), { roughness: 0.92 }),
    shoe = mat(staff ? '#f2ede4' : any(['#f2ede4', '#3a332f', '#8b5f42']), { roughness: 0.7 });
  const k = staff ? 1 : 0.94 + r() * 0.12;
  const j = {};
  const root = group(),
    body = group();
  root.add(body);
  body.scale.setScalar(k);
  j.hips = group(0, 0.6, 0);
  body.add(j.hips);
  const skirt = !staff && fem && (hijab || r() < 0.4);
  // Tungkai
  for (const s of [-1, 1]) {
    const hip = group(s * 0.082, -0.02, 0),
      knee = group(0, -0.27, 0);
    const foot = group(0, -0.26, 0);
    hip.add(mesh(G.cap(0.074, 0.18), pants, 0, -0.13, 0));
    knee.add(mesh(G.cap(0.062, 0.17), pants, 0, -0.115, 0));
    foot.add(mesh(G.box(0.105, 0.075, 0.19, 0.035, 4), shoe, 0, -0.012, 0.03));
    knee.add(foot);
    hip.add(knee);
    j.hips.add(hip);
    j[s < 0 ? 'legR' : 'legL'] = hip;
    j[s < 0 ? 'kneeR' : 'kneeL'] = knee;
  }
  // Badan
  j.torso = group(0, 0, 0);
  j.hips.add(j.torso);
  const w = fem ? 0.94 : 1.05;
  j.torso.add(
    mesh(
      G.lathe(
        [
          [0, -0.07],
          [0.12, -0.065],
          [0.158, -0.02],
          [0.15, 0.09],
          [0.158, 0.22],
          [0.166, 0.31],
          [0.142, 0.385],
          [0.08, 0.425],
          [0.05, 0.44],
          [0, 0.445],
        ],
        28,
      ),
      top,
      0,
      0,
      0,
      { s: [w, 1, 0.8] },
    ),
  );
  if (skirt) {
    const cloth = mesh(
      G.lathe(
        [
          [0.2, -0.355],
          [0.222, -0.36],
          [0.21, -0.3],
          [0.165, -0.04],
          [0.148, 0.05],
        ],
        28,
      ),
      hijab ? top : mat(any(TOPS), { roughness: 0.9 }),
      0,
      0,
      0,
      { s: [1, 1, 0.92] },
    );
    j.skirt = group(0, 0, 0, cloth);
    j.hips.add(j.skirt);
  }
  if (staff) {
    // Celemek polos: placeholder sampai foto seragam asli diterima
    const ap = mat(player ? '#7d8a66' : '#a9764c', { roughness: 0.92, side: T.DoubleSide });
    j.torso.add(
      mesh(
        G.lathe(
          [
            [0.176, -0.21],
            [0.172, -0.05],
            [0.163, 0.08],
            [0.168, 0.2],
            [0.173, 0.27],
          ],
          20,
          -1.05,
          2.1,
        ),
        ap,
        0,
        0,
        0,
        { s: [w, 1, 0.84] },
      ),
    );
    j.torso.add(mesh(G.tor(0.157, 0.008), ap, 0, 0.055, 0, { r: [Math.PI / 2, 0, 0], s: [w, 0.84, 1] }));
    j.torso.add(
      mesh(
        G.lathe(
          [
            [0.173, 0.265],
            [0.171, 0.31],
            [0.152, 0.372],
          ],
          14,
          -0.52,
          1.04,
        ),
        ap,
        0,
        0,
        0,
        { s: [w, 1, 0.84] },
      ),
    );
    j.torso.add(mesh(G.tor(0.082, 0.0105), ap, 0, 0.408, 0.012, { r: [Math.PI / 2 + 0.42, 0, 0], s: [1.1, 1, 1] }));
  }
  // Lengan
  for (const s of [-1, 1]) {
    const sh = group(s * 0.172 * w, 0.345, 0),
      el = group(0, -0.2, 0),
      hand = group(0, -0.19, 0);
    sh.add(mesh(G.cap(0.052, 0.13), top, 0, -0.085, 0));
    el.add(mesh(G.cap(staff || r() < 0.5 ? 0.04 : 0.047, 0.12), staff ? skin : hijab || r() < 0.45 ? top : skin, 0, -0.08, 0));
    hand.add(mesh(G.sph(0.047, 16, 12), skin, 0, 0, 0, { s: [0.9, 1.05, 0.9] }));
    el.add(hand);
    sh.add(el);
    j.torso.add(sh);
    const S = s < 0 ? 'R' : 'L';
    j['sh' + S] = sh;
    j['el' + S] = el;
    j['hand' + S] = hand;
  }
  // Kepala
  j.neck = group(0, 0.43, 0);
  j.torso.add(j.neck);
  j.neck.add(mesh(G.cyl(0.044, 0.05, 0.08, 16), skin, 0, 0.01, 0));
  j.head = group(0, 0.235, 0.005);
  j.neck.add(j.head);
  const H = j.head;
  H.add(mesh(G.sph(0.205, 36, 28), skin, 0, 0, 0, { s: [0.96, 1.02, 0.95] }));
  const EYE = ['#4a2a18', '#3a2217', '#5a3420', '#2c1c14'],
    face = faceShell({ eye: any(EYE), brow: '#' + hair.color.getHexString(), lashes: fem }, 0.205, 224);
  H.add(face.mesh);
  if (!hijab) for (const s of [-1, 1]) H.add(mesh(G.sph(0.036, 12, 10), skin, s * 0.194, -0.012, 0, { s: [0.5, 1, 0.8] }));
  if (hijab) {
    const h = mat(any(['#8a5747', '#6f7f62', '#56646c', '#d9cfc0', '#7a5968', '#3f4a50']), { roughness: 0.92, side: T.DoubleSide });
    H.add(
      mesh(G.sph(0.236, 36, 26, Math.PI / 2 + 0.86, Math.PI * 2 - 1.72), h, 0, 0.004, -0.008, { s: [0.98, 1.05, 1] }),
      mesh(G.sph(0.237, 36, 14, 0, Math.PI * 2, 0, 0.93), h, 0, 0.004, -0.008, { s: [0.98, 1.05, 1] }),
      mesh(G.sph(0.236, 36, 12, 0, Math.PI * 2, 2.28, 0.9), h, 0, 0.004, -0.008, { s: [0.98, 1.05, 1] }),
    );
    j.torso.add(
      mesh(
        G.lathe(
          [
            [0.1, 0.5],
            [0.15, 0.44],
            [0.205, 0.34],
            [0.214, 0.24],
            [0.2, 0.235],
          ],
          30,
        ),
        h,
        0,
        0,
        0.004,
        { s: [1, 1, 0.92] },
      ),
    );
  } else {
    const cap = mesh(G.sph(0.217, 36, 20, 0, Math.PI * 2, 0, 1.5), hair, 0, 0.016, -0.018, { r: [-0.42, 0, 0], s: [0.99, 1.03, 1] });
    H.add(cap);
    const style = staff ? (fem ? 1 : 3) : fem ? Math.floor(r() * 3) : 3 + Math.floor(r() * 2);
    const fringe = (xs) =>
      xs.forEach(([x, y, z, sx, rz]) => H.add(mesh(G.sph(0.066, 16, 12), hair, x, y, z, { s: [sx, 0.62, 0.42], r: [-0.35, x * 2.4, rz] })));
    if (style === 0) {
      H.add(mesh(G.sph(0.226, 32, 22, Math.PI / 2 + 1.0, Math.PI * 2 - 2.0, 0.5, 1.75), hair, 0, -0.012, -0.012, { s: [1, 1.14, 1] }));
      fringe([
        [-0.06, 0.132, 0.148, 1.25, 0.3],
        [0.07, 0.136, 0.144, 1.15, -0.35],
      ]);
    }
    if (style === 1) {
      H.add(mesh(G.sph(0.082, 20, 16), hair, 0, 0.19, -0.13));
      H.add(mesh(G.sph(0.214, 30, 16, Math.PI + 0.15, Math.PI - 0.3, 1.1, 1.0), hair, 0, 0, -0.012));
      fringe([
        [-0.075, 0.13, 0.145, 1.2, 0.45],
        [0.075, 0.13, 0.145, 1.2, -0.45],
      ]);
    }
    if (style === 2) {
      H.add(
        mesh(G.cap(0.052, 0.15), hair, 0, -0.05, -0.235, { r: [0.25, 0, 0] }),
        mesh(G.tor(0.034, 0.013), mat('#b5654a'), 0, 0.055, -0.205, { r: [0.5, 0, 0] }),
      );
      H.add(mesh(G.sph(0.214, 30, 16, Math.PI + 0.15, Math.PI - 0.3, 1.1, 1.0), hair, 0, 0, -0.012));
      fringe([[0, 0.14, 0.15, 1.7, 0.08]]);
    }
    if (style >= 3) {
      H.add(mesh(G.sph(0.213, 30, 16, Math.PI + 0.25, Math.PI - 0.5, 1.1, 0.75), hair, 0, 0, -0.012));
      fringe(
        style === 3
          ? [
              [-0.07, 0.142, 0.14, 1.3, 0.25],
              [0.02, 0.152, 0.144, 1.3, 0.05],
              [0.095, 0.138, 0.125, 1.0, -0.4],
            ]
          : [
              [0.045, 0.158, 0.138, 1.7, -0.22],
              [-0.08, 0.145, 0.13, 1.1, 0.4],
            ],
      );
    }
    if (!staff && r() < 0.24) {
      const f = mat('#3a2b22', { roughness: 0.3 });
      for (const s of [-1, 1]) H.add(mesh(G.tor(0.041, 0.0052), f, s * 0.074, 0.003, 0.196, { cast: false }));
      H.add(mesh(G.cyl(0.0045, 0.0045, 0.07, 6), f, 0, 0.01, 0.201, { r: [0, 0, Math.PI / 2], cast: false }));
    }
  }
  j.hold = group(0, 0.13, 0.33);
  j.torso.add(j.hold); // titik memegang nampan, mangkuk, atau tas
  // Properti yang muncul saat dibutuhkan
  j.phone = mesh(G.box(0.05, 0.095, 0.01, 0.006, 2), mat('#2c2a2a', { roughness: 0.3 }), 0, -0.04, 0.035, { r: [0.5, 0, 0] });
  j.handR.add(j.phone);
  j.shaker = group(
    0,
    -0.02,
    0.055,
    mesh(G.cyl(0.05, 0.043, 0.13, 20), mat('#cfd0cc', { roughness: 0.22, metalness: 0.85 }), 0, 0, 0),
    mesh(G.cyl(0.03, 0.05, 0.05, 20), mat('#cfd0cc', { roughness: 0.22, metalness: 0.85 }), 0, 0.09, 0),
  );
  j.handR.add(j.shaker);
  j.spoon = mesh(G.cap(0.007, 0.13, 8), mat('#f8f5ee', { roughness: 0.3 }), 0, -0.03, 0.05, { r: [1.1, 0, 0] });
  j.handR.add(j.spoon);

  // Satu orang = satu gambar tubuh + satu gambar wajah
  const joints = [root, j.hips, j.torso, j.neck, j.head, j.legL, j.legR, j.kneeL, j.kneeR, j.shL, j.shR, j.elL, j.elR, j.handL, j.handR],
    drop = rig(root, j.skirt ? [...joints, j.skirt] : joints, [j.phone, j.shaker, j.spoon, j.hold, face.mesh]);
  const P = {
      hipY: 0.6,
      legL: 0,
      legR: 0,
      kneeL: 0,
      kneeR: 0,
      shLx: 0,
      shRx: 0,
      shLz: 0.1,
      shRz: -0.1,
      elL: -0.2,
      elR: -0.2,
      torsoX: 0,
      torsoZ: 0,
      torsoY: 0,
      headX: 0,
      headY: 0,
      headZ: 0,
    },
    cur = { ...P };
  let ph = r() * 6,
    blink = r() * 3,
    moodT = 0.4,
    glance = 0,
    glT = 0;
  const self = { root, j, talking: false, k, expr: null };
  self.setMood = (m) => (moodT = m);
  self.update = (dt, t, { moving = false, speed = 1.8, anim = 'idle', carry = false } = {}) => {
    const p = { ...P };
    ph += dt * (moving ? speed * 5.1 : 1.6);
    const s = Math.sin(ph),
      c = Math.cos(ph),
      br = Math.sin(t * 1.7 + seed);
    if (anim === 'sit' || anim === 'eat' || anim === 'photo') {
      p.hipY = 0.565;
      p.legL = p.legR = -1.5;
      p.kneeL = 1.42;
      p.kneeR = 1.5;
      p.torsoX = 0.08;
      p.shLx = -0.75;
      p.elL = -0.95;
      p.shLz = 0.02;
      const e = Math.max(0, Math.sin(t * 1.9 + seed));
      p.shRx = lerp(-0.72, -1.02, e);
      p.elR = lerp(-0.8, -1.95, e);
      p.shRz = lerp(0.05, 0.3, e);
      p.headX = lerp(0.24, 0.02, e);
      p.headY = Math.sin(t * 0.35 + seed) * 0.12;
    } else if (moving) {
      p.hipY = 0.6 + Math.abs(c) * 0.022 - 0.01;
      p.legL = -s * 0.62;
      p.legR = s * 0.62;
      p.kneeL = Math.max(0, c) * 0.85 + 0.06;
      p.kneeR = Math.max(0, -c) * 0.85 + 0.06;
      p.shLx = s * 0.55;
      p.shRx = -s * 0.55;
      p.elL = -0.45 - Math.max(0, -s) * 0.3;
      p.elR = -0.45 - Math.max(0, s) * 0.3;
      p.torsoX = 0.06;
      p.torsoY = s * 0.09;
      p.torsoZ = c * 0.02;
      p.headY = -s * 0.05;
    } else {
      p.hipY = 0.6 + br * 0.003;
      p.torsoX = br * 0.012;
      p.shLx = br * 0.03;
      p.shRx = -br * 0.03;
      p.torsoZ = Math.sin(t * 0.6 + seed) * 0.025;
      glT -= dt;
      if (glT < 0) {
        glance = (r() - 0.5) * 1.0;
        glT = 1.5 + r() * 3;
      }
      p.headY = glance;
    }
    if (anim === 'photo') {
      p.shLx = p.shRx = -1.15;
      p.elL = p.elR = -1.0;
      p.shLz = -0.18;
      p.shRz = 0.18;
      p.headX = 0.2 + Math.sin(t * 1.2) * 0.05;
      p.headY = 0;
    }
    if (anim === 'happy' && !moving) {
      const e = Math.abs(Math.sin(t * 7));
      p.hipY = 0.6 + e * 0.07;
      p.shLx = p.shRx = -1.5 - e * 0.5;
      p.elL = p.elR = -0.9;
      p.shLz = -0.3;
      p.shRz = 0.3;
      p.headX = -0.1;
      p.headY = 0;
    }
    if (anim === 'talk' && !moving) {
      p.headY = Math.sin(t * 1.3) * 0.12;
      p.headX = Math.sin(t * 5) * 0.05;
      p.shRx = -0.7 + Math.sin(t * 3.1) * 0.22;
      p.elR = -1.15 + Math.sin(t * 2.3) * 0.25;
      p.shRz = -0.18;
    }
    if (anim === 'wave') {
      p.shRx = -0.35;
      p.shRz = -2.35;
      p.elR = -0.55 + Math.sin(t * 13) * 0.38;
      p.headZ = 0.1;
      p.headY = 0;
    }
    if (anim === 'type') {
      p.shLx = p.shRx = -0.85;
      p.elL = -0.75 + Math.sin(t * 17) * 0.1;
      p.elR = -0.75 + Math.cos(t * 19) * 0.12;
      p.shLz = -0.12;
      p.shRz = 0.12;
      p.headX = 0.26;
      p.headY = 0;
    }
    if (anim === 'attend') {
      p.shLx = p.shRx = -0.55;
      p.elL = p.elR = -0.95;
      p.shLz = -0.2;
      p.shRz = 0.2;
      p.torsoX = 0.07;
      p.headY = 0;
      p.headZ = Math.sin(t * 0.9) * 0.05;
    }
    if (anim === 'shake' && !moving) {
      const q = Math.sin(t * 17);
      p.shLx = p.shRx = -1.05 + q * 0.18;
      p.elL = p.elR = -1.0 + q * 0.28;
      p.shLz = -0.42;
      p.shRz = 0.42;
      p.torsoY = q * 0.05;
      p.hipY = 0.6 + q * 0.008;
      p.headY = 0.1;
    }
    if (anim === 'scoop' && !moving) {
      const q = Math.sin(t * 3.4);
      p.shRx = -0.95 - q * 0.22;
      p.elR = -0.55 - q * 0.3;
      p.shRz = 0.15 + Math.cos(t * 3.4) * 0.28;
      p.shLx = -0.8;
      p.elL = -0.7;
      p.shLz = -0.15;
      p.headX = 0.32;
      p.headY = Math.cos(t * 3.4) * 0.12;
      p.torsoX = 0.1;
    }
    if (anim === 'call') {
      p.shRx = -2.3 + Math.sin(t * 9) * 0.12;
      p.elR = -0.5;
      p.shRz = -0.25;
      p.headX = -0.12;
      p.headY = 0;
    }
    if (anim === 'phone' && !moving) {
      p.shRx = -0.75;
      p.elR = -1.45;
      p.shRz = 0.22;
      p.headX = 0.3;
      p.headY = -0.1;
      p.headZ = 0;
    }
    if (anim === 'impatient' && !moving) {
      p.shLx = p.shRx = -0.55;
      p.elL = p.elR = -1.75;
      p.shLz = -0.35;
      p.shRz = 0.35;
      p.headZ = 0.08;
      p.legL = -0.12 - Math.max(0, Math.sin(t * 8)) * 0.12;
      p.kneeL = 0.1;
    }
    if (carry) {
      p.shLx = p.shRx = -0.72;
      p.elL = p.elR = -0.92;
      p.shLz = -0.04;
      p.shRz = 0.04;
    }
    const q = 1 - Math.exp(-dt * (moving ? 18 : 11));
    for (const n in p) cur[n] = lerp(cur[n], p[n], q);
    j.hips.position.y = cur.hipY;
    j.legL.rotation.x = cur.legL;
    j.legR.rotation.x = cur.legR;
    j.kneeL.rotation.x = cur.kneeL;
    j.kneeR.rotation.x = cur.kneeR;
    j.shL.rotation.set(cur.shLx, 0, cur.shLz);
    j.shR.rotation.set(cur.shRx, 0, cur.shRz);
    j.elL.rotation.x = cur.elL;
    j.elR.rotation.x = cur.elR;
    j.torso.rotation.set(cur.torsoX, cur.torsoY, cur.torsoZ);
    j.head.rotation.set(cur.headX, cur.headY, cur.headZ);
    if (j.skirt) {
      const sit = anim === 'sit' || anim === 'eat' || anim === 'photo';
      j.skirt.scale.y = lerp(j.skirt.scale.y, sit ? 0.42 : 1, q);
      j.skirt.scale.z = lerp(j.skirt.scale.z, sit ? 1.63 : 1 + (moving ? Math.abs(s) * 0.22 : 0), q);
      j.skirt.position.z = lerp(j.skirt.position.z, sit ? 0.12 : 0, q);
    }
    j.phone.visible = (anim === 'photo' || anim === 'phone') && !moving && !carry;
    j.shaker.visible = anim === 'shake' && !moving;
    j.spoon.visible = anim === 'eat' || (anim === 'scoop' && !moving);
    blink -= dt;
    if (blink < -0.12) blink = 1.8 + r() * 3.2;
    face.paint(
      self.expr || (moodT > 0.85 ? 'happy' : moodT > -0.15 ? 'neutral' : moodT > -0.75 ? 'worried' : 'angry'),
      blink < 0,
      self.talking && Math.sin(t * 14) > -0.1,
    );
  };
  self.dispose = () => {
    drop();
    face.dispose();
  };
  return self;
}
