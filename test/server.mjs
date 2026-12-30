// Meniru Vercel + Apps Script di komputer sendiri: node test/server.mjs, lalu buka http://localhost:4173
import http from 'node:http';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
export const table = { SCORES: [] };
const props = {};
let log = [];
// Sheet tiruan. Sama seperti aslinya, tanda petik di depan membuat isinya disimpan sebagai teks.
const cell = (v) => (typeof v === 'string' && v[0] === "'" ? v.slice(1) : v);
const sheet = (n) => ({
  getLastRow: () => table[n].length,
  getLastColumn: () => Math.max(0, ...table[n].map((r) => r.length)),
  appendRow: (r) => table[n].push(r.map(cell)),
  setFrozenRows() {},
  getRange: (r, c, h = 1, w = 1) => ({
    getValues: () => Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => table[n][r - 1 + j]?.[c - 1 + i] ?? '')),
    setValue: (v) => ((table[n][r - 1] ||= [])[c - 1] = cell(v)),
  }),
});
const ctx = {
  SpreadsheetApp: {
    getActiveSpreadsheet: () => ({ getSheetByName: (n) => (table[n] ? sheet(n) : null), insertSheet: (n) => ((table[n] = []), sheet(n)) }),
  },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => (props[k] = v) }) },
  Utilities: { getUuid: () => crypto.randomUUID() },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Logger: { log: (t) => log.push(t) },
  ContentService: {
    MimeType: { JSON: 1 },
    createTextOutput: (t) => ({
      t,
      setMimeType() {
        return this;
      },
    }),
  },
  JSON,
  Date,
  Math,
  String,
  Number,
  Object,
  isFinite,
};
vm.createContext(ctx);
// load(teks) mengganti isi Apps Script, untuk menguji peralihan dari versi lama
export const load = (code) => vm.runInContext(code, ctx);
load(fs.readFileSync(new URL('../server/leaderboard.gs', import.meta.url), 'utf8'));
ctx.setup();
ctx.setup();
export const key = log[0].split(' = ')[1];
if (log[0] !== log[1]) throw Error('kunci berubah saat setup diulang');
const body = (q) =>
  new Promise((ok) => {
    let b = '';
    q.on('data', (d) => (b += d)).on('end', () => ok(b));
  });
const gas = http
  .createServer(async (q, r) => {
    const b = await body(q);
    if (gas.down) {
      r.statusCode = 500;
      return r.end('<html>error');
    }
    r.end((q.method === 'POST' ? ctx.doPost({ postData: { contents: b } }) : ctx.doGet()).t);
  })
  .listen(4174);
export { gas };
process.env.GAS_URL = 'http://localhost:4174/exec';
process.env.GAS_KEY = key;
const { default: handler } = await import('../api/leaderboard.js');
const rules = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url))).headers.map((h) => ({
  ...h,
  re: new RegExp('^' + h.source + '$'),
}));
export const web = http
  .createServer(async (q, r) => {
    if (!q.url.startsWith('/api/leaderboard')) {
      const root = new URL('../public/', import.meta.url),
        path = new URL(q.url, 'http://x').pathname,
        f = new URL('.' + (path === '/' ? '/index.html' : path), root),
        type = {
          html: 'text/html',
          js: 'text/javascript',
          css: 'text/css',
          png: 'image/png',
          json: 'application/json',
          webmanifest: 'application/manifest+json',
          woff2: 'font/woff2',
        };
      for (const h of rules) if (h.re.test(path)) for (const x of h.headers) r.setHeader(x.key, x.value);
      if (path.startsWith('/__') || !f.href.startsWith(root.href) || !fs.existsSync(f)) {
        r.statusCode = path.startsWith('/__') ? 200 : 404;
        return r.end('');
      }
      r.setHeader('content-type', type[path === '/' ? 'html' : path.split('.').pop()] || 'application/octet-stream');
      return r.end(fs.readFileSync(f));
    }
    const b = await body(q);
    try {
      q.body = b ? JSON.parse(b) : undefined;
    } catch {}
    r.status = (c) => ((r.statusCode = c), r);
    r.json = (o) => {
      r.setHeader('content-type', 'application/json');
      r.end(JSON.stringify(o));
    };
    handler(q, r);
  })
  .listen(4173);
web.on('request', (q) => {
  if (q.url === '/__down') gas.down = true;
  if (q.url === '/__up') gas.down = false;
});
