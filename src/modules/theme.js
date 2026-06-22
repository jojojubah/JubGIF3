/**
 * Theme management module
 * Handles light/dark mode toggle with localStorage persistence
 * @module theme
 */

/**
 * Initialize theme system
 */
function initializeTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) {
    console.warn('Theme toggle element not found');
    return;
  }

  // Load saved theme preference or default to dark mode
  const savedTheme = localStorage.getItem('theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    themeToggle.checked = true;
  }

  // Listen for theme toggle changes
  themeToggle.addEventListener('change', () => {
    toggleTheme(themeToggle.checked);
  });
}

/**
 * Toggle between light and dark themes
 * @param {boolean} isLight - True for light mode, false for dark mode
 */
function toggleTheme(isLight) {
  if (isLight) {
    document.body.classList.add('light-mode');
    localStorage.setItem('theme', 'light');
  } else {
    document.body.classList.remove('light-mode');
    localStorage.setItem('theme', 'dark');
  }
}

/**
 * Get current theme
 * @returns {string} 'light' or 'dark'
 */
function getCurrentTheme() {
  return localStorage.getItem('theme') || 'dark';
}

module.exports = {
  initializeTheme,
  toggleTheme,
  getCurrentTheme,
};
