export { nextAvailableSlug } from '../../common/slug.js';

import { slugify as createSlug } from '../../common/slug.js';

export function slugify(value: string): string {
  return createSlug(value, 'miniatura');
}
