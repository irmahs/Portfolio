import '../../styles/ledges.css';
import { PAGE, curve, gsap } from '../motion';
import { findAll, root } from '../page';

/** The edges of the page where things settle or grow. */
interface Place {
  on: string;
  /** How deep it gets, in pixels. */
  depth: number;
  /** For an element with a gap or a cut corner: a class that places the ledge, see ledges.css. */
  part?: string;
  /** Carries on to the next element instead of thinning out at the ends. */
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

export interface Space {
  width: number;
  depth: number;
  /** How high things pile up at this point along the ledge, from 0 to 1: less near a free end. */
  most: (x: number) => number;
  /** A number from 0 to 1 that looks random but is the same each time, so a ledge keeps its look on resize. */
  roll: () => number;
}

/**
 * Draws what is on a ledge, then returns how to show it as far as it has grown, from 0 to 1. The edge of the
 * element is at y = 0, and up is negative.
 */
export type Ledge = (ledge: SVGSVGElement, space: Space) => (grown: number) => void;

/** Quick at first, so that it shows, then slower and slower. */
const GROW = curve(0.15, 0.6, 0.35, 1);

function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function shape<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string>) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

export function settle(draw: Ledge) {
  const grow = new Map<Element, () => void>();
  const redraw = new Map<Element, () => void>();
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      grow.get(target)!();
    }
  });
  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => redraw.get(target)!()));

  for (const { on, depth, part = '', joined } of PLACES) {
    for (const element of findAll(on)) {
      const ledge = shape('svg', { class: `ledge ${part}`, 'aria-hidden': 'true' });
      const seed = 97 + redraw.size * 7919;
      const now = { grown: 0 };
      let show: ReturnType<Ledge> | undefined;
      element.append(ledge);

      redraw.set(ledge, () => {
        const width = parseFloat(getComputedStyle(ledge).width);
        if (!width) return;
        const most = (x: number) =>
          joined ? 1 : Math.sqrt(Math.min(1, Math.max(0, Math.min(x, width - x)) / depth));
        ledge.replaceChildren();
        show = draw(ledge, { width, depth, most, roll: dice(seed) });
        show(now.grown);
      });
      grow.set(ledge, () => {
        gsap.to(now, { grown: 1, duration: 24, ease: GROW, onUpdate: () => show?.(now.grown) });
      });
      sizes.observe(ledge);
    }
  }

  // Nothing settles on the page while it is still opening.
  const opening = root.classList.contains('opening');
  gsap.delayedCall(opening ? PAGE + 1.5 : 0, () => grow.forEach((_, ledge) => seen.observe(ledge)));
}
