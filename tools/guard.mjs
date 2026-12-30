// Penjaga data internal. Dijalankan setiap build: kalau salah satu pola ini ada di halaman, build berhenti dan tidak ada yang terbit.
export const RULES = [
  ['nama berkas atau istilah internal', /\b(COGS|HPP|SS ?RECIPE|RECAP|BOM|gramasi|supplier|vendor|creamer|fructose|fruktosa)\b/i],
  ['takaran resep', /(?<![\w.#-])\d+([.,]\d+)?\s?(gram|gr|ml|cc|kg|liter)\b/i],
  [
    'target atau omzet asli',
    /realTarget|gameScale|showRealTarget|target asli|omzet asli|(?<![\d.])([5-9]|\d{2,3})(\.000){2}(?![\d.])|(?<![\w.#])([5-9]|[1-9]\d{1,2})000000(?!\w)/i,
  ],
  ['catatan kerja', /Apps ?Script|GAS_(URL|KEY)|script\.google|docs\.google|\bESB\b|SOP Produksi|menunggu (data|render|foto)|masih sementara/i],
  ['alat uji', /__game\b/],
];
// Rekaman, gambar, dan font berbentuk base64 dilewati, karena huruf acaknya bisa kebetulan mirip
const bare = (t) => t.replace(/[A-Za-z0-9+/]{400,}={0,2}/g, '');
export function leaks(text) {
  const t = bare(text),
    out = [];
  for (const [why, re] of RULES) {
    const m = t.match(new RegExp(re.source, re.flags.replace('g', '')));
    if (m) out.push(`${why}: "${t.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\s+/g, ' ')}"`);
  }
  return out;
}
// Angka uang sebesar ini di pengaturan biasanya target atau omzet asli toko
export function checkNumbers(config, path = 'config.json') {
  for (const [k, v] of Object.entries(config || {})) {
    if (typeof v === 'number' && v >= 5e6) throw new Error(`${path} > ${k} = ${v}. Isi dengan angka permainan, bukan angka asli toko.`);
    if (v && typeof v === 'object') checkNumbers(v, `${path} > ${k}`);
  }
}
