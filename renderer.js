// --- Node bits ---
const path = require('path');
const { resolveYtDlpPath } = require('./src/utils/binaries.js');

// --- Modules ---
const { showToast } = require('./src/modules/toast.js');
const { initializeTheme } = require('./src/modules/theme.js');
const { initializeNavigation } = require('./src/modules/navigation.js');
const { initializeDownloader } = require('./src/modules/downloader.js');
const { initializePreviews } = require('./src/modules/preview.js');
const { initializeConverter } = require('./src/modules/converter.js');
const { initializeImageTools } = require('./src/modules/imageTools.js');
const { initializeWatermark } = require('./src/modules/watermark.js');

// Cross-platform binary paths - fallback to local binaries for now
const isWindows = process.platform === 'win32';
const ffmpegBinary = isWindows ? 'ffmpeg.exe' : 'ffmpeg';

// Try to use npm packages, fallback to local binaries
let ffmpegPath, ytdlpPath, ytdlpFetchPath;
try {
  ffmpegPath = require('ffmpeg-static');
} catch {
  ffmpegPath = path.join(__dirname, ffmpegBinary);
}
if (typeof ffmpegPath === 'string' && ffmpegPath.includes('app.asar')) {
  ffmpegPath = ffmpegPath.replace('app.asar', 'app.asar.unpacked');
}

try {
  const ytdlpWrapModule = require('yt-dlp-wrap');
  const YtDlpWrap = ytdlpWrapModule.YtDlpWrap || ytdlpWrapModule.default || ytdlpWrapModule;
  const ytdlpInstance = new YtDlpWrap();
  ytdlpPath = ytdlpInstance.getBinaryPath();

  if (!ytdlpPath || typeof ytdlpPath !== 'string') {
    throw new Error('Invalid yt-dlp path');
  }
  if (!path.isAbsolute(ytdlpPath) || ytdlpPath === 'yt-dlp') {
    throw new Error(`Unusable yt-dlp path: ${ytdlpPath}`);
  }
} catch (error) {
  console.error('yt-dlp-wrap failed:', error);
  ytdlpPath = null;
  ytdlpFetchPath = null;
}

ytdlpPath = resolveYtDlpPath(ytdlpPath, 'yt-dlp-downloads');
ytdlpFetchPath = resolveYtDlpPath(ytdlpFetchPath, 'yt-dlp-fetch');

// Debug: Log the resolved paths
console.log('Binary paths resolved:');
console.log('ffmpeg:', ffmpegPath);
console.log('yt-dlp (downloads):', ytdlpPath);
console.log('yt-dlp (fetch):', ytdlpFetchPath || ytdlpPath);

// --- App initialization ---
function initializeApp() {
  initializeNavigation();
  initializeTheme();

  initializeDownloader({
    ytdlpPath,
    ytdlpFetchPath,
    ffmpegPath,
    showToast,
  });

  initializePreviews({
    ffmpegPath,
    isWindows,
  });

  initializeConverter({
    ffmpegPath,
    showToast,
  });

  initializeImageTools({
    ffmpegPath,
    showToast,
  });

  initializeWatermark({
    ffmpegPath,
    showToast,
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
