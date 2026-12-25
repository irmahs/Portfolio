/** A plain string reads the same in both languages. */
export type Text = string | { en: string; fr: string };

export const en = (text: Text) => (typeof text === 'string' ? text : text.en);

/** An attribute in both languages: src/scripts/language.ts swaps it when the language changes. */
export const attr = <Name extends string>(name: Name, text: Text) =>
  ({
    [name]: en(text),
    ...(typeof text !== 'string' && { 'data-translate': name, 'data-en': text.en, 'data-fr': text.fr }),
  }) as Record<Name, string>;
