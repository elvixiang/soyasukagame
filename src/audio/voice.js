// Suara pelanggan dan kru: rekaman yang ikut di dalam game (src/voice/*.bin), jadi bunyinya sama di semua perangkat.
// Tidak memakai pembaca teks bawaan browser, karena suara bawaan tiap laptop beda bahasa dan logatnya.
import { sound } from './sound.js';
import { SFX } from './sfx.js';
import { i18n } from '../ui/i18n.js';
import { VOICES, CREW } from '../data/speech.js';
const files = new Map(),
  cache = new Map(),
  dec = new TextDecoder();
let nodes = [],
  token = 0,
  until = 0,
  who = '',
  failed = false,
  version = '',
  calm = 0;
// Musik mengecil selama ada yang bicara, lalu kembali pelan-pelan
const duck = (ms) => {
  SFX.duck(true);
  clearTimeout(calm);
  calm = setTimeout(() => SFX.duck(false), ms);
};
const raw = async (n) => {
  const e = document.getElementById('v-' + n);
  if (e) return Uint8Array.from(atob(e.textContent.trim()), (c) => c.charCodeAt(0)).buffer;
  // Tanda isi berkas, jadi rekaman yang tidak berubah tidak diunduh ulang di versi berikutnya
  const v = JSON.parse(document.getElementById('voice-files')?.textContent || '{}')[n] || version,
    r = await fetch(`voice/${n}.bin?v=${v}`);
  if (!r.ok) throw new Error('voice ' + r.status);
  return r.arrayBuffer();
};
const open = (n) => {
  if (!files.has(n)) {
    const f = { ok: null };
    files.set(n, f);
    f.wait = raw(n)
      .then((b) => {
        const h = new DataView(b).getUint32(0, true);
        f.idx = JSON.parse(dec.decode(new Uint8Array(b, 4, h)));
        f.at = 4 + h;
        f.b = b;
        f.ok = true;
      })
      .catch(() => {
        f.ok = false;
        failed = true;
        files.delete(n);
      });
  }
  return files.get(n);
};
// MP3 punya jeda kosong di awal dan akhir yang beda di tiap browser, jadi dibuang di sini sebelum disambung
const clip = async (n, k) => {
  const key = n + '|' + k;
  if (cache.has(key)) {
    const c = cache.get(key);
    cache.delete(key);
    cache.set(key, c);
    return c;
  }
  const f = files.get(n),
    [o, l] = f.idx[k],
    buf = await sound.ac.decodeAudioData(f.b.slice(f.at + o, f.at + o + l)),
    d = buf.getChannelData(0);
  let a = 0,
    z = d.length - 1;
  while (a < z && Math.abs(d[a]) < 0.006) a++;
  while (z > a && Math.abs(d[z]) < 0.004) z--;
  const c = { buf, off: Math.max(0, a / buf.sampleRate - 0.008), dur: (z - a) / buf.sampleRate + 0.03 };
  cache.set(key, c);
  if (cache.size > 70) cache.delete(cache.keys().next().value);
  return c;
};
export const voice = {
  rate: 1,
  get busy() {
    return performance.now() < until;
  },
  speaking(tag) {
    return this.busy && who === tag;
  },
  get failed() {
    return failed;
  },
  set version(v) {
    version = v;
  },
  ready: (id) => files.get(`${i18n.lang}-${id}`)?.ok === true,
  // Diunduh satu per satu di latar belakang; yang belum sampai, teksnya tetap tampil
  async load() {
    const l = i18n.lang;
    for (const v of [...VOICES[l].slice(0, 2), ...CREW, ...VOICES[l].slice(2)]) {
      if (l !== i18n.lang) return;
      await open(`${l}-${v.id}`).wait;
    }
  },
  stop() {
    token++;
    until = 0;
    duck(120);
    for (const n of nodes)
      try {
        n.stop();
      } catch {}
    nodes = [];
  },
  say(segs, { id, seed = 0, polite = false, vol = 1, tag = '' } = {}) {
    if (!sound.on || !sound.ac || !segs?.length || (polite && this.busy)) return false;
    const n = `${i18n.lang}-${id}`,
      f = open(n);
    if (!f.ok || segs.some((s) => !f.idx[s.s])) return false;
    this.stop();
    who = tag;
    const my = token,
      ac = sound.ac,
      rate = this.rate * (1 + ((seed % 7) - 3) * 0.012);
    until = performance.now() + 1500;
    Promise.all(segs.map((s) => clip(n, s.s)))
      .then((L) => {
        if (my !== token) return;
        let t = ac.currentTime + 0.04;
        const t0 = t,
          g = ac.createGain();
        g.gain.value = vol;
        g.connect(sound.voice);
        L.forEach((c, i) => {
          const q = ac.createBufferSource();
          q.buffer = c.buf;
          q.playbackRate.value = rate;
          q.connect(g);
          q.start(t, c.off, c.dur);
          nodes.push(q);
          t += c.dur / rate + (segs[i].gap || 0);
        });
        until = performance.now() + (t - t0) * 1000;
        duck((t - t0) * 1000 + 150);
      })
      .catch(() => {
        if (my === token) until = 0;
      });
    return true;
  },
};
