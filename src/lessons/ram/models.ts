import type { ExperimentModels } from '../types';
// Inputs A and B, displayed equation and numerical model for each laboratory exercise.
export default {
  sram: { a: [1, 4, 16], b: [1, 6, 8], formula: '8192AB', calculate: (a, b) => a * 8192 * b },
  'physical-address': {
    a: [24, 32, 40],
    b: [1, 2, 4],
    formula: '2^A × B / 2²⁰',
    calculate: (a, b) => 2 ** (a - 20) * b,
  },
  rank: { a: [4, 8, 16], b: [1, 2, 4], formula: '64B / A', calculate: (a, b) => (64 * b) / a },
  interleaving: {
    a: [64, 192, 320],
    b: [2, 4, 8],
    formula: '⌊A / 64⌋ mod B',
    calculate: (a, b) => Math.floor(a / 64) % b,
  },
  'bank-groups': {
    a: [4, 8, 16],
    b: [2, 4, 8],
    formula: '(A − 1) × B',
    calculate: (a, b) => (a - 1) * b,
  },
  'row-cycle': { a: [24, 32, 40], b: [10, 14, 18], formula: 'A + B', calculate: (a, b) => a + b },
  refresh: {
    a: [160, 350, 550],
    b: [3900, 7800, 15600],
    formula: '100A / B',
    calculate: (a, b) => (100 * a) / b,
  },
  scheduling: { a: [1, 4, 8], b: [5, 10, 15], formula: 'AB + 30', calculate: (a, b) => a * b + 30 },
  ecc: {
    a: [8, 32, 64],
    b: [4, 6, 7],
    formula: '2ᴮ − A − B − 1',
    calculate: (a, b) => 2 ** b - a - b - 1,
  },
  pages: { a: [4, 16, 64], b: [4, 8, 16], formula: '1024A / B', calculate: (a, b) => (a * 1024) / b },
  'page-walk': {
    a: [2, 3, 4],
    b: [10, 50, 100],
    formula: '(A + 1) × B',
    calculate: (a, b) => (a + 1) * b,
  },
  'tlb-reach': {
    a: [32, 64, 128],
    b: [4, 16, 2048],
    formula: 'AB / 1024',
    calculate: (a, b) => (a * b) / 1024,
  },
  'page-faults': {
    a: [1, 10, 100],
    b: [1, 5, 10],
    formula: '100 + AB',
    calculate: (a, b) => 100 + a * b,
  },
  numa: {
    a: [0, 25, 75],
    b: [110, 150, 220],
    formula: '80 + (B − 80)A/100',
    calculate: (a, b) => 80 + ((b - 80) * a) / 100,
  },
  'memory-project': {
    a: [1, 4, 8],
    b: [16, 32, 64],
    formula: '⌊(256 − B) / A⌋',
    calculate: (a, b) => Math.max(0, Math.floor((256 - b) / a)),
  },
} satisfies ExperimentModels;
