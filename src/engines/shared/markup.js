const icons = {
  chip: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/><rect x="9" y="9" width="6" height="6" rx=".8"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  book: '<path d="M12 6c-3-2-7-2-10-1v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
  tick: '<path d="m5 12 4 4L19 6"/>',
  cross: '<path d="m6 6 12 12M6 18 18 6"/>',
  menu: '<path d="M3 6h18M3 12h13M3 18h18"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2.4 8.6M3 4v6h6"/>',
  play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  end: '<path d="m5 5 10 7-10 7Z" fill="currentColor"/><path d="M19 5v14"/>',
  code: '<path d="m7 7-5 5 5 5M17 7l5 5-5 5m-4-13-3 16"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12h.1"/>',
  bolt: '<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
};
const ico = (k, n = 18) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;
const esc = x =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export { icons, ico, esc };
