/**
 * Application-wide constants
 * Extracted from renderer.js to eliminate magic numbers
 * @module constants
 */

// Video/GIF conversion defaults
const VIDEO_DEFAULTS = {
  FPS: 15,
  WIDTH: 480,
  QUALITY: {
    CRF_WEBM: 30,
    BITRATE_WEBM: '0',
  },
};

// GIF palette settings for high-quality output
const GIF_PALETTE = {
  MAX_COLORS: 256,
  STATS_MODE: 'diff',
  DITHER: 'bayer',
  BAYER_SCALE: 5,
  FLAGS: 'lanczos',
};

// Watermark settings
const WATERMARK = {
  PADDING: 10,
  TEXT_TOP_PADDING: 30,
  SCALE: 0.2,
  DEFAULT_FONT_SIZE: 24,
};

// Preview generation settings
const PREVIEW = {
  THUMBNAIL_TIMESTAMP: '00:00:01',
  THUMBNAIL_FRAMES: 1,
  CLEANUP_DELAY_MS: 5000,
};

// Toast notification timings
const TOAST = {
  SHOW_DELAY_MS: 100,
  AUTO_HIDE_MS: 4000,
  FADE_OUT_MS: 300,
};

// Audio quality mapping for MP3 downloads (yt-dlp -q parameter)
const AUDIO_QUALITY = {
  best: '0', // VBR 220-260 kbps
  high: '2', // VBR 190-250 kbps
  good: '4', // VBR 140-185 kbps
  standard: '6', // VBR 120-165 kbps
  low: '9', // VBR 85-115 kbps
};

// Video resolution preferences for yt-dlp
const VIDEO_RESOLUTIONS = {
  2160: 'res:2160', // 4K
  1440: 'res:1440', // 2K
  1080: 'res:1080', // Full HD
  720: 'res:720', // HD
  480: 'res:480',
  360: 'res:360',
  240: 'res:240',
  144: 'res:144',
};

const DEFAULT_RESOLUTION = 'res:1080';

// Image format quality settings
const IMAGE_QUALITY = {
  JPEG: 2, // FFmpeg quality scale (2 = high quality)
  WEBP: 90, // WebP quality (0-100)
};

// Icon size presets for different formats
const ICON_SIZES = {
  ICO: [16, 32, 48, 64, 128, 256],
  ICNS: [16, 32, 64, 128, 256, 512, 1024],
  GENERAL: ['original', 400, 800, 1200, 1920],
};

// Default sizes
const DEFAULT_ICON_SIZES = {
  ICO: 32,
  ICNS: 128,
  GENERAL: 800,
};

// File size presets (in KB) for different image formats
const FILE_SIZE_PRESETS = {
  JPEG_WEBP: [50, 100, 250, 500, 1000, 2000],
  PNG: [100, 500, 1000, 2000, 5000],
  ICO: [10, 25, 50, 100],
  ICNS: [50, 100, 250, 500, 1000],
  BMP: [500, 1000, 2000, 5000],
};

// Video codec settings
const VIDEO_CODECS = {
  MP4: {
    CODEC: 'libx264',
    PIX_FMT: 'yuv420p',
    MOVFLAGS: '+faststart',
  },
  WEBM: {
    CODEC: 'libvpx-vp9',
  },
};

// FFmpeg transpose values for rotation
const TRANSPOSE = {
  ROTATE_90_CW: '1', // 90deg clockwise
  ROTATE_90_CCW: '2', // 90deg counter-clockwise
  ROTATE_180: '2,transpose=2', // 180deg rotation (double transpose)
};

// Process exit codes
const EXIT_CODES = {
  SUCCESS: 0,
};

// File size conversion
const BYTES = {
  PER_KB: 1024,
  PER_MB: 1024 * 1024,
};

module.exports = {
  VIDEO_DEFAULTS,
  GIF_PALETTE,
  WATERMARK,
  PREVIEW,
  TOAST,
  AUDIO_QUALITY,
  VIDEO_RESOLUTIONS,
  DEFAULT_RESOLUTION,
  IMAGE_QUALITY,
  ICON_SIZES,
  DEFAULT_ICON_SIZES,
  FILE_SIZE_PRESETS,
  VIDEO_CODECS,
  TRANSPOSE,
  EXIT_CODES,
  BYTES,
};
