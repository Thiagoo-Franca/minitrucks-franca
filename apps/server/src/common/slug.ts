export function slugify(value: string, fallback = 'item'): string {
  const slug = value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 240)
    .replace(/-+$/g, '');

  return slug || fallback;
}

export function nextAvailableSlug(
  base: string,
  existingSlugs: string[],
): string {
  const slugs = new Set(existingSlugs);

  if (!slugs.has(base)) {
    return base;
  }

  let suffix = 2;
  while (slugs.has(`${base}-${suffix}`)) {
    suffix += 1;
  }

  return `${base}-${suffix}`;
}
