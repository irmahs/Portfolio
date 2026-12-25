import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('../images/*.jpg', { import: 'default', eager: true });

/** A picture from src/images, by name. */
export function photo(name: string): ImageMetadata {
  const file = files[`../images/${name}.jpg`];
  if (!file) throw new Error(`There is no picture called ${name}`);
  return file;
}
