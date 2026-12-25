import { curve, gsap } from './motion';
import { calm, find, findAll } from './page';

/**
 * The cards wait face down and turn over when they are in view. The last one wiggles first, and a visitor
 * who clicks it does not have to wait. They fold again when scrolled away.
 */
const section = find('.contact');
const last = find('.card-3');
const airplane = find<SVGSVGElement>('.airplane');
const flyer = find('.flyer');
const trail = find('.trail');
const faces = findAll('.card > div');

/** The point the airplane turns around, in the units of src/art/airplane.svg. */
const PIVOT = { x: 410, y: 169 };
const CARD = curve(0.4, 0.1, 0.2, 1);
const FLY = curve(0.2, 0.7, 0.3, 1);

let open = false;
let now: gsap.core.Timeline | undefined;

function faceDown() {
  now?.kill();
  gsap.set(faces, { rotationY: 0 });
  gsap.set(last, { rotation: 0, cursor: '' });
  gsap.set([flyer, trail], { opacity: 0 });
}

function play() {
  faceDown();
  // The paper airplane flies out of the last card, wherever that card is on this screen.
  const from = last.getBoundingClientRect();
  const to = airplane.getBoundingClientRect();
  const box = airplane.viewBox.baseVal;
  const scale = to.width / box.width || 1;
  const x = (from.left + from.width / 2 - to.left) / scale + box.x - PIVOT.x;
  const y = (from.top + from.height * 0.72 - to.top) / scale + box.y - PIVOT.y;

  now = gsap
    .timeline()
    .to(faces[0], { rotationY: 180, duration: 0.55, ease: CARD }, 0.1)
    .to(faces[1], { rotationY: 180, duration: 0.55, ease: CARD }, 0.55)
    .set(last, { cursor: 'pointer' }, 0)
    .to(
      last,
      {
        keyframes: {
          '14%': { rotation: -6 },
          '30%': { rotation: 6 },
          '46%': { rotation: -5 },
          '62%': { rotation: 5 },
          '80%': { rotation: -2 },
          '100%': { rotation: 0 },
          easeEach: 'sine.inOut',
        },
        ease: 'none',
        duration: 1.1,
      },
      1.2,
    )
    .addLabel('last card', 2.3)
    .set(last, { cursor: '' }, 'last card')
    .to(faces[2], { rotationY: 180, duration: 0.6, ease: CARD }, 'last card')
    .set(flyer, { x, y, rotation: 0, scale: 0.4, svgOrigin: `${PIVOT.x} ${PIVOT.y}` }, 'last card')
    .to(flyer, { opacity: 1, duration: 0.19, ease: FLY }, 'last card+=0.45')
    .to(
      flyer,
      { x: x * 0.2 + 40, y: y * 0.3 + 90, rotation: 38, scale: 0.8, duration: 0.88, ease: FLY },
      'last card+=0.45',
    )
    .to(flyer, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.72, ease: FLY }, 'last card+=1.33')
    .to(trail, { opacity: 1, duration: 0.5 }, 'last card+=1.55');
}

function fold() {
  now?.kill();
  now = gsap
    .timeline({ onComplete: faceDown })
    .to(faces, { rotationY: 0, duration: 0.35, ease: CARD }, 0)
    .to(last, { rotation: 0, duration: 0.35, ease: CARD }, 0)
    .to([flyer, trail], { opacity: 0, duration: 0.3 }, 0);
}

function showAll() {
  now?.kill();
  gsap.set([...faces, last, flyer, trail], { clearProps: 'all' });
}

find('[data-contact]').addEventListener('click', (event) => {
  event.preventDefault();
  open = true;
  showAll();
  section.scrollIntoView({ block: 'end', behavior: 'instant' });
  find('.email').focus({ preventScroll: true });
});

if (!calm) {
  faceDown();
  last.addEventListener('click', () => {
    if (now && now.time() < now.labels['last card']) now.play('last card');
  });
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio, isIntersecting, boundingClientRect } of entries) {
        if (target === last) {
          if (!open && intersectionRatio >= 0.6) {
            open = true;
            play();
          } else if (open && intersectionRatio < 0.35 && boundingClientRect.top > 0) {
            open = false;
            fold();
          }
        } else if (!open && isIntersecting) {
          // Straight to the bottom, past the cards: show everything.
          open = true;
          showAll();
        }
      }
    },
    { threshold: [0, 0.35, 0.6] },
  );
  seen.observe(last);
  seen.observe(airplane);
}
