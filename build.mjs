// Menghasilkan satu file HTML yang bisa dibuka langsung tanpa internet atau server.
import { build } from 'esbuild'; import fs from 'node:fs';
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', loader: { '.png': 'dataurl' }, write: false, legalComments: 'none' })).outputFiles[0].text.replaceAll('</script', '<\\/script');
const font = fs.readFileSync('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2').toString('base64'), f = (p) => fs.readFileSync(p, 'utf8');
const css = `@font-face{font-family:Figtree;font-weight:300 900;font-display:block;src:url(data:font/woff2;base64,${font}) format('woff2')}\n` + f('src/ui/style.css');
// Catatan internal (kunci berawalan _ , source, note) tidak ikut ke halaman publik
const data = (p) => JSON.stringify(JSON.parse(f(p), (k, v) => (k[0] === '_' || k === 'source' || k === 'note' ? undefined : v)), null, 1).replaceAll('<', '\\u003c');
const html = f('src/index.html').replace('/*CSS*/', () => css).replace('/*MENU*/', () => data('src/data/menu.json')).replace('/*CONFIG*/', () => data('src/data/config.json')).replace('/*JS*/', () => js);
fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/soya-suka-game.html', html); fs.mkdirSync('public', { recursive: true }); fs.writeFileSync('public/index.html', html); // dipakai Vercel
console.log('dist/soya-suka-game.html', (html.length / 1e6).toFixed(2) + ' MB');
