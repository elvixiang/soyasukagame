// Penghubung game ke Apps Script. Alamat dan kunci spreadsheet disimpan di Vercel, tidak pernah dikirim ke browser.
const DAYS = ['weekday', 'weekend'], ROLES = ['cashier', 'bar', 'sendoff'];
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);

async function ask(body) {
  const r = await fetch(process.env.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, key: process.env.GAS_KEY }), redirect: 'follow', signal: AbortSignal.timeout(20000) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { throw new Error('Apps Script tidak membalas JSON. Cek deployment: Execute as Me, Who has access Anyone.'); }
  if (!j.ok) throw new Error(j.error || 'Apps Script menolak'); return j;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.GAS_URL || !process.env.GAS_KEY) return res.status(503).json({ ok: false, error: 'GAS_URL atau GAS_KEY belum diisi di Vercel' });
  try {
    if (req.method === 'GET') { const j = await ask({ action: 'top' }); res.setHeader('Cache-Control', 'public, s-maxage=8, stale-while-revalidate=30'); return res.status(200).json({ ok: true, boards: j.boards }); }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'metode tidak didukung' });
    const from = req.headers.origin; if (from && new URL(from).host !== req.headers.host) return res.status(403).json({ ok: false, error: 'asal tidak dikenal' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const entry = { id: str(b.id, 40), name: str(b.name, 14), day: b.day, role: b.role, score: b.score, revenue: b.revenue, tx: b.tx, sat: b.sat, crew: str(b.crew, 20), version: str(b.version, 12) };
    if (!entry.id || !entry.name || !DAYS.includes(entry.day) || !ROLES.includes(entry.role) || !num(entry.score, 0, 1000) || !num(entry.revenue, 0, 1e8)) return res.status(400).json({ ok: false, error: 'data tidak lengkap' });
    const j = await ask({ action: 'add', entry }); return res.status(200).json({ ok: true, rank: j.rank, best: j.best, players: j.players, boards: j.boards });
  } catch (e) { console.error('leaderboard', e.message); return res.status(502).json({ ok: false, error: 'Leaderboard belum tersambung' }); }
}
