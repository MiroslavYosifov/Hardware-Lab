import type { ExperimentModels } from '../types';
// Inputs A and B, displayed equation and numerical model for each laboratory exercise.
export default {
  multiprocessor: { a: [2, 8, 16], b: [32, 64, 128], formula: 'A × B', calculate: (a, b) => a * b },
  warps: {
    a: [33, 96, 257],
    b: [16, 32, 64],
    formula: '⌈A / B⌉',
    calculate: (a, b) => Math.ceil(a / b),
  },
  occupancy: {
    a: [32, 64, 96],
    b: [64, 128, 256],
    formula: 'min(16, ⌊65536 / (AB)⌋, ⌊2048 / B⌋)',
    calculate: (a, b) => Math.min(16, Math.floor(65536 / (a * b)), Math.floor(2048 / b)),
  },
  'shared-memory': {
    a: [8, 16, 32],
    b: [1, 2, 4],
    formula: '2A² × B',
    calculate: (a, b) => 2 * a * a * b,
  },
  coalescing: {
    a: [1, 2, 4],
    b: [0, 4, 16],
    formula: '⌊(B + 31 × 4A) / 32⌋ + 1',
    calculate: (a, b) => Math.floor((b + 31 * 4 * a) / 32) + 1,
  },
  vectors: { a: [1, 3, 6], b: [2, 4, 8], formula: '2A − B', calculate: (a, b) => 2 * a - b },
  matrices: { a: [1, 2, 4], b: [2, 5, 10], formula: '3A + B', calculate: (a, b) => 3 * a + b },
  view: { a: [-4, 0, 6], b: [-2, 1, 4], formula: 'A − B', calculate: (a, b) => a - b },
  projection: { a: [1, 2, 4], b: [2, 4, 8], formula: '400A / B', calculate: (a, b) => (400 * a) / b },
  clipping: { a: [1, 2, 4], b: [1, 3, 6], formula: 'A / (A + B)', calculate: (a, b) => a / (a + b) },
  depth: {
    a: [8, 16, 24],
    b: [10, 100, 1000],
    formula: '1000B / (2^A − 1)',
    calculate: (a, b) => (1000 * b) / (2 ** a - 1),
  },
  lighting: {
    a: [-0.5, 0.25, 1],
    b: [0.2, 0.5, 1],
    formula: 'max(0, A) × B',
    calculate: (a, b) => Math.max(0, a) * b,
  },
  mipmaps: {
    a: [256, 512, 1024],
    b: [1, 2, 4],
    formula: '(4A² − 1) × B / 3',
    calculate: (a, b) => (4 * (a * a - 1) * b) / 3 + b,
  },
  alpha: {
    a: [20, 50, 80],
    b: [0, 0.25, 0.75],
    formula: 'AB + 10(1 − B)',
    calculate: (a, b) => a * b + 10 * (1 - b),
  },
  msaa: { a: [1, 2, 4], b: [4, 8, 16], formula: '100A / B', calculate: (a, b) => (100 * a) / b },
  compute: {
    a: [1000, 4096, 8193],
    b: [64, 128, 256],
    formula: '⌈A / B⌉',
    calculate: (a, b) => Math.ceil(a / b),
  },
  rays: {
    a: [1, 4, 16],
    b: [1, 2, 5],
    formula: '1920 × 1080 × A × B / 10⁶',
    calculate: (a, b) => (1920 * 1080 * a * b) / 1e6,
  },
  roofline: {
    a: [1, 4, 32],
    b: [100, 200, 400],
    formula: 'min(4000, AB)',
    calculate: (a, b) => Math.min(4000, a * b),
  },
  'renderer-project': {
    a: [64, 128, 256],
    b: [1, 4, 8],
    formula: 'A² × B',
    calculate: (a, b) => a * a * b,
  },
} satisfies ExperimentModels;
