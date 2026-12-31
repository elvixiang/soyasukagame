// Menghasilkan dua bentuk dari sumber yang sama:
// dist/soya-suka-game.html = satu file yang bisa dibuka tanpa internet, public/ = versi web untuk Vercel (berkas terpisah, bisa disimpan browser).
import { build, transform } from 'esbuild';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { leaks, checkNumbers } from './tools/guard.mjs';

const f = (p) => fs.readFileSync(p, 'utf8'),
  raw = (p) => fs.readFileSync(p),
  hash = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10),
  size = (n) => (n / 1e6).toFixed(2) + ' MB',
  safe = (o) => JSON.stringify(o, null, 1).replaceAll('<', '\\u003c');
const js = (
  await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2022',
    loader: { '.png': 'dataurl', '.jpg': 'dataurl' },
    write: false,
    legalComments: 'none',
  })
).outputFiles[0].text
  .replaceAll('</script', '<\\/script')
  .replaceAll('fructose', 'sweet')
  .replaceAll('Fructose', 'Sweet'); // nama bahan di bxc-map.js tidak ikut ke halaman
const font = raw('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'),
  face = (src) => `@font-face{font-family:Figtree;font-weight:300 900;font-display:block;src:url(${src}) format('woff2')}\n`,
  css = (await transform(f('src/ui/play.css') + f('src/ui/screens.css'), { loader: 'css', minify: true, legalComments: 'none' })).code;

// Catatan (kunci berawalan _) dan nama bahan di dapur tidak ikut ke halaman
const clean = (p, drop = []) => JSON.parse(f(p), (k, v) => (k[0] === '_' || drop.includes(k) ? undefined : v)),
  menu = clean('src/data/menu.json', ['name']),
  config = clean('src/data/config.json');
checkNumbers(config);

const voices = fs
    .readdirSync('src/voice')
    .filter((n) => n.endsWith('.bin'))
    .sort(),
  page = (head, body) =>
    f('src/index.html')
      .replace('/*MENU*/', () => safe(menu))
      .replace('/*CONFIG*/', () => safe(config))
      .replace('<!--HEAD-->', () => head)
      .replace('<!--BODY-->', () => body);

// ---------- satu file ----------
const icon = `<link rel="icon" href="data:image/png;base64,${raw('src/assets/icon-64.png').toString('base64')}">`,
  one = page(
    `${icon}\n<style>${face(`data:font/woff2;base64,${font.toString('base64')}`)}${css}</style>`,
    voices.map((n) => `<script type="text/plain" id="v-${n.slice(0, -4)}">${raw('src/voice/' + n).toString('base64')}</script>`).join('\n') +
      `\n<script>${js}</script>`,
  );
const found = leaks(one);
if (found.length) {
  console.error('Build dihentikan. Data internal ini akan ikut ke halaman game:\n- ' + found.join('\n- '));
  process.exit(1);
}
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/soya-suka-game.html', one);

// ---------- versi web ----------
fs.rmSync('public', { recursive: true, force: true });
fs.mkdirSync('public/voice', { recursive: true });
const put = (n, b) => (fs.writeFileSync('public/' + n, b), '/' + n),
  fontUrl = put(`figtree.${hash(font)}.woff2`, font),
  cssText = face(fontUrl) + css,
  cssUrl = put(`app.${hash(cssText)}.css`, cssText),
  jsUrl = put(`app.${hash(js)}.js`, js);
for (const n of ['icon-192', 'icon-512', 'icon-maskable', 'icon-64']) put(n + '.png', raw(`src/assets/${n}.png`));
put(
  'manifest.webmanifest',
  JSON.stringify({
    name: 'SOYA SUKA Store Simulator',
    short_name: 'SOYA SUKA',
    start_url: '/',
    display: 'fullscreen',
    display_override: ['fullscreen', 'standalone'],
    orientation: 'landscape',
    background_color: '#f4eee3',
    theme_color: '#f4eee3',
    lang: 'id',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }),
);
const marks = Object.fromEntries(voices.map((n) => [n.slice(0, -4), hash(raw('src/voice/' + n))]));
for (const n of voices) fs.copyFileSync('src/voice/' + n, 'public/voice/' + n);
const web = page(
  `<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon-64.png">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="preload" href="${fontUrl}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${cssUrl}">`,
  `<script type="application/json" id="voice-files">${safe(marks)}</script>\n<script src="${jsUrl}" defer></script>`,
);
put('index.html', web);
put(
  'sw.js',
  f('src/web/sw.js')
    .replace('__VER__', hash(web + js + cssText))
    .replace('__FILES__', JSON.stringify(['/', jsUrl, cssUrl, fontUrl, '/manifest.webmanifest', '/icon-192.png', '/icon-64.png'])),
);
console.log(
  'dist/soya-suka-game.html',
  size(one.length),
  '| web',
  size(web.length + js.length + cssText.length + font.length),
  '| suara',
  voices.length,
  'file',
);
