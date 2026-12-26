import { type Air, picture } from './air';
import type { Look } from './heap';

/** A round flake, with a blue rim so that it shows on the cream parts of the page too. */
const round = picture((context) => {
  const color = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  color.addColorStop(0, '#fff');
  color.addColorStop(0.55, '#fff');
  color.addColorStop(0.8, 'rgba(143, 165, 228, .75)');
  color.addColorStop(1, 'rgba(143, 165, 228, 0)');
  context.fillStyle = color;
  context.fillRect(-1, -1, 2, 2);
});

/** A crystal: six arms with branches, white with a blue rim. */
const crystal = picture((context) => {
  const arms = new Path2D();
  for (let arm = 0; arm < 6; arm++) {
    const turn = new DOMMatrix().rotate(arm * 60);
    arms.addPath(new Path2D('M0 0L0 -0.9M-0.24 -0.8L0 -0.52L0.24 -0.8'), turn);
  }
  context.lineCap = context.lineJoin = 'round';
  for (const [color, width] of [
    ['#8fa5e4', 0.2],
    ['#fff', 0.09],
  ] as const) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke(arms);
  }
});

const small = { picture: round, size: [4, 9] } as const;

const air: Air = {
  pieces: [{ picture: crystal, size: [16, 26], spin: 0.3 }, small, small, small],
  space: 15_000,
  most: 90,
  fall: [22, 60],
  sway: 14,
  swing: 0.7,
  opacity: [0.55, 0.95],
};

const look: Look = { colors: ['#bccaf6', '#fff'] };

export const winter = { air, look };
