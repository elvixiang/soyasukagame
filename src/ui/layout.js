// Ukuran dan arah layar. Semua bagian game menanyakan ukurannya ke sini, bukan langsung ke window.
// Di HP game ini selalu landscape: layarnya dibuat penuh lalu dikunci miring. Browser yang tidak bisa mengunci arah layar
// (iPhone) dibuat miring lewat CSS: seluruh isi halaman diputar 90 derajat, dan aturan @media dihitung dengan ukuran setelah diputar.
const root = document.documentElement,
  body = document.body,
  phone = (navigator.maxTouchPoints > 0 || matchMedia('(any-pointer: coarse)').matches) && Math.min(screen.width, screen.height) <= 540,
  watch = new Set(),
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
let want = false, // pemain sudah menekan tombol layar penuh, atau sudah mulai main
  rot = false,
  rules = null;

export const isPhone = () => phone;
export const canFull = !!document.fullscreenEnabled;
export const isFull = () => !!document.fullscreenElement;
export const safe = { l: 0, r: 0 }; // bagian kiri dan kanan yang tertutup kamera depan
export const size = () => (rot ? { w: innerHeight, h: innerWidth } : { w: innerWidth, h: innerHeight });
// Posisi jari di dalam game, juga saat isinya sedang diputar
export const point = (e) => (rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
// Slider bawaan browser tidak mengikuti jari saat halamannya diputar, jadi nilainya dihitung sendiri dari letak jari
export function slider(el) {
  const move = (e) => {
    if (!rot) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    el.value = +el.min + Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * (el.max - el.min);
    el.dispatchEvent(new Event('input'));
  };
  el.addEventListener('pointerdown', (e) => {
    if (rot) el.setPointerCapture(e.pointerId);
    move(e);
  });
  el.addEventListener('pointermove', (e) => el.hasPointerCapture(e.pointerId) && move(e));
}
// Layar bertumpuk: toko di atas, panel di bawah. Dipakai tablet tegak. Samakan dengan @media di play.css dan screens.css.
export const stacked = ({ w, h } = size()) => w <= 820 && !(h <= 520 && w >= 480);
export const onLayout = (f) => watch.add(f);

const held = () => (screen.orientation?.type ? screen.orientation.type.startsWith('portrait') : innerHeight > innerWidth);
const fits = (q, w, h) =>
  q.split(',').some((part) =>
    [...part.matchAll(/\(([\w-]+):\s*([\w.]+)\)/g)].every(([, k, v]) => {
      if (k === 'orientation') return v === (w > h ? 'landscape' : 'portrait');
      const n = k.endsWith('width') ? w : h;
      return k.startsWith('min') ? n >= parseFloat(v) : n <= parseFloat(v);
    }),
  );
const media = (w, h) => {
  rules ||= [...document.styleSheets]
    .flatMap((s) => [...s.cssRules])
    .filter((r) => r.media && /width|height|orientation/.test(r.media.mediaText))
    .map((r) => [r.media, r.media.mediaText]);
  for (const [m, q] of rules) {
    const v = rot ? (fits(q, w, h) ? 'all' : 'not all') : q;
    if (m.mediaText !== v) m.mediaText = v;
  }
};
export function relayout() {
  const was = rot;
  rot = phone && want && innerHeight > innerWidth;
  const { w, h } = size(),
    C = body.classList;
  C.toggle('rot', rot);
  C.toggle('tall', phone && !want && held());
  C.toggle('phone', phone);
  C.toggle('nofull', !canFull || isFull());
  body.style.width = rot ? w + 'px' : '';
  body.style.height = rot ? h + 'px' : '';
  root.style.setProperty('--vw', w / 100 + 'px');
  root.style.setProperty('--vh', h / 100 + 'px');
  if (rot || was) media(w, h);
  const cs = getComputedStyle(body);
  safe.l = parseFloat(cs.getPropertyValue('--sl')) || 0;
  safe.r = parseFloat(cs.getPropertyValue('--sr')) || 0;
  for (const f of watch) f(w, h);
}
// Dipanggil dari tombol: layar penuh, dan di HP sekalian landscape
export async function goWide() {
  if (canFull && !isFull())
    try {
      await root.requestFullscreen({ navigationUI: 'hide' });
    } catch {}
  if (phone && !want) {
    try {
      await screen.orientation.lock('landscape');
      for (let i = 0; i < 20 && innerHeight > innerWidth; i++) await wait(50);
    } catch {}
    want = true;
  } else if (phone) await screen.orientation?.lock?.('landscape').catch(() => {});
  relayout();
}
export const leaveFull = () => isFull() && document.exitFullscreen().catch(() => {});

let late;
const again = () => {
  relayout();
  // Sebagian browser HP baru melaporkan ukuran yang benar sesaat setelah layarnya diputar
  clearTimeout(late);
  late = setTimeout(relayout, 350);
};
addEventListener('resize', again);
screen.orientation?.addEventListener?.('change', again);
document.addEventListener('fullscreenchange', again);
relayout();
