// Bahasa layar. Teks asli di kode berbahasa Indonesia; mode English menerjemahkannya lewat daftar ini saat teks dipasang.
// {0}, {1} = bagian yang berubah. Istilah toko dan nama menu sengaja sama di kedua bahasa.
const EN = {
  // Layar awal
  Pengaturan: 'Settings',
  'Mau jaga toko mana hari ini?': 'Which store are you running today?',
  'Target ronde': 'Round target',
  'Input pesanan, tangani komplain, jadi greeter saat sepi.': 'Take orders, handle complaints, greet when it is quiet.',
  'Racik minuman dan bowl sesuai SOP, ambil dessert.': 'Make drinks and bowls by the SOP, pick up desserts.',
  'Cek isi pesanan, kemas, panggil nomor, serahkan.': 'Check orders, pack, call the number, hand over.',
  'Browser ini belum mengaktifkan WebGL, jadi dunia 3D tidak bisa tampil. Buka game ini di Chrome atau Safari versi terbaru.':
    'This browser has WebGL turned off, so the 3D world cannot show. Open the game in the latest Chrome or Safari.',
  // Bar atas, tombol, dan jeda
  'Jam ramai': 'Rush hour',
  'Jam ramai mulai, siap-siap': 'Rush hour is starting, get ready',
  'Beruntun {0}x putus, mulai lagi': 'Streak of {0} broken, start again',
  '{0} pelanggan puas beruntun': '{0} happy customers in a row',
  'Kembalikan kamera': 'Reset the camera',
  Suara: 'Sound',
  'Matikan suara': 'Mute',
  'Nyalakan suara': 'Unmute',
  'Percepat dua kali': 'Double speed',
  'Kembali ke kecepatan biasa': 'Back to normal speed',
  'Yakin? Skor ronde ini tidak disimpan': 'Sure? This round will not be saved',
  'Tombol cepat: Spasi untuk menyambut, memanggil SM, atau menahan. G untuk bantu pos lain. P untuk jeda.':
    'Shortcuts: Space to greet, call the SM or hold. G to help another post. P to pause.',
  // Pengaturan
  'Suara pelanggan dan kru': 'Customer and crew voices',
  'Bunyi alat dan tombol': 'Tool and button sounds',
  Musik: 'Music',
  'Suasana mall': 'Mall ambience',
  'Kualitas gambar': 'Picture quality',
  Otomatis: 'Automatic',
  Tinggi: 'High',
  Sedang: 'Medium',
  Ringan: 'Light',
  tinggi: 'high',
  sedang: 'medium',
  ringan: 'light',
  'Sekarang {0}. Turun sendiri kalau perangkat mulai berat.': 'Now {0}. It lowers itself when the device struggles.',
  'Kalau terasa patah-patah, pilih yang lebih ringan.': 'If it stutters, pick a lighter one.',
  Lainnya: 'Other',
  'Layar penuh': 'Full screen',
  'Main landscape': 'Play in landscape',
  'Di HP, game ini landscape': 'On phones, this game plays in landscape',
  'Layarnya miring sendiri, tinggal putar HP kamu.': 'The screen turns by itself. Just turn your phone.',
  'Setelah ditekan, putar HP kamu ke kiri.': 'After tapping, turn your phone to the left.',
  'Mau tanpa bar browser? Tambahkan game ini ke layar utama lewat menu Bagikan, lalu buka dari sana.':
    'Want to hide the browser bar? Add this game to your home screen from the Share menu, then open it from there.',
  'Tampilkan panduan lagi': 'Show the guide again',
  'Panduan akan muncul lagi': 'The guide will show again',
  // Panduan
  'Panduan {0} dari {1}': 'Guide {0} of {1}',
  Lewati: 'Skip',
  'Klik tombol Sambut pelanggan di atas kepala orang pertama yang antre.': 'Click Greet customer above the first person in the queue.',
  'Dengarkan dia bicara, lalu pilih Dine In atau Take Away.': 'Listen to them, then choose Dine In or Take Away.',
  'Masukkan semua item yang dia sebut. Lupa? Tekan Tanya ulang.': 'Enter every item they mention. Forgot one? Press Ask again.',
  'Klik TOTAL, lalu pilih QRIS atau Debit sesuai ucapannya.': 'Click TOTAL, then pick QRIS or Debit as they said.',
  'Mantap. Bar meracik, Send Off memanggil nomornya. Saat sepi, kamu bisa jadi greeter.':
    'Nice. The bar makes it and Send Off calls the number. When it is quiet you can be the greeter.',
  'Tiket masuk di kiri. Klik Buat atau Cicil di salah satu item.': 'Tickets arrive on the left. Click Make or Start early on an item.',
  'Klik alat yang dibutuhkan langkah pertama. Urutannya ada di panel kerja.': 'Click the tool for the first step. The order is in the work panel.',
  'Kerjakan sampai selesai. Saat menuang, tahan tombolnya dan lepas di area hijau.':
    'Work through to the end. When pouring, hold the button and release in the green area.',
  'Itemnya otomatis dibawa ke Send Off. Lanjut ke item berikutnya, dan cicil pesanan yang masih disebut di kasir.':
    'The item goes to Send Off by itself. Carry on with the next one, and start early on orders still being taken.',
  'Tunggu semua item jadi, lalu klik Cek pesanan di tiket sebelah kiri.': 'Wait until every item is ready, then click Check order on the ticket.',
  'Bandingkan tiket dengan isi tray. Kalau ada yang salah, tandai lalu kembalikan ke bar.':
    'Compare the ticket with the tray. Mark anything wrong and send it back to the bar.',
  'Pilih Tray untuk dine in, Paper bag untuk take away. Nomornya langsung dipanggil.':
    'Pick Tray for dine in, Paper bag for take away. The number is called right away.',
  'Begitu pelanggannya datang, klik Serahkan pesanan.': 'When the customer arrives, click Hand over the order.',
  'Beres. Tetap teliti, satu item salah bisa jadi komplain.': 'Done. Stay careful, one wrong item can become a complaint.',
  // Laporan
  'Lumayan, masih bisa naik': 'Decent, with room to grow',
  '{0}, {1}': '{0}, {1}',
  '{0},': '{0},',
  'Nilai kamu': 'Your score',
  'Porsi kerja': 'Share of the work',
  'Semoga Suka beruntun': 'Semoga Suka streak',
  'semoga suka beruntun': 'Semoga Suka streak',
  Inisiatif: 'Initiative',
  inisiatif: 'initiative',
  'porsi kerja': 'share of the work',
  'kepuasan pelanggan': 'customer satisfaction',
  akurasi: 'accuracy',
  'kualitas racikan': 'quality of your items',
  'ketepatan cek': 'check accuracy',
  kecepatan: 'speed',
  omzet: 'revenue',
  'Toko hari ini': 'The store today',
  'Beruntun terpanjang': 'Longest streak',
  'Paling banyak menaikkan skor: {0}.': 'What would raise your score most: {0}.',
  'Tawarkan topping atau minuman, dan ajak orang yang lewat saat kasir sepi.':
    'Offer a topping or a drink, and invite people walking by when the till is quiet.',
  'Ambil lebih banyak item sendiri, termasuk mencicil pesanan yang masih disebut di kasir.':
    'Take more items yourself, including early starts on orders still being taken.',
  'Cek tiap baris di tiket, lalu cocokkan Tray atau Paper bag.': 'Check every line on the ticket, then match Tray or Paper bag.',
  'Beruntun putus tiap ada komplain atau pelanggan pergi. Jaga antrean tetap pendek.':
    'A streak breaks with every complaint or lost customer. Keep the queue short.',
  'Cocokkan keranjang dengan ucapan pelanggan sebelum menekan TOTAL.': 'Compare the cart with what the customer said before pressing TOTAL.',
  'Baca isi tiket di panel sebelum memilih topping, gula, dan es.': 'Read the ticket in the panel before choosing toppings, sugar and ice.',
  'Masukkan item sambil pelanggan masih bicara, jangan tunggu selesai.': 'Enter items while the customer is still talking, do not wait.',
  'Hafalkan urutan alatnya supaya tidak menunggu petunjuk.': 'Learn the order of the tools so you do not wait for the hint.',
  'Buka tiket begitu siap dicek, dan langsung serahkan saat pelanggannya sampai.':
    'Open the ticket as soon as it is ready, and hand over the moment the customer arrives.',
  'Saat kasir kosong, jadi greeter, bantu pos lain, atau tawarkan tambahan.': 'When the till is empty, greet, help another post, or offer extras.',
  'Saat posmu kosong, bantu pos lain atau jadi greeter.': 'When your post is empty, help another one or greet.',
  'Pelanggan terlalu lama menunggu. Sambut lebih cepat dan pakai kecepatan 1x saat ramai.':
    'Customers waited too long. Greet sooner and play at 1x when it is busy.',
  'Ada pesanan yang tidak sesuai. Teliti lagi sebelum sampai ke pelanggan.': 'Some orders were wrong. Check again before they reach the customer.',
  'Pelanggan terlalu lama menunggu. Cicil pesanan yang masih disebut di kasir.':
    'Customers waited too long. Start early on orders still being taken at the till.',
  'Pelanggan terlalu lama menunggu. Cek tiket begitu siap, dan bantu pos lain saat antrean panjang.':
    'Customers waited too long. Check tickets as soon as they are ready, and help another post when the queue is long.',
  'Kurangi tanya ulang, dan sambut pelanggan begitu sampai di kasir.': 'Ask again less often, and greet customers as soon as they reach the till.',
  'Nyaris sempurna.': 'Almost perfect.',
  'Coba peran atau mall yang lain.': 'Try another role or mall.',
  'Rincian lengkap': 'Full details',
  'Bowl terjual': 'Bowls sold',
  'Minuman terjual': 'Drinks sold',
  'Dessert terjual': 'Desserts sold',
  'Komplain beres dengan SM': 'Complaints solved with the SM',
  'Tawaran tambahan diterima': 'Extras accepted',
  'Orang lewat yang mampir': 'Passers-by who came in',
  'Bagikan skor': 'Share the score',
  'Peringkat {0}': 'Rank {0}',
  'Skor terbaikmu {0}': 'Your best is {0}',
  'dari 1.000': 'out of 1,000',
  'Bisa lewatin skor ini?': 'Can you beat this score?',
  '{0} bintang': '{0} stars',
  // Leaderboard
  'Leaderboard bersama. Skor BXC masih dari perangkat ini.': 'Shared leaderboard. BXC scores are still from this device.',
  'Belum ada skor. Jadi yang pertama.': 'No scores yet. Be the first.',
  // Layar awal
  'Nama kamu': 'Your name',
  'Tulis nama': 'Type your name',
  'Isi nama dulu ya': 'Please enter your name',
  Hari: 'Day',
  'Peran kamu': 'Your role',
  Bahasa: 'Language',
  Kasir: 'Cashier',
  'Input pesanan, tangani komplain, jadi greeter saat sepi': 'Take orders, handle complaints, greet when it is quiet',
  'Racik minuman dan bowl sesuai SOP, ambil dessert': 'Make drinks and bowls by the SOP, pick up desserts',
  'Cek isi pesanan, kemas, panggil nomor, serahkan': 'Check orders, pack, call the number, hand over',
  'Buka toko': 'Open the store',
  'Target {0}': 'Target {0}',
  'Menyiapkan toko': 'Setting up the store',
  // Bar atas dan tombol
  Transaksi: 'Orders',
  Kepuasan: 'Satisfaction',
  Antre: 'Queue',
  Jeda: 'Pause',
  Lanjut: 'Resume',
  'Lihat dari depan': 'View from the front',
  'Lihat dari bar': 'View from the bar',
  'Panel kerja': 'Work panel',
  'Pelanggan komplain': 'Customer complaint',
  'Panggil SM': 'Call the SM',
  // Bantu
  'Balik ke {0}': 'Back to {0}',
  'Ada {0} pelanggan, balik ke kasir': '{0} waiting, back to the cashier',
  'Ada tugas, balik ke {0}': 'You have work, back to {0}',
  'Jadi greeter': 'Be the greeter',
  'Bantu {0} ({1})': 'Help {0} ({1})',
  kasir: 'cashier',
  'Kamu bantu di kasir': 'You are helping at the cashier',
  'Kamu bantu di bar': 'You are helping at the bar',
  'Kamu bantu di send off': 'You are helping at send off',
  'SM datang membantu': 'The SM is coming to help',
  'Klik orang yang lewat untuk menyapa': 'Click people walking by to greet them',
  Sapa: 'Greet',
  'Berhasil, dia mampir ke kasir': 'It worked, they are heading to the cashier',
  'Belum tertarik kali ini': 'Not interested this time',
  'Kurang pas dengan yang dia cari': 'Not quite what they were looking for',
  // Layar kasir
  'Layar kasir': 'Cashier screen',
  'Kasir {0} | Shift Open': 'Cashier {0} | Shift Open',
  'Info tambahan / nama customer': 'Notes / customer name',
  'Tawar topping': 'Offer topping',
  'Tawar minuman': 'Offer drink',
  Kuantitas: 'Quantity',
  'Tanya ulang': 'Ask again',
  Kosongkan: 'Clear',
  Favorit: 'Favorites',
  'Pilih mode transaksi dulu': 'Choose the order mode first',
  'Pilih Kategori': 'Categories',
  'Pilih isi': 'Build it',
  'Topping ditambahkan ke bowl, masukkan bowl dulu': 'Toppings go on a bowl, add a bowl first',
  Tutup: 'Close',
  'Terapkan | {0}': 'Apply | {0}',
  'Pilih base, min. {0} topping, dan syrup': 'Pick a base, at least {0} toppings, and a syrup',
  'Mode Transaksi': 'Order Mode',
  'Mode transaksi belum dipilih': 'No order mode selected',
  'Belum ada pesanan': 'No items yet',
  'Hapus {0}': 'Remove {0}',
  'Hapus nama': 'Clear name',
  'Bayar |': 'Pay |',
  'Pembayaran | {0}': 'Payment | {0}',
  'Sambut pelanggan': 'Greet customer',
  'Sudah selesai menyebutkan pesanan.': 'Finished saying the order.',
  '{0}, di kasir': '{0}, at the cashier',
  'Suara belum termuat, teks pesanan tetap tampil': 'The voices have not loaded, the order text still shows',
  'Suara di game ini dibuat dengan AI, bukan rekaman orang asli.': 'The voices in this game are made with AI, not recordings of real people.',
  'Pelanggan setuju: {0}': 'Customer agreed: {0}',
  'Kak {0}': '{0}',
  // Kejadian
  'Nomor {0} dicetak, {1} via {2}': 'Number {0} printed, {1} by {2}',
  'Send off menemukan item salah di nomor {0}, dibuat ulang': 'Send off found a wrong item in number {0}, it is being remade',
  'Satu pelanggan pergi karena antre terlalu lama': 'A customer left because the queue was too long',
  '{0} batal pesan': '{0} cancelled the order',
  'Nomor {0} siap dicek': 'Number {0} is ready to check',
  'Belum saatnya pakai {0}': 'Not the time for the {0} yet',
  'SM menyelesaikan komplain, pelanggan tenang lagi': 'The SM solved the complaint, the customer is calm again',
  'Komplain tidak tertangani, pelanggan pergi kecewa': 'The complaint was not handled, the customer left upset',
  'Nomor {0} komplain': 'Number {0} has a complaint',
  Komplain: 'Complaint',
  Kecewa: 'Upset',
  'Komplain beres': 'Complaint solved',
  'Semoga Suka': 'Loved it',
  Oke: 'Okay',
  'Serahkan pesanan': 'Hand over the order',
  // Tiket
  Diracik: 'Being made',
  'Siap dicek': 'Ready to check',
  Dipanggil: 'Called',
  Diserahkan: 'Handed over',
  'Sedang pesan': 'Ordering now',
  siap: 'ready',
  Buat: 'Make',
  Cicil: 'Start early',
  'Cek pesanan': 'Check order',
  // Panel bar
  'Nomor {0}': 'Number {0}',
  'Cicilan untuk {0}': 'Early start for {0}',
  'Ulang dari awal': 'Start over',
  'Pakai yang mana?': 'Which one do you need?',
  'Menuju {0}...': 'Going to the {0}...',
  'Selesai topping': 'Toppings done',
  '{0}. Tahan tombol, lepas di area hijau.': '{0}. Hold the button, release in the green area.',
  '{0}. Tahan sampai penuh.': '{0}. Hold until full.',
  Tahan: 'Hold',
  'Jug soymilk': 'Soymilk jug',
  'Kotak powder': 'Powder box',
  'Gelas saji': 'Serving cup',
  'Mesin kopi': 'Coffee machine',
  'Display dessert': 'Dessert display',
  'Ambil dessert dari display': 'Take the dessert from the display',
  'Taruh base di bowl': 'Put the base in the bowl',
  'Tambah topping': 'Add toppings',
  'Tuang syrup': 'Pour the syrup',
  'Tuang soymilk ke shaker': 'Pour soymilk into the shaker',
  'Ambil powder dari kotaknya': 'Take the powder from its box',
  'Tambah liquid sugar': 'Add liquid sugar',
  'Tutup rapat, lalu shake': 'Close tightly, then shake',
  'Shake lagi': 'Keep shaking',
  Cukup: 'Enough',
  'Lepas tuangan di area hijau, shake secukupnya, dan hindari salah pilih alat.':
    'Release the pour in the green area, shake just enough, and avoid picking the wrong tool.',
  'Hand mixer sampai larut': 'Hand mix until dissolved',
  'Aduk dengan bar spoon sampai rata': 'Stir with the bar spoon until even',
  'Tambah es': 'Add ice',
  'Lapisi dinding gelas dengan paste': 'Line the glass with paste',
  'Tuang ke gelas saji': 'Pour into the serving cup',
  'Tuang espresso di atasnya': 'Pour espresso on top',
  'Seal cup': 'Seal the cup',
  '{0}...': '{0}...',
  // Panel send off
  'Bandingkan tiket dengan isi tray. Tandai yang salah.': 'Compare the ticket with the tray. Mark what is wrong.',
  Tiket: 'Ticket',
  'Di tray': 'On the tray',
  Salah: 'Wrong',
  Batal: 'Undo',
  'Kembalikan {0} item ke bar': 'Send {0} item(s) back to the bar',
  'Tepat, item salah dibuat ulang': 'Correct, the wrong item is being remade',
  'Ada item yang sebenarnya sudah benar': 'One of those items was actually right',
  'Serahkan nomor {0} dulu': 'Hand over number {0} first',
  'Tunggu nomor sebelumnya diambil dulu.': 'Wait until the previous number is picked up.',
  'Semua sesuai? Pilih kemasan, lalu nomor dipanggil.': 'All correct? Pick the packaging, then the number is called.',
  // Greeter
  'Tawarkan sampel': 'Offer a sample',
  'Mau coba sampelnya dulu, Kak?': 'Would you like to try a sample first?',
  'Kenalkan SOYA SUKA': 'Introduce SOYA SUKA',
  'Kami dessert soya handmade dan low sugar, Kak.': 'We make handmade, low sugar soy desserts.',
  'Sebut best seller': 'Mention the best seller',
  'Best seller kami SOYA SUKA HARMONY BOWL, Kak.': 'Our best seller is the SOYA SUKA HARMONY BOWL.',
  'Tawarkan minuman dingin': 'Offer a cold drink',
  'Ada {0} dingin, Kak, manisnya bisa diatur.': 'We have a cold {0}, and you can choose the sweetness.',
  'Sebut yang paling hemat': 'Mention the cheapest one',
  'Ada {0}, {1} aja, Kak.': 'We have {0}, only {1}.',
  // Laporan
  'Hari yang sangat baik': 'A great day',
  'Hari yang baik': 'A good day',
  'Perlu dibenahi': 'Needs work',
  'Laporan {0}, {1}, {2}': 'Report for {0}, {1}, {2}',
  Omzet: 'Revenue',
  '{0} dari target ronde {1}': '{0} of the round target {1}',
  'Rata-rata per transaksi': 'Average per order',
  'Pelanggan pergi dari antrean': 'Customers who left the queue',
  Akurasi: 'Accuracy',
  'Kualitas racikan': 'Quality of your items',
  'Ketepatan cek': 'Check accuracy',
  Kecepatan: 'Speed',
  'Item dicicil sebelum dibayar': 'Items started before payment',
  'Item kamu racik': 'Items you made',
  '{0} benar dari {1}': '{0} correct out of {1}',
  'Pesanan kamu serahkan': 'Orders you handed over',
  '{0} tepat dari {1}': '{0} correct out of {1}',
  Terjual: 'Sold',
  Minuman: 'Drinks',
  'Kepuasan pelanggan': 'Customer satisfaction',
  'Rata-rata tunggu setelah bayar': 'Average wait after payment',
  '{0} detik main': '{0} game seconds',
  'Pesanan salah': 'Wrong orders',
  '{0} dari {1}': '{0} of {1}',
  'Ke layar awal': 'Home screen',
  'Main lagi': 'Play again',
  'Peringkat {0}, skor terbaikmu {1}': 'Rank {0}, your best is {1}',
  'Peringkat {0}, {1}': 'Rank {0}, {1}',
  'Skor terbaikmu {0}, {1}': 'Your best is {0}, {1}',
  'Menyimpan skor...': 'Saving your score...',
  'Skor belum terkirim, dicoba lagi nanti': 'Score not sent yet, will retry later',
  // Leaderboard
  'Belum ada skor': 'No scores yet',
  'Skor maksimal 1.000. {0}': 'Maximum score 1,000. {0}',
  'Tersimpan di browser perangkat ini.': 'Saved in this browser only.',
  'Leaderboard bersama.': 'Shared leaderboard.',
  'Memuat leaderboard bersama...': 'Loading the shared leaderboard...',
  'Leaderboard bersama, belum bisa diperbarui.': 'Shared leaderboard, could not refresh just now.',
  'Leaderboard bersama belum tersambung. Ini skor di perangkat ini.': 'The shared leaderboard is not connected. These are the scores on this device.',
  // Info
};
const RX = Object.entries(EN)
  .filter(([k]) => k.includes('{0}'))
  .map(([k, v]) => [new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$', 's'), v]);
export const i18n = { lang: 'id', miss: new Set(), num: (n) => Math.round(n).toLocaleString(i18n.lang === 'en' ? 'en-US' : 'id-ID') };
const one = (s) => {
  if (s in EN) return EN[s];
  for (const [r, v] of RX) {
    const m = s.match(r);
    if (m) return v.replace(/\{(\d)\}/g, (_, i) => one(m[+i + 1]) ?? m[+i + 1]);
  }
  for (const q of [', ', ' - '])
    if (s.includes(q) && !s.startsWith('“')) {
      const P = s.split(q),
        T = P.map((p) => one(p));
      if (T.some((t) => t != null)) return P.map((p, i) => T[i] ?? p).join(q);
    }
  return null;
};
export function tr(s) {
  if (i18n.lang !== 'en' || typeof s !== 'string') return s;
  const t = s.trim();
  if (!/[a-z]/i.test(t)) return s;
  const v = one(t);
  if (v == null) {
    i18n.miss.add(t);
    return s;
  }
  return s.replace(t, () => v);
}
export function trDom(root) {
  if (i18n.lang !== 'en') return root;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    L = [];
  while (w.nextNode()) L.push(w.currentNode);
  for (const n of L)
    if (!n.parentElement?.closest('[translate=no]')) {
      const v = tr(n.nodeValue);
      if (v !== n.nodeValue) n.nodeValue = v;
    }
  for (const e of [root, ...root.querySelectorAll('[aria-label],[placeholder]')])
    for (const a of ['aria-label', 'placeholder']) if (e.getAttribute?.(a)) e.setAttribute(a, tr(e.getAttribute(a)));
  return root;
}
// .tt dan .ht = textContent dan innerHTML yang mengikuti bahasa
Object.defineProperties(Element.prototype, {
  tt: {
    configurable: true,
    set(v) {
      this.textContent = tr(v);
    },
  },
  ht: {
    configurable: true,
    set(v) {
      this.innerHTML = v;
      trDom(this);
    },
  },
});
const KEY = 'soyasuka.lang';
export function setLang(l) {
  i18n.lang = l === 'en' ? 'en' : 'id';
  document.documentElement.lang = i18n.lang;
  try {
    localStorage.setItem(KEY, i18n.lang);
  } catch {}
}
let saved = 'id';
try {
  saved = localStorage.getItem(KEY) || 'id';
} catch {}
setLang(saved);
