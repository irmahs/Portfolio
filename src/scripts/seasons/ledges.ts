import '../../styles/ledges.css';
import { PAGE, gsap } from '../motion';
import { findAll, root } from '../page';
import { type Bank, type Landed, type Look, heap } from './heap';

/** The edges of the page where things settle. */
interface Place extends Bank {
  on: string;
  /** For an element with a gap or a cut corner: a class that places the ledge, see ledges.css. */
  part?: string;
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

const SVG = 'http://www.w3.org/2000/svg';

interface Ledge {
  heap: ReturnType<typeof heap>;
  joined: boolean;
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

  for (const { on, part = '', ...bank } of PLACES) {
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
      ledges.set(svg, { heap: pile, joined: !!bank.joined, ends, left: 0, right: 0, leftY: 0, rightY: 0 });
      sizes.observe(svg);
      seen.observe(svg);
    }
  }

  // Nothing settles on the page while it is still opening.
  gsap.delayedCall(root.classList.contains('opening') ? PAGE + 1.5 : 0, () => (ready = true));

  return {
    /** Before each picture: finds the edges on the screen, and lets the heaps swell. */
    step(seconds: number) {
      for (const ledge of visible) {
        const [left, right] = ledge.ends.map((end) => end.getBoundingClientRect());
        Object.assign(ledge, { left: left.left, leftY: left.top, right: right.left, rightY: right.top });
      }
      for (const { heap } of visible) heap.step(seconds);
    },

    /** Whether what fell between these two heights lands on an edge there, instead of falling past in front. */
    catch(x: number, from: number, to: number, landed: Landed) {
      if (!ready) return false;
      for (const ledge of visible) {
        if (x < ledge.left || x > ledge.right || ledge.right - ledge.left < 1) continue;
        const top = heightAt(ledge, x) - ledge.heap.surface(x - ledge.left);
        if (from >= top || to < top) continue;
        // The fuller the heap, the more falls past.
        if (Math.random() > 0.7 - 0.35 * ledge.heap.fullness(x - ledge.left)) continue;
        ledge.heap.rest(x - ledge.left, landed);
        ledge.heap.swell(x - ledge.left, landed.size);
        // Next to the end of a panel, the heap swells on the panel beside it too.
        for (const next of visible) {
          if (next === ledge || !next.joined || !ledge.joined) continue;
          if (Math.abs(heightAt(next, next.left) - heightAt(ledge, x)) > 40) continue;
          next.heap.swell(x - next.left, landed.size);
        }
        return true;
      }
      return false;
    },

    /** A place on an edge that still has room, for a new piece to fall towards. */
    aim() {
      const all = [...visible];
      const ledge = all[Math.floor(Math.random() * all.length)];
      if (!ready || !ledge) return;
      const x = ledge.left + Math.random() * (ledge.right - ledge.left);
      if (x < 0 || x > innerWidth || ledge.heap.fullness(x - ledge.left) > 0.8) return;
      return { x, y: heightAt(ledge, x) };
    },
  };
}
