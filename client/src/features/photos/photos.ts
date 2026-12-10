import { PHOTOS, type Photo } from './photos.generated';

export type { Photo };

/** The photo for a dessert, or null when we don't have a free-licensed one yet. */
export function photoFor(slug: string): Photo | null {
  return PHOTOS[slug] ?? null;
}

/** Every credited photo, for the credits page. */
export function allPhotos(): [string, Photo][] {
  return Object.entries(PHOTOS).sort(([a], [b]) => a.localeCompare(b));
}
