import { gsap } from '../motion';

/** One long heap on an edge of the page. It only grows where something lands on it. */

export type Colors = readonly [behind: string, front: string];

export interface Look {
  colors: Colors;
  /** Melts, and runs down over the element. */
  drips?: boolean;
}

export interface Bank {
  /** How deep the heap gets, in pixels. */
  depth: number;
  /** Carries on to the next element instead of thinning out at the ends. */
  joined?: boolean;
}

/** Something that has just come down. */
export interface Landed {
  link: string;
  /** In pixels. */
  size: number;
  /** In radians. */
  turn: number;
  /** How much of its width shows, from 0 to 1. */
  squash: number;
  opacity: number;
  /** Can stay on top, such as a leaf. The rest sinks in. */
  stays: boolean;
  /** Paint that comes off where it lands, like a wet brush in water. */
  paint?: Colors;
}

interface Resting extends Landed {
  /** Where it lies along the edge, from 0 to 1. */
  at: number;
  age: number;
  element: SVGImageElement;
}

/** A drop of paint that spreads through the heap. */
interface Drop {
  /** In pixels along the edge. */
  x: number;
  paint: number[][];
  age: number;
}

type Point = readonly [x: number, y: number];

/** Pixels between two points of the outline. */
const STEP = 7;
/** Seconds: how gently the heap swells after a landing, and how long a piece takes to sink in. */
const SWELL = 0.9;
const SINK = 1.6;
/** Pixels between two places that can have their own color, and seconds that a drop of paint keeps spreading. */
const BLOT = 12;
const SPREAD = 5;
/** How far a heap reaches across a fold of the edge below it, in points of the outline. */
const FOLD = { above: 8, below: 4 };
/** Seconds between two drawings of a heap. It moves too slowly to need more. */
const PAUSE = 0.045;

function shape<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string> = {}) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

/** The highest places within this many points turned into gentle slopes, never below the line itself. Up is negative. */
function drape(line: number[], points: number) {
  const around = (list: number[], i: number) => list.slice(Math.max(0, i - points), i + points + 1);
  const high = line.map((_, i) => Math.min(...around(line, i)));
  // Twice half the way is softer than all of it at once.
  const soft = (list: number[], half: number) =>
    list.map((_, i) => {
      const near = Array.from({ length: half * 2 + 1 }, (_, n) => between(list, i - half + n));
      return near.reduce((sum, y) => sum + y) / near.length;
    });
  const half = Math.floor(points / 2);
  return soft(soft(high, half), half);
}

/** Numbers from 0 to 1 that look random but are the same each time, so a heap keeps its look on resize. */
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The value at a place between two items of a list. */
function between(list: number[], place: number) {
  const at = Math.min(list.length - 1, Math.max(0, place));
  const before = Math.floor(at);
  const after = Math.min(list.length - 1, before + 1);
  return list[before] + (list[after] - list[before]) * (at - before);
}

/** A soft line through the middle of each pair of points. */
function line(points: Point[]) {
  return points
    .map(([x, y], i) => {
      const [nextX, nextY] = points[i + 1] ?? [x, y];
      return `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
    })
    .join('');
}

/** What a full heap looks like, as heights every few pixels. */
function plan(width: number, { depth, joined }: Bank, roll: () => number) {
  const count = Math.max(4, Math.ceil(width / STEP));
  /** Soft waves, about this long. */
  const waves = (long: number, height: () => number) => {
    const tops = Array.from({ length: Math.max(3, Math.round(width / long)) + 1 }, height);
    return Array.from({ length: count + 1 }, (_, i) => {
      const at = (i / count) * (tops.length - 1);
      const part = at % 1;
      return between(tops, Math.floor(at) + (1 - Math.cos(part * Math.PI)) / 2);
    });
  };
  const ends = (heights: number[]) =>
    heights.map((height, i) => {
      const end = (Math.min(i, count - i) / count) * width;
      return joined ? height : height * Math.sqrt(clamp(end / depth));
    });
  const hang = Math.min(9, depth * 0.55);
  return {
    count,
    behind: ends(waves(14 + depth * 1.5, () => depth * (0.4 + 0.55 * roll()))),
    front: ends(waves(14 + depth * 1.5, () => depth * 0.76 * (0.4 + 0.55 * roll()))),
    // The lower edge hangs over the element a little.
    low: waves(11 + depth * 0.6, () => hang * (0.1 + 0.9 * roll())),
  };
}

export function heap(svg: SVGSVGElement, bank: Bank, { colors, drips }: Look, seed: number) {
  const { depth } = bank;
  const layers = colors.map((fill) => ({ runs: shape('g', { fill }), paper: shape('path', { fill }) }));
  const [stuck, loose] = [shape('g'), shape('g')];
  svg.append(layers[0].runs, layers[0].paper, stuck, layers[1].runs, layers[1].paper, loose);

  /** How far around a landing the heap swells and takes on color. */
  const reach = 26 + depth * 1.1;
  let width = 0;
  let full = plan(1, bank, dice(seed));
  /** How much of the full heap is there at each point, from 0 to 1, and how much it is swelling to. */
  let grown = [0];
  let goal = [0];
  let resting: Resting[] = [];
  let drops: { x: number; half: number; long: number; start: number; element: SVGPathElement }[] = [];
  let spreading: Drop[] = [];
  /** The color of each layer at places along the edge, once there is paint in the heap. */
  let colored: { gradient: SVGLinearGradientElement; blots: number[][] }[] = [];
  /** The edge that the heap lies on, if it is not straight, and the slopes above and below that round it off. */
  let edge = [0];
  let slopes = { above: [0], below: [0] };
  /** The top and the lower side of the front layer, as last drawn. */
  let top = [0];
  let under = [0];
  let busy = false;
  let waited = 0;

  const place = (x: number) => (x / width) * full.count;

  /** Drops that melt out of the lower edge, about this far apart. */
  function melt(into: SVGGElement, apart: number, longest: number, roll: () => number) {
    const count = Math.max(1, Math.round((width - 16) / apart));
    return Array.from({ length: count }, (_, i) => {
      const element = shape('path');
      into.append(element);
      return {
        element,
        x: 8 + ((i + 0.15 + 0.7 * roll()) * (width - 16)) / count,
        half: (1.8 + depth * 0.06) * (0.7 + 0.6 * roll()),
        long: longest * (0.25 + 0.75 * roll()),
        start: 0.25 + 0.35 * roll(),
      };
    });
  }

  /** Gives each layer a color for every place along the edge, instead of a single one. */
  function wet() {
    const count = Math.max(2, Math.round(width / BLOT) + 1);
    colored = layers.map(({ paper }, layer) => {
      const id = `heap-${seed}-${layer}`;
      const old = colored[layer];
      old?.gradient.remove();
      const gradient = shape('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x2: `${width}` });
      const blots = Array.from({ length: count }, (_, i) => {
        gradient.append(shape('stop', { offset: (i / (count - 1)).toFixed(4) }));
        const before = old?.blots[Math.round((i / (count - 1)) * (old.blots.length - 1))];
        return before ?? gsap.utils.splitColor(colors[layer]);
      });
      svg.append(gradient);
      paper.setAttribute('fill', `url(#${id})`);
      return { gradient, blots };
    });
  }

  /** The drops of paint reach further and further, and turn what they reach into their color. */
  function spread(seconds: number) {
    for (const drop of spreading) {
      drop.age += seconds;
      const far = reach * (0.2 + 0.8 * Math.sqrt(clamp(drop.age / SPREAD)));
      colored.forEach(({ blots }, layer) => {
        blots.forEach((color, i) => {
          const away = (i * width) / (blots.length - 1) - drop.x;
          const soaked = 1 - Math.exp(-1.3 * seconds * Math.exp(-((away / far) ** 4)));
          if (soaked < 0.001) return;
          blots[i] = color.map((now, part) => now + (drop.paint[layer][part] - now) * soaked);
        });
      });
    }
    spreading = spreading.filter(({ age }) => age < SPREAD);
  }

  function draw() {
    const x = (i: number) => (i / full.count) * width;
    // Even a thin heap already rounds off the edge.
    const lie = (slope: number[], i: number) => edge[i] + (slope[i] - edge[i]) * clamp(grown[i] * 5);
    const tops = (heights: number[]) => heights.map((height, i) => lie(slopes.above, i) - height * grown[i]);
    const outline = (heights: number[], drop: number) => {
      const over = heights.map((y, i): Point => [x(i), y]);
      const back = under.map((y, i): Point => [x(i), y + drop * grown[i]]).reverse();
      return `M0 ${over[0][1].toFixed(1)}${line(over)}L${width} ${back[0][1].toFixed(1)}${line(back)}Z`;
    };
    top = tops(full.front);
    under = full.low.map((low, i) => lie(slopes.below, i) + low * grown[i]);
    // The paper behind also shows a little below the one in front, as its shadow.
    layers[0].paper.setAttribute('d', outline(tops(full.behind), 1.5));
    layers[1].paper.setAttribute('d', outline(top, 0));

    for (const { gradient, blots } of colored) {
      blots.forEach((color, i) =>
        gradient.children[i].setAttribute('stop-color', `rgb(${color.map(Math.round).join()})`),
      );
    }

    for (const { x, half, long, start, element } of drops) {
      const here = between(grown, place(x));
      const run = long * clamp((here - start) / (1 - start));
      const from = between(under, place(x)) - 1.5;
      const bend = Math.min(half * 2.5, run);
      const [left, right] = [x - half, x + half];
      const path = [
        `M${left - half * 1.8} ${from}Q${left} ${from} ${left} ${from + bend}V${from + run}`,
        `A${half} ${half} 0 0 0 ${right} ${from + run}V${from + bend}Q${right} ${from} ${right + half * 1.8} ${from}Z`,
      ];
      element.setAttribute('d', run ? path.join('').replace(/\.\d+/g, (digits) => digits.slice(0, 3)) : '');
    }

    // On a small heap, what stays gets a little smaller.
    const most = 16 + depth * 0.5;
    for (const { at, size, turn, squash, opacity, stays, age, element } of resting) {
      const x = at * width;
      const sunk = stays ? 0 : clamp(age / SINK);
      const across = (size > most ? most + (size - most) * Math.exp(-age * 3) : size) / 2;
      const y = between(top, place(x)) + sunk * across;
      const angle = ((turn * 180) / Math.PI).toFixed(0);
      element.setAttribute(
        'transform',
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle}) scale(${(across * squash).toFixed(2)} ${across.toFixed(2)})`,
      );
      element.setAttribute('opacity', (opacity * (1 - sunk)).toFixed(2));
    }
  }

  return {
    /** The height of its surface at x, from the edge of the element. Up is negative. */
    top: (x: number) => between(top, place(x)),
    /** How full it is at x, from 0 to 1. */
    fullness: (x: number) => between(goal, place(x)),

    resize(to: number) {
      if (!to || to === width) return;
      width = to;
      const roll = dice(seed);
      full = plan(width, bank, roll);
      const stretch = (list: number[]) =>
        Array.from({ length: full.count + 1 }, (_, i) => between(list, (i / full.count) * (list.length - 1)));
      grown = stretch(grown);
      goal = stretch(goal);
      edge = stretch(edge);
      slopes = { above: stretch(slopes.above), below: stretch(slopes.below) };
      if (colored.length) wet();
      if (drips) {
        for (const { runs } of layers) runs.replaceChildren();
        drops = [
          ...melt(layers[0].runs, depth * 2.4 + 14, depth * 0.95, roll),
          ...melt(layers[1].runs, depth * 1.3 + 10, depth * 0.8, roll),
        ];
      }
      draw();
    },

    /** Lies on an edge that is not straight, and that may move. */
    follow(height: (x: number) => number) {
      const now = edge.map((_, i) => height((i / full.count) * width));
      if (now.every((y, i) => Math.abs(y - edge[i]) < 0.1)) return;
      edge = now;
      const below = drape(
        now.map((y) => -y),
        FOLD.below,
      );
      slopes = { above: drape(now, FOLD.above), below: below.map((y) => -y) };
      draw();
    },

    /** Swells around x, and takes on its paint. It can be a little past the end, on the element next to it. */
    swell(x: number, { size, paint }: Landed) {
      if (paint && x > -reach && x < width + reach) {
        if (!colored.length) wet();
        spreading.push({ x, paint: paint.map((color) => gsap.utils.splitColor(color)), age: 0 });
      }
      const strength = Math.min(0.7, 0.22 + size / 55);
      goal = goal.map((now, i) => {
        const away = ((i / full.count) * width - x) / reach;
        const next = 1 - (1 - now) * (1 - strength * Math.exp(-away * away));
        return next > 0.96 ? 1 : next;
      });
      busy = true;
    },

    rest(x: number, landed: Landed) {
      const kept = resting.filter(({ stays }) => stays);
      const room = 16 + depth * 0.55;
      const stays = landed.stays && kept.every(({ at }) => Math.abs(at * width - x) > room);
      const element = shape('image', { href: landed.link, x: '-1', y: '-1', width: '2', height: '2' });
      // Every other one that stays is stuck behind the front layer, and what sinks in goes there too.
      (stays && kept.length % 2 ? loose : stuck).append(element);
      resting.push({ ...landed, at: x / width, stays, age: 0, element });
      busy = true;
    },

    step(passed: number) {
      if (!busy) return;
      waited += passed;
      if (waited < PAUSE) return;
      const seconds = waited;
      waited = 0;
      const ease = 1 - Math.exp(-seconds / SWELL);
      let moving = false;
      grown = grown.map((now, i) => {
        if (goal[i] - now < 0.002) return goal[i];
        moving = true;
        return now + (goal[i] - now) * ease;
      });
      spread(seconds);
      if (spreading.length) moving = true;
      for (const one of resting) {
        one.age += seconds;
        if (one.age < SINK) moving = true;
        else if (!one.stays) one.element.remove();
      }
      resting = resting.filter(({ stays, age }) => stays || age < SINK);
      busy = moving;
      draw();
    },
  };
}
