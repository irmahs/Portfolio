import { calm, find } from './page';

/**
 * The cards wait face down (hold) and turn over when they are in view (play). The last one wiggles first,
 * and a visitor who clicks it does not have to wait (peek). They fold again when scrolled away (fold).
 */
type State = '' | 'hold' | 'play' | 'peek' | 'fold';

const section = find('.contact');
const last = find('.card-3');
const airplane = find('.airplane');
const LAST_CARD_TURNS_AT = 2300;

let open = false;
let started = 0;

function set(state: State) {
  section.classList.remove('hold', 'play', 'peek', 'fold');
  if (state) section.classList.add(state);
}

function play() {
  // The paper airplane flies out of the last card, wherever that card is on this screen.
  const from = last.getBoundingClientRect();
  const to = airplane.getBoundingClientRect();
  const scale = to.width / 580 || 1;
  airplane.style.setProperty('--fx', `${(from.left + from.width / 2 - to.left) / scale - 430}px`);
  airplane.style.setProperty('--fy', `${(from.top + from.height * 0.72 - to.top) / scale - 129}px`);
  started = Date.now();
  set('play');
}

find('[data-contact]').addEventListener('click', (event) => {
  event.preventDefault();
  open = true;
  set('');
  section.scrollIntoView({ block: 'end', behavior: 'instant' });
  find('.email').focus({ preventScroll: true });
});

if (!calm) {
  set('hold');
  last.addEventListener('click', () => {
    if (section.classList.contains('play') && Date.now() - started < LAST_CARD_TURNS_AT) set('peek');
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
            set('fold');
          }
        } else if (!open && isIntersecting) {
          // Straight to the bottom, past the cards: show everything.
          open = true;
          set('');
        }
      }
    },
    { threshold: [0, 0.35, 0.6] },
  );
  seen.observe(last);
  seen.observe(airplane);
}
