import { SETTLE, curve, gsap } from './motion';
import { calm, find, findAll } from './page';

const passport = find('.passport');
const pages = findAll('.visas > div');
const stamps = findAll('.stamp-grid button');

/** A hand stamps the page of the app that was picked. */
function press(page: HTMLElement) {
  if (calm) return;
  const hand = find('.hand-stamp', page);
  const ink = find('.visa-stamp', page);
  gsap.killTweensOf([hand, ink]);
  gsap
    .timeline()
    .set(hand, { opacity: 0, y: -90 })
    .to(hand, { opacity: 1, duration: 0.12, ease: curve(0.4, 0, 0.2, 1) }, 0)
    .to(hand, { y: 0, duration: 0.3, ease: curve(0.4, 0, 0.2, 1) }, 0)
    .fromTo(ink, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.3)
    .to(hand, { opacity: 0, y: -110, duration: 0.38, ease: curve(0.2, 0, 0, 1) }, 0.42);
}

stamps.forEach((stamp, picked) =>
  stamp.addEventListener('click', () => {
    if (!pages[picked].classList.contains('on')) press(pages[picked]);
    pages.forEach((page, i) => page.classList.toggle('on', i === picked));
    stamps.forEach((other, i) => {
      other.setAttribute('aria-pressed', String(i === picked));
    });
  }),
);

const phone = matchMedia('(max-width: 820px)').matches;

/**
 * It waits shut, then opens once when the visitor reaches it, and the stamps land one by one.
 * On a phone it is open from the start.
 */
if (!calm && !phone) {
  const opening = gsap
    .timeline({
      paused: true,
      onStart: () => {
        passport.classList.remove('shut');
        press(find('.visas .on'));
      },
    })
    .fromTo(passport, { '--shut': 1 }, { '--shut': 0, duration: 1, ease: curve(0.2, 0, 0, 1) }, 0)
    .from(
      '.stamp-art',
      { opacity: 0, scale: 1.5, duration: 0.24, stagger: 0.13, ease: curve(0.5, 0, 1, 0.6) },
      0.95,
    )
    // The white paper behind the picked stamp comes after the stamp itself.
    .fromTo('.stamp-grid', { '--picked': 0 }, { '--picked': 1, duration: 0.2, ease: SETTLE }, 1.15);
  passport.classList.add('shut');

  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      gsap.delayedCall(0.25, () => opening.play());
    },
    { rootMargin: '0px 0px -45% 0px' },
  );
  seen.observe(passport);
}
