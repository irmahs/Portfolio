import { type Air, picture } from './air';
import type { Look } from './heap';
import { fold } from './paper';

/** Half a slice of citrus fruit, cut side up. */
const citrus = (peel: string, light: string, dark: string) =>
  picture((context) => {
    context.translate(0, -0.48);
    for (const [size, color] of [
      [0.98, peel],
      [0.82, '#fffdf2'],
    ] as const) {
      context.beginPath();
      context.arc(0, 0, size, 0, Math.PI);
      context.fillStyle = color;
      context.fill();
    }
    for (const turn of [-67.5, -22.5, 22.5, 67.5]) {
      context.save();
      context.rotate((turn * Math.PI) / 180);
      fold(context, [['M0 0.12L-0.23 0.6C-0.16 0.68 -0.08 0.72 0 0.72Z', light, dark]]);
      context.restore();
    }
  });

const fruits = [citrus('#fbc12f', '#fde07a', '#f9d04e'), citrus('#7cc36a', '#c5e89a', '#a5d777')];

const air: Air = {
  pieces: fruits.map((picture) => ({ picture, size: [17, 30], spin: 0.5 })),
  space: 62_000,
  most: 21,
  fall: [26, 54],
  drift: [4, 12],
  sway: 28,
  swing: 0.8,
  opacity: [0.85, 1],
};

/** A slushy, that drips. */
const look: Look = { colors: ['#fbd04e', '#c0e68c'], keeps: true, drips: true };

export const summer = { air, look };
