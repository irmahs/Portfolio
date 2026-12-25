export const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function find<T extends Element = HTMLElement>(selector: string, inside: ParentNode = document): T {
  const element = inside.querySelector<T>(selector);
  if (!element) throw new Error(`${selector} is not on the page`);
  return element;
}

export const findAll = <T extends Element = HTMLElement>(selector: string, inside: ParentNode = document) => [
  ...inside.querySelectorAll<T>(selector),
];
