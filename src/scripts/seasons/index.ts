import { calm, find, root } from '../page';
import { fill } from './air';
import { autumn } from './autumn';
import { settle } from './ledges';
import { spring } from './spring';
import { summer } from './summer';
import { winter } from './winter';

/**
 * Something falls over the whole page and piles up on the edges it lands on: snow in winter, cherry blossom in spring,
 * slices of citrus fruit in summer, leaves in autumn. Add ?season=spring to the address to see one early.
 */
const seasons = new Map(Object.entries({ winter, spring, summer, autumn }));

const asked = new URLSearchParams(location.search).get('season') ?? '';
const now = [...seasons.values()][Math.floor(((new Date().getMonth() + 1) % 12) / 3)];
const season = seasons.get(asked) ?? now;

const button = find('.season');
let started = false;

function show(on: boolean) {
  button.setAttribute('aria-pressed', `${on}`);
  root.classList.toggle('plain', !on);
  if (!on || started) return;
  started = true;
  fill(season.air, settle(season.look));
}

function stored() {
  try {
    return localStorage.getItem('decorations');
  } catch {
    return null;
  }
}

button.addEventListener('click', () => {
  const on = button.getAttribute('aria-pressed') !== 'true';
  try {
    localStorage.setItem('decorations', on ? 'on' : 'off');
  } catch {
    // The browser blocks storage: the choice still works, but is not remembered.
  }
  show(on);
});

// Visitors who asked for less motion get neither the decorations nor the button.
if (!calm) show(stored() !== 'off');
