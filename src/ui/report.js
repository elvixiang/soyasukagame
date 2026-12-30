// Laporan akhir hari: nilai per bagian, hasil toko, satu saran yang paling berpengaruh, dan kartu skor untuk dibagikan.
import { esc, h, pct } from './dom.js';
import { icon } from './icons.js';
import { i18n, tr } from './i18n.js';
import { sfx } from '../audio/sound.js';
import { board, ROLES } from './board.js';
import { openBoards } from './boards.js';

const PART = {
  satisfaction: 'Kepuasan pelanggan',
  revenue: 'Omzet',
  accuracy: 'Akurasi',
  quality: 'Kualitas racikan',
  share: 'Porsi kerja',
  check: 'Ketepatan cek',
  speed: 'Kecepatan',
  streak: 'Semoga Suka beruntun',
  initiative: 'Inisiatif',
};
// Saran per bagian. Yang ditampilkan adalah bagian yang paling banyak menghilangkan poin.
const TIP = {
  revenue: 'Tawarkan topping atau minuman, dan ajak orang yang lewat saat kasir sepi.',
  quality: 'Lepas tuangan di area hijau, shake secukupnya, dan hindari salah pilih alat.',
  share: 'Ambil lebih banyak item sendiri, termasuk mencicil pesanan yang masih disebut di kasir.',
  check: 'Cek tiap baris di tiket, lalu cocokkan Tray atau Paper bag.',
  streak: 'Beruntun putus tiap ada komplain atau pelanggan pergi. Jaga antrean tetap pendek.',
  accuracy: {
    cashier: 'Cocokkan keranjang dengan ucapan pelanggan sebelum menekan TOTAL.',
    bar: 'Baca isi tiket di panel sebelum memilih topping, gula, dan es.',
  },
  speed: {
    cashier: 'Masukkan item sambil pelanggan masih bicara, jangan tunggu selesai.',
    bar: 'Hafalkan urutan alatnya supaya tidak menunggu petunjuk.',
    sendoff: 'Buka tiket begitu siap dicek, dan langsung serahkan saat pelanggannya sampai.',
  },
  initiative: {
    cashier: 'Saat kasir kosong, jadi greeter, bantu pos lain, atau tawarkan tambahan.',
    sendoff: 'Saat posmu kosong, bantu pos lain atau jadi greeter.',
  },
  // Kepuasan punya beberapa sebab. Hanya sebab yang bisa diperbaiki dari peran itu yang disebut.
  satisfaction: {
    cashier: {
      wait: 'Pelanggan terlalu lama menunggu. Sambut lebih cepat dan pakai kecepatan 1x saat ramai.',
      accuracy: 'Ada pesanan yang tidak sesuai. Teliti lagi sebelum sampai ke pelanggan.',
      service: 'Kurangi tanya ulang, dan sambut pelanggan begitu sampai di kasir.',
    },
    bar: {
      wait: 'Pelanggan terlalu lama menunggu. Cicil pesanan yang masih disebut di kasir.',
      accuracy: 'Ada pesanan yang tidak sesuai. Teliti lagi sebelum sampai ke pelanggan.',
      quality: 'Lepas tuangan di area hijau, shake secukupnya, dan hindari salah pilih alat.',
    },
    sendoff: {
      wait: 'Pelanggan terlalu lama menunggu. Cek tiket begitu siap, dan bantu pos lain saat antrean panjang.',
      accuracy: 'Ada pesanan yang tidak sesuai. Teliti lagi sebelum sampai ke pelanggan.',
    },
  },
};
const uid = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function openReport(ui, r) {
  const { cfg } = ui,
    { total, stars, parts } = r.score,
    map = ui.game.maps[r.map],
    title = total >= 850 ? 'Hari yang sangat baik' : total >= 650 ? 'Hari yang baik' : total >= 400 ? 'Lumayan, masih bisa naik' : 'Perlu dibenahi',
    where = `${map.short}, ${r.day}, ${ROLES[r.role]}`,
    win = board.add(r.map, r.dayKey, r.role, { name: ui.player, score: total, revenue: r.revenue, at: Date.now() });
  const lost = [...parts].sort((a, b) => b.w * (1 - b.v) - a.w * (1 - a.v))[0],
    q = ui.parts,
    gone = (k) => cfg.satisfactionWeights[k] * (1 - q[k] / (q.n || 1)),
    why = Object.keys(TIP.satisfaction[r.role]).sort((a, b) => gone(b) - gone(a))[0],
    tip = lost.k === 'satisfaction' ? TIP.satisfaction[r.role][why] : TIP[lost.k][r.role] || TIP[lost.k];
  const kv = (l, v, bad) => `<div class="kv${bad ? ' bad' : ''}"><span>${l}</span><b>${v}</b></div>`;
  const e =
    h(`<section id="report" class="cover dim" role="dialog" aria-modal="true"><div class="box rep"><header><div><p class="note">${where}</p><h2>${title}, <span translate="no">${esc(ui.player)}</span></h2><div class="stars" aria-label="${stars} bintang">${[0, 1, 2].map((i) => `<i class="${i < stars ? 'on' : ''}" style="--d:${0.25 + i * 0.22}s">${icon('star')}</i>`).join('')}</div></div><div class="grade"><b>0</b><span class="rk"></span></div></header>
    <div class="cols"><div><h3>Nilai kamu</h3><div class="pts">${parts
      .map(
        (p) =>
          `<div><span>${PART[p.k]}</span><div class="bar"><i style="width:${Math.round(p.v * 100)}%"></i></div><b>${Math.round(p.v * p.w * 1000)}<small>/${Math.round(p.w * 1000)}</small></b></div>`,
      )
      .join('')}</div></div>
    <div><h3>Toko hari ini</h3><div class="big">${ui.rp(r.revenue)}</div><p class="note">${pct(r.achievement)} dari target ronde ${ui.rp(r.targetRevenue)}</p><div class="bar"><i style="width:${Math.min(100, r.achievement * 100)}%"></i></div>${kv('Transaksi', r.tx)}${kv('Kepuasan pelanggan', r.served ? Math.round(r.satisfaction) + '%' : '–')}${kv('Beruntun terpanjang', r.best)}${kv('Komplain', r.complaints, r.complaints)}${kv('Pelanggan pergi dari antrean', r.lost, r.lost)}</div></div>
    <div class="tip">${total >= 970 ? '<b>Nyaris sempurna.</b> Coba peran atau mall yang lain.' : `<b>Paling banyak menaikkan skor: ${PART[lost.k].toLowerCase()}.</b> ${tip}`}</div>
    <details><summary>Rincian lengkap</summary><div class="cols"><div>${kv('Bowl terjual', r.bowls)}${kv('Minuman terjual', r.drinks)}${kv('Dessert terjual', r.desserts)}${kv('Rata-rata per transaksi', ui.rp(r.avgTicket))}${kv('Rata-rata tunggu setelah bayar', `${Math.round(r.avgWait)} detik main`)}</div><div>${kv('Pesanan salah', r.wrong, r.wrong)}${r.complaints ? kv('Komplain beres dengan SM', `${r.resolved} dari ${r.complaints}`) : ''}${r.upsellTry ? kv('Tawaran tambahan diterima', `${r.upsellYes} dari ${r.upsellTry}`) : ''}${r.approached ? kv('Orang lewat yang mampir', `${r.invited} dari ${r.approached}`) : ''}${r.made ? kv('Item kamu racik', `${r.madeOk} benar dari ${r.made}`) : ''}${r.early ? kv('Item dicicil sebelum dibayar', r.early) : ''}${r.handled ? kv('Pesanan kamu serahkan', `${r.checkOk} tepat dari ${r.handled}`) : ''}</div></div></details>
    <footer><button class="btn alt hm">Ke layar awal</button><button class="btn alt lb">Leaderboard</button><button class="btn alt sh">Bagikan skor</button><button class="btn ag">Main lagi</button></footer></div></section>`);
  // Angka skor naik pelan-pelan
  const g = e.querySelector('.grade b'),
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    t0 = performance.now(),
    up = (t) => {
      const k = calm ? 1 : Math.min(1, (t - t0) / 1100);
      g.textContent = Math.round(total * (1 - (1 - k) ** 3));
      if (k < 1 && e.isConnected) requestAnimationFrame(up);
    };
  const rk = e.querySelector('.rk');
  rk.tt = win.rank ? `Peringkat ${win.rank}` : `Skor terbaikmu ${win.old}`;
  if (board.online) {
    rk.tt = 'Menyimpan skor...';
    board
      .send({
        id: uid(),
        name: ui.player,
        mall: r.map,
        day: r.dayKey,
        role: r.role,
        score: total,
        revenue: r.revenue,
        tx: r.tx,
        sat: Math.round(r.satisfaction),
        crew: cfg.crew[ui.settings.get('avatar')],
        version: cfg.version,
      })
      .then((j) => (rk.tt = j.best > total ? `Peringkat ${j.rank}, skor terbaikmu ${j.best}` : `Peringkat ${j.rank}`))
      .catch(() => (rk.tt = 'Skor belum terkirim, dicoba lagi nanti'));
  }
  e.querySelector('.lb').onclick = () =>
    openBoards(ui, { mall: r.map, day: r.dayKey, mark: { mall: r.map, day: r.dayKey, role: r.role, name: ui.player } });
  e.querySelector('.ag').onclick = () => {
    e.remove();
    ui.play();
  };
  e.querySelector('.hm').onclick = () => {
    e.remove();
    ui.home();
  };
  e.querySelector('.sh').onclick = async (x) => {
    sfx.tap();
    const b = x.currentTarget;
    b.disabled = true;
    try {
      await share(ui, { total, stars, where, title });
    } catch {}
    b.disabled = false;
  };
  ui.el.append(e);
  requestAnimationFrame(up);
  e.querySelector('.ag').focus({ preventScroll: true });
}

// Kartu skor: foto toko yang sedang tampil dengan nama dan nilainya
async function share(ui, { total, stars, where }) {
  const W = 1080,
    H = 1350,
    c = document.createElement('canvas'),
    g = c.getContext('2d'),
    font = (w, s) => (g.font = `${w} ${s}px Figtree, sans-serif`);
  c.width = W;
  c.height = H;
  g.fillStyle = '#f4eee3';
  g.fillRect(0, 0, W, H);
  const v = ui.view;
  v.setMode('front');
  v.update(0.001, { x: 0, y: 0 });
  v.render();
  const s = v.canvas,
    ph = 760,
    k = Math.max(W / s.width, ph / s.height);
  g.save();
  g.beginPath();
  g.rect(0, 0, W, ph);
  g.clip();
  g.drawImage(s, (W - s.width * k) / 2, (ph - s.height * k) / 2, s.width * k, s.height * k);
  g.restore();
  const wm = new Image();
  wm.src = ui.wordUrl;
  await wm.decode();
  g.drawImage(wm, 72, ph + 62, 300, (300 * wm.height) / wm.width);
  g.fillStyle = '#3e342a';
  font(600, 62);
  g.fillText(ui.player, 72, ph + 250, 560);
  g.fillStyle = '#7d6c5a';
  font(500, 34);
  g.fillText(tr(where), 72, ph + 306, 620);
  g.textAlign = 'right';
  g.fillStyle = '#a65f38';
  font(700, 190);
  g.fillText(i18n.num(total), W - 72, ph + 250);
  g.fillStyle = '#7d6c5a';
  font(500, 34);
  g.fillText(tr('dari 1.000'), W - 76, ph + 306);
  g.textAlign = 'left';
  const star = new Path2D('M12 3.4l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.7l6-.8z');
  for (let i = 0; i < 3; i++) {
    g.save();
    g.translate(66 + i * 92, ph + 350);
    g.scale(3.6, 3.6);
    g.fillStyle = i < stars ? '#d3963f' : '#e2d6c2';
    g.fill(star);
    g.restore();
  }
  g.fillStyle = '#7d6c5a';
  font(500, 34);
  g.fillText(tr('Bisa lewatin skor ini?'), 72, H - 74);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png')),
    file = new File([blob], 'skor-soya-suka.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'SOYA SUKA GAME' });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
