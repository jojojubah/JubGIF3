const { TOAST } = require('../utils/constants.js');

/**
 * Toast notification module
 * Provides user feedback through temporary toast messages
 * @module toast
 */

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} [type='success'] - Toast type ('success' or 'error')
 */
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) {
    console.warn('Toast container not found');
    return;
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  // Trigger animation
  setTimeout(() => toast.classList.add('show'), TOAST.SHOW_DELAY_MS);

  // Auto remove after delay
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (container.contains(toast)) {
        container.removeChild(toast);
      }
    }, TOAST.FADE_OUT_MS);
  }, TOAST.AUTO_HIDE_MS);
}

/**
 * Show success toast
 * @param {string} message - Message to display
 */
function showSuccess(message) {
  showToast(message, 'success');
}

/**
 * Show error toast
 * @param {string} message - Message to display
 */
function showError(message) {
  showToast(message, 'error');
}

module.exports = {
  showToast,
  showSuccess,
  showError,
};
