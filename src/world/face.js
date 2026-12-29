// Wajah bergambar dari crew3d.js (character bible), dipakai crew dan pelanggan supaya gayanya satu.
import * as T from 'three';
export const PALETTE = { shirt: '#EADBC4', shirtShade: '#D9C6AA', apron: '#6B3A26', apronDark: '#4E2919', doodle: '#E8CBA8', gold: '#D3A24E', shoe: '#F3EFE8', sole: '#D8D2C8', blush: '#F4A08C', mouth: '#8E3B2E', tongue: '#E0736A' };
// Face is a painted texture on a curved shell in front of the head.
const FACE_W = 512, FACE_H = 512;
export function drawFace(g, spec, expr, blink, talk = false) {
  g.setTransform(g.canvas.width / FACE_W, 0, 0, g.canvas.height / FACE_H, 0, 0); g.clearRect(0, 0, FACE_W, FACE_H);
  const cx = FACE_W / 2, eyeY = 262, eyeDX = 88, mouthY = 372, browY = 186;
  // blush
  g.fillStyle = PALETTE.blush; g.globalAlpha = expr === 'tired' ? .25 : .45;
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 132, 330, 34, 18, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;

  // ---- brows
  const brow = (s, lift, angle, thick = 13) => {
    g.save(); g.translate(cx + s * eyeDX, browY - lift); g.rotate(s * angle);
    g.fillStyle = spec.brow; g.beginPath(); g.ellipse(0, 0, 44, thick / 2 + 3, 0, Math.PI, 0); g.fill(); g.restore();
  };
  const browSet = {
    neutral: [0, 0], happy: [8, -0.05], focus: [-10, 0.32], surprised: [22, -0.05],
    thinking: [4, 0.15], excited: [12, -0.08], tired: [-4, -0.25], angry: [-16, 0.42], worried: [6, -0.3],
  }[expr];
  brow(-1, browSet[0], browSet[1]);
  brow(1, expr === 'thinking' ? 20 : browSet[0], expr === 'thinking' ? -0.15 : browSet[1]);

  // ---- eyes
  const openEye = (s, { scale = 1, lookX = 0, lookY = 0, lid = 0, star = false } = {}) => {
    const x = cx + s * eyeDX, y = eyeY, rx = 34 * scale, ry = 44 * scale;
    g.save();
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip();
    g.fillStyle = '#FFFFFF'; g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    g.fillStyle = spec.eye; g.beginPath(); g.ellipse(x + lookX, y + 4 + lookY, rx * .82, ry * .86, 0, 0, 7); g.fill();
    g.fillStyle = '#1C120D'; g.beginPath(); g.ellipse(x + lookX, y + 8 + lookY, rx * .42, ry * .45, 0, 0, 7); g.fill();
    if (star) { // sparkle eyes
      g.fillStyle = '#FFD25A'; drawStar(g, x + lookX, y + 6 + lookY, 22, 9);
    } else {
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + lookX - 11, y - 10 + lookY, 10, 0, 7); g.fill();
      g.beginPath(); g.arc(x + lookX + 12, y + 18 + lookY, 4.5, 0, 7); g.fill();
    }
    if (lid > 0) { g.fillStyle = spec.skin; g.fillRect(x - rx, y - ry, rx * 2, ry * 2 * lid); }
    g.restore();
    // upper lash line
    g.strokeStyle = '#2A1A12'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.ellipse(x, y, rx + 1, ry + 1, 0, Math.PI * (1.12 + lid * .3), Math.PI * (1.88 - lid * .3)); g.stroke();
    if (spec.lashes) {
      g.lineWidth = 5; g.beginPath(); const ex = x + s * rx * .95, ey = y - ry * .55 + lid * ry;
      g.moveTo(ex, ey); g.lineTo(ex + s * 14, ey - 10); g.stroke();
    }
  };
  const closedEye = (s, curve = 1) => { // ^ ^ shape
    const x = cx + s * eyeDX, y = eyeY + 6;
    g.strokeStyle = '#2A1A12'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 30, y + 8 * curve); g.quadraticCurveTo(x, y - 22 * curve, x + 30, y + 8 * curve); g.stroke();
  };

  if (blink && expr !== 'happy') { closedEye(-1, -0.4); closedEye(1, -0.4); }
  else switch (expr) {
    case 'happy':     closedEye(-1); closedEye(1); break;
    case 'angry':     openEye(-1, { lid: .2 }); openEye(1, { lid: .2 }); break;
    case 'focus':     openEye(-1, { lid: .32 }); openEye(1, { lid: .32 }); break;
    case 'surprised': openEye(-1, { scale: 1.12 }); openEye(1, { scale: 1.12 }); break;
    case 'thinking':  openEye(-1, { lookX: 9, lookY: -10 }); openEye(1, { lookX: 9, lookY: -10 }); break;
    case 'excited':   openEye(-1, { scale: 1.08, star: true }); openEye(1, { scale: 1.08, star: true }); break;
    case 'tired':     openEye(-1, { lid: .58 }); openEye(1, { lid: .58 }); break;
    default:          openEye(-1); openEye(1);
  }

  // ---- nose (tiny)
  g.fillStyle = 'rgba(190,120,90,.45)'; g.beginPath(); g.ellipse(cx, 318, 9, 6, 0, 0, 7); g.fill();

  // ---- mouth
  g.lineCap = 'round'; g.strokeStyle = PALETTE.mouth; g.lineWidth = 7;
  const openMouth = (w, h, smile = true) => {
    g.fillStyle = PALETTE.mouth; g.beginPath();
    if (smile) { g.moveTo(cx - w, mouthY - 6); g.quadraticCurveTo(cx, mouthY - 14, cx + w, mouthY - 6); g.quadraticCurveTo(cx, mouthY + h * 1.5, cx - w, mouthY - 6); }
    else g.ellipse(cx, mouthY + 4, w, h, 0, 0, 7);
    g.fill(); g.save(); g.clip();
    g.fillStyle = '#FFFFFF'; g.fillRect(cx - w, mouthY - 16, w * 2, 12);         // teeth
    g.fillStyle = PALETTE.tongue; g.beginPath(); g.ellipse(cx, mouthY + h * .9, w * .6, h * .5, 0, 0, 7); g.fill();
    g.restore();
  };
  if (talk) { openMouth(24, 22, false); return; }
  switch (expr) {
    case 'angry': case 'worried': g.beginPath(); g.moveTo(cx - 30, mouthY + 14); g.quadraticCurveTo(cx, mouthY - 12, cx + 30, mouthY + 14); g.stroke(); break;
    case 'happy': case 'excited': openMouth(48, 34); break;
    case 'surprised': openMouth(17, 20, false); break;
    case 'tired': openMouth(20, 24, false); break;
    case 'focus': g.beginPath(); g.moveTo(cx - 22, mouthY + 2); g.lineTo(cx + 22, mouthY); g.stroke(); break;
    case 'thinking': g.beginPath(); g.moveTo(cx - 18, mouthY + 4); g.quadraticCurveTo(cx + 4, mouthY - 4, cx + 24, mouthY + 2); g.stroke(); break;
    default: g.beginPath(); g.moveTo(cx - 34, mouthY - 4); g.quadraticCurveTo(cx, mouthY + 22, cx + 34, mouthY - 4); g.stroke();
  }
}
function drawStar(g, x, y, R, r) {
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}


// Cangkang wajah untuk kepala beradius r; paint() hanya menggambar ulang kalau ada yang berubah.
export function faceShell(spec, r, size = 256) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new T.Mesh(new T.SphereGeometry(r * 1.007, 40, 30, Math.PI / 2 - 0.78, 1.56, Math.PI * 0.25, Math.PI * 0.55), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); mesh.scale.set(1, 1.02, 0.95); mesh.renderOrder = 2; mesh.userData.face = true;
  let key = ''; const paint = (expr, blink, talk) => { const k = expr + blink + talk; if (k === key) return; key = k; drawFace(g, spec, expr, blink, talk); tex.needsUpdate = true; };
  return { mesh, paint, dispose() { tex.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); } };
}
