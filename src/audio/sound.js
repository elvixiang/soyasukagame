// Pengaturan suara: nyala atau mati, volume tiap jenis, dan jeda saat tab ditutup. Bunyinya sendiri dibuat di sfx.js.
import { SFX } from './sfx.js';
import { settings } from '../ui/settings.js';

const apply = () => {
  const v = settings.get('vol');
  SFX.setVolume({ sfx: v.sfx, music: v.music, ambience: v.ambience * 0.55 });
  if (SFX.voice) SFX.voice.gain.value = v.voice * 1.25;
};
const bed = (on) => {
  const v = settings.get('vol');
  on && v.music > 0.01 ? SFX.music.start() : SFX.music.stop();
  on && v.ambience > 0.01 ? SFX.ambience.start() : SFX.ambience.stop();
};
let live = false;
export const sound = {
  get on() {
    return settings.get('sound');
  },
  get ac() {
    return SFX.ctx;
  },
  get voice() {
    return SFX.voice;
  },
  toggle() {
    const on = !settings.get('sound');
    settings.set('sound', on);
    SFX.mute(!on);
    if (on) this.start();
    else bed(false);
    return on;
  },
  // Browser baru mengizinkan suara setelah ada klik pertama
  start() {
    try {
      if (!SFX.init()) return;
      SFX.mute(!this.on);
      apply();
      live = true;
      if (this.on) bed(true);
    } catch {}
  },
  volume(k, v) {
    settings.volume(k, v);
    apply();
    if (live && this.on) bed(true);
  },
  // Musik dan suasana berhenti saat game dijeda
  hush(on) {
    if (live && this.on) bed(!on);
  },
  sleep(on) {
    if (!SFX.ctx) return;
    on ? SFX.ctx.suspend() : SFX.ctx.resume();
  },
};
export const play = (name, o) => sound.on && SFX.play(name, o);
export const sfx = {
  tap: () => play('click'),
  hello: () => play('greet'),
  good: () => play('happy'),
  bad: () => play('wrong'),
  shake: () => play('shakeOnce'),
};
