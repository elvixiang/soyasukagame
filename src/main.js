// Titik masuk: menyambungkan data, simulasi, dunia 3D, layar, dan suara.
import { i18n, tr } from './ui/i18n.js';
import { loadMenu, clock } from './data/menu.js';
import { Sim } from './sim/sim.js';
import { MAPS } from './maps/index.js';
import { View } from './world/view.js';
import { SMALL } from './world/kit.js';
import { sound } from './audio/sound.js';
import { SFX } from './audio/sfx.js';
import { score as cues } from './audio/cues.js';
import { UI } from './ui/ui.js';
import { board } from './ui/board.js';
import { voice } from './audio/voice.js';
import { settings } from './ui/settings.js';
import { onLayout, size } from './ui/layout.js';
import mascotUrl from './assets/mascot.png';
import wordUrl from './assets/wordmark.png';
import posterUrl from './assets/poster-bxc.jpg';

const $ = (id) => document.getElementById(id),
  J = (id) => JSON.parse($(id).textContent),
  boot = $('boot');
const img = (s) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = s;
  });
// Memberi kesempatan layar menggambar kemajuan di antara pekerjaan berat
const breathe = () => new Promise((r) => (document.hidden ? setTimeout(r) : requestAnimationFrame(() => setTimeout(r))));
const progress = (k) => boot.style.setProperty('--k', k);

const menu = loadMenu(J('menu-data')),
  cfg = J('config-data');
let sim = null,
  demo = null,
  view,
  ui,
  speed = 1,
  paused = false,
  last = 0,
  warm = null,
  busy = false; // gambar sebelumnya ikut menyiapkan foto produk

const seed = () => (Math.random() * 1e9) | 0;
function start({ mall, day, role, avatar, name }) {
  demo = null;
  view.avatar = avatar;
  view.playerName = name;
  view.sway = false;
  sound.start();
  sim = new Sim(menu, cfg, day, seed(), role, MAPS[mall]);
  view.attach(sim);
  ui.attach(sim);
  cues(sim);
  speed = 1;
  paused = false;
  game.sim = sim;
}
// Toko berjalan sendiri di belakang layar awal, supaya mall yang dipilih langsung terlihat hidup
function showcase(mall) {
  sim = game.sim = null;
  const s = new Sim(menu, cfg, 'weekend', seed(), 'sendoff', MAPS[mall]);
  s.demo = s.auto = true;
  for (let i = 0; i < 30 * 70; i++) s.step(1 / 30);
  s.on('end', () => demo === s && showcase(mall));
  demo = s;
  view.sway = true;
  view.attach(s);
}
// Tempat yang dilihat kamera mengikuti pekerjaan pemain
function focusOf(s) {
  if (!s || s.done || s.demo) return null;
  if (s.serving) return 'till';
  if (s.make) {
    const q = s.task;
    if (!q) return null;
    const k = s.make.k.it.kind,
      M = s.map;
    if (k === 'dessert') return 'dessert';
    if (k !== 'drink' || q.st === 'paste') return 'bowl';
    if (q.st !== 'shaker') return M.sealSide.includes(q.st) ? 'seal' : 'drink';
    const d = (f) => Math.hypot(s.me.x - M.focus[f].x, s.me.z - M.focus[f].z);
    return d('seal') < d('drink') ? 'seal' : 'drink';
  }
  return s.check || s.orders.some((o) => o.byMe && o.state === 'called') ? 'check' : null;
}
const applyQuality = () => {
  const q = settings.get('quality');
  const cores = navigator.hardwareConcurrency || 8,
    mem = navigator.deviceMemory || 8;
  view.setQuality(q === 'auto' ? settings.get('tier') || (SMALL || cores <= 4 || mem <= 4 ? 'mid' : 'high') : q);
};
const game = {
  i18n,
  board,
  voice,
  sfx: SFX,
  settings,
  maps: MAPS,
  start,
  showcase,
  focusOf,
  applyQuality,
  get speed() {
    return speed;
  },
  setSpeed: (v) => (speed = v),
  togglePause: () => (paused = !paused),
  get paused() {
    return paused;
  },
  setPaused: (v) => (paused = v),
  get demo() {
    return demo;
  },
  advance: (s) => {
    for (let i = 0; i < s * 30 && sim && !sim.done; i++) sim.step(1 / 30);
  },
};
window.__soyaTest?.(game); // hanya dipakai test/browser.py, tidak ada di halaman biasa

function frame(now) {
  requestAnimationFrame(frame);
  if (game.freeze) return;
  // Layar 120 Hz cukup digambar sekitar 60 kali per detik. Saat jeda atau laporan tampil, lebih jarang lagi, supaya hemat baterai.
  const rest = paused || sim?.done;
  if (now - last < (paused ? 90 : sim?.done ? 30 : 10.5)) return;
  const raw = (now - last) / 1000;
  last = now;
  const dt = Math.min(0.06, raw),
    s = sim || demo;
  if (s && !paused && !s.done) for (let i = 0, n = s.demo || (s.issue && !s.issue.called) ? 1 : speed; i < n; i++) s.step(dt);
  view.focus = focusOf(sim);
  view.update(paused ? 0 : dt * Math.min(speed, 2), ui.panelInset());
  view.render();
  ui.frame(dt);
  // Kalau perangkat tidak kuat, kualitas diturunkan sedikit demi sedikit, lalu diingat
  if (!rest && !busy && !game.lockQuality && settings.get('quality') === 'auto') {
    const t = view.stage.watch(raw);
    if (t && t !== 'scale') settings.set('tier', t);
  }
  // Foto produk disiapkan sedikit demi sedikit selagi di layar awal
  busy = !!warm && !sim && raw < 0.05;
  if (busy && warm.next().done) warm = null;
}
const rp = (n) => 'Rp ' + i18n.num(n);
boot.querySelector('span').textContent = tr('Menyiapkan toko');
(async () => {
  try {
    await Promise.race([document.fonts.load('600 20px Figtree'), new Promise((r) => setTimeout(r, 1500))]);
  } catch {}
  const [mascot, wordmark, poster] = await Promise.all([mascotUrl, wordUrl, posterUrl].map(img));
  progress(0.15);
  await breathe();
  try {
    view = new View($('world'), { mascot, wordmark, poster }, menu);
  } catch (e) {
    boot.querySelector('span').textContent = tr(
      'Browser ini belum mengaktifkan WebGL, jadi dunia 3D tidak bisa tampil. Buka game ini di Chrome atau Safari versi terbaru.',
    );
    throw e;
  }
  game.view = view;
  view.resize(size().w, size().h);
  applyQuality();
  progress(0.35);
  await breathe();
  let mall = settings.get('mall');
  if (!MAPS[mall]) mall = 'moi';
  view.setMap(MAPS[mall]);
  progress(0.65);
  await breathe();
  showcase(mall);
  view.update(0.016, { x: 0, y: 0 });
  progress(0.8);
  await breathe();
  try {
    await Promise.race([view.stage.compile(), new Promise((r) => setTimeout(r, 6000))]);
  } catch {}
  ui = new UI({ menu, cfg, view, game, settings, mascotUrl, wordUrl, rp, clock });
  game.ui = ui;
  let drawn = '';
  onLayout((w, h) => {
    if (drawn === `${w}x${h}`) return;
    drawn = `${w}x${h}`;
    view.resize(w, h);
    view.render();
  });
  progress(1);
  view.render();
  boot.classList.add('off');
  setTimeout(() => boot.remove(), 600);
  ui.title();
  warm = view.warm();
  requestAnimationFrame((n) => {
    last = n;
    frame(n);
  });
  game.ready = true;
  if (board.online) board.refresh().catch(() => {});
  if (board.online && isSecureContext) navigator.serviceWorker?.register('/sw.js').catch(() => {});
})();
