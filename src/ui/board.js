// Leaderboard: 2 hari x 3 peran, 10 nama terbaik, satu nama satu skor terbaik.
// Saat dibuka lewat Vercel datanya dari spreadsheet. Saat dibuka sebagai file, datanya di browser ini saja.
const KEY = 'soyasuka.board.v1', NAME = 'soyasuka.name', PEND = 'soyasuka.pending.v1', API = '/api/leaderboard'; let mem = {}, remote = null; const online = location.protocol.startsWith('http');
export const ROLES = { cashier: 'Kasir', bar: 'Bar / Preparation', sendoff: 'Send Off' };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const call = async (o) => { const r = await fetch(API, { ...o, signal: AbortSignal.timeout(25000) }), j = await r.json(); if (!j.ok) { const e = new Error(j.error); e.status = r.status; throw e; } remote = j.boards; return j; };
const post = (e) => call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e) });
export const board = {
  online, get shared() { return !!remote; },
  list(day, role) { return ((remote || get(KEY, mem))[day]?.[role] || []).slice(0, 10); },
  // Catatan di perangkat ini, selalu disimpan sebagai cadangan
  add(day, role, e) {
    const B = get(KEY, mem), L = ((B[day] ||= {})[role] ||= []), same = (x) => x.name.toLowerCase() === e.name.toLowerCase(), old = L.find(same); const best = !old || e.score > old.score || (e.score === old.score && e.revenue > old.revenue);
    const N = (best ? [...L.filter((x) => !same(x)), e] : L).sort((a, b) => b.score - a.score || b.revenue - a.revenue).slice(0, 10); B[day][role] = N; mem = B; put(KEY, B); return { best, rank: best ? N.indexOf(e) + 1 : 0, old: old?.score };
  },
  async refresh() { if (!online) return false; await this.flush(); await call({}); return true; },
  // Kirim ke spreadsheet. Kalau gagal, disimpan dulu lalu dicoba lagi saat game dibuka berikutnya
  async send(e) { if (!online) return null; const P = get(PEND, []); P.push(e); put(PEND, P.slice(-20)); const j = await post(e); put(PEND, get(PEND, []).filter((x) => x.id !== e.id)); return j; },
  async flush() { for (const e of get(PEND, [])) { try { await post(e); } catch (x) { if (x.status !== 400) return; } put(PEND, get(PEND, []).filter((q) => q.id !== e.id)); } },
  get name() { try { return localStorage.getItem(NAME) || ''; } catch { return ''; } }, set name(v) { try { localStorage.setItem(NAME, v); } catch {} },
};
