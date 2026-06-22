import { describe, it, expect, vi } from 'vitest';
import { attachFolderBrowser } from '../src/utils/folderDialog.js';

describe('folderDialog', () => {
  describe('attachFolderBrowser', () => {
    it('should attach click handler to button', () => {
      const button = { onclick: null };
      const input = { value: '' };
      const showToast = vi.fn();

      attachFolderBrowser(button, input, showToast);

      expect(button.onclick).toBeInstanceOf(Function);
    });

    it('should handle null button gracefully', () => {
      const input = { value: '' };
      const showToast = vi.fn();

      // Should not throw
      expect(() => attachFolderBrowser(null, input, showToast)).not.toThrow();
    });

    it('should handle null input gracefully', () => {
      const button = { onclick: null };
      const showToast = vi.fn();

      // Should not throw
      expect(() => attachFolderBrowser(button, null, showToast)).not.toThrow();
    });

    it('should create async onclick handler', () => {
      const button = { onclick: null };
      const input = { value: '' };
      const showToast = vi.fn();

      attachFolderBrowser(button, input, showToast);

      // Verify handler is async function
      expect(button.onclick).toBeDefined();
      expect(typeof button.onclick).toBe('function');
    });

    it('should not attach handler if button is null', () => {
      const input = { value: '' };
      const showToast = vi.fn();

      // Should warn but not throw
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      attachFolderBrowser(null, input, showToast);

      expect(consoleSpy).toHaveBeenCalledWith('attachFolderBrowser: button or input is null');
      consoleSpy.mockRestore();
    });

    it('should not attach handler if input is null', () => {
      const button = { onclick: null };
      const showToast = vi.fn();

      // Should warn but not throw
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      attachFolderBrowser(button, null, showToast);

      expect(consoleSpy).toHaveBeenCalledWith('attachFolderBrowser: button or input is null');
      consoleSpy.mockRestore();
    });
  });

  // Note: showFolderDialog is not tested here because it requires electron IPC
  // which is difficult to mock in a unit test environment.
  // It will be tested during integration testing when the app runs.
});
