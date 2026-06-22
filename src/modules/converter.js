const path = require('path');
const { FFmpegRunner } = require('../utils/FFmpegRunner.js');
const { VIDEO_DEFAULTS, GIF_PALETTE, VIDEO_CODECS, TRANSPOSE } = require('../utils/constants.js');
const { attachFolderBrowser } = require('../utils/folderDialog.js');
const { handleFFmpegError, validateFile } = require('../utils/errorHandler.js');

/**
 * Video conversion module for GIF/MP4/WEBM.
 * @module converter
 */

/**
 * Initialize the video converter UI and handlers.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @param {Function} [options.showToast] - Toast notification function.
 */
function initializeConverter({ ffmpegPath, showToast }) {
  const cvBtn = document.getElementById('btn-convert');
  const cvLog = document.getElementById('cv-log');
  const cvSpinner = document.getElementById('convert-spinner');
  const browseBtn = document.getElementById('btn-browse-folder');
  const outdirInput = document.getElementById('cv-outdir');

  if (!cvBtn || !cvLog) {
    return;
  }

  if (browseBtn && outdirInput) {
    attachFolderBrowser(browseBtn, outdirInput, showToast);
  }

  const runner = new FFmpegRunner(ffmpegPath, cvLog, cvSpinner);

  cvBtn.onclick = () => {
    cvLog.textContent = '';

    const file = document.getElementById('cv-file')?.files[0];
    const fileCheck = validateFile(file, ['video/']);
    if (!fileCheck.ok) {
      cvLog.textContent = fileCheck.message;
      if (showToast) {
        showToast(fileCheck.message, 'error');
      }
      return;
    }

    const inPath = file.path;
    const outDir = outdirInput?.value.trim() || '';
    const outBase = document.getElementById('cv-out')?.value || 'output';
    const outFmt = document.getElementById('cv-format')?.value || 'gif';
    const ss = document.getElementById('cv-ss')?.value || '0';
    const to = document.getElementById('cv-to')?.value || '';
    const fps = Number(document.getElementById('cv-fps')?.value || VIDEO_DEFAULTS.FPS);
    const width = Number(document.getElementById('cv-width')?.value || VIDEO_DEFAULTS.WIDTH);

    const outputBase = outDir ? path.join(outDir, outBase) : outBase;

    if (!isValidTimeRange(ss, to)) {
      cvLog.textContent = 'Invalid time range. End time must be greater than start time.';
      if (showToast) {
        showToast('Invalid time range.', 'error');
      }
      return;
    }

    const effectFilters = buildVideoEffectsFilter({
      speed: document.getElementById('vid-speed')?.value || '1',
      reverse: document.getElementById('vid-reverse')?.checked || false,
      mirror: document.getElementById('vid-mirror')?.value || 'none',
      rotate: document.getElementById('vid-rotate')?.value || '0',
    });

    const baseFilters = [`fps=${fps}`, `scale=${width}:-1:flags=${GIF_PALETTE.FLAGS}`];

    const filterString = [...effectFilters, ...baseFilters].join(',');
    const clipArgs = ['-ss', ss, ...(to ? ['-to', to] : [])];

    if (outFmt === 'gif') {
      const pal = path.join(process.cwd(), 'pal.png');
      const genArgs = [
        ...clipArgs,
        '-i',
        inPath,
        '-vf',
        `${filterString},palettegen=max_colors=${GIF_PALETTE.MAX_COLORS}:stats_mode=${GIF_PALETTE.STATS_MODE}`,
        '-y',
        pal,
      ];

      const useArgs = [
        ...clipArgs,
        '-i',
        inPath,
        '-i',
        pal,
        '-lavfi',
        `${filterString} [x]; [x][1:v] paletteuse=dither=${GIF_PALETTE.DITHER}:bayer_scale=${GIF_PALETTE.BAYER_SCALE}`,
        '-y',
        `${outputBase}.gif`,
      ];

      runner.runTwoPass(genArgs, useArgs, {
        showToast,
        successMessage: 'Conversion completed successfully.',
        errorMessage: 'Conversion failed.',
        onError: (err) => handleFFmpegError(err, showToast, 'Conversion'),
      });
      return;
    }

    if (outFmt === 'mp4') {
      const args = [
        ...clipArgs,
        '-i',
        inPath,
        '-vf',
        filterString,
        '-c:v',
        VIDEO_CODECS.MP4.CODEC,
        '-pix_fmt',
        VIDEO_CODECS.MP4.PIX_FMT,
        '-movflags',
        VIDEO_CODECS.MP4.MOVFLAGS,
        '-y',
        `${outputBase}.mp4`,
      ];

      runner.run(args, {
        showToast,
        successMessage: 'Conversion completed successfully.',
        errorMessage: 'Conversion failed.',
        onError: (err) => handleFFmpegError(err, showToast, 'Conversion'),
      });
      return;
    }

    const args = [
      ...clipArgs,
      '-i',
      inPath,
      '-vf',
      filterString,
      '-c:v',
      VIDEO_CODECS.WEBM.CODEC,
      '-b:v',
      VIDEO_DEFAULTS.QUALITY.BITRATE_WEBM,
      '-crf',
      String(VIDEO_DEFAULTS.QUALITY.CRF_WEBM),
      '-y',
      `${outputBase}.webm`,
    ];

    runner.run(args, {
      showToast,
      successMessage: 'Conversion completed successfully.',
      errorMessage: 'Conversion failed.',
      onError: (err) => handleFFmpegError(err, showToast, 'Conversion'),
    });
  };
}

/**
 * Build a video effects filter chain for FFmpeg.
 * @param {Object} options - Effect options.
 * @param {string} options.speed - Playback speed multiplier.
 * @param {boolean} options.reverse - Reverse playback toggle.
 * @param {string} options.mirror - Mirror effect selection.
 * @param {string} options.rotate - Rotation selection.
 * @returns {string[]} Filter list.
 */
function buildVideoEffectsFilter({ speed, reverse, mirror, rotate }) {
  const filters = [];

  if (speed !== '1') {
    filters.push(`setpts=${1 / parseFloat(speed)}*PTS`);
  }

  if (reverse) {
    filters.push('reverse');
  }

  if (mirror === 'hflip') {
    filters.push('hflip');
  } else if (mirror === 'vflip') {
    filters.push('vflip');
  }

  if (rotate === '90') {
    filters.push(`transpose=${TRANSPOSE.ROTATE_90_CW}`);
  } else if (rotate === '180') {
    filters.push(`transpose=${TRANSPOSE.ROTATE_180}`);
  } else if (rotate === '270') {
    filters.push(`transpose=${TRANSPOSE.ROTATE_90_CCW}`);
  }

  return filters;
}

function isValidTimeRange(startValue, endValue) {
  const start = parseFloat(startValue);
  const end = parseFloat(endValue);

  if (Number.isNaN(start)) {
    return false;
  }

  if (endValue && Number.isNaN(end)) {
    return false;
  }

  if (endValue && end <= start) {
    return false;
  }

  return true;
}

module.exports = {
  initializeConverter,
  buildVideoEffectsFilter,
};
