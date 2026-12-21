import type { ExperimentModels } from '../types';
// Inputs A and B, displayed equation and numerical model for each laboratory exercise.
export default {
  isa: {
    a: [8, 16, 32],
    b: [2, 3, 4],
    formula: '32 − B × log₂(A)',
    calculate: (a, b) => 32 - b * Math.log2(a),
  },
  'relative-branch': {
    a: [64, 128, 256],
    b: [-8, 0, 12],
    formula: 'A + 4 + 4B',
    calculate: (a, b) => a + 4 + 4 * b,
  },
  datapath: {
    a: [100, 200, 400],
    b: [20, 50, 100],
    formula: 'A + 2B + 300',
    calculate: (a, b) => a + 2 * b + 300,
  },
  'control-store': {
    a: [16, 32, 64],
    b: [12, 24, 48],
    formula: 'A × B / 8',
    calculate: (a, b) => (a * b) / 8,
  },
  multicycle: {
    a: [20, 50, 80],
    b: [150, 200, 250],
    formula: '(3 + 2A/100) × B',
    calculate: (a, b) => (3 + (2 * a) / 100) * b,
  },
  hazards: {
    a: [10, 25, 40],
    b: [1, 2, 3],
    formula: '1 + AB/100',
    calculate: (a, b) => 1 + (a * b) / 100,
  },
  forwarding: {
    a: [3, 4, 5],
    b: [0, 1, 2],
    formula: 'max(0, A − 2 − B)',
    calculate: (a, b) => Math.max(0, a - 2 - b),
  },
  superscalar: { a: [1, 2, 4], b: [1, 2, 6], formula: 'min(A, B)', calculate: (a, b) => Math.min(a, b) },
  'out-of-order': {
    a: [4, 12, 30],
    b: [2, 8, 16],
    formula: 'max(A, B)',
    calculate: (a, b) => Math.max(a, b),
  },
  renaming: {
    a: [40, 48, 64],
    b: [2, 4, 8],
    formula: '⌊(A − 32) / B⌋',
    calculate: (a, b) => Math.floor((a - 32) / b),
  },
  'reorder-buffer': { a: [16, 32, 64], b: [2, 4, 8], formula: 'A / B', calculate: (a, b) => a / b },
  speculation: { a: [3, 8, 15], b: [1, 2, 4], formula: 'A × B', calculate: (a, b) => a * b },
  replacement: {
    a: [2, 4, 8],
    b: [3, 5, 9],
    formula: 'B ≤ A ? B : 3B',
    calculate: (a, b) => (b <= a ? b : 3 * b),
  },
  'write-policy': {
    a: [4, 8, 32],
    b: [1, 2, 4],
    formula: '4A / (64B)',
    calculate: (a, b) => (4 * a) / (64 * b),
  },
  mesi: { a: [2, 4, 8], b: [1, 3, 6], formula: 'B × (A − 1)', calculate: (a, b) => b * (a - 1) },
  ordering: {
    a: [1, 2, 4],
    b: [1, 2, 3],
    formula: 'C(A + B, A)',
    calculate: (a, b) =>
      Array.from({ length: b }, (_, i) => (a + i + 1) / (i + 1)).reduce((x, y) => x * y, 1),
  },
  simd: {
    a: [7, 16, 33],
    b: [4, 8, 16],
    formula: '100A / (B × ⌈A/B⌉)',
    calculate: (a, b) => (100 * a) / (b * Math.ceil(a / b)),
  },
  smt: {
    a: [20, 40, 60],
    b: [25, 50, 100],
    formula: '100 − A + AB/100',
    calculate: (a, b) => 100 - a + (a * b) / 100,
  },
  'dynamic-power': {
    a: [70, 90, 110],
    b: [1, 2, 3],
    formula: '(A / 100)² × B',
    calculate: (a, b) => (a / 100) ** 2 * b,
  },
  'pipeline-project': {
    a: [4, 10, 100],
    b: [0, 1, 3],
    formula: 'A + 4 + B',
    calculate: (a, b) => a + 4 + b,
  },
} satisfies ExperimentModels;
