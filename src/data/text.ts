/** A plain string reads the same in both languages. */
export type Text = string | { en: string; fr: string };

export const en = (text: Text) => (typeof text === 'string' ? text : text.en);
export const fr = (text: Text) => (typeof text === 'string' ? text : text.fr);

/** An attribute in both languages: src/scripts/language.ts swaps it when the language changes. */
export const attr = (name: string, text: Text) =>
  typeof text === 'string'
    ? { [name]: text }
    : { [name]: text.en, 'data-translate': name, 'data-en': text.en, 'data-fr': text.fr };
