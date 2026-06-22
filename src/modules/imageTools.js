const path = require('path');
const { FFmpegRunner } = require('../utils/FFmpegRunner.js');
const { DEFAULT_ICON_SIZES, IMAGE_QUALITY } = require('../utils/constants.js');
const { attachFolderBrowser } = require('../utils/folderDialog.js');
const { handleFFmpegError, validateFile } = require('../utils/errorHandler.js');

/**
 * Image conversion module.
 * @module imageTools
 */

/**
 * Initialize image conversion UI and handlers.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @param {Function} [options.showToast] - Toast notification function.
 */
function initializeImageTools({ ffmpegPath, showToast }) {
  const imgBtn = document.getElementById('btn-convert-img');
  const imgLog = document.getElementById('img-log');
  const imgSpinner = document.getElementById('convert-img-spinner');
  const browseImgBtn = document.getElementById('btn-browse-img-folder');
  const imgOutdirInput = document.getElementById('img-outdir');
  const imgFormatSelect = document.getElementById('img-format');
  const imgSizeSelect = document.getElementById('img-size');
  const imgFileSizeSelect = document.getElementById('img-filesize');

  if (!imgBtn || !imgLog || !imgFormatSelect || !imgSizeSelect || !imgFileSizeSelect) {
    return;
  }

  if (browseImgBtn && imgOutdirInput) {
    attachFolderBrowser(browseImgBtn, imgOutdirInput, showToast);
  }

  const runner = new FFmpegRunner(ffmpegPath, imgLog, imgSpinner);

  imgFormatSelect.addEventListener('change', () =>
    updateImageOptions(imgFormatSelect, imgSizeSelect, imgFileSizeSelect)
  );
  updateImageOptions(imgFormatSelect, imgSizeSelect, imgFileSizeSelect);

  imgBtn.onclick = () => {
    imgLog.textContent = '';

    const file = document.getElementById('img-file')?.files[0];
    const fileCheck = validateFile(file, ['image/']);
    if (!fileCheck.ok) {
      imgLog.textContent = fileCheck.message;
      if (showToast) {
        showToast(fileCheck.message, 'error');
      }
      return;
    }

    const inPath = file.path;
    const outDir = imgOutdirInput?.value.trim() || '';
    const outBase = document.getElementById('img-out')?.value || 'output';
    const outputFormat = imgFormatSelect.value;
    const outputSize = imgSizeSelect.value;
    const targetFileSize = imgFileSizeSelect.value;

    let outputPath = outDir
      ? path.join(outDir, `${outBase}.${outputFormat}`)
      : `${outBase}.${outputFormat}`;
    const effectiveFormat = outputFormat === 'icns' ? 'png' : outputFormat;

    const effectFilters = buildImageEffectsFilter({
      mirror: document.getElementById('img-mirror')?.value || 'none',
      rotate: document.getElementById('img-rotate')?.value || '0',
    });

    const allFilters = [...effectFilters];

    if (outputFormat === 'ico' || outputFormat === 'icns') {
      allFilters.push(`scale=${outputSize}:${outputSize}`);
    } else if (outputSize !== 'original') {
      allFilters.push(`scale=${outputSize}:-1`);
    }

    const args = ['-i', inPath];

    if (allFilters.length > 0) {
      args.push('-vf', allFilters.join(','));
    }

    if (outputFormat === 'jpeg') {
      args.push('-q:v', String(IMAGE_QUALITY.JPEG));
    } else if (outputFormat === 'png') {
      args.push('-pix_fmt', 'rgba');
    } else if (outputFormat === 'webp') {
      args.push('-quality', String(IMAGE_QUALITY.WEBP));
    } else if (outputFormat === 'icns') {
      imgLog.textContent +=
        'Note: Converting to PNG format (ICNS is not supported by this FFmpeg build).\n';
      imgLog.textContent +=
        'You can convert PNG to ICNS using iconutil on macOS or trusted online tools.\n\n';
      outputPath = outputPath.replace(/\.icns$/i, '.png');
    }

    if (targetFileSize && targetFileSize !== 'none') {
      args.push('-fs', `${parseInt(targetFileSize, 10)}K`);
    }

    args.push('-y', outputPath);

    imgLog.textContent += `Converting to ${effectiveFormat.toUpperCase()}...\n`;

    runner.run(args, {
      showToast,
      successMessage: `Image converted to ${effectiveFormat.toUpperCase()} successfully.`,
      errorMessage: 'Image conversion failed.',
      onError: (err) => handleFFmpegError(err, showToast, 'Image conversion'),
    });
  };
}

/**
 * Update image size and file size options.
 * @param {HTMLSelectElement} formatSelect - Format select element.
 * @param {HTMLSelectElement} sizeSelect - Size select element.
 * @param {HTMLSelectElement} fileSizeSelect - File size select element.
 */
function updateImageOptions(formatSelect, sizeSelect, fileSizeSelect) {
  updateImageSizeOptions(formatSelect, sizeSelect);
  updateImageFileSizeOptions(formatSelect, fileSizeSelect);
}

/**
 * Update image size options based on format.
 * @param {HTMLSelectElement} formatSelect - Format select element.
 * @param {HTMLSelectElement} sizeSelect - Size select element.
 */
function updateImageSizeOptions(formatSelect, sizeSelect) {
  const format = formatSelect.value;
  sizeSelect.innerHTML = '';

  let sizeOptions = [];
  if (format === 'ico') {
    sizeOptions = [
      { value: '16', text: '16x16 (favicon)' },
      { value: '32', text: '32x32 (standard)' },
      { value: '48', text: '48x48 (Windows)' },
      { value: '64', text: '64x64 (high-res)' },
      { value: '128', text: '128x128 (retina)' },
      { value: '256', text: '256x256 (large)' },
    ];
  } else if (format === 'icns') {
    sizeOptions = [
      { value: '16', text: '16x16 (small)' },
      { value: '32', text: '32x32 (standard)' },
      { value: '64', text: '64x64 (medium)' },
      { value: '128', text: '128x128 (large)' },
      { value: '256', text: '256x256 (huge)' },
      { value: '512', text: '512x512 (retina)' },
      { value: '1024', text: '1024x1024 (ultra)' },
    ];
  } else {
    sizeOptions = [
      { value: 'original', text: 'Original Size' },
      { value: '400', text: 'Small (400px)' },
      { value: '800', text: 'Medium (800px)' },
      { value: '1200', text: 'Large (1200px)' },
      { value: '1920', text: 'Full HD (1920px)' },
    ];
  }

  sizeOptions.forEach((option) => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;

    if (format === 'ico' && option.value === String(DEFAULT_ICON_SIZES.ICO)) {
      opt.selected = true;
    }
    if (format === 'icns' && option.value === String(DEFAULT_ICON_SIZES.ICNS)) {
      opt.selected = true;
    }
    if (
      format !== 'ico' &&
      format !== 'icns' &&
      option.value === String(DEFAULT_ICON_SIZES.GENERAL)
    ) {
      opt.selected = true;
    }

    sizeSelect.appendChild(opt);
  });
}

function updateImageFileSizeOptions(formatSelect, fileSizeSelect) {
  const format = formatSelect.value;
  fileSizeSelect.innerHTML = '';

  let fileSizeOptions = [];

  if (format === 'jpeg' || format === 'webp') {
    fileSizeOptions = [
      { value: 'none', text: 'No Limit' },
      { value: '50', text: '50 KB (thumbnail)' },
      { value: '100', text: '100 KB (web)' },
      { value: '250', text: '250 KB (medium)' },
      { value: '500', text: '500 KB (large)' },
      { value: '1000', text: '1 MB (high quality)' },
      { value: '2000', text: '2 MB (very high)' },
    ];
  } else if (format === 'png') {
    fileSizeOptions = [
      { value: 'none', text: 'No Limit' },
      { value: '100', text: '100 KB (small)' },
      { value: '500', text: '500 KB (medium)' },
      { value: '1000', text: '1 MB (large)' },
      { value: '2000', text: '2 MB (very large)' },
      { value: '5000', text: '5 MB (maximum)' },
    ];
  } else if (format === 'ico') {
    fileSizeOptions = [
      { value: 'none', text: 'No Limit' },
      { value: '10', text: '10 KB (tiny)' },
      { value: '25', text: '25 KB (standard)' },
      { value: '50', text: '50 KB (high-res)' },
      { value: '100', text: '100 KB (large)' },
    ];
  } else if (format === 'icns') {
    fileSizeOptions = [
      { value: 'none', text: 'No Limit' },
      { value: '50', text: '50 KB (basic)' },
      { value: '100', text: '100 KB (standard)' },
      { value: '250', text: '250 KB (high-res)' },
      { value: '500', text: '500 KB (retina)' },
      { value: '1000', text: '1 MB (ultra)' },
    ];
  } else if (format === 'bmp') {
    fileSizeOptions = [{ value: 'none', text: "No Limit (BMP doesn't compress)" }];
  }

  fileSizeOptions.forEach((option) => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (option.value === 'none') {
      opt.selected = true;
    }
    fileSizeSelect.appendChild(opt);
  });
}

/**
 * Build image effects filter chain for FFmpeg.
 * @param {Object} options - Effect options.
 * @param {string} options.mirror - Mirror effect selection.
 * @param {string} options.rotate - Rotation selection.
 * @returns {string[]} Filter list.
 */
function buildImageEffectsFilter({ mirror, rotate }) {
  const filters = [];

  if (mirror === 'hflip') {
    filters.push('hflip');
  } else if (mirror === 'vflip') {
    filters.push('vflip');
  }

  if (rotate === '90') {
    filters.push('transpose=1');
  } else if (rotate === '180') {
    filters.push('transpose=2,transpose=2');
  } else if (rotate === '270') {
    filters.push('transpose=2');
  }

  return filters;
}

module.exports = {
  initializeImageTools,
  updateImageOptions,
  buildImageEffectsFilter,
};
