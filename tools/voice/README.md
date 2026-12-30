# Merekam ulang suara pelanggan

Hanya perlu kalau kalimat di `src/data/customer-lines.js` atau nama menu berubah. Dijalankan di komputer, bukan di Vercel.

1. Siapkan Python 3 dan ffmpeg, lalu `pip install sherpa-onnx soundfile numpy`.
2. Unduh model `sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2` dari halaman rilis `tts-models` di github.com/k2-fsa/sherpa-onnx, lalu ekstrak.
3. `mkdir kerja && node tools/voice/list.mjs kerja/clips.json`
4. `python3 tools/voice/make.py <folder model> kerja`
5. `npm test && npm run build`

Kecepatan bicara diatur `TEMPO` di `make.py` (sekarang 1.5, nada suara tetap). Untuk mengganti kecepatannya saja, ubah angka itu lalu jalankan `python3 tools/voice/make.py <folder model> kerja --pack`.

Kalimat yang sudah pernah direkam di folder `kerja` dipakai lagi. Cara baca khusus (misalnya QRIS dibaca "kris") ada di daftar `ID` dan `EN` di `make.py`. Karakter suara ada di `VOICES` di `src/data/speech.js`.

Model: Supertonic 3 dari Supertone, lisensi OpenRAIL-M. Boleh untuk pemakaian komersial, dengan syarat ada keterangan bahwa suaranya dibuat mesin dan tidak dipakai untuk meniru orang tertentu.
