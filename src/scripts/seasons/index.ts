import { calm } from '../page';
import { fill } from './air';
import { autumn } from './autumn';
import { settle } from './ledges';
import { spring } from './spring';
import { summer } from './summer';
import { winter } from './winter';

/**
 * Something falls over the whole page and settles on the edges below: snow in winter, petals in spring,
 * parasols and slices of fruit in summer, leaves in autumn. Add ?season=spring to the address to see one early.
 */
const seasons = new Map(Object.entries({ winter, spring, summer, autumn }));

const asked = new URLSearchParams(location.search).get('season') ?? '';
const now = [...seasons.values()][Math.floor(((new Date().getMonth() + 1) % 12) / 3)];
const season = seasons.get(asked) ?? now;

if (!calm) {
  fill(season.air);
  settle(season.ledge);
}
