import { type Ledge, type Space, shape } from './ledges';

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

/** The height of a line of points at x. */
function heightAt(points: Point[], x: number) {
  const next = Math.max(
    1,
    points.findIndex(([end]) => end >= x),
  );
  const [[fromX, fromY], [toX, toY]] = [points[next - 1], points[next]];
  return fromY + ((toY - fromY) * (x - fromX)) / (toX - fromX);
}

/** Two layers of cut paper, one behind the other. */
function paper({ width, depth, most, roll }: Space, [behind, front]: Colors) {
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
  const bottom = points(11 + depth * 0.6, () => hang * (0.05 + 0.95 * roll()));

  const layer = (top: Point[], drop: number, color: string) => {
    const under = line(bottom.map(([x, y]): Point => [x, y + drop]).reverse());
    return shape('path', { d: `M0 0${line(top)}L${width} 0${under}Z`, fill: color });
  };
  // The paper behind also shows a little below the one in front, as its shadow.
  const back = layer(heaps(depth), 1.5, behind);
  const top = heaps(depth * 0.76);
  return { back, front: layer(top, 0, front), top, bottom };
}

type Colors = readonly [behind: string, front: string];

interface Extras {
  /** A few of these lie on top, such as leaves. */
  pictures?: HTMLCanvasElement[];
  /** Melts, and runs down over the element. */
  drips?: boolean;
}

/** How far something has come that starts late, from 0 to 1. */
const since = (start: number, grown: number) => Math.min(1, Math.max(0, (grown - start) / (1 - start)));

/** One long heap that grows from the edge up. */
export function heap(colors: Colors, { pictures = [], drips = false }: Extras = {}): Ledge {
  const links = pictures.map((one) => one.toDataURL());
  return (svg, space) => {
    const { width, depth, roll } = space;
    const { back, front, top, bottom } = paper(space, colors);
    const steps = [
      (grown: number) => {
        for (const layer of [back, front]) layer.setAttribute('transform', `scale(1 ${grown.toFixed(4)})`);
      },
    ];
    /** Spots along the ledge, about this far apart. */
    const spots = (apart: number, inset: number) => {
      const count = Math.max(1, Math.round((width - inset * 2) / apart));
      return Array.from(
        { length: count },
        (_, i) => inset + ((i + 0.15 + 0.7 * roll()) * (width - inset * 2)) / count,
      );
    };

    /** Drops that melt out of the lower edge and run down, longer and longer. */
    const melt = (color: string, apart: number, longest: number) =>
      spots(apart, 8).map((x) => {
        const half = (1.8 + depth * 0.06) * (0.7 + 0.6 * roll());
        const long = longest * (0.25 + 0.75 * roll());
        const start = 0.1 + 0.4 * roll();
        const edge = heightAt(bottom, x);
        const drop = shape('path', { fill: color });
        steps.push((grown) => {
          const from = edge * grown - 1.5;
          const run = long * since(start, grown);
          const bend = Math.min(half * 2.5, run);
          const [left, right] = [x - half, x + half];
          const path = [
            `M${left - half * 1.8} ${from}Q${left} ${from} ${left} ${from + bend}V${from + run}`,
            `A${half} ${half} 0 0 0 ${right} ${from + run}V${from + bend}Q${right} ${from} ${right + half * 1.8} ${from}Z`,
          ];
          drop.setAttribute('d', run ? path.join('').replace(/\.\d+/g, (digits) => digits.slice(0, 3)) : '');
        });
        return drop;
      });

    /** Pieces that land here and there, then rise with the heap. */
    const wide = Math.min(30, 12 + depth * 0.4);
    const pieces = spots(wide * 1.9, wide * 0.6).map((x, i) => {
      // Every other one is stuck behind the front layer.
      const stuck = i % 2 === 0;
      const size = ((wide / 2) * (0.85 + 0.3 * roll())).toFixed(2);
      const turn = Math.round(roll() * 360);
      const start = 0.15 + 0.6 * roll();
      const y = heightAt(top, x);
      const lift = wide * (stuck ? -0.22 : 0.05);
      const href = links[Math.floor(roll() * links.length)];
      const piece = shape('image', { x: '-1', y: '-1', width: '2', height: '2' });
      if (href) piece.setAttribute('href', href);
      steps.push((grown) => {
        // It comes down the last bit of the way, then rests.
        const landed = Math.min(1, since(start, grown) * 12);
        const height = y * grown + lift - (1 - landed) * wide;
        piece.setAttribute('opacity', landed.toFixed(2));
        piece.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${height.toFixed(1)}) rotate(${turn}) scale(${size})`,
        );
      });
      return { piece, stuck };
    });

    const part = (stuck: boolean) => pieces.filter((one) => one.stuck === stuck).map(({ piece }) => piece);
    if (drips) svg.append(...melt(colors[0], depth * 2.4 + 14, depth * 0.95));
    svg.append(back);
    if (links.length) svg.append(...part(true));
    if (drips) svg.append(...melt(colors[1], depth * 1.3 + 10, depth * 0.8));
    svg.append(front);
    if (links.length) svg.append(...part(false));
    return (grown) => steps.forEach((step) => step(grown));
  };
}
