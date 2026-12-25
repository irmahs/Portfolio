import { calm, find, findAll, root } from './page';

const EASE = 'cubic-bezier(.2,0,0,1)';
const button = find('.language');

let french = root.classList.contains('to-fr');
let timer = 0;

/** Everything CSS cannot swap by itself: the page's language, and the text in attributes. */
function translate() {
  root.lang = french ? 'fr' : 'en';
  for (const element of findAll('[data-translate]')) {
    element.setAttribute(element.dataset.translate!, (french ? element.dataset.fr : element.dataset.en)!);
  }
}

function label() {
  const text = french ? 'Switch to English' : 'Passer en français';
  button.setAttribute('aria-label', text);
  button.title = text;
}

/** Blocks whose size changes with the language ease to their new size instead of jumping. */
function resize(change: () => void) {
  const before = findAll('.btn, .story, .ticket, .leaderboard').map(
    (block) => [block, block.offsetWidth, block.offsetHeight] as const,
  );
  change();
  for (const [block, width, height] of before) {
    if (block.offsetWidth === width && block.offsetHeight === height) continue;
    const steps = block.matches('.btn')
      ? [width, block.offsetWidth].map((w) => ({
          width: `${w}px`,
          boxSizing: 'border-box',
          whiteSpace: 'nowrap',
        }))
      : [height, block.offsetHeight].map((h) => ({
          height: `${h}px`,
          minHeight: 0,
          boxSizing: 'border-box',
        }));
    block.animate(steps, { duration: 300, easing: EASE });
  }
}

button.addEventListener('click', () => {
  french = !french;
  try {
    localStorage.setItem('lang', french ? 'fr' : 'en');
  } catch {
    // The browser blocks storage: the language still changes, but is not remembered.
  }
  root.classList.toggle('to-fr', french);
  label();
  clearTimeout(timer);
  if (calm) return translate();
  // The old text fades out, the page changes language, then the new text fades in.
  root.classList.add('switching');
  timer = window.setTimeout(() => {
    resize(translate);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('switching')));
  }, 170);
});

if (french) translate();
label();
