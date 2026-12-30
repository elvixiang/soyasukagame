// Layar awal: pilih mall, nama, crew, hari, dan peran. Toko mall yang dipilih langsung berjalan di belakangnya.
import { h } from './dom.js';
import { icon } from './icons.js';
import { miniplan } from './miniplan.js';
import { sfx } from '../audio/sound.js';
import { i18n, setLang, tr } from './i18n.js';
import { board, ROLES } from './board.js';
import { openSettings } from './panels.js';
import { openBoards } from './boards.js';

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
    h(`<section id="title" class="cover"><div class="panel"><div class="tops"><div class="seg s2 lang" translate="no"><button data-l="id">Indonesia</button><button data-l="en">English</button></div><button class="icb set" aria-label="Pengaturan">${icon('gear')}</button></div>
    <img class="wm" src="${ui.wordUrl}" alt="SOYA SUKA"><h1>Mau jaga toko mana hari ini?</h1>
    <div class="malls">${Object.values(maps)
      .map((m) => `<button data-mall="${m.id}" translate="no">${miniplan(m)}<b>${m.short}</b><small>${m.mall}</small></button>`)
      .join('')}</div>
    <div class="form"><div><label class="lab" for="pname">Nama kamu</label><input id="pname" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Tulis nama"></div>
    <div><div class="lab">Crew</div>${seg('av', Object.entries(cfg.crew))}</div>
    <div><div class="lab">Hari</div>${seg('day', [
      ['weekday', 'Weekday'],
      ['weekend', 'Weekend'],
    ])}</div>
    <div><div class="lab">Target ronde</div><div class="tgt"></div><small class="pb"></small></div></div>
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
  const n = e.querySelector('#pname');
  n.oninput = () => {
    n.classList.remove('need');
    mine();
  };
  n.onkeydown = (q) => q.key === 'Enter' && e.querySelector('.go').click();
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
  e.querySelector('.go').onclick = () => {
    const v = n.value.trim().replace(/\s+/g, ' ');
    if (!v) {
      n.classList.add('need');
      n.placeholder = tr('Isi nama dulu ya');
      n.focus();
      return;
    }
    board.name = ui.player = v;
    e.remove();
    ui.play();
  };
  e.querySelector('.lb').onclick = () => openBoards(ui, { mall: S.get('mall'), day: S.get('day') });
  e.querySelector('.set').onclick = () => openSettings(ui);
  ui.el.append(e);
}
