// Leaderboard: 2 mall x 2 hari x 3 peran, 10 nama terbaik, satu nama satu skor terbaik.
// Saat dibuka lewat Vercel datanya dari spreadsheet. Saat dibuka sebagai file, datanya di browser ini saja.
// v2: mulai versi 0.7 penilaiannya lebih ketat, jadi skor lama di perangkat tidak dicampur dengan yang baru
const KEY = 'soyasuka.board.v2',
  NAME = 'soyasuka.name',
  PEND = 'soyasuka.pending.v1',
  API = '/api/leaderboard';
const online = location.protocol.startsWith('http');
export const ROLES = { cashier: 'Kasir', bar: 'Bar / Preparation', sendoff: 'Send Off' };
const get = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch {
      return d;
    }
  },
  save = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
let mem = get(KEY, {}),
  remote = null,
  old = false;
const call = async (o) => {
  const r = await fetch(API, { ...o, signal: AbortSignal.timeout(25000) }),
    j = await r.json();
  if (!j.ok) {
    const e = new Error(j.error);
    e.status = r.status;
    throw e;
  }
  remote = j.boards;
  old = !!j.old;
  return j;
};
const post = (e) => call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e) });
const drop = (id) =>
  save(
    PEND,
    get(PEND, []).filter((x) => x.id !== id),
  );
export const board = {
  online,
  get shared() {
    return !!remote;
  },
  // Apps Script di spreadsheet masih versi sebelum ada mall
  get old() {
    return old;
  },
  list(mall, day, role) {
    // Selama spreadsheet belum mengenal mall, papan BXC memakai skor di perangkat ini
    const from = remote && !(old && mall !== 'moi') ? remote : mem;
    return (from[mall]?.[day]?.[role] || []).slice(0, 10);
  },
  // Skor terbaik satu nama di perangkat ini, untuk layar awal
  best(mall, day, role, name) {
    const n = name.trim().toLowerCase();
    return (n && (mem[mall]?.[day]?.[role] || []).find((x) => x.name.toLowerCase() === n)?.score) || 0;
  },
  // Catatan di perangkat ini, selalu disimpan sebagai cadangan
  add(mall, day, role, e) {
    const L = (((mem[mall] ||= {})[day] ||= {})[role] ||= []),
      same = (x) => x.name.toLowerCase() === e.name.toLowerCase(),
      had = L.find(same),
      best = !had || e.score > had.score || (e.score === had.score && e.revenue > had.revenue);
    const N = (best ? [...L.filter((x) => !same(x)), e] : L).sort((a, b) => b.score - a.score || b.revenue - a.revenue).slice(0, 10);
    mem[mall][day][role] = N;
    save(KEY, mem);
    return { best, rank: best ? N.indexOf(e) + 1 : 0, old: had?.score };
  },
  async refresh() {
    if (!online) return false;
    await this.flush();
    await call({});
    return true;
  },
  // Kirim ke spreadsheet. Kalau gagal, disimpan dulu lalu dicoba lagi saat game dibuka berikutnya
  async send(e) {
    if (!online) return null;
    save(PEND, [...get(PEND, []), e].slice(-20));
    const j = await post(e);
    drop(e.id);
    return j;
  },
  async flush() {
    for (const e of get(PEND, [])) {
      try {
        await post(e);
      } catch (x) {
        if (x.status === 409) continue; // skor BXC menunggu Apps Script versi baru
        if (x.status !== 400) return;
      }
      drop(e.id);
    }
  },
  get name() {
    try {
      return localStorage.getItem(NAME) || '';
    } catch {
      return '';
    }
  },
  set name(v) {
    try {
      localStorage.setItem(NAME, v);
    } catch {}
  },
};
