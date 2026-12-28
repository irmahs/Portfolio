import { burst, confetti, scraps } from './confetti';
import { winter } from './winter';

/** Irma's birthday, where the visitor is: the 2nd of January. */
export const isBirthday = (now: Date) => now.getMonth() === 0 && now.getDate() === 2;

/** Snow that slowly turns into confetti, in the air and in the piles, after a burst of it. */
export const birthday = {
  air: { ...winter.air, guests: { pieces: confetti, from: 0.15, takeover: 120 } },
  look: { ...winter.look, turns: { colors: ['#f986a4', '#ffd95f'], covers: () => scraps(6) } },
  start: burst,
} as const;
