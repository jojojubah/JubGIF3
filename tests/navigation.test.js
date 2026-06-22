import { describe, it, expect, beforeEach } from 'vitest';
import { initializeNavigation } from '../src/modules/navigation.js';

describe('navigation', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="sidebar">
        <button class="menu-item" data-tab="view-a"></button>
        <button class="menu-item" data-tab="view-b"></button>
      </div>
      <div id="view-a" class="view"></div>
      <div id="view-b" class="view"></div>
    `;
  });

  it('activates the first menu item by default', () => {
    initializeNavigation();
    const items = document.querySelectorAll('.menu-item');
    expect(items[0].classList.contains('active')).toBe(true);
  });
});
