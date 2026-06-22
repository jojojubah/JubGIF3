import { describe, it, expect } from 'vitest';
import { validateFile, validateUrl } from '../src/utils/errorHandler.js';

describe('errorHandler', () => {
  describe('validateUrl', () => {
    it('rejects empty URLs', () => {
      const result = validateUrl('');
      expect(result.ok).toBe(false);
    });

    it('accepts valid https URLs', () => {
      const result = validateUrl('https://example.com/video');
      expect(result.ok).toBe(true);
      expect(result.url).toBeInstanceOf(URL);
    });
  });

  describe('validateFile', () => {
    it('rejects missing file', () => {
      const result = validateFile(null, ['image/']);
      expect(result.ok).toBe(false);
    });

    it('accepts valid image files', () => {
      const file = new File(['data'], 'test.png', { type: 'image/png' });
      const result = validateFile(file, ['image/']);
      expect(result.ok).toBe(true);
    });

    it('rejects files over size limit', () => {
      const bigBuffer = new Uint8Array(1024 * 1024 + 1);
      const file = new File([bigBuffer], 'big.bin', { type: 'application/octet-stream' });
      const result = validateFile(file, ['application/octet-stream'], 1);
      expect(result.ok).toBe(false);
    });
  });
});
