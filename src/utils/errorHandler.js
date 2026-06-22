/**
 * Centralized error handling and validation helpers.
 * @module errorHandler
 */

/**
 * Handle FFmpeg process errors with optional toast output.
 * @param {Error|string} error - Error instance or message.
 * @param {Function} [showToast] - Toast notification function.
 * @param {string} [context] - Optional action context.
 */
function handleFFmpegError(error, showToast, context = 'FFmpeg') {
  const message = typeof error === 'string' ? error : error?.message || String(error);
  if (showToast) {
    showToast(`${context} error: ${message}`, 'error');
  }
}

/**
 * Handle yt-dlp errors with optional toast output.
 * @param {Error|string} error - Error instance or message.
 * @param {Function} [showToast] - Toast notification function.
 * @param {string} [context] - Optional action context.
 */
function handleYtDlpError(error, showToast, context = 'yt-dlp') {
  const message = typeof error === 'string' ? error : error?.message || String(error);
  if (showToast) {
    showToast(`${context} error: ${message}`, 'error');
  }
}

/**
 * Validate a file object from file inputs.
 * @param {File} file - File object to validate.
 * @param {string[]} allowedTypes - Allowed MIME prefixes or exact types.
 * @param {number} [maxSizeMB] - Optional size limit in MB.
 * @returns {{ ok: boolean, message?: string }} Validation result.
 */
function validateFile(file, allowedTypes, maxSizeMB) {
  if (!file) {
    return { ok: false, message: 'No file selected.' };
  }

  if (allowedTypes && allowedTypes.length > 0) {
    const isAllowed = allowedTypes.some((type) => {
      if (type.endsWith('/')) {
        return file.type.startsWith(type);
      }
      return file.type === type;
    });

    if (!isAllowed) {
      return { ok: false, message: 'Unsupported file type.' };
    }
  }

  if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
    return { ok: false, message: `File exceeds ${maxSizeMB} MB limit.` };
  }

  return { ok: true };
}

/**
 * Validate a URL string.
 * @param {string} input - URL string.
 * @returns {{ ok: boolean, message?: string, url?: URL }} Validation result.
 */
function validateUrl(input) {
  if (!input || !input.trim()) {
    return { ok: false, message: 'URL is required.' };
  }

  try {
    const url = new URL(input.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { ok: false, message: 'URL must start with http or https.' };
    }
    return { ok: true, url };
  } catch {
    return { ok: false, message: 'Invalid URL format.' };
  }
}

module.exports = {
  handleFFmpegError,
  handleYtDlpError,
  validateFile,
  validateUrl,
};
