import type { ExperimentModels } from '../types';
// Inputs A and B, displayed equation and numerical model for each laboratory exercise.
export default {
  'charge-storage': { a: [2, 4, 8], b: [10, 20, 40], formula: 'A / B', calculate: (a, b) => a / b },
  'nand-geometry': {
    a: [128, 256, 512],
    b: [4, 8, 16],
    formula: 'AB / 1024',
    calculate: (a, b) => (a * b) / 1024,
  },
  'flash-parallelism': {
    a: [2, 4, 8],
    b: [1, 2, 4],
    formula: 'min(400A, 150AB)',
    calculate: (a, b) => Math.min(a * 400, a * b * 150),
  },
  lba: { a: [4096, 8192, 12288], b: [512, 1024, 4096], formula: 'A / B', calculate: (a, b) => a / b },
  ftl: { a: [128, 512, 1024], b: [4, 8, 16], formula: '4A / B', calculate: (a, b) => (a * 4) / b },
  gc: { a: [25, 50, 75], b: [4, 8, 16], formula: 'AB / 100', calculate: (a, b) => (a * b) / 100 },
  wear: { a: [1000, 3000, 5000], b: [10, 50, 100], formula: 'A / B', calculate: (a, b) => a / b },
  overprovision: {
    a: [512, 1024, 2048],
    b: [5, 10, 20],
    formula: 'A × (1 − B/100)',
    calculate: (a, b) => a * (1 - b / 100),
  },
  trim: { a: [4, 8, 16], b: [1, 2, 4], formula: 'A − B', calculate: (a, b) => a - b },
  nvme: {
    a: [16, 64, 256],
    b: [1, 4, 8],
    formula: '80AB / 1024',
    calculate: (a, b) => (a * b * 80) / 1024,
  },
  dma: {
    a: [4, 64, 1024],
    b: [1, 2, 4],
    formula: '1024A / (1000B)',
    calculate: (a, b) => (a * 1024) / (b * 1000),
  },
  'ftl-project': {
    a: [8, 16, 32],
    b: [1, 2, 4],
    formula: 'A / (A − B)',
    calculate: (a, b) => a / (a - b),
  },
} satisfies ExperimentModels;
