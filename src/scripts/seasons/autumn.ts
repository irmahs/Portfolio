import type { Air } from './air';
import type { Look } from './heap';
import { type Fold, folded } from './paper';

const stem = (color: string): Fold => ['M0 0.5L-0.05 0.5L-0.04 1L0 1Z', color, color];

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
const leaves = [maple('#f28a3c', '#dc6c26'), ginkgo('#fbd45c', '#e9b233')].map(folded);

const air: Air = {
  pieces: leaves.map((picture) => ({ picture, size: [15, 30], spin: 0.7, flip: 1.1 })),
  space: 56_000,
  most: 24,
  fall: [28, 58],
  drift: [6, 18],
  sway: 34,
  swing: 0.9,
  opacity: [0.8, 1],
};

const look: Look = { colors: ['#a85c26', '#d98b40'], keeps: true };

export const autumn = { air, look };
