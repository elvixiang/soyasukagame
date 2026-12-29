// Suara pelanggan memakai pembaca teks bawaan browser. Gratis, tanpa file audio, kecepatan bicara normal.
import { sound } from './sound.js';
import { i18n } from './i18n.js';
const S = typeof window !== 'undefined' && window.speechSynthesis; let voices = [], busy = 0, token = 0, warned = false;
const load = () => { voices = S ? S.getVoices() : []; }; if (S) { load(); S.addEventListener?.('voiceschanged', load); }
const MALE = /ardi|andika|\bmale|pria|laki|david|mark|guy|daniel|alex\b|fred|james|george|ryan|christopher|eric/i, OK = () => (i18n.lang === 'en' ? /^en([-_]|$)/i : /^(id|in)([-_]|$)/i);
const pickVoice = (fem) => { const id = voices.filter((v) => OK().test(v.lang)).sort((a, b) => /US|GB/.test(b.lang) - /US|GB/.test(a.lang)); return id.find((v) => MALE.test(v.name) !== fem) || id[0] || (i18n.lang === 'id' && voices.find((v) => /^ms/i.test(v.lang))) || null; };
export const voice = {
  rate: 1, get busy() { return busy > 0; }, get ready() { return !!S && voices.some((v) => OK().test(v.lang) || (i18n.lang === 'id' && /^ms/i.test(v.lang))); },
  stop() { token++; busy = 0; if (S) S.cancel(); },
  // Dibaca per kalimat supaya jedanya alami dan tidak terpotong di Chrome
  say(text, { fem = true, seed = 0, polite = false } = {}) {
    if (!S || !sound.on || (polite && busy)) return false; this.stop(); const my = token, v = pickVoice(fem), male = v && MALE.test(v.name), pitch = (fem ? (male ? 1.35 : 1.05) : male ? 1 : 0.72) + ((seed % 9) - 4) * 0.025;
    const L = text.replace(/%/g, i18n.lang === 'en' ? ' percent' : ' persen').split(/(?<=[.!?])\s+/).filter(Boolean); busy = L.length;
    setTimeout(() => { if (my !== token) return; for (const t of L) { const u = new SpeechSynthesisUtterance(t); u.lang = v ? v.lang : i18n.lang === 'en' ? 'en-US' : 'id-ID'; if (v) u.voice = v; u.rate = this.rate; u.pitch = pitch; u.onend = u.onerror = () => { if (my === token) busy = Math.max(0, busy - 1); }; S.speak(u); } }, 60);
    setTimeout(() => { if (my === token && busy && !S.speaking && !S.pending) busy = 0; }, 1500); return true;
  },
  warnOnce() { if (warned || this.ready) return false; warned = true; return true; },
};
