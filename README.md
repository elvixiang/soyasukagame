# SOYA SUKA GAME 0.9.0

Simulator toko 3D di browser. Dua mall (MOI dan BXC), tiga peran (Kasir, Bar / Preparation, Send Off), Bahasa Indonesia atau English. Bisa dibuka sebagai satu file, atau lewat Vercel dengan leaderboard bersama di spreadsheet.

## Pasang pertama kali
1. **Spreadsheet:** buka "SOYA SUKA GAME LEADERBOARD" > Extensions > Apps Script, tempel isi `server/leaderboard.gs`, jalankan `setup`, salin `GAS_KEY` dari Execution log. Lalu Deploy > New deployment > Web app, Execute as Me, Who has access Anyone, dan salin URL yang berakhiran `/exec`.
2. **GitHub:** buat repo **Private**, lalu upload semua isi folder ini.
3. **Vercel:** Add New > Project > pilih repo ini. Isi Environment Variables `GAS_URL` dan `GAS_KEY`, lalu Deploy. Setiap perubahan di GitHub otomatis di-deploy ulang.

`GAS_KEY` hanya disimpan di Vercel, jangan ditulis di file mana pun di repo. Kalau leaderboard belum tersambung, penyebabnya tertulis di Vercel > project ini > Logs.

## Memperbarui dari versi sebelumnya
1. **GitHub:** ganti isi repo dengan isi folder ini. Dari 0.6.0, lima file lama sudah tidak dipakai dan boleh dihapus: `src/sim/layout.js`, `src/ui/sound.js`, `src/ui/style.css`, `src/ui/voice.js`, `src/world/store.js`.
2. **Apps Script** (hanya kalau belum pernah sejak 0.6.0): ganti semua isinya dengan `server/leaderboard.gs` yang baru, simpan, lalu Deploy > **Manage deployments** > ikon pensil > Version: **New version** > Deploy. Jangan pilih New deployment, supaya URL dan kuncinya tetap sama.

Selama langkah 2 belum dikerjakan, skor MOI tetap masuk ke spreadsheet. Skor BXC disimpan dulu di perangkat pemain, lalu terkirim sendiri setelah Apps Script diperbarui.

## Main
Setelah `npm run build`, buka `dist/soya-suka-game.html` di Chrome, Edge, atau Safari. Tidak perlu server.
Pilih mall, isi nama, pilih crew, hari, dan peran. Panduan singkat muncul saat pertama kali memainkan tiap peran.
Spasi = sambut pelanggan, panggil SM, atau tahan dan shake saat meracik. G = bantu pos lain atau jadi greeter. P = jeda. Geser = putar kamera, scroll atau cubit = zoom, ikon kamera = ganti sudut.

Di HP game ini selalu landscape. Pemain menulis nama selagi HP tegak, menekan Layar penuh, lalu layarnya miring. Android membuat layarnya benar-benar penuh dan terkunci landscape. Browser iPhone belum mendukung keduanya, jadi isi halamannya yang diputar lewat `src/ui/layout.js`, dan bar browsernya tetap ada kecuali game dibuka dari layar utama.

Versi web bisa dipasang di layar utama HP lewat menu browser, dan tetap bisa dibuka tanpa internet setelah pernah dibuka sekali. Rekaman suaranya diunduh satu per satu di latar belakang, sekitar 8 MB untuk Bahasa Indonesia dan 5 MB untuk English.

## Data internal
Isi halaman bisa dibaca siapa pun yang membukanya. Karena itu:
- Game hanya memakai angka permainan. Target asli, omzet, takaran resep, dan biaya tidak ada di halaman maupun di repo ini.
- Setiap `npm run build` memeriksa halamannya (`tools/guard.mjs`). Kalau ada takaran, angka jutaan yang mirip target asli, atau catatan internal yang ikut terbawa, build berhenti dan tidak ada yang terbit.
- Kunci berawalan `_` di `menu.json` dan `config.json` adalah catatan, tidak ikut ke halaman. Begitu juga nama bahan (`name`) di `menu.json`.
- Yang memang terlihat pemain: nama menu, harga jual, isi set, dan urutan langkah bar tanpa takaran.

## Mengubah data
- `src/data/menu.json`: nama di menu (`label`), harga jual, isi set.
- `src/data/recipes.js`: urutan langkah bar, tanpa takaran.
- `src/data/customer-lines.js`: semua kalimat pelanggan, Indonesia dan English. Kalau kalimat atau nama menu diubah, suaranya perlu direkam ulang, lihat `tools/voice/README.md`. Sebelum direkam ulang, kalimat baru tampil sebagai teks tanpa suara. Kecepatan bicara juga diatur di sana.
- `src/data/config.json`: angka permainan. Yang paling sering dipakai:
  - `days`: target ronde, jumlah pelanggan, dan kurva jam ramai. Berlaku untuk semua mall.
  - `malls`: isi di sini kalau satu mall beda dari angka umum, misalnya jumlah pelanggan BXC.
  - `score`, `stars`, `par`, `streak`: bobot nilai tiap peran, batas bintang, waktu wajar, dan aturan beruntun.

Setelah diubah jalankan `npm install` (sekali saja), lalu `npm run build` dan `npm test`.

## Toko BXC
- `src/maps/bxc-plan.js`: ukuran toko dari denah desain, dalam meter: dinding, counter, pintu ke teras, pintu kru, meja, 49 kursi, partisi, dan hiasan. Kalau desainnya direvisi, ubah di sini.
- `src/maps/bxc.js`: `bxc-map.js` dari project, isinya tidak diubah. Dipakai untuk urutan station, meja belakang, antrean, dan arah kamera.
- `src/maps/bxc-layout.js`: menerjemahkan keduanya ke game: titik berdiri, jalur jalan, dan kamera.
- `src/world/store-bxc.js`: bangunan 3D-nya, mengikuti render.

Yang masih perkiraan: arah bukaan pintu kaca dan pintu kru (di gambar tidak tertulis, di game keduanya membuka ke luar), dan letak alat kecil di atas meja. Pergola teras sengaja tidak digambar supaya terasnya kelihatan dari atas.

Mall baru: buat file seperti `bxc-layout.js` atau `moi.js`, daftarkan di `src/maps/index.js`, buat bangunannya di `src/world`, lalu tambahkan ke `MALLS` di `api/leaderboard.js` dan `server/leaderboard.gs`.

## Yang masih sementara
- Kemasan take away, menunggu foto cup, bowl, dan paper bag.
- Posisi mesin kopi, hand mixer, dan kotak powder di MOI. Alat ini ada di SOP tapi tidak ada di denah.
- Harga brown sugar syrup, sementara 0.
- Kurva jam ramai dan seberapa sering pelanggan minta less sugar atau less ice adalah angka permainan.
- Etalase toko lain di koridor mall dibuat umum.

## Struktur
- `src/maps`: denah, titik berdiri, dan jalur jalan tiap mall.
- `src/sim`: aturan operasional dan skor, tanpa grafis.
- `src/world`: toko, karakter, cahaya, kamera, dan tingkat kualitas gambar. Bentuk produk ada di `products3d.js`.
- `src/audio`: `sfx.js` (bunyi alat, musik, suasana mall), `voice.js` (rekaman pelanggan dan kru), `cues.js` (kejadian apa memakai bunyi apa).
- `src/ui`: layar awal, layar kasir, panel kerja, laporan, pengaturan, panduan, leaderboard, dan terjemahan English (`i18n.js`).
- `src/web/sw.js`: penyimpanan supaya versi web bisa dibuka tanpa internet.
- `server/leaderboard.gs`: ditempel di Apps Script spreadsheet. `api/leaderboard.js`: penghubung di Vercel.

## Uji
- `npm test`: terjemahan, data internal, rekaman suara, ribuan hari simulasi di dua mall (termasuk tidak ada yang menembus counter, dinding, atau meja), dan leaderboard. Tidak menyentuh spreadsheet asli. Sekitar 4 menit.
- `python3 test/browser.py`: bermain lewat browser sungguhan, dua mall x tiga peran x dua hari, ditambah HP landscape, tablet, English, dan versi web. Setiap tombol dicek bisa disentuh, dan nama diketik huruf demi huruf. Perlu Python dan Playwright.
- `node test/server.mjs`: menjalankan versi web di komputer sendiri dengan spreadsheet tiruan, di http://localhost:4173.

## Catatan
- Suara pelanggan dan kru adalah rekaman di `src/voice`, dibuat dengan AI (Supertonic 3), jadi sama di semua perangkat. Lisensinya mewajibkan keterangan bahwa suara dibuat mesin. Keterangan itu ada di layar awal, jangan dihapus.
- Skor dikirim dari browser pemain, jadi cocok untuk seru-seruan. Kalau nanti dipakai untuk hadiah, cek dulu skornya di tab SCORES.
- Gambar desain MOI dan BXC bertanda confidential. Minta persetujuan studio desainnya sebelum game dibuka untuk umum.
