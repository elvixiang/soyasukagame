"""Merekam semua kalimat pelanggan dengan Supertonic 3 (lewat sherpa-onnx) dan membungkusnya ke src/voice/*.bin.
Pakai: python3 make.py <folder model> <folder kerja> [bagian jumlah_bagian]
Yang sudah pernah direkam dipakai lagi, jadi hanya kalimat baru yang dibuat."""
import sys, os, re, json, hashlib, struct, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf, sherpa_onnx as s
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../src/voice'); D, W = sys.argv[1].rstrip('/') + '/', sys.argv[2]; os.makedirs(W, exist_ok=True); os.makedirs(OUT, exist_ok=True)
SPEED, STEPS = {0: .85, 1: .82, 2: .92, 3: .88, 5: .86, 7: .86, 8: .85}, 8  # kecepatan per suara, disetel supaya semua sekitar 16 huruf per detik
TEMPO = 1.5  # dipercepat sesudah direkam, nada suara tetap (1 = kecepatan orang bicara biasa). Ubah angka ini lalu jalankan lagi dengan --pack
# Ejaan khusus supaya mesin suara mengucapkannya seperti orang di toko. Teks di layar tidak berubah.
ID = [('DIY', 'Di Ai Wai'), ('QRIS', 'Kris'), ('Matcha', 'Macha'), ('Cocoa', 'Koko'), ('Chewy', 'Cuwi'), ('Ginger', 'Jinjer'), ('Cheesecake', 'Chiskeik'), ('Konjac', 'Konjak'), ('base-nya', 'beis-nya'), ('Dine in', 'Dain in'), ('Take away', 'Teik away'), ('sore!', 'soré!'), ('Wah lucu daifuku', 'Wah, lucu, daifuku'), ('ess ice', 'es ais'), ('Less ', 'Les '), ('less ', 'les '), ('Peanut', 'Pinat'), ('30 ribu', 'tiga puluh ribu')]
EN = [('DIY', 'D I Y'), ('QRIS', 'Kris'), ('30 thousand', 'thirty thousand')]
SAT = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']; ONE = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TEN = ['', '', 'twenty', 'thirty', 'forty', 'fifty']
def num(n, l):
    if l == 'en': return ONE[n] if n < 20 else TEN[n // 10] + ('' if n % 10 == 0 else ' ' + ONE[n % 10])
    return SAT[n] if n < 12 else SAT[n - 10] + ' belas' if n < 20 else SAT[n // 10] + ' puluh' + ('' if n % 10 == 0 else ' ' + SAT[n % 10])
def spoken(t, l):
    for a, b in (ID if l == 'id' else EN): t = t.replace(a, b)
    t = re.sub(r'\d+', lambda m: num(int(m[0]), l), t); return t if t[-1] in '.!?' else t + ','
def trim(x, r):
    n = int(.005 * r); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)]); on = np.where(e > e.max() * .035)[0]
    a, b = max(0, on[0] * n - int(.012 * r)), min(len(x), (on[-1] + 1) * n + int(.05 * r)); x = x[a:b].copy(); act = e[on]; x *= .085 / np.sqrt(np.mean(act ** 2)); k = int(.006 * r); x[:k] *= np.linspace(0, 1, k); x[-3 * k:] *= np.linspace(1, 0, 3 * k); return np.clip(x, -.97, .97)
def path(c, sid, l): return os.path.join(W, hashlib.md5(f'{l}|{sid}|{SPEED[sid]}|{spoken(c, l)}'.encode()).hexdigest())
def mp3(p):
    q = f'{p}-{TEMPO}.mp3'
    if os.path.exists(q) and os.path.getmtime(q) >= os.path.getmtime(p + '.wav'): return open(q, 'rb').read()
    # atempo di ffmpeg kadang macet pada panjang rekaman tertentu, jadi dicoba lagi dengan sedikit hening di ujungnya
    for pad in (0, .03, .05):
        try: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', p + '.wav', '-af', f'aresample=48000,apad=pad_dur={pad},atempo={TEMPO}', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', q + '.tmp.mp3'], check=True, timeout=6, stdin=subprocess.DEVNULL); os.rename(q + '.tmp.mp3', q); return open(q, 'rb').read()
        except subprocess.TimeoutExpired: pass
    raise RuntimeError('gagal membungkus ' + p)
if __name__ == '__main__':
    part, of = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1); L = json.load(open(os.path.join(W, 'clips.json')))
    jobs = sorted({(c, v['sid'], v['lang']) for v in L for c in v['clips']}, key=lambda j: (j[2] == 'en', j)); jobs = [j for i, j in enumerate(jobs) if i % of == part and not os.path.exists(path(*j) + '.wav')]
    if '--pack' in sys.argv: jobs = []
    if jobs:
        m = s.OfflineTtsSupertonicModelConfig(duration_predictor=D + 'duration_predictor.int8.onnx', text_encoder=D + 'text_encoder.int8.onnx', vector_estimator=D + 'vector_estimator.int8.onnx', vocoder=D + 'vocoder.int8.onnx', tts_json=D + 'tts.json', unicode_indexer=D + 'unicode_indexer.bin', voice_style=D + 'voice.bin'); tts = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m, num_threads=1)))
    for i, (c, sid, l) in enumerate(jobs):
        g = s.GenerationConfig(); g.sid, g.num_steps, g.speed, g.extra = sid, STEPS if l == 'id' else 6, SPEED[sid], {'lang': l}; a = tts.generate(spoken(c, l), g); p = path(c, sid, l); sf.write(p + '.tmp.wav', trim(np.array(a.samples), a.sample_rate), a.sample_rate); os.rename(p + '.tmp.wav', p + '.wav')
        if i % 50 == 0: print(part, i, len(jobs), flush=True)
    if of > 1: sys.exit()
    for v in L:
        if any(not os.path.exists(path(c, v['sid'], v['lang']) + '.wav') for c in v['clips']): print(v['lang'], v['id'], 'belum lengkap, dilewati'); continue
        # satu file per karakter: [panjang indeks][indeks JSON][mp3 disambung]
        idx, blob = {}, b''
        with ThreadPoolExecutor() as T:
            for c, b in zip(v['clips'], T.map(lambda c: mp3(path(c, v['sid'], v['lang'])), v['clips'])): idx[c] = [len(blob), len(b)]; blob += b
        h = json.dumps(idx, ensure_ascii=False, separators=(',', ':')).encode(); open(os.path.join(OUT, f"{v['lang']}-{v['id']}.bin"), 'wb').write(struct.pack('<I', len(h)) + h + blob); print(v['lang'], v['id'], len(idx), round((len(h) + len(blob)) / 1e6, 2), 'MB')
