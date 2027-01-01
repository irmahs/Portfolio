import { calm, find, root } from '../page';
import { type Air, fill } from './air';
import { autumn } from './autumn';
import { birthday, isBirthday } from './birthday';
import type { Look } from './heap';
import { settle } from './ledges';
import { spring } from './spring';
import { summer } from './summer';
import { winter } from './winter';

interface Season {
  air: Air;
  look: Look;
  /** Something that happens once, at the start. */
  start?: () => void;
  /** Words for everyone, also for visitors who asked for less motion. */
  greet?: () => void;
}

/**
 * Something falls over the whole page and piles up on the edges it lands on: snow in winter, cherry blossom in spring,
 * slices of citrus fruit in summer, leaves in autumn. On Irma's birthday, the snow turns into confetti.
 * Add ?season=spring to the address to see one early, or ?season=birthday.
 */
const year = [winter, spring, summer, autumn];
const seasons = new Map<string, Season>(Object.entries({ winter, spring, summer, autumn, birthday }));

const asked = new URLSearchParams(location.search).get('season') ?? '';
const today = new Date();
const now = isBirthday(today) ? birthday : year[Math.floor(((today.getMonth() + 1) % 12) / 3)];
const season: Season = seasons.get(asked) ?? now;

const button = find('.season');
let started = false;

function show(on: boolean) {
  button.setAttribute('aria-pressed', `${on}`);
  root.classList.toggle('plain', !on);
  if (!on || started) return;
  started = true;
  fill(season.air, settle(season.look));
  season.start?.();
  season.greet?.();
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
if (calm) season.greet?.();
else show(stored() !== 'off');
