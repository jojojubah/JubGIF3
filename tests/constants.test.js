import { describe, it, expect } from 'vitest';
import {
  VIDEO_DEFAULTS,
  GIF_PALETTE,
  WATERMARK,
  AUDIO_QUALITY,
  VIDEO_RESOLUTIONS,
  ICON_SIZES,
  TOAST,
} from '../src/utils/constants.js';

describe('Constants', () => {
  describe('VIDEO_DEFAULTS', () => {
    it('should have valid default FPS', () => {
      expect(VIDEO_DEFAULTS.FPS).toBe(15);
      expect(VIDEO_DEFAULTS.FPS).toBeGreaterThan(0);
    });

    it('should have valid default width', () => {
      expect(VIDEO_DEFAULTS.WIDTH).toBe(480);
      expect(VIDEO_DEFAULTS.WIDTH).toBeGreaterThan(0);
    });
  });

  describe('GIF_PALETTE', () => {
    it('should have valid palette settings', () => {
      expect(GIF_PALETTE.MAX_COLORS).toBe(256);
      expect(GIF_PALETTE.DITHER).toBe('bayer');
      expect(GIF_PALETTE.FLAGS).toBe('lanczos');
    });
  });

  describe('WATERMARK', () => {
    it('should have valid watermark padding', () => {
      expect(WATERMARK.PADDING).toBe(10);
      expect(WATERMARK.TEXT_TOP_PADDING).toBe(30);
      expect(WATERMARK.SCALE).toBe(0.2);
    });
  });

  describe('AUDIO_QUALITY', () => {
    it('should have all quality levels', () => {
      expect(Object.keys(AUDIO_QUALITY)).toHaveLength(5);
      expect(AUDIO_QUALITY.best).toBe('0');
      expect(AUDIO_QUALITY.high).toBe('2');
      expect(AUDIO_QUALITY.good).toBe('4');
      expect(AUDIO_QUALITY.standard).toBe('6');
      expect(AUDIO_QUALITY.low).toBe('9');
    });
  });

  describe('VIDEO_RESOLUTIONS', () => {
    it('should have standard resolutions', () => {
      expect(VIDEO_RESOLUTIONS['2160']).toBe('res:2160');
      expect(VIDEO_RESOLUTIONS['1080']).toBe('res:1080');
      expect(VIDEO_RESOLUTIONS['720']).toBe('res:720');
    });
  });

  describe('ICON_SIZES', () => {
    it('should have ICO sizes array', () => {
      expect(ICON_SIZES.ICO).toBeInstanceOf(Array);
      expect(ICON_SIZES.ICO).toContain(32);
      expect(ICON_SIZES.ICO).toContain(256);
    });

    it('should have ICNS sizes array', () => {
      expect(ICON_SIZES.ICNS).toBeInstanceOf(Array);
      expect(ICON_SIZES.ICNS).toContain(128);
      expect(ICON_SIZES.ICNS).toContain(1024);
    });
  });

  describe('TOAST', () => {
    it('should have valid timing values', () => {
      expect(TOAST.SHOW_DELAY_MS).toBe(100);
      expect(TOAST.AUTO_HIDE_MS).toBe(4000);
      expect(TOAST.FADE_OUT_MS).toBe(300);
    });
  });
});
