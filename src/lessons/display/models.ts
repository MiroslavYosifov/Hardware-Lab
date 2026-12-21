import type { ExperimentModels } from '../types';
// Inputs A and B, displayed equation and numerical model for each laboratory exercise.
export default {
  'lcd-oled': { a: [100, 300, 600], b: [0.01, 0.1, 0.5], formula: 'A / B', calculate: (a, b) => a / b },
  tft: {
    a: [1080, 1440, 2160],
    b: [60, 120, 240],
    formula: '10⁶ / (AB)',
    calculate: (a, b) => 1e6 / (a * b),
  },
  subpixels: {
    a: [1920, 2560, 3840],
    b: [1080, 1440, 2160],
    formula: '3AB',
    calculate: (a, b) => 3 * a * b,
  },
  'color-depth': { a: [6, 8, 10], b: [1, 2, 3], formula: '2^(AB)', calculate: (a, b) => 2 ** (a * b) },
  gamma: {
    a: [0.25, 0.5, 0.75],
    b: [1, 2, 2.2],
    formula: '100 × A^B',
    calculate: (a, b) => 100 * a ** b,
  },
  srgb: {
    a: [0.01, 0.04, 0.5],
    b: [0.25, 0.5, 1],
    formula: 'B × decode_sRGB(A)',
    calculate: (a, b) => b * (a <= 0.04045 ? a / 12.92 : ((a + 0.055) / 1.055) ** 2.4),
  },
  'color-matrix': {
    a: [0, 0.5, 1],
    b: [0, 0.5, 1],
    formula: '0.2126A + 0.7152B',
    calculate: (a, b) => 0.2126 * a + 0.7152 * b,
  },
  hdr: {
    a: [400, 1000, 2000],
    b: [100, 200, 400],
    formula: 'log₂(A / B)',
    calculate: (a, b) => Math.log2(a / b),
  },
  framebuffers: {
    a: [1920, 2560, 3840],
    b: [1, 2, 3],
    formula: 'A² × 9/16 × 4B / 2²⁰',
    calculate: (a, b) => (((a * a * 9) / 16) * 4 * b) / 1048576,
  },
  'link-budget': {
    a: [60, 120, 144],
    b: [24, 30, 36],
    formula: '3840 × 2160 × AB / 10⁹',
    calculate: (a, b) => (3840 * 2160 * a * b) / 1e9,
  },
  chroma: {
    a: [8, 10, 12],
    b: [1, 2, 4],
    formula: 'A × (1 + 2 / B)',
    calculate: (a, b) => a * (1 + 2 / b),
  },
  dsc: { a: [24, 30, 36], b: [8, 10, 12], formula: 'A / B', calculate: (a, b) => a / b },
  'presentation-project': {
    a: [10, 16.5, 17],
    b: [60, 120, 144],
    formula: '⌈AB / 1000⌉ × 1000 / B + 500 / B + 4',
    calculate: (a, b) => (Math.ceil((a * b) / 1000) * 1000) / b + 500 / b + 4,
  },
} satisfies ExperimentModels;
