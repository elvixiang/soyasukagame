// Jendela leaderboard: mall x hari, masing-masing tiga peran
import { esc, sheet } from './dom.js';
import { icon } from './icons.js';
import { sfx } from '../audio/sound.js';
import { board, ROLES } from './board.js';

export function openBoards(ui, { mall = 'moi', day = 'weekday', mark = null } = {}) {
  let M = mall,
    D = day;
  const maps = Object.values(ui.game.maps),
    e = sheet(
      ui.el,
      'boards',
      `<header><h2>Leaderboard</h2><div class="seg s2" translate="no">${maps.map((m) => `<button data-m="${m.id}">${m.short}</button>`).join('')}</div><div class="seg s2"><button data-d="weekday">Weekday</button><button data-d="weekend">Weekend</button></div><button class="icb x" aria-label="Tutup">${icon('close')}</button></header><div class="lbs"></div><p class="note st"></p>`,
    );
  const show = () => {
    e.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === M));
    e.querySelectorAll('[data-d]').forEach((b) => b.classList.toggle('on', b.dataset.d === D));
    e.querySelector('.lbs').ht = Object.entries(ROLES)
      .map(([r, n]) => {
        const list = board.list(M, D, r),
          me = (x) => mark && mark.mall === M && mark.day === D && mark.role === r && x.name.toLowerCase() === mark.name.toLowerCase();
        return `<div><h3>${n}</h3>${
          list.length
            ? `<ol>${list.map((x, i) => `<li class="${me(x) ? 'me' : ''}"><i>${i + 1}</i><b translate="no">${esc(x.name)}</b><span>${Math.round(x.score)}</span></li>`).join('')}</ol>`
            : '<p class="note none">Belum ada skor. Jadi yang pertama.</p>'
        }</div>`;
      })
      .join('');
  };
  const st = (t) => (e.querySelector('.st').tt = 'Skor maksimal 1.000. ' + t);
  for (const [a, f] of [
    ['m', (v) => (M = v)],
    ['d', (v) => (D = v)],
  ])
    e.querySelectorAll(`[data-${a}]`).forEach(
      (b) =>
        (b.onclick = () => {
          sfx.tap();
          f(b.dataset[a]);
          show();
        }),
    );
  show();
  if (!board.online) st('Tersimpan di browser perangkat ini.');
  else {
    st(board.shared ? 'Leaderboard bersama.' : 'Memuat leaderboard bersama...');
    board
      .refresh()
      .then(() => {
        show();
        st(board.old ? 'Leaderboard bersama. Skor BXC masih dari perangkat ini.' : 'Leaderboard bersama.');
      })
      .catch(() =>
        st(board.shared ? 'Leaderboard bersama, belum bisa diperbarui.' : 'Leaderboard bersama belum tersambung. Ini skor di perangkat ini.'),
      );
  }
  e.querySelector('.x').onclick = () => e.shut();
}
