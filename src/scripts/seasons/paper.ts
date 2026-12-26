import { picture } from './air';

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
