/**
 * SOYA SUKA GAME: backend leaderboard.
 * Tempel di spreadsheet "SOYA SUKA GAME LEADERBOARD" > Extensions > Apps Script.
 * 1. Jalankan setup() sekali, izinkan akses, lalu salin kunci dari Execution log.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. URL /exec dan kunci tadi dimasukkan ke Vercel sebagai GAS_URL dan GAS_KEY.
 */
var TAB = 'SCORES';
var HEAD = ['Waktu', 'Nama', 'Hari', 'Peran', 'Skor', 'Omzet', 'Transaksi', 'Kepuasan', 'Crew', 'Versi', 'ID'];
var DAYS = { weekday: 'Weekday', weekend: 'Weekend' };
var ROLES = { cashier: 'Kasir', bar: 'Bar / Preparation', sendoff: 'Send Off' };

function setup() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('KEY');
  if (!k) { k = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); p.setProperty('KEY', k); }
  sheet_(); Logger.log('GAS_KEY = ' + k);
}

function doGet() { return out_({ ok: true, app: 'soya-suka-game' }); }

function doPost(e) {
  try {
    var b = JSON.parse(e.postData.contents), key = PropertiesService.getScriptProperties().getProperty('KEY');
    if (!key || b.key !== key) return out_({ ok: false, error: 'kunci salah' });
    if (b.action === 'top') return out_({ ok: true, boards: boards_(rows_()) });
    if (b.action === 'add') return out_(add_(b.entry || {}));
    return out_({ ok: false, error: 'aksi tidak dikenal' });
  } catch (err) { return out_({ ok: false, error: String(err && err.message || err) }); }
}

function add_(x) {
  var name = clean_(x.name, 14), id = clean_(x.id, 40);
  if (!name || !id || !DAYS[x.day] || !ROLES[x.role] || !num_(x.score, 0, 1000) || !num_(x.revenue, 0, 100000000)) return { ok: false, error: 'data tidak lengkap' };
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    var R = rows_(), dup = R.some(function (r) { return r.id === id; }); // kiriman ulang tidak dicatat dua kali
    if (!dup) {
      sheet_().appendRow([new Date(), text_(name), DAYS[x.day], ROLES[x.role], Math.round(x.score), Math.round(x.revenue), num_(x.tx, 0, 999) ? Math.round(x.tx) : 0, num_(x.sat, 0, 100) ? Math.round(x.sat) : 0, text_(clean_(x.crew, 20)), text_(clean_(x.version, 12)), id]);
      R.push({ name: name, day: x.day, role: x.role, score: Math.round(x.score), revenue: Math.round(x.revenue), id: id });
    }
  } finally { lock.releaseLock(); }
  var best = best_(R, x.day, x.role), i = 0; while (i < best.length && best[i].name.toLowerCase() !== name.toLowerCase()) i++;
  return { ok: true, rank: i + 1, best: best[i].score, players: best.length, boards: boards_(R) };
}

function rows_() {
  var s = sheet_(), n = s.getLastRow(); if (n < 2) return [];
  return s.getRange(2, 1, n - 1, HEAD.length).getValues().filter(function (r) { return r[1] !== '' && r[4] !== ''; }).map(function (r) { return { name: String(r[1]), day: find_(DAYS, r[2]), role: find_(ROLES, r[3]), score: Number(r[4]), revenue: Number(r[5]) || 0, id: String(r[10]) }; });
}
// Satu nama diwakili skor terbaiknya
function best_(R, day, role) {
  var by = {}; R.forEach(function (r) { if (r.day !== day || r.role !== role) return; var k = r.name.toLowerCase(), o = by[k]; if (!o || r.score > o.score || (r.score === o.score && r.revenue > o.revenue)) by[k] = r; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.score - a.score || b.revenue - a.revenue; });
}
function boards_(R) { var B = {}; Object.keys(DAYS).forEach(function (d) { B[d] = {}; Object.keys(ROLES).forEach(function (r) { B[d][r] = best_(R, d, r).slice(0, 10).map(function (x) { return { name: x.name, score: x.score }; }); }); }); return B; }
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (s.getLastRow() === 0) { s.appendRow(HEAD); s.setFrozenRows(1); } return s;
}
function find_(o, v) { return Object.keys(o).filter(function (k) { return o[k] === v; })[0] || ''; }
function num_(v, a, b) { return typeof v === 'number' && isFinite(v) && v >= a && v <= b; }
function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
function text_(v) { return /^[=+\-@'\d]/.test(v) ? "'" + v : v; } // supaya nama tidak dibaca sebagai rumus, angka, atau tanggal
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
