import type { Air } from './air';
import { type Fold, folded, litter } from './paper';

/** A cherry blossom petal, with the notch at its tip. */
const petal = (light: string, dark: string): Fold[] => [
  ['M0 1C-0.9 0.5 -0.95 -0.5 -0.35 -0.95L0 -0.6Z', light, dark],
];
const petals = [petal('#ffe1e9', '#fbb9ca'), petal('#ffc7d6', '#f294ad'), petal('#fff1f4', '#ffcbd8')].map(
  folded,
);

const air: Air = {
  pieces: petals.map((picture) => ({ picture, size: [9, 19], spin: 0.8, flip: 1.6 })),
  space: 26_000,
  most: 50,
  fall: [24, 52],
  drift: [6, 16],
  sway: 26,
  swing: 0.9,
  opacity: [0.75, 1],
};

export const spring = { air, ledge: litter(petals, (depth) => Math.min(15, 6 + depth * 0.32), 2.6) };
