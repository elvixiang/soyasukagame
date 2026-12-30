// Panduan pertama main. Satu langkah kecil tiap kali, maju sendiri begitu langkahnya dikerjakan. Muncul sekali per peran.
import { h, put } from './dom.js';

const called = (s) => s.orders.some((o) => o.byMe && o.state === 'called');
const STEPS = {
  cashier: [
    ['Klik tombol Sambut pelanggan di atas kepala orang pertama yang antre.', (s) => s.serving],
    ['Dengarkan dia bicara, lalu pilih Dine In atau Take Away.', (s) => s.diningType !== null],
    ['Masukkan semua item yang dia sebut. Lupa? Tekan Tanya ulang.', (s) => s.cart.length >= (s.current?.wanted.length ?? 99)],
    ['Klik TOTAL, lalu pilih QRIS atau Debit sesuai ucapannya.', (s, m) => s.stats.tx > m.tx],
    ['Mantap. Bar meracik, Send Off memanggil nomornya. Saat sepi, kamu bisa jadi greeter.', null],
  ],
  bar: [
    ['Tiket masuk di kiri. Klik Buat atau Cicil di salah satu item.', (s) => !!s.make],
    [
      'Klik alat yang dibutuhkan langkah pertama. Urutannya ada di panel kerja.',
      (s) => ['walk', 'act', 'auto'].includes(s.make?.phase) || s.make?.i > 0,
    ],
    ['Kerjakan sampai selesai. Saat menuang, tahan tombolnya dan lepas di area hijau.', (s, m) => s.stats.made > m.made],
    ['Itemnya otomatis dibawa ke Send Off. Lanjut ke item berikutnya, dan cicil pesanan yang masih disebut di kasir.', null],
  ],
  sendoff: [
    ['Tunggu semua item jadi, lalu klik Cek pesanan di tiket sebelah kiri.', (s) => !!s.check],
    ['Bandingkan tiket dengan isi tray. Kalau ada yang salah, tandai lalu kembalikan ke bar.', (s) => called(s) || !s.check],
    ['Pilih Tray untuk dine in, Paper bag untuk take away. Nomornya langsung dipanggil.', called],
    ['Begitu pelanggannya datang, klik Serahkan pesanan.', (s, m) => s.stats.handled > m.handled],
    ['Beres. Tetap teliti, satu item salah bisa jadi komplain.', null],
  ],
};
export class Guide {
  constructor(ui) {
    this.ui = ui;
  }
  start() {
    this.stop();
    const s = this.ui.sim;
    if (!s || this.ui.settings.seen(s.role)) return;
    this.L = STEPS[s.role];
    this.i = 0;
    this.m = { ...s.stats };
    this.e = h('<div id="guide" role="status"><small></small><p></p><button class="lnk">Lewati</button></div>');
    this.e.querySelector('button').onclick = () => this.#done();
    this.ui.el.append(this.e);
    this.#show();
  }
  restart() {
    if (this.ui.sim && !this.ui.sim.done) this.start();
  }
  stop() {
    this.e?.remove();
    this.e = this.L = null;
  }
  #done() {
    this.ui.settings.see(this.ui.sim.role);
    this.stop();
  }
  #show() {
    put(this.e.querySelector('small'), `Panduan ${this.i + 1} dari ${this.L.length}`);
    put(this.e.querySelector('p'), this.L[this.i][0]);
    this.e.classList.remove('new');
    void this.e.offsetWidth;
    this.e.classList.add('new');
    this.at = performance.now();
  }
  tick() {
    if (!this.L) return;
    const f = this.L[this.i][1],
      age = performance.now() - this.at;
    if (!f) {
      if (age > 9000) this.#done();
      return;
    }
    if (age > 600 && f(this.ui.sim, this.m)) {
      this.i++;
      this.#show();
    }
  }
}
