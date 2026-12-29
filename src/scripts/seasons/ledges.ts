import '../../styles/ledges.css';
import { opened } from '../motion';
import { findAll } from '../page';
import { type Bank, type Landed, type Look, heap } from './heap';

/** The edges of the page where things settle. */
interface Place extends Bank {
  on: string;
  /** For an element with a gap or a cut corner: a class that places the ledge, see ledges.css. */
  part?: string;
  /** The parts that make up the edge, side by side, if they lean or move. One heap lies over all of them. */
  over?: string;
}

const PLACES: Place[] = [
  { on: '.mapbox', depth: 15, joined: true, part: 'folds', over: '.panel' },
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

const SVG = 'http://www.w3.org/2000/svg';

interface Ledge {
  heap: ReturnType<typeof heap>;
  joined: boolean;
  over: HTMLElement[];
  /** Two dots at the ends of the edge, to find it on the screen even when the element leans. */
  ends: SVGRectElement[];
  /** Where the edge is on the screen now. */
  left: number;
  right: number;
  leftY: number;
  rightY: number;
}

const heightAt = ({ left, right, leftY, rightY }: Ledge, x: number) =>
  leftY + ((rightY - leftY) * (x - left)) / (right - left);

/** The height of the edge along parts that lean, from the top that they would have if they stood straight. */
function folds(parts: HTMLElement[]) {
  const sides = parts.map((part) => {
    const { b: lean, f: lift } = new DOMMatrix(getComputedStyle(part).transform);
    const [left, width] = [part.offsetLeft, part.offsetWidth];
    return { end: left + width, height: (x: number) => lean * (x - left - width / 2) + lift };
  });
  return (x: number) => (sides.find(({ end }) => x < end) ?? sides[sides.length - 1]).height(x);
}

export function settle(look: Look) {
  const ledges = new Map<Element, Ledge>();
  const visible = new Set<Ledge>();
  let ready = false;

  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      visible[isIntersecting ? 'add' : 'delete'](ledges.get(target)!);
    }
  });
  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const width = parseFloat(getComputedStyle(target).width) || 0;
      const ledge = ledges.get(target)!;
      ledge.heap.resize(width);
      ledge.ends[1].setAttribute('x', `${width}`);
    }
  });

  for (const { on, part = '', over, ...bank } of PLACES) {
    for (const element of findAll(on)) {
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', `ledge ${part}`);
      svg.setAttribute('aria-hidden', 'true');
      const ends = [0, 1].map(() => {
        const end = document.createElementNS(SVG, 'rect');
        end.setAttribute('width', '0.01');
        end.setAttribute('height', '0.01');
        end.setAttribute('fill', 'none');
        return end;
      });
      const pile = heap(svg, bank, look, 97 + ledges.size * 7919);
      svg.append(...ends);
      element.append(svg);
      ledges.set(svg, {
        heap: pile,
        joined: !!bank.joined,
        over: over ? findAll(over) : [],
        ends,
        left: 0,
        right: 0,
        leftY: 0,
        rightY: 0,
      });
      sizes.observe(svg);
      seen.observe(svg);
    }
  }

  // Nothing settles on the page while it is still opening.
  opened(1.5, () => (ready = true));

  return {
    /** Before each picture: finds the edges on the screen, and lets the heaps swell. */
    step(seconds: number) {
      for (const ledge of visible) {
        const [left, right] = ledge.ends.map((end) => end.getBoundingClientRect());
        Object.assign(ledge, { left: left.left, leftY: left.top, right: right.left, rightY: right.top });
      }
      for (const { heap, over } of visible) {
        if (over.length) heap.follow(folds(over));
        heap.step(seconds);
      }
    },

    /** Whether what fell between these two heights lands on an edge there, instead of falling past in front. */
    catch(x: number, from: number, to: number, landed: Landed) {
      if (!ready) return false;
      for (const ledge of visible) {
        if (x < ledge.left || x > ledge.right || ledge.right - ledge.left < 1) continue;
        const top = heightAt(ledge, x) + ledge.heap.top(x - ledge.left);
        if (from >= top || to < top) continue;
        // The fuller the heap, the more falls past.
        if (Math.random() > 0.7 - 0.35 * ledge.heap.fullness(x - ledge.left)) continue;
        ledge.heap.rest(x - ledge.left, landed);
        ledge.heap.swell(x - ledge.left, landed);
        // Next to the end of a panel, the heap swells on the panel beside it too.
        for (const next of visible) {
          if (next === ledge || !next.joined || !ledge.joined) continue;
          if (Math.abs(heightAt(next, next.left) - heightAt(ledge, x)) > 40) continue;
          next.heap.swell(x - next.left, landed);
        }
        return true;
      }
      return false;
    },

    /** A place on an edge that still has room, for a new piece to fall towards. */
    aim() {
      // Only on the screen: on a phone, most of the map is beside it.
      const all = [...visible].map((ledge) => {
        const from = Math.max(0, ledge.left);
        return { ledge, from, wide: Math.max(0, Math.min(innerWidth, ledge.right) - from) };
      });
      let along = Math.random() * all.reduce((sum, { wide }) => sum + wide, 0);
      const found = all.find(({ wide }) => (along -= wide) < 0);
      if (!ready || !found) return;
      const { ledge, from, wide } = found;
      // Of a few places, the one with the most room, so that no gaps stay open.
      const [x] = [from + wide + along, ...Array.from({ length: 3 }, () => from + Math.random() * wide)].sort(
        (a, b) => ledge.heap.fullness(a - ledge.left) - ledge.heap.fullness(b - ledge.left),
      );
      if (ledge.heap.fullness(x - ledge.left) > 0.8) return;
      return { x, y: heightAt(ledge, x) + ledge.heap.top(x - ledge.left) };
    },
  };
}
