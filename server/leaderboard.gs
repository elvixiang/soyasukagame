/**
 * SOYA SUKA GAME: backend leaderboard, versi 2 (dengan pilihan mall MOI dan BXC).
 *
 * Pasang pertama kali: spreadsheet "SOYA SUKA GAME LEADERBOARD" > Extensions > Apps Script, tempel semua isi file ini.
 * 1. Jalankan setup() sekali, izinkan akses, lalu salin kunci dari Execution log.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. URL /exec dan kunci tadi dimasukkan ke Vercel sebagai GAS_URL dan GAS_KEY.
 *
 * Memperbarui dari versi lama: ganti semua isinya dengan file ini, simpan, lalu
 * Deploy > Manage deployments > ikon pensil > Version: New version > Deploy. URL dan kunci tetap sama.
 */
var VERSION = 2;
var TAB = 'SCORES';
var HEAD = ['Waktu', 'Nama', 'Hari', 'Peran', 'Skor', 'Omzet', 'Transaksi', 'Kepuasan', 'Crew', 'Versi', 'ID', 'Mall'];
var MALLS = { moi: 'MOI', bxc: 'BXC' };
var DAYS = { weekday: 'Weekday', weekend: 'Weekend' };
var ROLES = { cashier: 'Kasir', bar: 'Bar / Preparation', sendoff: 'Send Off' };

function setup() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('KEY');
  if (!k) { k = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); p.setProperty('KEY', k); }
  columns_(sheet_());
  Logger.log('GAS_KEY = ' + k);
}

function doGet() { return out_({ ok: true, app: 'soya-suka-game', v: VERSION }); }

function doPost(e) {
  try {
    var b = JSON.parse(e.postData.contents), key = PropertiesService.getScriptProperties().getProperty('KEY');
    if (!key || b.key !== key) return out_({ ok: false, error: 'kunci salah' });
    if (b.action === 'top') return out_({ ok: true, v: VERSION, boards: boards_(rows_()) });
    if (b.action === 'add') return out_(add_(b.entry || {}));
    return out_({ ok: false, error: 'aksi tidak dikenal' });
  } catch (err) { return out_({ ok: false, error: String(err && err.message || err) }); }
}

function add_(x) {
  var name = clean_(x.name, 14), id = clean_(x.id, 40), mall = x.mall || 'moi';
  if (!name || !id || !MALLS[mall] || !DAYS[x.day] || !ROLES[x.role] || !num_(x.score, 0, 1000) || !num_(x.revenue, 0, 100000000)) return { ok: false, error: 'data tidak lengkap' };
  var lock = LockService.getScriptLock(), R; lock.waitLock(15000);
  try {
    R = rows_();
    var dup = R.some(function (r) { return r.id === id; }); // kiriman ulang tidak dicatat dua kali
    if (!dup) {
      var s = sheet_(), C = columns_(s), row = [], v = {
        'Waktu': new Date(), 'Nama': text_(name), 'Mall': MALLS[mall], 'Hari': DAYS[x.day], 'Peran': ROLES[x.role], 'Skor': Math.round(x.score), 'Omzet': Math.round(x.revenue),
        'Transaksi': num_(x.tx, 0, 999) ? Math.round(x.tx) : 0, 'Kepuasan': num_(x.sat, 0, 100) ? Math.round(x.sat) : 0, 'Crew': text_(clean_(x.crew, 20)), 'Versi': text_(clean_(x.version, 12)), 'ID': text_(id)
      };
      for (var i = 0; i < C.n; i++) row.push('');
      HEAD.forEach(function (h) { row[C[h]] = v[h]; });
      s.appendRow(row);
      R.push({ name: name, mall: mall, day: x.day, role: x.role, score: Math.round(x.score), revenue: Math.round(x.revenue), id: id });
    }
  } finally { lock.releaseLock(); }
  var best = best_(R, mall, x.day, x.role), k = 0; while (k < best.length && best[k].name.toLowerCase() !== name.toLowerCase()) k++;
  return { ok: true, v: VERSION, rank: k + 1, best: best[k].score, players: best.length, boards: boards_(R) };
}

// Letak kolom dibaca dari judulnya, jadi kolom boleh digeser atau ditambah. Kolom yang belum ada dibuat di ujung kanan.
function columns_(s) {
  var n = Math.max(1, s.getLastColumn()), h = s.getRange(1, 1, 1, n).getValues()[0].map(function (x) { return String(x).trim(); }), C = {};
  HEAD.forEach(function (t) {
    var i = h.indexOf(t);
    if (i < 0) { i = h.length; h.push(t); s.getRange(1, i + 1).setValue(t); }
    C[t] = i;
  });
  C.n = h.length;
  return C;
}
function rows_() {
  var s = sheet_(), n = s.getLastRow(), C = columns_(s); if (n < 2) return [];
  return s.getRange(2, 1, n - 1, C.n).getValues().filter(function (r) { return r[C.Nama] !== '' && r[C.Skor] !== ''; }).map(function (r) {
    // Baris lama belum punya kolom Mall, semuanya dari MOI
    return { name: String(r[C.Nama]), mall: r[C.Mall] === '' ? 'moi' : find_(MALLS, r[C.Mall]), day: find_(DAYS, r[C.Hari]), role: find_(ROLES, r[C.Peran]), score: Number(r[C.Skor]), revenue: Number(r[C.Omzet]) || 0, id: String(r[C.ID]) };
  });
}
// Satu nama diwakili skor terbaiknya
function best_(R, mall, day, role) {
  var by = {}; R.forEach(function (r) { if (r.mall !== mall || r.day !== day || r.role !== role) return; var k = r.name.toLowerCase(), o = by[k]; if (!o || r.score > o.score || (r.score === o.score && r.revenue > o.revenue)) by[k] = r; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.score - a.score || b.revenue - a.revenue; });
}
function boards_(R) {
  var B = {};
  Object.keys(MALLS).forEach(function (m) { B[m] = {};
    Object.keys(DAYS).forEach(function (d) { B[m][d] = {};
      Object.keys(ROLES).forEach(function (r) { B[m][d][r] = best_(R, m, d, r).slice(0, 10).map(function (x) { return { name: x.name, score: x.score }; }); });
    });
  });
  return B;
}
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (s.getLastRow() === 0) { s.appendRow(HEAD); s.setFrozenRows(1); } return s;
}
function find_(o, v) { return Object.keys(o).filter(function (k) { return o[k] === v; })[0] || ''; }
function num_(v, a, b) { return typeof v === 'number' && isFinite(v) && v >= a && v <= b; }
function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
function text_(v) { return /^[=+\-@'\d]/.test(v) ? "'" + v : v; } // supaya nama tidak dibaca sebagai rumus, angka, atau tanggal
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
