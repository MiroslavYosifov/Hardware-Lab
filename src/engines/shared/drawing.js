import { arr } from './format.js';
const svg = (w, h, desc, body, cls = '') =>
  `<svg class="${cls}" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const band = (parts, total, desc) =>
  `<div class="band" role="img" aria-label="${desc}">${parts.map(([v, cls]) => `<i class="${cls}" style="width:${(100 * v) / Math.max(0.00001, total)}%"></i>`).join('')}</div>`;
const legend = (...items) =>
  `<div class="legend">${items.map(([t, c]) => `<span><i class="${c}"></i>${t}</span>`).join('')}</div>`;
const M = '#71edbc',
  G = '#ffcb78',
  B = '#8bc8fc',
  W = '#edf7f6',
  D = '#adc5c7',
  F = '#24424b',
  N = '#0b1c22';
const rect = (x, y, w, h, fill = F, stroke = 'none', r = 6, sw = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot = (x, y, r = 3, fill = M) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (path, c = '#557982', sw = 2, pulse = false) =>
  `<path d="${path}" stroke="${c}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${pulse ? `<path class="pulse" d="${path}" stroke="#fff9cd" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 29" fill="none"/>` : ''}`;
const txt = (x, y, t, c = W, f = 17, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-family="ui-monospace,Consolas,monospace" font-size="${f}" font-weight="550">${t}</text>`;
const defs = `<defs><linearGradient id="steel" x2="1" y2="1"><stop stop-color="#f6f7e9"/><stop offset=".46" stop-color="#97b1b8"/><stop offset=".56" stop-color="#d2dfd7"/><stop offset="1" stop-color="#70868f"/></linearGradient><linearGradient id="pcb" x2="0.8" y2="1"><stop stop-color="#287061"/><stop offset="1" stop-color="#133936"/></linearGradient><linearGradient id="chip" x2=".6" y2="1"><stop stop-color="#324b58"/><stop offset="1" stop-color="#0b151d"/></linearGradient><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5086ba"/><stop offset=".64" stop-color="#f8c892"/></linearGradient><linearGradient id="gold" x2="0.7" y2="1"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#b68b49"/></linearGradient></defs>`;
const pins = (x, y, n, pitch, width, h, fill = 'url(#gold)') =>
  arr(n, k => rect(x + k * pitch, y, width, h, fill, 'none', 1));
const screw = (x, y) =>
  dot(x, y, 7, '#8eacaa') +
  dot(x, y, 5, '#132c30') +
  line(`M${x - 3} ${y}h6M${x} ${y - 3}v6`, '#9baca5', 1.5);
const pad = (on, x, y, w, h) => (on ? rect(x, y, w, h, '#77f1bd13', M, 8, 2.6) : '');
export { svg, band, legend, M, G, B, W, D, F, N, rect, dot, line, txt, defs, pins, screw, pad };
