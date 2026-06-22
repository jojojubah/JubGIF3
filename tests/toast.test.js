import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { showToast } from '../src/modules/toast.js';

describe('toast', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="toast-container"></div>';
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('adds a toast element to the container', () => {
    showToast('Hello');
    const container = document.getElementById('toast-container');
    expect(container.children.length).toBe(1);
    expect(container.children[0].textContent).toBe('Hello');
  });

  it('warns when container is missing', () => {
    document.body.innerHTML = '';
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    showToast('No container');
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
