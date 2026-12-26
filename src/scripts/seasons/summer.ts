import { type Air, picture } from './air';
import { fold, folded, litter } from './paper';

function disc(context: CanvasRenderingContext2D, size: number, color: string) {
  context.beginPath();
  context.arc(0, 0, size, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

const citrus = (peel: string, light: string, dark: string) =>
  picture((context) => {
    disc(context, 0.96, peel);
    disc(context, 0.8, '#fffdf2');
    for (let slice = 0; slice < 8; slice++) {
      fold(context, [['M0 -0.1L-0.24 -0.62L0 -0.72Z', light, dark]]);
      context.rotate(Math.PI / 4);
    }
  });

const watermelon = folded([
  ['M0 0.82C-0.5 0.82 -0.94 0.4 -0.98 -0.4L0 -0.4Z', '#4fae7f', '#3b9169'],
  ['M0 0.62C-0.42 0.62 -0.78 0.28 -0.82 -0.4L0 -0.4Z', '#e4f5d8', '#cfe9c4'],
  ['M0 0.5C-0.36 0.5 -0.68 0.2 -0.7 -0.4L0 -0.4Z', '#f4707c', '#e2566a'],
  ['M-0.38 -0.2L-0.45 0L-0.32 0Z', '#22305e', '#22305e'],
  ['M-0.14 0.08L-0.21 0.28L-0.08 0.28Z', '#22305e', '#22305e'],
]);

const melon = folded([
  ['M0 0.86C-0.6 0.86 -1 0.35 -0.98 -0.5C-0.7 -0.24 -0.35 -0.14 0 -0.14Z', '#8fc274', '#75a95b'],
  ['M0 0.7C-0.5 0.7 -0.85 0.28 -0.87 -0.41C-0.62 -0.22 -0.32 -0.14 0 -0.14Z', '#ffe0b0', '#fbd097'],
  ['M0 0.6C-0.43 0.6 -0.73 0.24 -0.77 -0.35C-0.56 -0.2 -0.3 -0.14 0 -0.14Z', '#ffae70', '#f79352'],
]);

const fruits = [
  citrus('#fbc12f', '#fde07a', '#f9d04e'),
  citrus('#7cc36a', '#c5e89a', '#a5d777'),
  watermelon,
  melon,
];

const air: Air = {
  pieces: fruits.map((picture) => ({ picture, size: [18, 32], spin: 0.5 })),
  space: 48_000,
  most: 28,
  fall: [26, 54],
  drift: [4, 12],
  sway: 28,
  swing: 0.8,
  opacity: [0.85, 1],
};

export const summer = { air, ledge: litter(fruits, (depth) => Math.min(30, 11 + depth * 0.6), 2.8) };
