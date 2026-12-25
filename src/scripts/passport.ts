import { calm, find, findAll } from './page';

const passport = find('.passport');
const pages = findAll('.visas > div');
const stamps = findAll('.stamp-grid button');

stamps.forEach((stamp, picked) =>
  stamp.addEventListener('click', () => {
    pages.forEach((page, i) => page.classList.toggle('on', i === picked));
    stamps.forEach((other, i) => {
      other.classList.toggle('on', i === picked);
      other.setAttribute('aria-pressed', String(i === picked));
    });
  }),
);

/** It waits shut, then opens once when the visitor reaches it, and the stamps land one by one. */
if (!calm) {
  passport.classList.add('shut');
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      setTimeout(() => passport.classList.replace('shut', 'opening'), 250);
      setTimeout(() => passport.classList.remove('opening'), 2300);
    },
    { rootMargin: '0px 0px -45% 0px' },
  );
  seen.observe(passport);
}
