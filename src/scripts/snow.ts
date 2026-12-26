import '../styles/snow.css';
import { drifts } from './drifts';
import { calm } from './page';

/** Snow over the whole page, falling and piling up, from December to February. */
const winter = [11, 0, 1].includes(new Date().getMonth());

interface Flake {
  x: number;
  y: number;
  /** From 0, small, faint and slow, to 1, close by. */
  near: number;
  sway: number;
  turn: number;
  paper: boolean;
}

/** One flake per this many square pixels of screen, up to a limit. */
const SPACE = 15_000;
const MOST = 90;
const SPRITE = 48;

function sprite(draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SPRITE;
  const context = canvas.getContext('2d')!;
  context.translate(SPRITE / 2, SPRITE / 2);
  draw(context);
  return canvas;
}

/** A round flake, with a blue rim so that it shows on the cream parts of the page too. */
const round = () =>
  sprite((context) => {
    const color = context.createRadialGradient(0, 0, 0, 0, 0, SPRITE / 2);
    color.addColorStop(0, '#fff');
    color.addColorStop(0.55, '#fff');
    color.addColorStop(0.8, 'rgba(143, 165, 228, .75)');
    color.addColorStop(1, 'rgba(143, 165, 228, 0)');
    context.fillStyle = color;
    context.fillRect(-SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
  });

/** A folded paper flake: six points, each with a light and a shaded half. */
const paper = () =>
  sprite((context) => {
    const [long, short] = [SPRITE / 2 - 1, SPRITE / 7];
    for (let point = 0; point < 6; point++) {
      for (const [side, color] of [
        [-1, '#fff'],
        [1, '#a9bdf3'],
      ] as const) {
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(0, -long);
        context.lineTo(side * short * 0.8, -short * 1.4);
        context.closePath();
        context.fillStyle = color;
        context.fill();
      }
      context.rotate(Math.PI / 3);
    }
  });

function snow() {
  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const context = canvas.getContext('2d')!;
  const pictures = { round: round(), paper: paper() };
  let [width, height] = [0, 0];
  let flakes: Flake[] = [];

  function fit() {
    const sharpness = Math.min(devicePixelRatio, 2);
    const sameWidth = innerWidth === width;
    [width, height] = [innerWidth, innerHeight];
    canvas.width = width * sharpness;
    canvas.height = height * sharpness;
    context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    // Phones change the height of the window while scrolling: only a new width starts the snow again.
    if (sameWidth) return;
    const count = Math.min(MOST, Math.round((width * height) / SPACE));
    flakes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      near: Math.random(),
      sway: Math.random() * Math.PI * 2,
      turn: Math.random() * Math.PI,
      paper: i % 4 === 0,
    }));
  }

  let last = performance.now();
  function fall(now: number) {
    // After a pause, such as another tab, the snow carries on from where it was.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      flake.y += (22 + 38 * flake.near) * seconds;
      flake.sway += 0.7 * seconds;
      flake.turn += 0.35 * seconds;
      if (flake.y > height + 12) {
        flake.y = -12;
        flake.x = Math.random() * width;
      }
      const size = flake.paper ? 10 + 8 * flake.near : 4 + 5 * flake.near;
      const x = flake.x + Math.sin(flake.sway) * 14;
      context.globalAlpha = 0.55 + 0.4 * flake.near;
      context.save();
      context.translate(x, flake.y);
      if (flake.paper) context.rotate(flake.turn);
      context.drawImage(flake.paper ? pictures.paper : pictures.round, -size / 2, -size / 2, size, size);
      context.restore();
    }
    requestAnimationFrame(fall);
  }

  fit();
  addEventListener('resize', fit);
  requestAnimationFrame(fall);
}

if (winter && !calm) {
  snow();
  drifts();
}
