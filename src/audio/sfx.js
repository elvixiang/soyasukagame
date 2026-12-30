// =====================================================================
// SOYA SUKA GAME – Sound effects + background music, 100% code (Web Audio)
// ---------------------------------------------------------------------
// No audio files: every sound is synthesised at play time, so the game
// stays one light HTML file and works offline.
//
// Usage:
//   import { SFX } from './sfx.js';
//   button.onclick = () => SFX.init();      // browsers need one user tap first
//   SFX.play('shaker');                     // see SFX.list()
//   SFX.forAction('shake');                 // maps bar-sop.js actions to sounds
//   SFX.music.start(); SFX.ambience.start();
//   SFX.setVolume({ master:.8, sfx:1, music:.35, ambience:.25 }); SFX.mute(true);
//
// File asli: sfx.js di project. Tambahan untuk game ini ditandai [game]:
// suara kejauhan (far), satu kocokan shaker, denting beruntun, musik mengecil saat orang bicara, dan jalur suara pelanggan.
// =====================================================================

let ctx = null,
  bus = null,
  noiseBuf = null;
const vol = { master: 0.8, sfx: 1, music: 0.35, ambience: 0.22 };
let muted = false,
  ducked = 1;

function setupBus() {
  const master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);
  const mk = (v) => {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(master);
    return g;
  };
  bus = { master, sfx: mk(vol.sfx), music: mk(vol.music), ambience: mk(vol.ambience) };
  // [game] suara kerja kru lain terdengar jauh dan agak redam
  const f = ctx.createBiquadFilter(),
    g = ctx.createGain();
  f.type = 'lowpass';
  f.frequency.value = 2600;
  g.gain.value = 0.26;
  f.connect(g).connect(bus.sfx);
  bus.far = f;
  bus.voice = mk(1);
  master.gain.value = muted ? 0 : vol.master;
  // shared 2 s white-noise buffer
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

// ---------------------------------------------------------------- building blocks
const now = () => ctx.currentTime;
function env(g, t, a, peak, d, s = 0, r = 0.05, hold = 0) {
  // ADSR on a gain param
  g.cancelScheduledValues(t);
  g.setValueAtTime(0.0001, t);
  g.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
  g.exponentialRampToValueAtTime(Math.max(s, 0.0001), t + a + d);
  if (hold) g.setValueAtTime(Math.max(s, 0.0001), t + a + d + hold);
  g.exponentialRampToValueAtTime(0.0001, t + a + d + hold + r);
}
function noise(t, dur, { type = 'bandpass', freq = 2000, q = 1, gain = 0.5, a = 0.005, d, out = bus.sfx, sweepTo } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  const g = ctx.createGain();
  env(g.gain, t, a, gain, d ?? dur, 0, 0.03);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random());
  src.stop(t + dur + 0.1);
}
function tone(t, freq, dur, { type = 'sine', gain = 0.3, a = 0.005, d = dur, s = 0, r = 0.08, out = bus.sfx, glideTo, detune = 0 } = {}) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.detune.value = detune;
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  const g = ctx.createGain();
  env(g.gain, t, a, gain, d, s, r);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + a + d + r + 0.05);
}
function bell(t, f, gain = 0.25, out = bus.sfx, len = 1.6) {
  // inharmonic bell partials
  [
    [1, 1],
    [2.76, 0.5],
    [5.4, 0.25],
    [8.93, 0.12],
  ].forEach(([m, k]) => tone(t, f * m, len / m ** 0.5, { gain: gain * k, a: 0.002, out }));
}

// ---------------------------------------------------------------- sounds
const SOUNDS = {
  click: (t) => tone(t, 1400, 0.03, { type: 'triangle', gain: 0.12 }),
  pour: (t) => {
    noise(t, 0.9, { type: 'lowpass', freq: 900, q: 0.7, gain: 0.35, a: 0.08, d: 0.8 });
    noise(t, 0.9, { freq: 2600, q: 4, gain: 0.08, a: 0.1 });
  },
  pourJug: (t) => noise(t, 1.1, { type: 'lowpass', freq: 700, q: 0.8, gain: 0.4, a: 0.12, d: 1, sweepTo: 500 }),
  syrup: (t) => {
    noise(t, 0.5, { type: 'lowpass', freq: 400, q: 1.5, gain: 0.3, a: 0.05 });
    tone(t + 0.1, 180, 0.3, { gain: 0.06, glideTo: 120 });
  },
  fructose: (t) => {
    tone(t, 90, 0.12, { type: 'square', gain: 0.05 });
    noise(t + 0.05, 0.45, { type: 'lowpass', freq: 600, gain: 0.3, a: 0.03 });
  },
  stir: (t) => {
    for (let i = 0; i < 6; i++) tone(t + i * 0.11, 3200 + Math.random() * 600, 0.04, { type: 'triangle', gain: 0.05 });
  },
  ice: (t) => {
    for (let i = 0; i < 5; i++) {
      const tt = t + i * 0.06 + Math.random() * 0.03;
      tone(tt, 2500 + Math.random() * 1800, 0.08, { gain: 0.09, a: 0.001 });
      noise(tt, 0.04, { freq: 5000, q: 2, gain: 0.12 });
    }
  },
  shaker: (t) => {
    for (let i = 0; i < 10; i++) one(t + i * 0.14); // 5–10 shakes
  },
  handMixer: (t) => {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(110, t);
    o.frequency.linearRampToValueAtTime(150, t + 0.2);
    o.frequency.setValueAtTime(150, t + 1.1);
    o.frequency.linearRampToValueAtTime(90, t + 1.3);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const g = ctx.createGain();
    env(g.gain, t, 0.08, 0.12, 0.1, 0.1, 0.2, 1.05);
    o.connect(f).connect(g).connect(bus.sfx);
    o.start(t);
    o.stop(t + 1.6);
    noise(t, 1.3, { freq: 1800, q: 0.8, gain: 0.05, a: 0.1 });
  },
  espresso: (t) => {
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = 60;
    const g = ctx.createGain();
    env(g.gain, t, 0.05, 0.05, 0.1, 0.04, 0.2, 1.4);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 300;
    o.connect(f).connect(g).connect(bus.sfx);
    o.start(t);
    o.stop(t + 2);
    noise(t + 0.3, 1.4, { type: 'lowpass', freq: 500, gain: 0.2, a: 0.2 });
    noise(t + 1.6, 0.5, { freq: 4000, q: 0.8, gain: 0.12, sweepTo: 1500 });
  },
  sealer: (t) => {
    tone(t, 140, 0.12, { type: 'square', gain: 0.08, glideTo: 70 }); // press
    noise(t + 0.12, 0.5, { freq: 1200, q: 0.6, gain: 0.18, a: 0.02, sweepTo: 3500 }); // heat hiss
    tone(t + 0.62, 220, 0.08, { type: 'triangle', gain: 0.12 });
    noise(t + 0.62, 0.06, { type: 'lowpass', freq: 800, gain: 0.3 }); // release clack
  },
  scoop: (t) => {
    noise(t, 0.18, { type: 'lowpass', freq: 500, q: 2, gain: 0.35 });
    tone(t, 300, 0.12, { gain: 0.05, glideTo: 180 });
  },
  topping: (t) => {
    noise(t, 0.12, { type: 'lowpass', freq: 700, q: 1.5, gain: 0.3 });
    tone(t + 0.04, 520, 0.08, { type: 'triangle', gain: 0.05 });
  },
  plate: (t) => {
    bell(t, 1650, 0.08, bus.sfx, 0.5);
    noise(t, 0.03, { freq: 4000, gain: 0.1 });
  },
  pickupBell: (t) => {
    bell(t, 1318.5, 0.28);
    bell(t + 0.18, 1046.5, 0.22);
  }, // "ding-dong" at pick me up!
  callNumber: (t) => {
    tone(t, 660, 0.12, { gain: 0.12 });
    tone(t + 0.14, 880, 0.2, { gain: 0.12 });
  },
  qrisBeep: (t) => {
    tone(t, 1760, 0.07, { type: 'square', gain: 0.06 });
    tone(t + 0.1, 2093, 0.12, { type: 'square', gain: 0.06 });
  },
  debitTap: (t) => {
    tone(t, 1200, 0.05, { type: 'square', gain: 0.05 });
    tone(t + 0.35, 1600, 0.25, { gain: 0.1 });
  },
  paid: (t) => {
    [784, 988, 1318].forEach((f, i) => tone(t + i * 0.07, f, 0.22, { gain: 0.1, type: 'triangle' }));
  },
  orderIn: (t) => {
    tone(t, 523, 0.08, { type: 'triangle', gain: 0.1 });
    tone(t + 0.09, 784, 0.12, { type: 'triangle', gain: 0.1 });
  },
  happy: (t) => {
    [659, 784, 1046].forEach((f, i) => tone(t + i * 0.09, f, 0.25, { gain: 0.1 }));
  },
  complain: (t) => {
    tone(t, 220, 0.35, { type: 'sawtooth', gain: 0.05, glideTo: 160 });
    tone(t, 233, 0.35, { type: 'sawtooth', gain: 0.04, glideTo: 170 });
  },
  smCall: (t) => {
    for (let i = 0; i < 3; i++) tone(t + i * 0.16, 880, 0.08, { type: 'square', gain: 0.05 });
  },
  timerTick: (t) => tone(t, 2000, 0.02, { type: 'square', gain: 0.04 }),
  wrong: (t) => {
    tone(t, 300, 0.12, { type: 'square', gain: 0.06 });
    tone(t + 0.14, 220, 0.2, { type: 'square', gain: 0.06 });
  },
  greet: (t) => {
    bell(t, 1568, 0.1, bus.sfx, 0.8);
  },
  doorChime: (t) => {
    bell(t, 1046.5, 0.14);
    bell(t + 0.25, 1318.5, 0.14);
    bell(t + 0.5, 1568, 0.14);
  },
  dayEnd: (t) => {
    [523, 659, 784, 1046, 1318].forEach((f, i) => bell(t + i * 0.12, f, 0.12));
  },
  cheer: (t) => {
    for (let i = 0; i < 14; i++) noise(t + Math.random() * 0.6, 0.25, { freq: 900 + Math.random() * 1600, q: 3, gain: 0.12, a: 0.03 });
    SOUNDS.happy(t + 0.1);
  },
  // [game]
  shakeOnce: (t) => one(t),
  streak: (t, n = 3) => {
    const up = 2 ** (Math.min(12, n - 3) / 12);
    [784, 988, 1175, 1568].forEach((f, i) => tone(t + i * 0.06, f * up, 0.24, { gain: 0.075, type: 'triangle' }));
  },
};
function one(tt) {
  noise(tt, 0.09, { freq: 3500, q: 1.2, gain: 0.35, a: 0.003 });
  noise(tt + 0.02, 0.05, { type: 'highpass', freq: 6000, gain: 0.12 });
  tone(tt, 1800 + Math.random() * 900, 0.05, { gain: 0.04 });
}

// bar-sop.js actions → sounds
const ACTION_SOUND = {
  prepare: 'click',
  pour: 'pourJug',
  add: 'fructose',
  stir: 'stir',
  mix: 'handMixer',
  ice: 'ice',
  shake: 'shaker',
  layer: 'scoop',
  serve: 'pour',
  seal: 'sealer',
  place: 'pickupBell',
  base: 'plate',
  topping: 'topping',
  syrup: 'syrup',
  espresso: 'espresso',
};

// ---------------------------------------------------------------- music: calm lo-fi loop
const music = (() => {
  let timer = null,
    step = 0,
    nextT = 0,
    out = null;
  const bpm = 78,
    beat = 60 / bpm;
  // Imaj7 – vi7 – ii7 – V7 in F major (warm, slow-down mood)
  const chords = [
    [53, 57, 60, 64],
    [50, 53, 57, 60],
    [55, 58, 62, 65],
    [48, 52, 55, 58],
  ];
  const melody = [72, null, 69, 67, null, 65, 67, null, 69, null, 72, 74, null, 72, 69, null];
  const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
  function pad(t, notes, len) {
    notes.forEach((n, i) => {
      tone(t, mtof(n), len, { type: 'triangle', gain: 0.045, a: 0.4, d: len * 0.6, s: 0.03, r: 0.6, out, detune: (i - 1.5) * 4 });
    });
    tone(t, mtof(notes[0] - 12), len, { type: 'sine', gain: 0.09, a: 0.05, d: len * 0.8, s: 0.05, r: 0.3, out });
  }
  function pluck(t, n) {
    tone(t, mtof(n), 0.5, { type: 'sine', gain: 0.06, a: 0.004, d: 0.45, out });
    tone(t, mtof(n + 12), 0.2, { type: 'triangle', gain: 0.015, a: 0.002, d: 0.18, out });
  }
  function brush(t, accent) {
    noise(t, 0.08, { type: 'highpass', freq: 7000, gain: accent ? 0.04 : 0.02, a: 0.002, out });
  }
  function kick(t) {
    tone(t, 90, 0.18, { gain: 0.12, glideTo: 45, out });
  }
  function schedule() {
    if (nextT < now() - 1) nextT = now() + 0.1; // [game] setelah tab lama tertutup, lanjut dari sekarang, tidak mengejar
    while (nextT < now() + 0.3) {
      const bar = Math.floor(step / 8) % 4,
        s8 = step % 8;
      if (s8 === 0) pad(nextT, chords[bar], beat * 4);
      if (s8 % 4 === 0) kick(nextT);
      brush(nextT + (step % 2 ? beat * 0.08 : 0), s8 % 4 === 2); // a little swing
      const m = melody[step % 16];
      if (m && (Math.floor(step / 16) % 2 === 0 || Math.random() > 0.4)) pluck(nextT, m);
      nextT += beat / 2;
      step++;
    }
  }
  return {
    start() {
      if (!init() || timer) return;
      out = bus.music;
      step = 0;
      nextT = now() + 0.1;
      schedule();
      timer = setInterval(schedule, 100);
    },
    stop() {
      clearInterval(timer);
      timer = null;
    },
    get playing() {
      return !!timer;
    },
  };
})();

// ---------------------------------------------------------------- ambience: mall + quiet chatter
const ambience = (() => {
  let nodes = [],
    chatter = null;
  return {
    start() {
      if (!init() || nodes.length) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 380;
      const g = ctx.createGain();
      g.gain.value = 0.25;
      src.connect(f).connect(g).connect(bus.ambience);
      src.start();
      nodes = [src];
      chatter = setInterval(() => {
        // distant voices = short formant blips
        const t = now();
        for (let i = 0; i < 3 + Math.random() * 4; i++)
          noise(t + i * 0.09, 0.07, { freq: 500 + Math.random() * 900, q: 6, gain: 0.05 + Math.random() * 0.04, a: 0.02, out: bus.ambience });
        if (Math.random() < 0.08) bell(t + 0.2, 1200 + Math.random() * 400, 0.02, bus.ambience, 0.6); // far-off chime
      }, 650);
    },
    stop() {
      nodes.forEach((n) => n.stop());
      nodes = [];
      clearInterval(chatter);
      chatter = null;
    },
  };
})();

// ---------------------------------------------------------------- public API
function init() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    setupBus();
  }
  if (ctx.state !== 'running') ctx.resume(); // [game] di iPhone statusnya bisa 'interrupted' setelah ada telepon
  return true;
}
export const SFX = {
  init,
  list: () => Object.keys(SOUNDS),
  // [game] far = suara dari kru lain di toko, n = nilai tambahan untuk suara tertentu
  play(name, { delay = 0, far = false, n } = {}) {
    if (!ctx || muted) return;
    const f = SOUNDS[name],
      near = bus.sfx;
    if (!f) return;
    if (far) bus.sfx = bus.far;
    try {
      f(now() + 0.01 + delay, n);
    } finally {
      bus.sfx = near;
    }
  },
  forAction(action, opts) {
    this.play(ACTION_SOUND[action] || 'click', opts);
  },
  music,
  ambience,
  setVolume(v) {
    Object.assign(vol, v);
    if (!bus) return;
    bus.sfx.gain.value = vol.sfx;
    bus.music.gain.value = vol.music * ducked;
    bus.ambience.gain.value = vol.ambience * ducked;
    if (!muted) bus.master.gain.value = vol.master;
  },
  mute(on = true) {
    muted = on;
    if (bus) bus.master.gain.value = on ? 0 : vol.master;
  },
  get muted() {
    return muted;
  },
  ACTION_SOUND,
  // [game] dipakai voice.js: satu AudioContext untuk semua suara, dan musik mengecil saat ada yang bicara
  get ctx() {
    return ctx;
  },
  get voice() {
    return bus?.voice;
  },
  duck(on) {
    ducked = on ? 0.35 : 1;
    if (!bus) return;
    const t = now();
    bus.music.gain.setTargetAtTime(vol.music * ducked, t, on ? 0.08 : 0.4);
    bus.ambience.gain.setTargetAtTime(vol.ambience * ducked, t, on ? 0.08 : 0.4);
  },
};
export default SFX;
