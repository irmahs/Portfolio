import { picture } from './air';
import { type Ledge, shape } from './ledges';

/** A shape folded down the middle, from -1 to 1: its left half in a light color, its right half in a dark one. */
export type Fold = readonly [left: string, light: string, dark: string];

export function fold(context: CanvasRenderingContext2D, folds: Fold[]) {
  for (const [left, light, dark] of folds) {
    const half = new Path2D(left);
    context.fillStyle = light;
    context.fill(half);
    context.save();
    context.scale(-1, 1);
    context.fillStyle = dark;
    context.fill(half);
    context.restore();
  }
}

export const folded = (folds: Fold[]) => picture((context) => fold(context, folds));

/** Loose pieces, such as petals or leaves, that land one after another and make a heap. */
export function litter(pictures: HTMLCanvasElement[], size: (depth: number) => number, crowd: number): Ledge {
  const links = pictures.map((one) => one.toDataURL());
  return (svg, { width, depth, most, roll }) => {
    const wide = size(depth);
    const count = Math.round((width / wide) * crowd * Math.max(1, depth / wide / 1.6));
    return (grown) => {
      while (svg.childElementCount < Math.floor(grown * count)) {
        const x = wide * 0.4 + roll() * (width - wide * 0.8);
        // The first ones lie on the edge itself, the last ones on top of the heap.
        const top = (svg.childElementCount / count) * Math.max(0, depth - wide * 0.4) * most(x);
        const y = wide * 0.12 - top * (0.5 + 0.5 * roll());
        const across = (wide * (0.8 + 0.4 * roll())) / 2;
        const turn = Math.round(roll() * 360);
        svg.append(
          shape('image', {
            href: links[Math.floor(roll() * links.length)],
            x: '-1',
            y: '-1',
            width: '2',
            height: '2',
            transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${(across * (0.6 + 0.4 * roll())).toFixed(2)} ${across.toFixed(2)})`,
          }),
        );
      }
    };
  };
}
