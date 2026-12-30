// Ikon garis sederhana, satu gaya, mengikuti warna teksnya
const P = {
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  view: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 4.5v4.2h4.2"/>',
  sound: '<path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z"/><path d="M15.5 9a4.4 4.4 0 0 1 0 6M18 6.6a8 8 0 0 1 0 10.8"/>',
  mute: '<path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z"/><path d="M16 9.6l4.8 4.8M20.8 9.6L16 14.4"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.1"/><circle cx="9" cy="17" r="2.1"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  heart: '<path d="M12 20C4.8 14.8 3.6 11.4 3.6 8.8A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.4 2.5c0 2.6-1.2 6-8.4 11.2z" fill="currentColor"/>',
  star: '<path d="M12 3.4l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.7l6-.8z" fill="currentColor"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
export const icon = (n) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
