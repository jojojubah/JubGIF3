const { ipcRenderer } = require('electron');

/**
 * Folder dialog utilities
 * Eliminates ~40 lines of duplicated folder browse handlers
 * @module folderDialog
 */

/**
 * Show folder selection dialog and update input field
 * @param {HTMLInputElement} inputElement - Input element to update with selected path
 * @param {Function} showToast - Toast notification function
 * @returns {Promise<string|null>} Selected folder path or null if cancelled
 */
async function showFolderDialog(inputElement, showToast) {
  try {
    const result = await ipcRenderer.invoke('show-folder-dialog');

    if (!result.canceled && result.filePaths.length > 0) {
      const folderPath = result.filePaths[0];
      if (inputElement) {
        inputElement.value = folderPath;
      }
      return folderPath;
    }
    return null;
  } catch (err) {
    if (showToast) {
      showToast('Failed to open folder dialog', 'error');
    }
    console.error('Folder dialog error:', err);
    return null;
  }
}

/**
 * Create a folder browse button handler
 * Convenience function to attach folder browser to a button
 * @param {HTMLButtonElement} button - Button element
 * @param {HTMLInputElement} input - Input element to update
 * @param {Function} showToast - Toast notification function
 */
function attachFolderBrowser(button, input, showToast) {
  if (!button || !input) {
    console.warn('attachFolderBrowser: button or input is null');
    return;
  }

  button.onclick = async () => {
    await showFolderDialog(input, showToast);
  };
}

module.exports = {
  showFolderDialog,
  attachFolderBrowser,
};
