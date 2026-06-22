import { describe, it, expect } from 'vitest';
import { buildVideoEffectsFilter } from '../src/modules/converter.js';

describe('converter', () => {
  describe('buildVideoEffectsFilter', () => {
    it('builds filters for speed, reverse, mirror, and rotate', () => {
      const filters = buildVideoEffectsFilter({
        speed: '1.5',
        reverse: true,
        mirror: 'hflip',
        rotate: '90',
      });

      expect(filters).toContain('setpts=0.6666666666666666*PTS');
      expect(filters).toContain('reverse');
      expect(filters).toContain('hflip');
      expect(filters).toContain('transpose=1');
    });

    it('returns empty array when no effects selected', () => {
      const filters = buildVideoEffectsFilter({
        speed: '1',
        reverse: false,
        mirror: 'none',
        rotate: '0',
      });

      expect(filters).toEqual([]);
    });
  });
});
