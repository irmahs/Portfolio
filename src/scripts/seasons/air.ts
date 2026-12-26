import '../../styles/air.css';
import { root } from '../page';

/** A range: the value of what is far away, then of what is close by. */
type Range = readonly [far: number, near: number];

export interface Piece {
  picture: HTMLCanvasElement;
  /** In pixels. */
  size: Range;
  /** Turns by itself, in radians per second. Without it, the piece only leans with its path. */
  spin?: number;
  /** How fast it turns over, or flaps its wings. */
  flip?: number;
}

export interface Air {
  pieces: Piece[];
  /** One piece per this many square pixels of screen, up to a limit. */
  space: number;
  most: number;
  /** Pixels per second, down and sideways. */
  fall: Range;
  drift?: Range;
  /** How far a piece swings from its path, in pixels, and how fast. */
  sway: number;
  swing: number;
  opacity: Range;
}

interface Flying {
  piece: Piece;
  x: number;
  y: number;
  /** From 0, small, faint and slow, to 1, close by. */
  near: number;
  sway: number;
  turn: number;
  flip: number;
  side: number;
}

const SPRITE = 96;

/** Draws a piece once, to be used many times. The drawing goes from -1 to 1 in both directions. */
export function picture(draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SPRITE;
  const context = canvas.getContext('2d')!;
  context.translate(SPRITE / 2, SPRITE / 2);
  context.scale(SPRITE / 2, SPRITE / 2);
  draw(context);
  return canvas;
}

const between = ([far, near]: Range, how: number) => far + (near - far) * how;

export function fill({ pieces, space, most, fall, drift = [0, 0], sway, swing, opacity }: Air) {
  const canvas = document.createElement('canvas');
  canvas.className = 'air';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const context = canvas.getContext('2d')!;
  const edge = 1 + Math.max(...pieces.map(({ size }) => size[1])) / 2;
  let [width, height] = [0, 0];
  let flying: Flying[] = [];

  function fit() {
    const sharpness = Math.min(devicePixelRatio, 2);
    const sameWidth = innerWidth === width;
    [width, height] = [innerWidth, innerHeight];
    canvas.width = width * sharpness;
    canvas.height = height * sharpness;
    context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    // Phones change the height of the window while scrolling: only a new width starts again.
    if (sameWidth) return;
    const count = Math.min(most, Math.round((width * height) / space));
    flying = Array.from({ length: count }, (_, i) => ({
      piece: pieces[i % pieces.length],
      x: Math.random() * width,
      y: Math.random() * height,
      near: Math.random(),
      sway: Math.random() * Math.PI * 2,
      turn: Math.random() * Math.PI * 2,
      flip: Math.random() * Math.PI * 2,
      side: Math.random() < 0.5 ? -1 : 1,
    }));
  }

  let last = performance.now();
  function move(now: number) {
    // After a pause, such as another tab, everything carries on from where it was.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    requestAnimationFrame(move);
    if (root.classList.contains('plain')) return;
    context.clearRect(0, 0, width, height);
    for (const one of flying) {
      const { piece, near, side } = one;
      const across = side * between(drift, near);
      one.y += between(fall, near) * seconds;
      one.x += across * seconds;
      one.sway += swing * seconds;
      one.turn += side * (piece.spin ?? 0) * seconds;
      one.flip += (piece.flip ?? 0) * seconds;
      if (one.y > height + edge || one.y < -edge) {
        one.y = one.y < 0 ? height + edge : -edge;
        one.x = Math.random() * width;
      }
      // Whatever leaves on one side comes back on the other, past the reach of its swing.
      const beyond = edge + sway;
      if (across && (one.x > width + beyond || one.x < -beyond)) one.x = one.x < 0 ? width + beyond : -beyond;

      const size = between(piece.size, near);
      const lift = across ? Math.sin(one.sway * 1.7) * sway : 0;
      context.globalAlpha = between(opacity, near);
      context.save();
      context.translate(one.x + Math.sin(one.sway) * sway, one.y + lift);
      if (piece.spin) context.rotate(one.turn);
      else if (across) context.rotate(side * 0.7 + Math.sin(one.sway) * 0.3);
      if (piece.flip) context.scale(0.25 + 0.75 * Math.abs(Math.cos(one.flip)), 1);
      context.drawImage(piece.picture, -size / 2, -size / 2, size, size);
      context.restore();
    }
  }

  fit();
  addEventListener('resize', fit);
  requestAnimationFrame(move);
}
