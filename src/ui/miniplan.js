// Denah mini untuk kartu pilihan mall. Digambar dari data layout yang sama dengan toko 3D-nya, jadi selalu cocok.
const f = (n) => n.toFixed(2);
export function miniplan(map) {
  const { box, shapes } = map.mini,
    [x0, z0, x1, z1] = box,
    pts = (L) => L.map(([x, z]) => `${f(x)},${f(z)}`).join(' ');
  return `<svg class="plan" viewBox="${f(x0)} ${f(z0)} ${f(x1 - x0)} ${f(z1 - z0)}" aria-hidden="true">${shapes
    .map(([kind, L, w]) =>
      w ? `<polyline class="${kind}" points="${pts(L)}" stroke-width="${w}" fill="none"/>` : `<polygon class="${kind}" points="${pts(L)}"/>`,
    )
    .join('')}${map.seats.map((s) => `<circle class="seat" cx="${f(s.x)}" cy="${f(s.z)}" r=".19"/>`).join('')}</svg>`;
}
