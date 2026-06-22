import { describe, it, expect, beforeEach } from 'vitest';
import { initializeTheme, toggleTheme, getCurrentTheme } from '../src/modules/theme.js';

describe('theme', () => {
  beforeEach(() => {
    document.body.className = '';
    document.body.innerHTML = '<input type="checkbox" id="theme-toggle" />';
    localStorage.clear();
  });

  it('initializes from localStorage', () => {
    localStorage.setItem('theme', 'light');
    initializeTheme();
    expect(document.body.classList.contains('light-mode')).toBe(true);
  });

  it('toggles theme and persists', () => {
    toggleTheme(true);
    expect(getCurrentTheme()).toBe('light');
    toggleTheme(false);
    expect(getCurrentTheme()).toBe('dark');
  });
});
