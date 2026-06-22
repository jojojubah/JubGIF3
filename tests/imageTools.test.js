import { describe, it, expect } from 'vitest';
import { buildImageEffectsFilter } from '../src/modules/imageTools.js';

describe('imageTools', () => {
  describe('buildImageEffectsFilter', () => {
    it('builds mirror and rotate filters', () => {
      const filters = buildImageEffectsFilter({
        mirror: 'vflip',
        rotate: '180',
      });

      expect(filters).toContain('vflip');
      expect(filters).toContain('transpose=2,transpose=2');
    });

    it('returns empty array when no effects selected', () => {
      const filters = buildImageEffectsFilter({
        mirror: 'none',
        rotate: '0',
      });

      expect(filters).toEqual([]);
    });
  });
});
