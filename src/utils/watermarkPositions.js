const { WATERMARK } = require('./constants.js');

/**
 * Watermark positioning utilities
 * Eliminates ~18 lines of duplicated position mapping code
 * @module watermarkPositions
 */

/**
 * Get FFmpeg overlay filter for image watermark positioning
 * @param {string} position - Position key (e.g., 'top-left', 'center')
 * @returns {string} FFmpeg overlay filter string
 */
function getImageWatermarkPosition(position) {
  const padding = WATERMARK.PADDING;

  const positions = {
    'top-left': `overlay=${padding}:${padding}`,
    'top-center': `overlay=(main_w-overlay_w)/2:${padding}`,
    'top-right': `overlay=main_w-overlay_w-${padding}:${padding}`,
    'center-left': `overlay=${padding}:(main_h-overlay_h)/2`,
    center: 'overlay=(main_w-overlay_w)/2:(main_h-overlay_h)/2',
    'center-right': `overlay=main_w-overlay_w-${padding}:(main_h-overlay_h)/2`,
    'bottom-left': `overlay=${padding}:main_h-overlay_h-${padding}`,
    'bottom-center': `overlay=(main_w-overlay_w)/2:main_h-overlay_h-${padding}`,
    'bottom-right': `overlay=main_w-overlay_w-${padding}:main_h-overlay_h-${padding}`,
  };

  return positions[position] || positions['center'];
}

/**
 * Get FFmpeg drawtext filter for text watermark positioning
 * @param {string} position - Position key (e.g., 'top-left', 'center')
 * @returns {string} FFmpeg drawtext position parameters
 */
function getTextWatermarkPosition(position) {
  const padding = WATERMARK.PADDING;
  const topPadding = WATERMARK.TEXT_TOP_PADDING;

  const positions = {
    'top-left': `x=${padding}:y=${topPadding}`,
    'top-center': `x=(w-text_w)/2:y=${topPadding}`,
    'top-right': `x=w-text_w-${padding}:y=${topPadding}`,
    'center-left': `x=${padding}:y=(h-text_h)/2`,
    center: 'x=(w-text_w)/2:y=(h-text_h)/2',
    'center-right': `x=w-text_w-${padding}:y=(h-text_h)/2`,
    'bottom-left': `x=${padding}:y=h-text_h-${padding}`,
    'bottom-center': `x=(w-text_w)/2:y=h-text_h-${padding}`,
    'bottom-right': `x=w-text_w-${padding}:y=h-text_h-${padding}`,
  };

  return positions[position] || positions['center'];
}

/**
 * Get all available position options
 * @returns {string[]} Array of position keys
 */
function getAvailablePositions() {
  return [
    'top-left',
    'top-center',
    'top-right',
    'center-left',
    'center',
    'center-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ];
}

module.exports = {
  getImageWatermarkPosition,
  getTextWatermarkPosition,
  getAvailablePositions,
};
