export const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function find<T extends Element = HTMLElement>(selector: string, inside: ParentNode = document) {
  const element = inside.querySelector<T>(selector);
  if (!element) throw new Error(`${selector} is not on the page`);
  return element;
}

export const findAll = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
