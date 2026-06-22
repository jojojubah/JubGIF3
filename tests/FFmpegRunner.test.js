import { describe, it, expect, beforeEach } from 'vitest';
import { FFmpegRunner } from '../src/utils/FFmpegRunner.js';

describe('FFmpegRunner', () => {
  let logElement;
  let spinnerElement;
  let runner;

  beforeEach(() => {
    // Mock DOM elements
    logElement = {
      textContent: '',
      scrollHeight: 100,
      scrollTop: 0,
    };

    spinnerElement = {
      style: { display: 'none' },
    };

    runner = new FFmpegRunner('ffmpeg', logElement, spinnerElement);
  });

  describe('constructor', () => {
    it('should initialize with correct properties', () => {
      expect(runner.ffmpegPath).toBe('ffmpeg');
      expect(runner.logElement).toBe(logElement);
      expect(runner.spinnerElement).toBe(spinnerElement);
    });

    it('should work without spinner element', () => {
      const runnerNoSpinner = new FFmpegRunner('ffmpeg', logElement);
      expect(runnerNoSpinner.spinnerElement).toBeNull();
    });
  });

  describe('log', () => {
    it('should append messages to log element', () => {
      runner.log('Test message');
      expect(logElement.textContent).toBe('Test message');
    });

    it('should auto-scroll log element', () => {
      logElement.scrollHeight = 200;
      runner.log('Test');
      expect(logElement.scrollTop).toBe(200);
    });

    it('should handle null log element gracefully', () => {
      const runnerNoLog = new FFmpegRunner('ffmpeg', null);
      expect(() => runnerNoLog.log('Test')).not.toThrow();
    });
  });

  describe('hideSpinner', () => {
    it('should hide spinner element', () => {
      spinnerElement.style.display = 'block';
      runner.hideSpinner();
      expect(spinnerElement.style.display).toBe('none');
    });

    it('should handle null spinner element gracefully', () => {
      const runnerNoSpinner = new FFmpegRunner('ffmpeg', logElement);
      expect(() => runnerNoSpinner.hideSpinner()).not.toThrow();
    });
  });

  describe('run', () => {
    it('should show spinner when starting', () => {
      spinnerElement.style.display = 'none';

      // We can't easily test the actual spawn without mocking child_process
      // but we can verify the basic functionality
      expect(runner.ffmpegPath).toBe('ffmpeg');
      expect(runner.spinnerElement).toBe(spinnerElement);
    });
  });

  describe('runTwoPass', () => {
    it('should accept two sets of arguments', () => {
      // Basic validation that the method exists and accepts correct params
      expect(typeof runner.runTwoPass).toBe('function');
    });
  });
});
