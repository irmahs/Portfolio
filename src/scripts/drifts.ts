import '../styles/drifts.css';
import { PAGE, curve, gsap } from './motion';
import { findAll, root } from './page';

/**
 * Snow that piles up on parts of the page. Each pile is two layers of cut paper, a blue one behind a
 * white one. It lies on the top edge of its element and grows once seen.
 */
interface Place {
  on: string;
  /** How deep the snow gets, in pixels. */
  depth: number;
  /** For an element with a gap or a cut corner: a class that places the pile, see drifts.css. */
  part?: string;
  /** The snow carries on to the next element instead of thinning out at the ends. */
  joined?: boolean;
}

const PLACES: Place[] = [
  { on: '.panel', depth: 15, joined: true },
  { on: '.buttons .btn', depth: 11, part: 'cut-corner' },
  { on: '.ticket-place', depth: 20, part: 'stub' },
  { on: '.ticket-place', depth: 20, part: 'body' },
  { on: '.stamp', depth: 10 },
  { on: '.leaderboard', depth: 24 },
  { on: '.polaroid', depth: 17 },
  { on: '.passport-left', depth: 22, joined: true },
  { on: '.passport-right', depth: 22, joined: true },
  { on: '.contact', depth: 58, part: 'ground', joined: true },
];

const SNOW = '#fff';
const SHADE = '#bccaf6';

/** Numbers from 0 to 1 that look random but are the same each time, so a pile keeps its shape on resize. */
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

type Point = readonly [x: number, y: number];

/** Quick at first, so that it shows, then slower and slower. */
const GROW = curve(0.15, 0.6, 0.35, 1);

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

function draw(pile: SVGSVGElement, { depth, joined }: Place, seed: number) {
  const width = parseFloat(getComputedStyle(pile).width);
  if (!width) return;
  const roll = dice(seed);
  const points = (size: number, height: (x: number) => number) => {
    const count = Math.max(3, Math.round(width / size));
    return Array.from({ length: count + 1 }, (_, i): Point => {
      const x = i === 0 || i === count ? (i * width) / count : ((i + (roll() - 0.5) * 0.6) * width) / count;
      return [x, height(x)];
    });
  };
  // The heaps round off towards the ends, unless the snow carries on next door.
  const heaps = (most: number) =>
    points(14 + depth * 1.5, (x) => {
      const end = Math.max(0, Math.min(x, width - x));
      if (joined) return depth - most * (end ? 0.35 + 0.65 * roll() : 0.6);
      return depth - most * Math.sqrt(Math.min(1, end / depth)) * (0.55 + 0.45 * roll());
    });
  // The lower edge hangs over the element a little.
  const hang = Math.min(9, depth * 0.55);
  const edge = points(11 + depth * 0.6, () => depth + hang * (0.05 + 0.95 * roll())).reverse();

  const layer = (top: Point[], drop: number, color: string) => {
    const under = line(edge.map(([x, y]) => [x, y + drop]));
    return `<path d="M0 ${depth}${line(top)}L${width} ${depth}${under}Z" fill="${color}"/>`;
  };
  // The blue paper also shows a little below the white one, as its shadow.
  pile.innerHTML = layer(heaps(depth), 1.5, SHADE) + layer(heaps(depth * 0.76), 0, SNOW);
}

export function drifts() {
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      // Without force3D, each pile would be a layer of its own inside the map, which slows the page down.
      gsap.to(target, { scaleY: 1, duration: 24, ease: GROW, force3D: false });
    }
  });
  const piles: SVGSVGElement[] = [];
  const redraw = new Map<Element, () => void>();
  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => redraw.get(target)!()));

  for (const place of PLACES) {
    for (const element of findAll(place.on)) {
      const pile = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const seed = 97 + piles.length * 7919;
      pile.setAttribute('class', `drift ${place.part ?? ''}`);
      pile.setAttribute('aria-hidden', 'true');
      pile.style.setProperty('--depth', `${place.depth}px`);
      element.append(pile);
      redraw.set(pile, () => draw(pile, place, seed));
      sizes.observe(pile);
      piles.push(pile);
    }
  }

  // Nothing settles on the page while it is still opening.
  const opening = root.classList.contains('opening');
  gsap.delayedCall(opening ? PAGE + 1.5 : 0, () => piles.forEach((pile) => seen.observe(pile)));
}
