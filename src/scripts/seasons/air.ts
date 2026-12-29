import '../../styles/air.css';
import { root } from '../page';
import type { Colors } from './heap';
import type { settle } from './ledges';

/** A range: the value of what is far away, then of what is close by. */
type Range = readonly [far: number, near: number];

export interface Piece {
  picture: HTMLCanvasElement;
  /** In pixels. */
  size: Range;
  /** Turns, in radians per second. */
  spin?: number;
  /** How fast it turns over. */
  flip?: number;
  /** Some of these stay on top of the piles. */
  stays?: boolean;
  /** Colors the piles where it lands. */
  paint?: Colors;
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
  /** Other pieces that slowly take over: from this share of all, to all of them after so many seconds. */
  guests?: { pieces: Piece[]; from: number; takeover: number };
}

interface Flying {
  piece: Piece;
  /** What it is as long as no guest takes its place. */
  own: Piece;
  x: number;
  y: number;
  /** From 0, small, faint and slow, to 1, close by. */
  near: number;
  sway: number;
  turn: number;
  flip: number;
  side: number;
  /** Its height on the screen in the last picture. */
  last: number;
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

export function fill(
  { pieces, space, most, fall, drift = [0, 0], sway, swing, opacity, guests }: Air,
  ledges: ReturnType<typeof settle>,
) {
  const canvas = document.createElement('canvas');
  canvas.className = 'air';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const context = canvas.getContext('2d')!;
  const all = [...pieces, ...(guests?.pieces ?? [])];
  const links = new Map(all.map(({ picture }) => [picture, picture.toDataURL()]));
  const edge = 1 + Math.max(...all.map(({ size }) => size[1])) / 2;
  let [width, height] = [0, 0];
  let flying: Flying[] = [];
  /** How long it has been falling, in seconds. */
  let time = 0;

  const share = () => (guests ? Math.min(1, guests.from + ((1 - guests.from) * time) / guests.takeover) : 0);
  const pick = (own: Piece) =>
    guests && Math.random() < share() ? guests.pieces[Math.floor(Math.random() * guests.pieces.length)] : own;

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
      own: pieces[i % pieces.length],
      piece: pick(pieces[i % pieces.length]),
      x: Math.random() * width,
      y: Math.random() * height,
      near: Math.random(),
      sway: Math.random() * Math.PI * 2,
      turn: Math.random() * Math.PI * 2,
      flip: Math.random() * Math.PI * 2,
      side: Math.random() < 0.5 ? -1 : 1,
      last: Infinity,
    }));
  }

  /** Starts again above the screen, now and then right over an edge that still has room. */
  function restart(one: Flying) {
    one.y = -edge;
    one.x = Math.random() * width;
    one.last = Infinity;
    one.piece = pick(one.own);
    const goal = Math.random() < 0.4 && ledges.aim();
    if (!goal) return;
    const seconds = (goal.y - one.y) / between(fall, one.near);
    one.x =
      goal.x - one.side * between(drift, one.near) * seconds - Math.sin(one.sway + swing * seconds) * sway;
  }

  let last = performance.now();
  function move(now: number) {
    // After a pause, such as another tab, everything carries on from where it was.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    requestAnimationFrame(move);
    if (root.classList.contains('plain')) return;
    time += seconds;
    ledges.step(seconds);
    context.clearRect(0, 0, width, height);
    for (const one of flying) {
      const { piece, near, side } = one;
      const across = side * between(drift, near);
      one.y += between(fall, near) * seconds;
      one.x += across * seconds;
      one.sway += swing * seconds;
      one.turn += side * (piece.spin ?? 0) * seconds;
      one.flip += (piece.flip ?? 0) * seconds;
      if (one.y > height + edge) restart(one);

      const size = between(piece.size, near);
      const x = one.x + Math.sin(one.sway) * sway;
      const squash = piece.flip ? 0.25 + 0.75 * Math.abs(Math.cos(one.flip)) : 1;
      const turn = piece.spin ? one.turn : 0;
      const landed = {
        link: links.get(piece.picture)!,
        size,
        turn,
        squash,
        opacity: between(opacity, near),
        stays: !!piece.stays,
        paint: piece.paint,
      };
      if (ledges.catch(x, one.last, one.y, landed)) {
        restart(one);
        continue;
      }
      one.last = one.y;

      context.globalAlpha = landed.opacity;
      context.save();
      context.translate(x, one.y);
      context.rotate(turn);
      context.scale(squash, 1);
      context.drawImage(piece.picture, -size / 2, -size / 2, size, size);
      context.restore();
    }
  }

  fit();
  addEventListener('resize', fit);
  requestAnimationFrame(move);
}
