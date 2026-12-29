import { opened } from '../motion';
import type { Piece } from './air';
import { folded } from './paper';

/** Each color, in the light and in the shade of its fold. */
const COLORS = [
  ['#f986a4', '#e95f83'],
  ['#ffd95f', '#f3bd34'],
  ['#86dcbd', '#57c39d'],
  ['#8ba6f5', '#6683e0'],
  ['#ffa873', '#f28a4e'],
] as const;

export const confetti: Piece[] = COLORS.map(([light, dark]) => ({
  picture: folded([['M0 -0.5L-0.9 -0.32V0.62L0 0.44Z', light, dark]]),
  size: [10, 17],
  spin: 1.2,
  flip: 2.6,
  stays: true,
}));

/** All the colors, softly running into each other. They end as they start, to carry on from panel to panel. */
export function blend() {
  const names = ['confetti-behind', 'confetti-front'] as const;
  const [front, behind] = [0, 1].map((shade) => [...COLORS, COLORS[0]].map((color) => color[shade]));
  const gradients = [behind, front].map((colors, i) => {
    const stops = colors.map((color, n) => `<stop offset="${n / COLORS.length}" stop-color="${color}"/>`);
    return `<linearGradient id="${names[i]}">${stops.join('')}</linearGradient>`;
  });
  document.body.insertAdjacentHTML(
    'beforeend',
    `<svg aria-hidden="true" width="0" height="0" style="position:absolute">${gradients.join('')}</svg>`,
  );
  return [`url(#${names[0]})`, `url(#${names[1]})`] as const;
}

/** Pieces from each bottom corner: one per this many square pixels of screen, up to a limit. */
const SPACE = 11_000;
const MOST = 110;
/** How strongly the air holds the paper back. */
const DRAG = 1.7;

const between = (low: number, high: number) => low + Math.random() * (high - low);

/** Throws confetti over the whole screen from its two bottom corners, once the page has opened. */
export function burst() {
  opened(0.6, () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'air';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);

    const [width, height] = [innerWidth, innerHeight];
    const sharpness = Math.min(devicePixelRatio, 2);
    canvas.width = width * sharpness;
    canvas.height = height * sharpness;
    const context = canvas.getContext('2d')!;
    context.setTransform(sharpness, 0, 0, sharpness, 0, 0);

    const count = Math.min(MOST, Math.round((width * height) / SPACE));
    let thrown = [-1, 1].flatMap((side) =>
      Array.from({ length: count }, (_, i) => ({
        picture: confetti[i % confetti.length].picture,
        size: between(12, 21),
        x: side < 0 ? -10 : width + 10,
        y: height + 10,
        // Up to the top of the screen, and a little past the middle.
        across: -side * between(0.03, 0.62) * width * DRAG,
        down: -between(0.35, 1.1) * height * DRAG,
        /** How fast it flutters down in the end, in pixels per second. */
        fall: between(130, 260),
        turn: between(0, Math.PI * 2),
        spin: between(-5, 5),
        flip: between(0, Math.PI * 2),
      })),
    );

    let last = performance.now();
    requestAnimationFrame(function move(now) {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      context.clearRect(0, 0, width, height);
      const held = 1 - Math.exp(-DRAG * seconds);
      for (const one of thrown) {
        one.across -= one.across * held;
        one.down += (one.fall - one.down) * held;
        one.x += one.across * seconds;
        one.y += one.down * seconds;
        one.turn += one.spin * seconds;
        one.flip += 7 * seconds;
        context.save();
        context.translate(one.x, one.y);
        context.rotate(one.turn);
        context.scale(1, Math.cos(one.flip));
        context.drawImage(one.picture, -one.size / 2, -one.size / 2, one.size, one.size);
        context.restore();
      }
      thrown = thrown.filter(({ y, down }) => down < 0 || y < height + 20);
      if (thrown.length) requestAnimationFrame(move);
      else canvas.remove();
    });
  });
}
