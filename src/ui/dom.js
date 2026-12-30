// Pembantu kecil untuk membuat elemen, memasang teks hanya saat berubah, dan jendela di atas permainan.
import { trDom } from './i18n.js';
export const h = (s) => {
  const t = document.createElement('template');
  t.innerHTML = s.trim();
  return trDom(t.content.firstElementChild);
};
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const no3 = (n) => String(n).padStart(3, '0');
export const pct = (v) => Math.round(v * 100) + '%';
// Layar digambar 60 kali per detik, jadi DOM hanya disentuh kalau nilainya benar-benar berubah
export const put = (e, v) => {
  if (e && e._v !== v) {
    e._v = v;
    e.tt = v;
  }
};
export const wide = (e, k) => {
  const v = Math.round(Math.max(0, Math.min(1, k)) * 1000) / 10 + '%';
  if (e && e._w !== v) {
    e._w = v;
    e.style.width = v;
  }
};
// Jendela tengah. Escape menutup, fokus dikembalikan ke tombol yang membukanya.
export function sheet(root, id, html, { close } = {}) {
  root.querySelector('#' + id)?.shut?.();
  const from = document.activeElement,
    e = h(`<section id="${id}" class="cover dim" role="dialog" aria-modal="true"><div class="box" tabindex="-1">${html}</div></section>`),
    key = (q) => {
      if (q.key === 'Escape' && [...document.querySelectorAll('.cover.dim')].at(-1) === e) {
        q.stopPropagation();
        (close || e.shut)();
      }
      if (q.key === 'Tab') {
        const L = [...e.querySelectorAll('button:not(:disabled),input,a[href]')].filter((x) => x.offsetParent),
          a = L[0],
          z = L.at(-1);
        if (!L.length) return;
        if (q.shiftKey && document.activeElement === a) (q.preventDefault(), z.focus());
        else if (!q.shiftKey && document.activeElement === z) (q.preventDefault(), a.focus());
      }
    };
  e.shut = () => {
    removeEventListener('keydown', key, true);
    e.remove();
    from?.focus?.({ preventScroll: true });
  };
  addEventListener('keydown', key, true);
  root.append(e);
  (e.querySelector('[data-focus]') || e.firstElementChild).focus({ preventScroll: true });
  return e;
}
