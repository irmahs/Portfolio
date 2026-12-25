import { SETTLE, curve, gsap } from './motion';
import { find, root } from './page';

/**
 * The folded paper spins in, unfolds corner by corner and lands exactly on the map. Then the page appears.
 * Times are in seconds from the start.
 */
const SPIN_IN = 0;
const UNFOLD = 0.85;
const LAND = 2.25;
const PAGE = 3.8;

/** On a phone the map is wider than the screen, so the folded paper starts centred on the part in view. */
const PHONE_MAP_WIDTH = 1240;

const hero = find('.hero');
const map = find('.map');
const unfold = find('.unfold');

/** How far the paper has to move down to cover the map. */
function distanceToMap() {
  let y = 0;
  for (let e: HTMLElement | null = map; e && e !== hero; e = e.offsetParent as HTMLElement | null)
    y += e.offsetTop;
  return y + map.offsetHeight / 2 - unfold.offsetHeight / 2;
}

function open() {
  const phone = matchMedia('(max-width: 820px)').matches;
  const folded = {
    x: phone ? innerWidth / 2 - PHONE_MAP_WIDTH / 2 : 0,
    scale: phone ? (0.84 * innerWidth) / PHONE_MAP_WIDTH : 0.33,
  };
  root.classList.replace('waiting', 'opening');

  gsap
    .timeline({ onComplete: () => root.classList.remove('opening') })
    .fromTo(
      '.sheet',
      { x: folded.x, yPercent: -50, scale: 0.03, rotation: -120 },
      { scale: folded.scale, rotation: 0, duration: 0.7, ease: curve(0.2, 1.1, 0.4, 1) },
      SPIN_IN,
    )
    .from('.flap', { '--fold': 1, duration: 0.75, stagger: 0.2, ease: curve(0.5, 0, 0.3, 1) }, UNFOLD)
    .to('.sheet', { x: 0, y: distanceToMap, scale: 1, duration: 1.43, ease: curve(0.6, 0, 0.1, 1) }, LAND)
    .to('.unfold .creases + .creases', { opacity: 0, duration: 1 }, LAND)
    .to(unfold, { backgroundColor: '#fff6d6', duration: 0.95 }, LAND + 0.08)

    // The real map is underneath: uncover the rest of the page, then fade the paper away.
    .set(unfold, { clipPath: () => `inset(${hero.offsetHeight}px 0 0)` }, PAGE - 0.03)
    .to(unfold, { autoAlpha: 0, duration: 0.33 }, PAGE - 0.03)
    .fromTo(
      map,
      { filter: 'drop-shadow(rgba(71, 82, 130, 0) 0px 16px 18px)' },
      { filter: 'drop-shadow(rgba(71, 82, 130, 0.24) 0px 16px 18px)', duration: 0.7, clearProps: 'filter' },
      PAGE,
    )
    .fromTo(
      map,
      { '--stand': 0 },
      { '--stand': 1, duration: 0.9, ease: SETTLE, clearProps: '--stand' },
      PAGE + 0.15,
    )
    .from('.shade', { opacity: 0, duration: 0.7, clearProps: 'opacity' }, PAGE + 0.15)
    .from(
      ['.intro .rise', '.language'],
      {
        opacity: 0,
        y: 26,
        duration: 1,
        stagger: 0.1,
        ease: curve(0.2, 0.8, 0.25, 1),
        clearProps: 'opacity,transform',
      },
      PAGE + 0.3,
    )
    .from('.track', { opacity: 0, duration: 0.6, clearProps: 'opacity' }, PAGE + 0.5)
    .from('.tag', { opacity: 0, duration: 0.6, clearProps: 'opacity' }, PAGE + 0.55)
    .from(
      '.story',
      { transformPerspective: 900, rotationX: -90, duration: 0.8, ease: SETTLE, clearProps: 'transform' },
      PAGE + 0.6,
    );
}

// The class is gone if the visitor prefers less motion, or if this script came so late that the page shows already.
if (root.classList.contains('waiting')) open();
