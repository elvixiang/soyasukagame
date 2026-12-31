// Layar awal: pilih mall, nama, crew, hari, dan peran. Toko mall yang dipilih langsung berjalan di belakangnya.
import { h } from './dom.js';
import { icon } from './icons.js';
import { miniplan } from './miniplan.js';
import { sfx } from '../audio/sound.js';
import { i18n, setLang, tr } from './i18n.js';
import { board, ROLES } from './board.js';
import { openSettings } from './panels.js';
import { openBoards } from './boards.js';
import { canFull, goWide, isPhone } from './layout.js';

const JOB = {
  cashier: 'Input pesanan, tangani komplain, jadi greeter saat sepi.',
  bar: 'Racik minuman dan bowl sesuai SOP, ambil dessert.',
  sendoff: 'Cek isi pesanan, kemas, panggil nomor, serahkan.',
};
export function openTitle(ui) {
  const { cfg, game, settings: S } = ui,
    maps = game.maps,
    seg = (attr, L) => `<div class="seg s${L.length}">${L.map(([k, t]) => `<button data-${attr}="${k}">${t}</button>`).join('')}</div>`;
  const e =
    h(`<section id="title" class="cover"><div class="panel"><div class="tops"><div class="seg s2 lang" translate="no"><button data-l="id">Indonesia</button><button data-l="en">English</button></div><button class="fsb">${icon('full')}<span>Layar penuh</span></button><button class="icb set" aria-label="Pengaturan">${icon('gear')}</button></div>
    <img class="wm" src="${ui.wordUrl}" alt="SOYA SUKA"><h1>Mau jaga toko mana hari ini?</h1><h1 class="gateh">Di HP, game ini landscape</h1>
    <div class="malls">${Object.values(maps)
      .map((m) => `<button data-mall="${m.id}" translate="no">${miniplan(m)}<b>${m.short}</b><small>${m.mall}</small></button>`)
      .join('')}</div>
    <div class="form"><div><label class="lab" for="pname">Nama kamu</label><div class="nm"><input id="pname" maxlength="14" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Tulis nama"><button class="nmx" aria-label="Hapus nama">${icon('close')}</button></div></div>
    <div><div class="lab">Crew</div>${seg('av', Object.entries(cfg.crew))}</div>
    <div><div class="lab">Hari</div>${seg('day', [
      ['weekday', 'Weekday'],
      ['weekend', 'Weekend'],
    ])}</div>
    <div><div class="lab">Target ronde</div><div class="tgt"></div><small class="pb"></small></div></div>
    <div class="gate"><button class="btn">${icon('full')}<span>${canFull ? 'Layar penuh' : 'Main landscape'}</span></button><p class="note">${
      canFull ? 'Layarnya miring sendiri, tinggal putar HP kamu.' : 'Setelah ditekan, putar HP kamu ke kiri.'
    }</p>${canFull || navigator.standalone ? '' : '<p class="note">Mau tanpa bar browser? Tambahkan game ini ke layar utama lewat menu Bagikan, lalu buka dari sana.</p>'}<p class="note">Suara di game ini dibuat dengan AI, bukan rekaman orang asli.</p></div>
    <div class="lab">Peran kamu</div>${seg('r', Object.entries(ROLES))}<p class="note rd"></p>
    <div class="start"><button class="btn go">Buka toko</button><button class="btn alt lb">Leaderboard</button></div>
    <p class="note ai">Suara di game ini dibuat dengan AI, bukan rekaman orang asli.</p></div></section>`);
  const mark = (attr, v) =>
    e.querySelectorAll(`[data-${attr}]`).forEach((b) => {
      const on = b.dataset[attr] === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  const show = () => {
    for (const [a, k] of [
      ['mall', 'mall'],
      ['av', 'avatar'],
      ['day', 'day'],
      ['r', 'role'],
    ])
      mark(a, S.get(k));
    e.querySelector('.tgt').textContent = ui.rp(ui.targetOf(S.get('mall'), S.get('day')));
    e.querySelector('.rd').tt = JOB[S.get('role')];
    mine();
  };
  const mine = () => {
    const b = board.best(S.get('mall'), S.get('day'), S.get('role'), e.querySelector('#pname').value);
    e.querySelector('.pb').tt = b ? `Skor terbaikmu ${b}` : '';
  };
  if (!maps[S.get('mall')]) S.set('mall', 'moi');
  e.querySelector('#pname').value = ui.player;
  show();
  mark('l', i18n.lang);
  const on = (attr, key, f) =>
    e.querySelectorAll(`[data-${attr}]`).forEach(
      (b) =>
        (b.onclick = () => {
          if (S.get(key) === b.dataset[attr]) return;
          sfx.tap();
          S.set(key, b.dataset[attr]);
          show();
          f?.(b.dataset[attr], b);
        }),
    );
  on('av', 'avatar');
  on('day', 'day');
  on('r', 'role');
  on('mall', 'mall', (m, b) => {
    // Beri layar satu kesempatan menggambar pilihannya sebelum toko barunya dibangun
    b.classList.add('busy');
    const w = document.getElementById('world');
    w.style.opacity = 0;
    setTimeout(() => {
      if (S.get('mall') === m) game.showcase(m);
      b.classList.remove('busy');
      w.style.opacity = 1;
    }, 260);
  });
  const n = e.querySelector('#pname'),
    clr = e.querySelector('.nmx');
  n.oninput = () => {
    n.classList.remove('need');
    clr.hidden = !n.value;
    mine();
  };
  clr.hidden = !n.value;
  clr.onclick = () => {
    n.value = '';
    n.oninput();
    n.focus();
  };
  e.querySelectorAll('[data-l]').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.l === i18n.lang) return;
        sfx.tap();
        ui.player = n.value;
        setLang(b.dataset.l);
        e.remove();
        ui.relang();
        openTitle(ui);
      }),
  );
  const named = () => {
    const v = n.value.trim().replace(/\s+/g, ' ');
    if (v) return (board.name = ui.player = n.value = v);
    n.classList.add('need');
    n.placeholder = tr('Isi nama dulu ya');
    n.focus();
  };
  const go = e.querySelector('.go');
  go.onclick = () => {
    if (!named()) return;
    // Di HP, mulai main berarti landscape dan layar penuh
    if (isPhone()) goWide();
    e.remove();
    ui.play();
  };
  const wide = () => {
    sfx.tap();
    n.blur();
    goWide();
  };
  // HP tegak: nama ditulis dulu selagi keyboardnya nyaman, baru layarnya dimiringkan
  const gate = e.querySelector('.gate button');
  gate.onclick = () => named() && wide();
  e.querySelector('.fsb').onclick = wide;
  // Harus memakai kurung kurawal: penangan on... yang mengembalikan false membuat browser membatalkan ketikannya
  n.onkeydown = (q) => {
    if (q.key === 'Enter' && !q.isComposing) (gate.offsetParent ? gate : go).click();
  };
  e.querySelector('.lb').onclick = () => openBoards(ui, { mall: S.get('mall'), day: S.get('day') });
  e.querySelector('.set').onclick = () => openSettings(ui);
  ui.el.append(e);
}
