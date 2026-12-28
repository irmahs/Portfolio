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

/** A square of paper covered in scraps, in pixels, that repeats. Each pattern has other scraps than the others. */
const TILE = 60;
const ROWS = 6;

/** Adds patterns to the page that cover something in confetti when they lie on top of each other. */
export function scraps(patterns: number) {
  const spots = Array.from({ length: ROWS * ROWS }, (_, i) => {
    const size = TILE / ROWS;
    const row = Math.floor(i / ROWS);
    // Every other row starts half a scrap further, and no scrap is quite straight.
    const x = ((i % ROWS) + (row % 2) / 2 + 0.25) * size;
    const [color, turn] = [COLORS[(i * 2 + row) % COLORS.length], ((i * 47) % 70) - 35];
    const scrap = (shift: number) =>
      `<path fill="${color[i % 2]}" transform="translate(${x + shift} ${(row + 0.5) * size}) rotate(${turn})" d="M-6 -4H6V4H-6Z"/>`;
    // What sticks out on the right comes back in on the left.
    return x + 8 > TILE ? scrap(0) + scrap(-TILE) : scrap(0);
  });
  const names = Array.from({ length: patterns }, (_, i) => `confetti-${i}`);
  const all = names.map((name, n) => {
    const some = spots.filter((_, i) => (i * 5 + Math.floor(i / ROWS)) % patterns === n);
    return `<pattern id="${name}" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse">${some.join('')}</pattern>`;
  });
  document.body.insertAdjacentHTML(
    'beforeend',
    `<svg aria-hidden="true" width="0" height="0" style="position:absolute">${all.join('')}</svg>`,
  );
  return names.map((name) => `url(#${name})`);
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
