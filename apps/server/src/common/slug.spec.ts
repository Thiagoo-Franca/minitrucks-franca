import { nextAvailableSlug, slugify } from './slug.js';

describe('slug helpers', () => {
  it('slugifies accents, punctuation and repeated separators', () => {
    expect(slugify('  Caminhão — Edição São Paulo!! ')).toBe(
      'caminhao-edicao-sao-paulo',
    );
  });

  it('uses the provided fallback when no slug characters remain', () => {
    expect(slugify('!!!', 'categoria')).toBe('categoria');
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
