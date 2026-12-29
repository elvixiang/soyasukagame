import { i18n, tr } from './ui/i18n.js';
import { loadMenu, clock } from './data/menu.js';
import { Sim } from './sim/sim.js';
import { X } from './sim/layout.js';
import { STATIONS } from './data/recipes.js';
import { View } from './world/view.js';
import { sfx, sound } from './ui/sound.js';
import { UI } from './ui/ui.js';
import { board } from './ui/board.js';
import mascotUrl from './assets/mascot.png'; import wordUrl from './assets/wordmark.png';

const J = (id) => JSON.parse(document.getElementById(id).textContent); const img = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const menu = loadMenu(J('menu-data')), cfg = J('config-data'); let sim = null, view, ui, speed = 1, paused = false, last = 0, slow = 0, frames = 0;

function start(day, avatar, role = 'cashier', name = '') {
  view.avatar = avatar; view.playerName = name; view.setMode('bar');
  sound.start(); sim = new Sim(menu, cfg, day, (Math.random() * 1e9) | 0, role); view.attach(sim); ui.attach(sim); speed = 1; paused = false; game.sim = sim;
  sim.on('spawn', () => {}).on('paid', (o) => o.customer.by === sim.me && sfx.pay()).on('call', () => sfx.call()).on('received', ({ c }) => (c.mood >= 0 ? sfx.good() : sfx.bad())).on('lost', () => sfx.bad()).on('complaint', () => sfx.bad()).on('issueEnd', (i) => i.ok && sfx.good()).on('pitch', (p) => p.ok && sfx.hello());
}
// Tempat yang dilihat kamera mengikuti pekerjaan pemain
function focusOf(s) {
  if (!s || s.done) return null; if (s.serving) return 'till'; if (s.make) { const q = s.task; if (!q) return null; const S = STATIONS[q.st], k = s.make.k.it.kind; if (k === 'dessert') return 'dessert'; if (k !== 'drink' || q.st === 'paste') return 'bowl'; return S.hand ? (s.me.x > X(1250) ? 'seal' : 'drink') : S.px > 1250 ? 'seal' : 'drink'; }
  return s.check || s.orders.some((o) => o.byMe && o.state === 'called') ? 'check' : null;
}
const game = (window.__game = { i18n, board, start, focusOf, get speed() { return speed; }, setSpeed: (v) => (speed = v), togglePause: () => (paused = !paused), get paused() { return paused; }, setPaused: (v) => (paused = v), advance: (s) => { for (let i = 0; i < s * 30 && sim && !sim.done; i++) sim.step(1 / 30); } });

function frame(now) {
  requestAnimationFrame(frame); if (game.freeze) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(0.06, raw); if (sim && !paused && !sim.done) for (let i = 0, n = sim.issue && !sim.issue.called ? 1 : speed; i < n; i++) sim.step(dt);
  view.focus = focusOf(sim); view.update(paused ? 0 : dt * Math.min(speed, 2), ui.panelInset()); view.render(); ui.frame(dt);
  // Kalau laptop tidak kuat, efek bayangan sudut dimatikan otomatis
  if (raw < 0.5 && !game.lockQuality && view.quality === 'high') { frames++; slow += raw > 0.034 ? 1 : 0; if (frames >= 150) { if (slow > 95) view.setQuality('light'); frames = slow = 0; } }
}
const rp = (n) => 'Rp ' + i18n.num(n); document.getElementById('boot').textContent = tr('Menyiapkan toko');
(async () => {
  try { await Promise.race([document.fonts.load('600 20px Figtree'), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  const [mascot, wordmark] = await Promise.all([img(mascotUrl), img(wordUrl)]);
  try { view = new View(document.getElementById('world'), { mascot, wordmark }); } catch (e) { document.getElementById('boot').textContent = 'Browser ini belum mengaktifkan WebGL, jadi dunia 3D tidak bisa tampil. Buka file ini di Chrome atau Safari versi terbaru.'; throw e; }
  view.setMenu(menu); ui = new UI({ menu, cfg, view, game, mascotUrl, wordUrl, rp, clock }); const rs = () => view.resize(innerWidth, innerHeight); addEventListener('resize', rs); rs(); game.view = view; game.ui = ui; document.getElementById('boot').remove(); ui.title(); requestAnimationFrame((n) => { last = n; frame(n); }); game.ready = true; if (board.online) board.refresh().catch(() => {});
})();
