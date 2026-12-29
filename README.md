# SOYA SUKA GAME 0.5.0

Simulator toko 3D di browser, dengan pilihan Bahasa Indonesia atau English. Bisa dibuka sebagai file, atau lewat Vercel dengan leaderboard bersama di spreadsheet.

## Pasang
1. **Spreadsheet:** buka "SOYA SUKA GAME LEADERBOARD" > Extensions > Apps Script, tempel isi `server/leaderboard.gs`, jalankan `setup`, salin `GAS_KEY` dari Execution log. Lalu Deploy > New deployment > Web app, Execute as Me, Who has access Anyone, dan salin URL yang berakhiran `/exec`.
2. **GitHub:** buat repo **Private**, lalu upload semua isi folder ini.
3. **Vercel:** Add New > Project > pilih repo ini. Isi Environment Variables `GAS_URL` dan `GAS_KEY`, lalu Deploy. Setiap perubahan di GitHub otomatis di-deploy ulang.

`GAS_KEY` hanya disimpan di Vercel, jangan ditulis di file mana pun di repo.

## Main
Setelah `npm run build`, buka `dist/soya-suka-game.html` di Chrome, Edge, atau Safari. Tidak perlu server.
Isi nama, pilih crew (Soka Guy atau Soya Girl), hari, dan peran: Kasir, Bar / Preparation, atau Send Off.
Spasi = sambut pelanggan, panggil SM, atau tahan/shake saat meracik. G = tombol bantu atau greeter. P = jeda. Geser mouse = putar kamera, scroll = zoom.

## Mengubah data
- `src/data/menu.json`: nama, harga, isi set. Sumbernya SS RECIPE > RECAP dan COGS CALC.
- `src/data/recipes.js`: urutan langkah bar, dari bar-sop-v3. Tanpa creamer, tanpa gramasi.
- `src/data/config.json`: nama crew, target, jam ramai, metode bayar, kecepatan suara, bobot skor tiap peran.

Setelah diubah jalankan `npm install` (sekali saja), lalu `npm run build`.

## Struktur
- `src/sim`: aturan operasional, tanpa grafis. Diuji dengan `npm test`.
- `src/world`: toko, karakter, kamera. Bentuk produk ada di `products3d.js`.
- `src/ui`: layar kasir (`ui.js`), panel bar dan send off (`work.js`), leaderboard (`board.js`), suara pelanggan (`voice.js`), terjemahan English (`i18n.js`).
- `server/leaderboard.gs`: ditempel di Apps Script spreadsheet. `api/leaderboard.js`: penghubung di Vercel.
- `node test/api.test.mjs` menguji leaderboard tanpa menyentuh spreadsheet asli.

## Catatan
- Lewat Vercel, leaderboard bersama ada di spreadsheet. Dibuka sebagai file, skor hanya tersimpan di browser itu.
- Suara memakai pembaca teks bawaan browser. Suara Indonesia tergantung perangkat.
- Masih placeholder: kemasan take away, kurva jam ramai, porsi less sugar / less ice / hot, posisi mesin kopi, hand mixer, dan kotak powder.

## Sebelum dipublikasikan
Isi file HTML bisa dibaca siapa pun yang membukanya, jadi gramasi resep dan COGS jangan dimasukkan. Gambar desain MOI bertanda confidential, minta persetujuan dulu.
