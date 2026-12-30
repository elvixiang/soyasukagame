// Pilihan pemain yang diingat di perangkat ini. Kalau browser menolak penyimpanan, pilihan tetap berlaku sampai halaman ditutup.
const KEY = 'soyasuka.settings.v1';
const D = {
  mall: 'moi',
  day: 'weekday',
  role: 'cashier',
  avatar: 'sokaGuy',
  quality: 'auto',
  tier: '',
  sound: true,
  vol: { voice: 1, sfx: 0.8, music: 0.35, ambience: 0.4 },
  guide: true,
  seen: {},
};
let v = structuredClone(D);
try {
  const s = JSON.parse(localStorage.getItem(KEY)) || {};
  v = { ...v, ...s, vol: { ...v.vol, ...s.vol } };
} catch {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {}
};
export const settings = {
  get: (k) => v[k],
  set(k, x) {
    v[k] = x;
    save();
  },
  volume(k, x) {
    v.vol[k] = x;
    save();
  },
  // Panduan pertama main: sekali per peran
  seen: (k) => !!v.seen[k],
  see(k) {
    v.seen[k] = 1;
    save();
  },
  again() {
    v.seen = {};
    save();
  },
};
