import { SETTLE, curve, gsap } from './motion';
import { calm, find, findAll } from './page';

const passport = find('.passport');
const pages = findAll('.visas > div');
const stamps = findAll('.stamp-grid button');

/** A hand stamps the page of the app that was picked. */
function press(page: HTMLElement) {
  if (calm) return;
  const hand = find('.hand-stamp', page);
  gsap.killTweensOf(hand);
  gsap
    .timeline()
    .set(hand, { opacity: 0, y: -90 })
    .to(hand, { opacity: 1, duration: 0.12, ease: curve(0.4, 0, 0.2, 1) }, 0)
    .to(hand, { y: 0, duration: 0.3, ease: curve(0.4, 0, 0.2, 1) }, 0)
    .fromTo(find('.visa-stamp', page), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.3)
    .to(hand, { opacity: 0, y: -110, duration: 0.38, ease: curve(0.2, 0, 0, 1) }, 0.42);
}

stamps.forEach((stamp, picked) =>
  stamp.addEventListener('click', () => {
    if (!pages[picked].classList.contains('on')) press(pages[picked]);
    pages.forEach((page, i) => page.classList.toggle('on', i === picked));
    stamps.forEach((other, i) => {
      other.classList.toggle('on', i === picked);
      other.setAttribute('aria-pressed', String(i === picked));
    });
  }),
);

/** It waits shut, then opens once when the visitor reaches it, and the stamps land one by one. */
function opens(wide: boolean) {
  const swing = { duration: 1, ease: curve(0.2, 0, 0, 1) };
  const grid = find('.stamp-grid');
  const timeline = gsap
    .timeline({
      paused: true,
      onStart: () => {
        passport.classList.remove('shut');
        press(find('.visas .on'));
      },
    })
    .from(passport, { xPercent: wide ? -25 : 0, clearProps: 'transform', ...swing }, 0)
    .from(
      '.passport-left',
      { [wide ? 'rotationY' : 'rotationX']: wide ? 179.9 : -179.9, clearProps: 'transform', ...swing },
      0,
    )
    .from(
      '.stamp-art',
      { opacity: 0, scale: 1.5, duration: 0.24, stagger: 0.13, ease: curve(0.5, 0, 1, 0.6) },
      0.95,
    )
    // The white paper behind the picked stamp comes after the stamp itself.
    .fromTo(grid, { '--picked': 0 }, { '--picked': 1, duration: 0.2, ease: SETTLE }, 1.15);
  passport.classList.add('shut');
  return timeline;
}

if (!calm) {
  let opened = false;
  // On a phone it opens upwards instead of sideways, so it starts again if the screen changes.
  gsap.matchMedia().add({ wide: '(min-width: 821px)', phone: '(max-width: 820px)' }, ({ conditions }) => {
    if (opened) return;
    const timeline = opens(Boolean(conditions?.wide));
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        seen.disconnect();
        opened = true;
        gsap.delayedCall(0.25, () => timeline.play());
      },
      { rootMargin: '0px 0px -45% 0px' },
    );
    seen.observe(passport);
    return () => {
      seen.disconnect();
      passport.classList.remove('shut');
    };
  });
}
