import { describe, it, expect } from 'vitest';
import {
  getImageWatermarkPosition,
  getTextWatermarkPosition,
  getAvailablePositions,
} from '../src/utils/watermarkPositions.js';

describe('watermarkPositions', () => {
  describe('getImageWatermarkPosition', () => {
    it('should return correct position for top-left', () => {
      expect(getImageWatermarkPosition('top-left')).toBe('overlay=10:10');
    });

    it('should return correct position for top-center', () => {
      const result = getImageWatermarkPosition('top-center');
      expect(result).toContain('(main_w-overlay_w)/2');
      expect(result).toContain(':10');
    });

    it('should return correct position for bottom-right', () => {
      const result = getImageWatermarkPosition('bottom-right');
      expect(result).toContain('main_w-overlay_w-10');
      expect(result).toContain('main_h-overlay_h-10');
    });

    it('should return center as default for invalid position', () => {
      const result = getImageWatermarkPosition('invalid-position');
      expect(result).toBe('overlay=(main_w-overlay_w)/2:(main_h-overlay_h)/2');
    });

    it('should handle center position', () => {
      const result = getImageWatermarkPosition('center');
      expect(result).toBe('overlay=(main_w-overlay_w)/2:(main_h-overlay_h)/2');
    });
  });

  describe('getTextWatermarkPosition', () => {
    it('should return correct position for top-left', () => {
      expect(getTextWatermarkPosition('top-left')).toBe('x=10:y=30');
    });

    it('should return correct position for bottom-right', () => {
      expect(getTextWatermarkPosition('bottom-right')).toBe('x=w-text_w-10:y=h-text_h-10');
    });

    it('should return correct position for center', () => {
      expect(getTextWatermarkPosition('center')).toBe('x=(w-text_w)/2:y=(h-text_h)/2');
    });

    it('should return center as default for invalid position', () => {
      const result = getTextWatermarkPosition('invalid-position');
      expect(result).toBe('x=(w-text_w)/2:y=(h-text_h)/2');
    });

    it('should use different top padding than image watermarks', () => {
      const imagePos = getImageWatermarkPosition('top-left');
      const textPos = getTextWatermarkPosition('top-left');

      // Text should have y=30, image should have :10
      expect(textPos).toContain(':y=30');
      expect(imagePos).toContain(':10');
    });
  });

  describe('getAvailablePositions', () => {
    it('should return 9 available positions', () => {
      const positions = getAvailablePositions();
      expect(positions).toHaveLength(9);
    });

    it('should include all expected positions', () => {
      const positions = getAvailablePositions();

      expect(positions).toContain('top-left');
      expect(positions).toContain('top-center');
      expect(positions).toContain('top-right');
      expect(positions).toContain('center-left');
      expect(positions).toContain('center');
      expect(positions).toContain('center-right');
      expect(positions).toContain('bottom-left');
      expect(positions).toContain('bottom-center');
      expect(positions).toContain('bottom-right');
    });

    it('should return an array', () => {
      const positions = getAvailablePositions();
      expect(Array.isArray(positions)).toBe(true);
    });
  });
});
