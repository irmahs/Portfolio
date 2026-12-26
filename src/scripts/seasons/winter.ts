import { type Air, picture } from './air';
import { type Ledge, shape } from './ledges';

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

/** A folded paper star: six points, each with a light and a shaded half. */
const star = picture((context) => {
  for (let point = 0; point < 6; point++) {
    for (const [side, color] of [
      [-1, '#fff'],
      [1, '#a9bdf3'],
    ] as const) {
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(0, -0.96);
      context.lineTo(side * 0.23, -0.4);
      context.closePath();
      context.fillStyle = color;
      context.fill();
    }
    context.rotate(Math.PI / 3);
  }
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
  pieces: [
    { picture: star, size: [10, 18], spin: 0.35 },
    small,
    small,
    { picture: crystal, size: [16, 26], spin: 0.3 },
    small,
    small,
  ],
  space: 15_000,
  most: 90,
  fall: [22, 60],
  sway: 14,
  swing: 0.7,
  opacity: [0.55, 0.95],
};

type Point = readonly [x: number, y: number];

/** A soft line through the middle of each pair of points. */
function line(points: Point[]) {
  const [first, ...rest] = points;
  const last = rest.pop()!;
  const bends = rest.map(([x, y], i) => {
    const [nextX, nextY] = rest[i + 1] ?? last;
    return `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
  });
  return `L${first.map((n) => n.toFixed(1)).join(' ')}${bends.join('')}L${last.map((n) => n.toFixed(1)).join(' ')}`;
}

/** Two layers of cut paper, a blue one behind a white one. */
const ledge: Ledge = (svg, { width, depth, most, roll }) => {
  const points = (size: number, height: (x: number, end: boolean) => number) => {
    const count = Math.max(3, Math.round(width / size));
    return Array.from({ length: count + 1 }, (_, i): Point => {
      const end = i === 0 || i === count;
      const x = ((end ? i : i + (roll() - 0.5) * 0.6) * width) / count;
      return [x, height(x, end)];
    });
  };
  const heaps = (deep: number) =>
    points(14 + depth * 1.5, (x, end) => -deep * most(x) * (end ? 0.6 : 0.4 + 0.6 * roll()));
  // The lower edge hangs over the element a little.
  const hang = Math.min(9, depth * 0.55);
  const edge = points(11 + depth * 0.6, () => hang * (0.05 + 0.95 * roll())).reverse();

  const layer = (top: Point[], drop: number, color: string) => {
    const under = line(edge.map(([x, y]) => [x, y + drop]));
    return shape('path', { d: `M0 0${line(top)}L${width} 0${under}Z`, fill: color });
  };
  // The blue paper also shows a little below the white one, as its shadow.
  const snow = shape('g', {});
  snow.append(layer(heaps(depth), 1.5, '#bccaf6'), layer(heaps(depth * 0.76), 0, '#fff'));
  svg.append(snow);

  return (grown) => snow.setAttribute('transform', `scale(1 ${grown.toFixed(4)})`);
};

export const winter = { air, ledge };
