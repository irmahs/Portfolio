import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { root } from './page';

gsap.registerPlugin(CustomEase);

/** An ease written with the same four numbers as CSS cubic-bezier(), so cubic-bezier.com can preview it. */
export const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const points = [x1, y1, x2, y2].join();
  return CustomEase.create(points, points);
};

/** The eases used in several places. */
export const SOFT = curve(0.25, 0.1, 0.25, 1);
export const SETTLE = curve(0.05, 0.7, 0.1, 1);

/** When the page appears, in seconds from the start of the opening. */
export const PAGE = 3.8;

gsap.defaults({ ease: SOFT });

/** Runs something this many seconds after the page has appeared, or at once if there is no opening. */
export const opened = (seconds: number, then: () => void) =>
  gsap.delayedCall(root.classList.contains('opening') ? PAGE + seconds : 0, then);

export { gsap };
