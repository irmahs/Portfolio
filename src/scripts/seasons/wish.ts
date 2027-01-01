import { opened } from '../motion';
import { find } from '../page';

/** How long the wish stays, in milliseconds. src/styles/wish.css fades it out just before. */
const STAYS = 8000;

/** Wishes Irma a happy birthday, once the page has opened. */
export function wish() {
  opened(1, () => {
    const place = find('.wishes');
    const text = find<HTMLTemplateElement>('template', place).content.cloneNode(true) as DocumentFragment;
    const shown = find('.wish', text);
    place.append(text);
    setTimeout(() => shown.remove(), STAYS);
  });
}
