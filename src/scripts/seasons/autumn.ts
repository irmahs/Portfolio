import type { Air } from './air';
import { type Fold, folded, litter } from './paper';

const stem = (color: string): Fold => ['M0 0.5L-0.05 0.5L-0.04 1L0 1Z', color, color];

const beech = (light: string, dark: string): Fold[] => [
  stem(dark),
  ['M0 -1C-0.75 -0.55 -0.75 0.3 0 0.72Z', light, dark],
];
const maple = (light: string, dark: string): Fold[] => [
  stem(dark),
  [
    'M0 -1L-0.22 -0.56L-0.48 -0.7L-0.44 -0.3L-0.95 -0.36L-0.74 -0.02L-0.9 0.22L-0.36 0.38L-0.12 0.6L0 0.56Z',
    light,
    dark,
  ],
];
const ginkgo = (light: string, dark: string): Fold[] => [
  stem(dark),
  ['M0 0.6C-0.1 0.2 -0.5 -0.05 -0.95 -0.1C-0.85 -0.6 -0.5 -0.85 -0.12 -0.8L0 -0.4Z', light, dark],
];
const oak = (light: string, dark: string): Fold[] => [
  stem(dark),
  [
    'M0 -1C-0.3 -1 -0.36 -0.74 -0.18 -0.62C-0.56 -0.74 -0.66 -0.3 -0.24 -0.22C-0.76 -0.3 -0.76 0.2 -0.24 0.18C-0.58 0.2 -0.52 0.58 -0.14 0.52L0 0.72Z',
    light,
    dark,
  ],
];
const leaves = [
  maple('#e8694f', '#c94a35'),
  beech('#f2a64a', '#dc8527'),
  ginkgo('#fbd45c', '#e9b233'),
  oak('#b9743f', '#98572a'),
].map(folded);

const air: Air = {
  pieces: leaves.map((picture) => ({ picture, size: [15, 30], spin: 0.7, flip: 1.1 })),
  space: 42_000,
  most: 32,
  fall: [28, 58],
  drift: [6, 18],
  sway: 34,
  swing: 0.9,
  opacity: [0.8, 1],
};

export const autumn = { air, ledge: litter(leaves, (depth) => Math.min(24, 9 + depth * 0.5), 2.4) };
