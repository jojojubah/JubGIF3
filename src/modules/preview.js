const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { PREVIEW, BYTES } = require('../utils/constants.js');

/**
 * Preview generation module for video and image inputs.
 * @module preview
 */

/**
 * Initialize preview handlers for file inputs.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @param {boolean} options.isWindows - Platform flag for ffprobe path.
 */
function initializePreviews({ ffmpegPath, isWindows }) {
  const cvFileInput = document.getElementById('cv-file');
  const imgFileInput = document.getElementById('img-file');
  const wmFileInput = document.getElementById('wm-file');
  const wmImgFileInput = document.getElementById('wm-img-file');

  if (cvFileInput) {
    cvFileInput.addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) {
        hidePreview('cv-preview');
        return;
      }
      generateVideoPreview(file, 'cv', { ffmpegPath, isWindows });
    });
  }

  if (imgFileInput) {
    imgFileInput.addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) {
        hidePreview('img-preview');
        return;
      }
      generateImagePreview(file, 'img');
    });
  }

  if (wmFileInput) {
    wmFileInput.addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) {
        hidePreview('wm-source-preview');
        return;
      }

      if (file.type.startsWith('video/')) {
        generateVideoPreview(file, 'wm-source', { ffmpegPath, isWindows });
      } else if (file.type.startsWith('image/')) {
        generateImagePreview(file, 'wm-source');
      }
    });
  }

  if (wmImgFileInput) {
    wmImgFileInput.addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) {
        hidePreview('wm-img-preview');
        return;
      }
      generateImagePreview(file, 'wm-img');
    });
  }
}

/**
 * Hide preview container by id.
 * @param {string} previewId - DOM id for preview container.
 */
function hidePreview(previewId) {
  const preview = document.getElementById(previewId);
  if (preview) {
    preview.style.display = 'none';
  }
}

/**
 * Generate a video preview thumbnail and metadata.
 * @param {File} file - Source video file.
 * @param {string} prefix - DOM id prefix for preview elements.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @param {boolean} options.isWindows - Platform flag for ffprobe path.
 */
function generateVideoPreview(file, prefix, { ffmpegPath, isWindows }) {
  const tempThumbPath = path.join(process.cwd(), `temp_thumb_${Date.now()}.jpg`);
  const args = [
    '-i',
    file.path,
    '-ss',
    PREVIEW.THUMBNAIL_TIMESTAMP,
    '-vframes',
    String(PREVIEW.THUMBNAIL_FRAMES),
    '-y',
    tempThumbPath,
  ];

  const ffmpeg = spawn(ffmpegPath, args, { windowsHide: true });

  ffmpeg.on('close', (code) => {
    if (code !== 0) {
      return;
    }

    const thumbnail = document.getElementById(`${prefix}-thumbnail`);
    if (thumbnail) {
      thumbnail.src = tempThumbPath;
    }

    const filenameElement = document.getElementById(`${prefix}-filename`);
    if (filenameElement) {
      filenameElement.textContent = file.name;
      filenameElement.title = file.name;
    }

    const fileSizeMB = (file.size / BYTES.PER_MB).toFixed(1);
    const fileSizeElement = document.getElementById(`${prefix}-filesize`);
    if (fileSizeElement) {
      fileSizeElement.textContent = `${fileSizeMB} MB`;
    }

    getVideoInfo(file.path, prefix, { ffmpegPath, isWindows });

    const preview = document.getElementById(`${prefix}-preview`);
    if (preview) {
      preview.style.display = 'flex';
    }

    setTimeout(() => {
      try {
        fs.unlinkSync(tempThumbPath);
      } catch {
        // Ignore cleanup errors.
      }
    }, PREVIEW.CLEANUP_DELAY_MS);
  });
}

/**
 * Generate an image preview and metadata.
 * @param {File} file - Source image file.
 * @param {string} prefix - DOM id prefix for preview elements.
 */
function generateImagePreview(file, prefix) {
  const fileSizeMB = (file.size / BYTES.PER_MB).toFixed(1);
  const fileSizeKB = (file.size / BYTES.PER_KB).toFixed(0);
  const displaySize = file.size > BYTES.PER_MB ? `${fileSizeMB} MB` : `${fileSizeKB} KB`;

  const fileURL = URL.createObjectURL(file);
  const img = new Image();

  img.onload = () => {
    const thumbnail = document.getElementById(`${prefix}-thumbnail`);
    if (thumbnail) {
      thumbnail.src = fileURL;
    }

    const filenameElement = document.getElementById(`${prefix}-filename`);
    if (filenameElement) {
      filenameElement.textContent = file.name;
      filenameElement.title = file.name;
    }

    const resolutionElement = document.getElementById(`${prefix}-resolution`);
    if (resolutionElement) {
      resolutionElement.textContent = `${img.width}x${img.height}`;
    }

    const fileSizeElement = document.getElementById(`${prefix}-filesize-display`);
    if (fileSizeElement) {
      fileSizeElement.textContent = displaySize;
    }

    const preview = document.getElementById(`${prefix}-preview`);
    if (preview) {
      preview.style.display = 'flex';
    }
  };

  img.src = fileURL;
}

/**
 * Fetch video metadata via ffprobe.
 * @param {string} videoPath - Source file path.
 * @param {string} prefix - DOM id prefix for preview elements.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @param {boolean} options.isWindows - Platform flag for ffprobe path.
 */
function getVideoInfo(videoPath, prefix, { ffmpegPath, isWindows }) {
  const args = ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', videoPath];

  let ffprobePath = ffmpegPath.replace('ffmpeg', 'ffprobe');
  if (isWindows) {
    ffprobePath = ffmpegPath.replace('ffmpeg.exe', 'ffprobe.exe');
  }

  const ffprobe = spawn(ffprobePath, args, { windowsHide: true });
  let output = '';

  ffprobe.stdout.on('data', (data) => {
    output += data.toString();
  });

  ffprobe.on('close', (code) => {
    if (code !== 0) {
      return;
    }

    try {
      const info = JSON.parse(output);
      const videoStream = info.streams.find((stream) => stream.codec_type === 'video');

      if (!videoStream) {
        return;
      }

      const duration = parseFloat(info.format.duration);
      const minutes = Math.floor(duration / 60);
      const seconds = Math.floor(duration % 60);
      const durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

      const durationElement = document.getElementById(`${prefix}-duration`);
      if (durationElement) {
        durationElement.textContent = durationStr;
      }

      const resolutionElement = document.getElementById(`${prefix}-resolution`);
      if (resolutionElement) {
        resolutionElement.textContent = `${videoStream.width}x${videoStream.height}`;
      }
    } catch {
      const durationElement = document.getElementById(`${prefix}-duration`);
      const resolutionElement = document.getElementById(`${prefix}-resolution`);
      if (durationElement) {
        durationElement.textContent = 'Duration: N/A';
      }
      if (resolutionElement) {
        resolutionElement.textContent = 'Resolution: N/A';
      }
    }
  });
}

module.exports = {
  initializePreviews,
  generateVideoPreview,
  generateImagePreview,
  getVideoInfo,
};
