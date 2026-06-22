const path = require('path');
const { FFmpegRunner } = require('../utils/FFmpegRunner.js');
const { WATERMARK, VIDEO_DEFAULTS, GIF_PALETTE } = require('../utils/constants.js');
const { attachFolderBrowser } = require('../utils/folderDialog.js');
const {
  getImageWatermarkPosition,
  getTextWatermarkPosition,
} = require('../utils/watermarkPositions.js');
const { handleFFmpegError, validateFile } = require('../utils/errorHandler.js');

/**
 * Watermark tools module.
 * @module watermark
 */

/**
 * Initialize watermark UI and handlers.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @param {Function} [options.showToast] - Toast notification function.
 */
function initializeWatermark({ ffmpegPath, showToast }) {
  const wmBtn = document.getElementById('btn-apply-watermark');
  const wmLog = document.getElementById('wm-log');
  const wmSpinner = document.getElementById('watermark-spinner');
  const browseWmBtn = document.getElementById('btn-browse-wm-folder');
  const wmOutdirInput = document.getElementById('wm-outdir');
  const opacitySlider = document.getElementById('wm-opacity');
  const opacityValue = document.getElementById('wm-opacity-value');

  if (!wmBtn || !wmLog) {
    return;
  }

  if (browseWmBtn && wmOutdirInput) {
    attachFolderBrowser(browseWmBtn, wmOutdirInput, showToast);
  }

  if (opacitySlider && opacityValue) {
    opacitySlider.oninput = () => {
      opacityValue.textContent = `${opacitySlider.value}%`;
    };
  }

  document.querySelectorAll('input[name="wm-type"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const imageControls = document.getElementById('wm-image-controls');
      const textControls = document.getElementById('wm-text-controls');

      if (!imageControls || !textControls) {
        return;
      }

      if (radio.value === 'image') {
        imageControls.style.display = 'block';
        textControls.style.display = 'none';
      } else {
        imageControls.style.display = 'none';
        textControls.style.display = 'block';
      }
    });
  });

  const runner = new FFmpegRunner(ffmpegPath, wmLog, wmSpinner);

  wmBtn.onclick = () => {
    wmLog.textContent = '';

    const sourceFile = document.getElementById('wm-file')?.files[0];
    const sourceCheck = validateFile(sourceFile, ['video/', 'image/']);
    if (!sourceCheck.ok) {
      wmLog.textContent = sourceCheck.message;
      if (showToast) {
        showToast(sourceCheck.message, 'error');
      }
      return;
    }

    const wmType = document.querySelector('input[name="wm-type"]:checked')?.value;
    const outDir = wmOutdirInput?.value.trim() || '';
    const position = document.getElementById('wm-position')?.value || 'center';
    const opacityValue = parseFloat(document.getElementById('wm-opacity')?.value || '100');
    const opacity = Math.min(Math.max(opacityValue / 100, 0), 1);

    const inPath = sourceFile.path;
    const fileName = path.parse(inPath).name;
    const fileExt = path.parse(inPath).ext;
    const outputPath = outDir
      ? path.join(outDir, `${fileName}_watermarked${fileExt}`)
      : `${fileName}_watermarked${fileExt}`;

    const isGifSource = fileExt.toLowerCase() === '.gif';

    if (wmType === 'image') {
      const wmImgFile = document.getElementById('wm-img-file')?.files[0];
      const wmCheck = validateFile(wmImgFile, ['image/']);
      if (!wmCheck.ok) {
        wmLog.textContent = wmCheck.message;
        if (showToast) {
          showToast(wmCheck.message, 'error');
        }
        return;
      }

      const wmImgPath = wmImgFile.path;
      const overlay = getImageWatermarkPosition(position);

      if (isGifSource) {
        const filterComplex = [
          `[0:v]fps=${VIDEO_DEFAULTS.FPS},scale=${VIDEO_DEFAULTS.WIDTH}:-1[base]`,
          `[1:v]scale=iw*${WATERMARK.SCALE}:-1[wm]`,
          `[wm]format=rgba,colorchannelmixer=aa=${opacity}[wmfinal]`,
          `[base][wmfinal]${overlay}[overlaid]`,
          '[overlaid]split[v1][v2]',
          `[v1]palettegen=max_colors=${GIF_PALETTE.MAX_COLORS}:stats_mode=${GIF_PALETTE.STATS_MODE}[p]`,
          `[v2][p]paletteuse=dither=${GIF_PALETTE.DITHER}:bayer_scale=${GIF_PALETTE.BAYER_SCALE}`,
        ].join(';');

        const args = [
          '-i',
          inPath,
          '-i',
          wmImgPath,
          '-filter_complex',
          filterComplex,
          '-y',
          outputPath,
        ];

        runner.run(args, {
          showToast,
          successMessage: 'Watermark applied successfully.',
          errorMessage: 'Watermark application failed.',
          onError: (err) => handleFFmpegError(err, showToast, 'Watermark'),
        });
        return;
      }

      const filterComplex = [
        `[0:v][1:v]scale2ref=iw*${WATERMARK.SCALE}:-1[main][wm]`,
        `[wm]format=rgba,colorchannelmixer=aa=${opacity}[wmfinal]`,
        `[main][wmfinal]${overlay}`,
      ].join(';');

      const args = [
        '-i',
        inPath,
        '-i',
        wmImgPath,
        '-filter_complex',
        filterComplex,
        '-y',
        outputPath,
      ];

      runner.run(args, {
        showToast,
        successMessage: 'Watermark applied successfully.',
        errorMessage: 'Watermark application failed.',
        onError: (err) => handleFFmpegError(err, showToast, 'Watermark'),
      });
      return;
    }

    const wmText = document.getElementById('wm-text')?.value.trim() || '';
    const fontSize =
      document.getElementById('wm-fontsize')?.value || String(WATERMARK.DEFAULT_FONT_SIZE);

    if (!wmText) {
      wmLog.textContent = 'Enter watermark text first.';
      return;
    }

    const textPosition = getTextWatermarkPosition(position);

    if (isGifSource) {
      const filterComplex = [
        `[0:v]fps=${VIDEO_DEFAULTS.FPS},scale=${VIDEO_DEFAULTS.WIDTH}:-1,drawtext=text='${wmText}':fontsize=${fontSize}:fontcolor=white@${opacity}:${textPosition}[overlaid]`,
        '[overlaid]split[v1][v2]',
        `[v1]palettegen=max_colors=${GIF_PALETTE.MAX_COLORS}:stats_mode=${GIF_PALETTE.STATS_MODE}[p]`,
        `[v2][p]paletteuse=dither=${GIF_PALETTE.DITHER}:bayer_scale=${GIF_PALETTE.BAYER_SCALE}`,
      ].join(';');

      const args = ['-i', inPath, '-vf', filterComplex, '-y', outputPath];
      runner.run(args, {
        showToast,
        successMessage: 'Watermark applied successfully.',
        errorMessage: 'Watermark application failed.',
        onError: (err) => handleFFmpegError(err, showToast, 'Watermark'),
      });
      return;
    }

    const filterComplex = `drawtext=text='${wmText}':fontsize=${fontSize}:fontcolor=white@${opacity}:${textPosition}`;
    const args = ['-i', inPath, '-vf', filterComplex, '-y', outputPath];

    runner.run(args, {
      showToast,
      successMessage: 'Watermark applied successfully.',
      errorMessage: 'Watermark application failed.',
      onError: (err) => handleFFmpegError(err, showToast, 'Watermark'),
    });
  };
}

module.exports = {
  initializeWatermark,
};
