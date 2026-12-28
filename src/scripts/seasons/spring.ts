import { type Air, picture } from './air';
import type { Look } from './heap';
import { fold } from './paper';

/** A cherry blossom: five petals, each with a notch at its tip. */
const blossom = picture((context) => {
  for (let petal = 0; petal < 5; petal++) {
    fold(context, [['M0 -0.05C-0.42 -0.32 -0.54 -0.76 -0.2 -0.98L0 -0.78Z', '#ffd9e3', '#fbb4c7']]);
    context.rotate((Math.PI * 2) / 5);
  }
  for (const [size, color] of [
    [0.24, '#e9718f'],
    [0.1, '#fde07a'],
  ] as const) {
    context.beginPath();
    context.arc(0, 0, size, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  }
});

/** A loose petal, smaller than a whole blossom. */
const petal = picture((context) => {
  context.scale(0.62, 0.62);
  fold(context, [['M0 1C-0.9 0.5 -0.95 -0.5 -0.35 -0.95L0 -0.6Z', '#ffe1e9', '#fbb9ca']]);
});

const air: Air = {
  pieces: [blossom, petal, petal, petal].map((picture) => ({
    picture,
    size: [15, 28],
    spin: 0.7,
    flip: 1.4,
    stays: true,
  })),
  space: 36_000,
  most: 36,
  fall: [24, 52],
  drift: [6, 16],
  sway: 26,
  swing: 0.9,
  opacity: [0.75, 1],
};

const look: Look = { colors: ['#fbb4c7', '#ffdbe5'] };

export const spring = { air, look };
