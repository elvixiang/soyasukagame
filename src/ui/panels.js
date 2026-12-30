// Jendela jeda dan pengaturan
import { sheet } from './dom.js';
import { icon } from './icons.js';
import { sound, sfx } from '../audio/sound.js';

const VOL = [
  ['voice', 'Suara pelanggan dan kru'],
  ['sfx', 'Bunyi alat dan tombol'],
  ['music', 'Musik'],
  ['ambience', 'Suasana mall'],
];
const QUAL = [
  ['auto', 'Otomatis'],
  ['high', 'Tinggi'],
  ['mid', 'Sedang'],
  ['low', 'Ringan'],
];
export function openSettings(ui) {
  const S = ui.settings,
    v = S.get('vol'),
    full = document.fullscreenEnabled;
  const e = sheet(
    ui.el,
    'settings',
    `<header><h2>Pengaturan</h2><button class="icb x" aria-label="Tutup">${icon('close')}</button></header>
    <h3>Suara</h3>${VOL.map(([k, t]) => `<label class="sl"><span>${t}</span><input type="range" min="0" max="100" step="5" value="${Math.round(v[k] * 100)}" data-v="${k}"></label>`).join('')}
    <h3>Kualitas gambar</h3><div class="seg s4">${QUAL.map(([k, t]) => `<button data-q="${k}">${t}</button>`).join('')}</div><p class="note qn"></p>
    <h3>Lainnya</h3><div class="opt2">${full ? '<button class="btn alt fs">Layar penuh</button>' : ''}<button class="btn alt gd">Tampilkan panduan lagi</button></div>`,
  );
  e.querySelector('.x').onclick = () => e.shut();
  e.querySelectorAll('[data-v]').forEach(
    (r) =>
      (r.oninput = () => {
        sound.start();
        sound.volume(r.dataset.v, r.value / 100);
        if (r.dataset.v === 'sfx') sfx.tap();
      }),
  );
  const show = () => {
    e.querySelectorAll('[data-q]').forEach((b) => b.classList.toggle('on', b.dataset.q === S.get('quality')));
    e.querySelector('.qn').tt =
      S.get('quality') === 'auto'
        ? `Sekarang ${QUAL.find((q) => q[0] === ui.view.quality)[1].toLowerCase()}. Turun sendiri kalau perangkat mulai berat.`
        : 'Kalau terasa patah-patah, pilih yang lebih ringan.';
  };
  show();
  e.querySelectorAll('[data-q]').forEach(
    (b) =>
      (b.onclick = () => {
        sfx.tap();
        S.set('quality', b.dataset.q);
        if (b.dataset.q === 'auto') S.set('tier', '');
        ui.game.applyQuality();
        show();
      }),
  );
  if (full)
    e.querySelector('.fs').onclick = () =>
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  e.querySelector('.gd').onclick = (q) => {
    sfx.tap();
    S.again();
    ui.guide.restart();
    q.currentTarget.tt = 'Panduan akan muncul lagi';
    q.currentTarget.disabled = true;
  };
}
export function openPause(ui) {
  const e = sheet(
    ui.el,
    'pause',
    `<h2>Jeda</h2><p class="note ps"></p><div class="stack"><button class="btn go" data-focus>Lanjut</button><button class="btn alt st">Pengaturan</button><button class="btn alt hm">Ke layar awal</button></div>
    <p class="note keys">Tombol cepat: Spasi untuk menyambut, memanggil SM, atau menahan. G untuk bantu pos lain. P untuk jeda.</p>`,
    { close: () => ui.pause(false) },
  );
  e.querySelector('.ps').textContent = `SOYA SUKA ${ui.sim.map.short}, ${ui.sim.day.label}, ${ui.clock(ui.sim.t)}`;
  e.querySelector('.go').onclick = () => ui.pause(false);
  e.querySelector('.st').onclick = () => openSettings(ui);
  e.querySelector('.hm').onclick = (q) => {
    const b = q.currentTarget;
    if (!b.dataset.sure) {
      b.dataset.sure = 1;
      b.classList.add('warn');
      b.tt = 'Yakin? Skor ronde ini tidak disimpan';
      return;
    }
    ui.home();
  };
  return e;
}
