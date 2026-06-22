const { spawn } = require('child_process');

/**
 * FFmpegRunner - Unified FFmpeg process spawning utility
 * Handles process lifecycle, output streaming, and error handling
 * Eliminates ~90 lines of duplicated spawn code across the codebase
 * @class
 */
class FFmpegRunner {
  /**
   * @param {string} ffmpegPath - Path to ffmpeg binary
   * @param {HTMLElement} logElement - DOM element for output logging
   * @param {HTMLElement} [spinnerElement] - Optional spinner element to show/hide
   */
  constructor(ffmpegPath, logElement, spinnerElement = null) {
    this.ffmpegPath = ffmpegPath;
    this.logElement = logElement;
    this.spinnerElement = spinnerElement;
  }

  /**
   * Run FFmpeg with specified arguments
   * @param {string[]} args - FFmpeg command arguments
   * @param {Object} options - Options for the run
   * @param {Function} [options.onSuccess] - Callback on successful completion
   * @param {Function} [options.onError] - Callback on error
   * @param {Function} [options.onClose] - Callback on process close (any code)
   * @param {string} [options.successMessage] - Toast message on success
   * @param {string} [options.errorMessage] - Toast message on error
   * @param {Function} [options.showToast] - Toast notification function
   * @returns {ChildProcess} The spawned process
   */
  run(args, options = {}) {
    const {
      onSuccess,
      onError,
      onClose,
      successMessage = 'Operation completed successfully!',
      errorMessage = 'Operation failed',
      showToast,
    } = options;

    // Show spinner if provided
    if (this.spinnerElement) {
      this.spinnerElement.style.display = 'block';
    }

    // Log command
    this.log(`ffmpeg ${args.join(' ')}\n\n`);

    // Spawn process
    const process = spawn(this.ffmpegPath, args, { windowsHide: true });

    // Handle stdout
    process.stdout.on('data', (data) => {
      this.log(data.toString());
    });

    // Handle stderr (FFmpeg outputs to stderr by default)
    process.stderr.on('data', (data) => {
      this.log(data.toString());
    });

    // Handle close
    process.on('close', (code) => {
      this.hideSpinner();
      this.log(`\nFFmpeg exited with code ${code}\n`);

      if (code === 0) {
        if (showToast && successMessage) {
          showToast(successMessage, 'success');
        }
        if (onSuccess) {
          onSuccess();
        }
      } else {
        if (showToast && errorMessage) {
          showToast(errorMessage, 'error');
        }
        if (onError) {
          onError(code);
        }
      }

      if (onClose) {
        onClose(code);
      }
    });

    // Handle errors
    process.on('error', (err) => {
      this.hideSpinner();
      this.log(`\nFFmpeg ERROR: ${err}\n`);
      if (showToast) {
        showToast('FFmpeg error occurred', 'error');
      }
      if (onError) {
        onError(err);
      }
    });

    return process;
  }

  /**
   * Run FFmpeg in two-pass mode (for GIF palette generation)
   * @param {string[]} firstPassArgs - Arguments for first pass
   * @param {string[]} secondPassArgs - Arguments for second pass
   * @param {Object} options - Same options as run()
   */
  runTwoPass(firstPassArgs, secondPassArgs, options = {}) {
    return this.run(firstPassArgs, {
      ...options,
      successMessage: null, // Don't show toast after first pass
      showToast: null, // Don't show toast for first pass
      onSuccess: () => {
        // Run second pass after first completes
        this.run(secondPassArgs, options);
      },
    });
  }

  /**
   * Log message to the log element
   * @private
   * @param {string} message - Message to log
   */
  log(message) {
    if (this.logElement) {
      this.logElement.textContent += message;
      this.logElement.scrollTop = this.logElement.scrollHeight;
    }
  }

  /**
   * Hide the spinner element
   * @private
   */
  hideSpinner() {
    if (this.spinnerElement) {
      this.spinnerElement.style.display = 'none';
    }
  }
}

module.exports = { FFmpegRunner };
