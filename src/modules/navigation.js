/**
 * Navigation and tab switching module
 * @module navigation
 */

/**
 * Initialize sidebar navigation
 */
function initializeNavigation() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) {
    console.warn('Sidebar element not found');
    return;
  }

  const items = Array.from(sidebar.querySelectorAll('.menu-item'));

  function setActive(btn) {
    // Remove active from all items
    items.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    // Switch to corresponding view
    const tabId = btn.getAttribute('data-tab');
    const view = document.getElementById(tabId);
    if (view) {
      // Hide all views
      const allViews = document.querySelectorAll('.view');
      allViews.forEach((v) => v.classList.remove('active'));

      // Show selected view
      view.classList.add('active');
    }
  }

  // Initialize first item if none active
  const current = sidebar.querySelector('.menu-item.active') || items[0];
  if (current) {
    setActive(current);
  }

  // Add click handlers
  items.forEach((btn) => {
    btn.addEventListener('click', () => setActive(btn));
  });
}

/**
 * Switch to specific tab programmatically
 * @param {string} tabId - ID of the tab to switch to
 */
function switchToTab(tabId) {
  const button = document.querySelector(`[data-tab="${tabId}"]`);
  if (button) {
    button.click();
  }
}

module.exports = {
  initializeNavigation,
  switchToTab,
};
