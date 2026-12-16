import { nextAvailableSlug, slugify } from './miniature-slug.js';

describe('miniature slug helpers', () => {
  it('slugifies accents, punctuation and repeated separators', () => {
    expect(slugify('  Caminhão — Edição São Paulo!! ')).toBe(
      'caminhao-edicao-sao-paulo',
    );
  });

  it('returns the base slug when it is available', () => {
    expect(nextAvailableSlug('caminhao', ['outro-modelo'])).toBe('caminhao');
  });

  it('returns the first available numeric suffix', () => {
    expect(nextAvailableSlug('caminhao', ['caminhao', 'caminhao-2'])).toBe(
      'caminhao-3',
    );
  });
});
