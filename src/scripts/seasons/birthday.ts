import { burst, confetti } from './confetti';
import { winter } from './winter';
import { wish } from './wish';

/** Irma's birthday, where the visitor is: the 2nd of January. */
export const isBirthday = (now: Date) => now.getMonth() === 0 && now.getDate() === 2;

/** Snow that slowly turns into confetti, after a burst of it. The confetti colors the piles where it lands. */
export const birthday = {
  air: { ...winter.air, guests: { pieces: confetti, from: 0.15, takeover: 120 } },
  look: winter.look,
  start: burst,
  greet: wish,
};
