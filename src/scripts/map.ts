import { find, findAll } from './page';

const hero = find('.hero');
const pin = find('.pin');
const map = find('.map');
const box = find('.mapbox');
const unfold = find('.unfold');
const panels = findAll('.panel');
const buttons = findAll('.city');
const stops = findAll('.stop');

let current = 0;
/** Until then, scrolling does not pick a city: the map is on its way to the one that was clicked. */
let busyUntil = 0;

function show(city: number) {
  current = city;
  panels.forEach((panel, i) => {
    panel.classList.toggle('on', i === city);
    panel.classList.toggle('raised', i === city);
    buttons[i].setAttribute('aria-expanded', String(i === city));
    stops[i].hidden = i !== city;
  });
}

/**
 * How far through the trip the visitor has scrolled, from 0 to 1. On a wide screen the hero stays still
 * while the page scrolls past it; on a phone the map itself scrolls sideways.
 */
function progress() {
  const down = pin.offsetHeight - hero.offsetHeight;
  if (down > 50) {
    const top = Math.min(0, innerHeight - 700);
    return { down, side: 0, at: (top - pin.getBoundingClientRect().top) / down };
  }
  const side = box.scrollWidth - box.clientWidth;
  return side > 20 ? { down: 0, side, at: box.scrollLeft / side } : null;
}

function follow() {
  const scroll = progress();
  if (!scroll || Date.now() < busyUntil) return;
  const city = Math.max(0, Math.min(panels.length - 1, Math.floor(scroll.at * panels.length)));
  if (city !== current) show(city);
}

function pick(city: number) {
  show(city);
  const scroll = progress();
  if (!scroll) return;
  const middle = (city + 0.5) / panels.length;
  if (scroll.side) {
    busyUntil = Date.now() + 800;
    box.scrollTo({ left: scroll.side * middle, behavior: 'smooth' });
  } else if (scroll.at > -0.05 && scroll.at < 1.05) {
    scrollBy({ top: (middle - scroll.at) * scroll.down, behavior: 'instant' });
  }
}

/** Tells the opening where the map is, so the unfolded paper lands exactly on it. */
function aim() {
  let y = 0;
  for (let e: HTMLElement | null = map; e && e !== hero; e = e.offsetParent as HTMLElement | null)
    y += e.offsetTop;
  unfold.style.setProperty('--hb', `${hero.offsetHeight}px`);
  unfold.style.setProperty('--dy', `${y + map.offsetHeight / 2 - unfold.offsetHeight / 2}px`);
}

aim();
const resized = new ResizeObserver(aim);
resized.observe(hero);
resized.observe(find('.intro'));

let waiting = false;
const onScroll = () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    follow();
  });
};
addEventListener('scroll', onScroll, { passive: true });
box.addEventListener('scroll', onScroll, { passive: true });
buttons.forEach((button, i) => button.addEventListener('click', () => pick(i)));
