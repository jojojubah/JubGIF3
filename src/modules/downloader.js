const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { AUDIO_QUALITY, VIDEO_RESOLUTIONS, DEFAULT_RESOLUTION } = require('../utils/constants.js');
const { attachFolderBrowser } = require('../utils/folderDialog.js');
const { handleYtDlpError, validateUrl } = require('../utils/errorHandler.js');
const { resolveYtDlpPath } = require('../utils/binaries.js');

/**
 * Downloader module for yt-dlp workflows.
 * @module downloader
 */

/**
 * Initialize downloader UI and handlers.
 * @param {Object} options - Dependencies and config.
 * @param {string} options.ytdlpPath - Path to yt-dlp binary.
 * @param {string} [options.ytdlpFetchPath] - Optional fast fetch binary path.
 * @param {string} options.ffmpegPath - Path to ffmpeg binary.
 * @param {Function} [options.showToast] - Toast notification function.
 */
function initializeDownloader({ ytdlpPath, ytdlpFetchPath, ffmpegPath, showToast }) {
  const dlBtn = document.getElementById('btn-download');
  const dlLog = document.getElementById('dl-log');
  const dlProg = document.getElementById('dl-progress');
  const dlSpinner = document.getElementById('download-spinner');
  const dlFormatSelect = document.getElementById('dl-format');
  const dlQualitySelect = document.getElementById('dl-quality');
  const dlPlaylistToggle = document.getElementById('dl-playlist-toggle');
  const dlStatus = document.getElementById('dl-status');
  const dlStatusDot = document.getElementById('dl-status-dot');
  const dlStatusText = document.getElementById('dl-status-text');
  const dlStatusMeta = document.getElementById('dl-status-meta');
  const dlStatusBadges = document.getElementById('dl-status-badges');
  const dlStatusBar = document.getElementById('dl-status-bar');
  const dlHistoryList = document.getElementById('dl-history');
  const dlHistoryClear = document.getElementById('dl-history-clear');
  const dlStopBtn = document.getElementById('btn-stop-download');

  const btnFetchInfo = document.getElementById('btn-fetch-info');
  const btnPaste = document.getElementById('btn-paste');
  const btnClearUrl = document.getElementById('btn-clear-url');
  const fetchSpinner = document.getElementById('fetch-spinner');
  const dlPreview = document.getElementById('dl-preview');
  const ytUrlInput = document.getElementById('yt-url');

  const browseDlBtn = document.getElementById('btn-browse-dl-folder');
  const dlOutdirInput = document.getElementById('dl-outdir');

  if (!dlBtn || !dlLog || !dlProg || !dlSpinner || !dlFormatSelect || !dlQualitySelect) {
    return;
  }

  if (browseDlBtn && dlOutdirInput) {
    attachFolderBrowser(browseDlBtn, dlOutdirInput, showToast);
  }

  let maxKnownHeight = null;
  let activeInfoProcess = null;
  let activeInfoTimeout = null;
  let activeDownloadProcess = null;

  const resolvedDownloadPath = resolveYtDlpPath(ytdlpPath, 'yt-dlp-downloads');
  const resolvedFetchPath = resolveYtDlpPath(ytdlpFetchPath || ytdlpPath, 'yt-dlp-fetch');
  let isPlaylistDetected = false;

  if (dlPlaylistToggle) {
    dlPlaylistToggle.checked = false;
    dlPlaylistToggle.disabled = true;
  }

  if (dlStopBtn) {
    dlStopBtn.disabled = true;
    dlStopBtn.addEventListener('click', () => {
      if (!activeDownloadProcess) {
        return;
      }
      try {
        activeDownloadProcess.kill();
        dlLog.textContent += '\nDownload cancelled by user.\n';
        setStatus({
          phase: 'Cancelled',
          active: false,
          tone: 'error',
        });
        if (showToast) {
          showToast('Download cancelled.', 'warning');
        }
      } catch (error) {
        dlLog.textContent += `\nFailed to cancel download: ${error}\n`;
      } finally {
        activeDownloadProcess = null;
        dlSpinner.style.display = 'none';
        dlStopBtn.disabled = true;
      }
    });
  }

  const statusState = {
    percent: 0,
    phase: 'Idle',
    itemIndex: null,
    itemTotal: null,
    eta: null,
    speed: null,
    active: false,
    tone: 'idle',
    isPlaylist: false,
    lastDestination: null,
  };

  const historyItems = [];
  const historySet = new Set();

  const renderHistory = () => {
    if (!dlHistoryList) {
      return;
    }
    dlHistoryList.textContent = '';
    if (historyItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-item is-empty';
      empty.textContent = 'No downloads yet';
      dlHistoryList.appendChild(empty);
      return;
    }
    historyItems.forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'history-item';
      item.textContent = entry;
      item.title = entry;
      dlHistoryList.appendChild(item);
    });
  };

  const addHistoryItem = (filePath) => {
    if (!filePath) {
      return;
    }
    const trimmed = filePath.trim().replace(/^"+|"+$/g, '');
    if (!trimmed) {
      return;
    }
    const name = path.basename(trimmed);
    if (historySet.has(name)) {
      return;
    }
    historySet.add(name);
    historyItems.unshift(name);
    if (historyItems.length > 100) {
      const removed = historyItems.pop();
      if (removed) {
        historySet.delete(removed);
      }
    }
    renderHistory();
  };

  if (dlHistoryClear) {
    dlHistoryClear.addEventListener('click', () => {
      historyItems.length = 0;
      historySet.clear();
      renderHistory();
      if (showToast) {
        showToast('Download history cleared.');
      }
    });
  }
  renderHistory();

  const setStatus = (updates) => {
    Object.assign(statusState, updates);
    if (!dlStatus || !dlStatusText || !dlStatusMeta || !dlStatusBadges || !dlStatusBar) {
      return;
    }

    const isPlaylist =
      statusState.isPlaylist ||
      (Number.isFinite(statusState.itemTotal) && statusState.itemTotal > 1);
    const baseText = statusState.active
      ? `Downloading ${isPlaylist ? 'playlist' : 'video'}`
      : 'Ready to download';
    const phaseText = statusState.phase ? ` · ${statusState.phase}` : '';
    dlStatusText.textContent = `${baseText}${phaseText}`;

    const metaParts = [];
    if (Number.isFinite(statusState.itemIndex) && Number.isFinite(statusState.itemTotal)) {
      metaParts.push(`Item ${statusState.itemIndex}/${statusState.itemTotal}`);
    }
    if (Number.isFinite(statusState.percent)) {
      metaParts.push(`${statusState.percent.toFixed(1)}%`);
    }
    if (statusState.eta) {
      metaParts.push(`ETA ${statusState.eta}`);
    }
    if (statusState.speed) {
      metaParts.push(statusState.speed);
    }
    dlStatusMeta.textContent = metaParts.length > 0 ? metaParts.join(' · ') : '--';

    dlStatusBadges.textContent = '';
    const badges = [];
    if (statusState.phase) {
      badges.push({ label: statusState.phase, type: 'phase' });
    }
    if (Number.isFinite(statusState.itemTotal)) {
      badges.push({
        label: `Item ${statusState.itemIndex || 1}/${statusState.itemTotal}`,
        type: 'item',
      });
    }
    badges.forEach((badge) => {
      const span = document.createElement('span');
      span.className = 'status-badge';
      span.dataset.badge = badge.type;
      span.textContent = badge.label;
      dlStatusBadges.appendChild(span);
    });

    const percentValue = Math.max(0, Math.min(100, statusState.percent || 0));
    dlStatusBar.style.width = `${percentValue}%`;
    dlProg.value = percentValue;

    if (dlStatusDot) {
      dlStatusDot.classList.toggle('is-idle', !statusState.active);
    }
    dlStatus.classList.toggle('is-error', statusState.tone === 'error');
    dlStatus.classList.toggle('is-success', statusState.tone === 'success');
  };

  const resetStatus = () => {
    setStatus({
      percent: 0,
      phase: 'Idle',
      itemIndex: null,
      itemTotal: null,
      eta: null,
      speed: null,
      active: false,
      tone: 'idle',
      isPlaylist: false,
    });
  };

  const parseYtDlpLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }

    const destinationMatch =
      trimmed.match(/\bDestination:\s(.+)/i) ||
      trimmed.match(/\bMerging formats into\s+"?(.+?)"?$/i) ||
      trimmed.match(/\bAdding metadata to\s+"?(.+?)"?$/i) ||
      trimmed.match(/\bCorrecting container in\s+"?(.+?)"?$/i);
    if (destinationMatch && destinationMatch[1]) {
      const destinationPath = destinationMatch[1];
      statusState.lastDestination = destinationPath;
      addHistoryItem(destinationPath);
    }

    const extractMatch = trimmed.match(/\[ExtractAudio\]\sDestination:\s(.+)/i);
    if (extractMatch && extractMatch[1]) {
      const destinationPath = extractMatch[1];
      statusState.lastDestination = destinationPath;
      addHistoryItem(destinationPath);
    }

    const fileMatch = trimmed.match(
      /^[a-zA-Z]:\\.+\.(mp4|webm|mov|mkv|avi|gif|mp3|m4a|wav|aac|flac|opus|ogg|png|jpg|jpeg|webp|bmp|ico)$/i
    );
    if (fileMatch) {
      statusState.lastDestination = fileMatch[0];
      addHistoryItem(fileMatch[0]);
    }

    const itemMatch = trimmed.match(/Downloading (?:item|video) (\d+) of (\d+)/i);
    if (itemMatch) {
      setStatus({
        itemIndex: Number(itemMatch[1]),
        itemTotal: Number(itemMatch[2]),
        active: true,
        tone: 'active',
        phase: 'Downloading',
        isPlaylist: true,
      });
      return;
    }

    const progressMatch = trimmed.match(
      /\[download\]\s+(\d+(?:\.\d+)?)%.*?at\s+([^\s]+)\s+ETA\s+([0-9:]+)/i
    );
    if (progressMatch) {
      setStatus({
        percent: Number(progressMatch[1]),
        speed: progressMatch[2],
        eta: progressMatch[3],
        active: true,
        tone: 'active',
        phase: 'Downloading',
      });
      return;
    }

    const progressOnlyMatch = trimmed.match(/\[download\]\s+(\d+(?:\.\d+)?)%/i);
    if (progressOnlyMatch) {
      setStatus({
        percent: Number(progressOnlyMatch[1]),
        active: true,
        tone: 'active',
        phase: 'Downloading',
      });
      return;
    }

    if (/Merging formats into/i.test(trimmed)) {
      setStatus({ phase: 'Merging', active: true, tone: 'active' });
      return;
    }
    if (/Extracting audio|Converting/i.test(trimmed)) {
      setStatus({ phase: 'Converting audio', active: true, tone: 'active' });
      return;
    }
    if (/Deleting original file|Fixing|Finalizing/i.test(trimmed)) {
      setStatus({ phase: 'Finalizing', active: true, tone: 'active' });
      return;
    }
    if (/Downloading webpage|Extracting|Fetching/i.test(trimmed)) {
      setStatus({ phase: 'Fetching', active: true, tone: 'active' });
    }
  };

  resetStatus();

  dlBtn.onclick = async () => {
    const rawUrl = ytUrlInput?.value.trim() || '';
    const format = dlFormatSelect.value;
    const quality = dlQualitySelect.value;
    const allowPlaylist = dlPlaylistToggle?.checked || false;
    const outdir = dlOutdirInput?.value.trim() || '';

    const urlCheck = validateUrl(rawUrl);
    if (!urlCheck.ok) {
      dlLog.textContent = urlCheck.message;
      if (showToast) {
        showToast(urlCheck.message, 'error');
      }
      return;
    }

    dlLog.textContent = '';
    dlProg.value = 0;
    dlSpinner.style.display = 'block';
    if (dlStopBtn) {
      dlStopBtn.disabled = false;
    }
    setStatus({
      percent: 0,
      phase: 'Downloading',
      itemIndex: null,
      itemTotal: null,
      eta: null,
      speed: null,
      active: true,
      tone: 'active',
      isPlaylist: allowPlaylist || isPlaylistDetected,
    });

    try {
      const args = buildYtDlpArgs({
        url: rawUrl,
        format,
        quality,
        outdir,
        ffmpegPath,
        allowPlaylist,
      });

      dlLog.textContent += `yt-dlp ${args.join(' ')}\n\n`;

      if (!resolvedDownloadPath || !fs.existsSync(resolvedDownloadPath)) {
        handleYtDlpError(
          `yt-dlp binary not found at ${resolvedDownloadPath || 'unknown path'}`,
          showToast,
          'Download'
        );
        dlSpinner.style.display = 'none';
        if (dlStopBtn) {
          dlStopBtn.disabled = true;
        }
        setStatus({
          active: false,
          tone: 'error',
          phase: 'Error',
        });
        return;
      }

      const ytdlp = spawn(resolvedDownloadPath, args, { windowsHide: true });
      activeDownloadProcess = ytdlp;

      ytdlp.stdout.on('data', (data) => {
        const output = data.toString();
        dlLog.textContent += output;

        output.replace(/\r/g, '\n').split('\n').forEach(parseYtDlpLine);
      });

      ytdlp.stderr.on('data', (data) => {
        const output = data.toString();
        dlLog.textContent += output;
        output.replace(/\r/g, '\n').split('\n').forEach(parseYtDlpLine);
      });

      ytdlp.on('close', (code) => {
        dlSpinner.style.display = 'none';
        activeDownloadProcess = null;
        if (dlStopBtn) {
          dlStopBtn.disabled = true;
        }
        dlLog.textContent += `\nyt-dlp exited with code ${code}\n`;
        if (code === 0) {
          if (statusState.lastDestination) {
            addHistoryItem(statusState.lastDestination);
            statusState.lastDestination = null;
          }
          setStatus({
            percent: 100,
            phase: 'Complete',
            active: false,
            tone: 'success',
            eta: null,
          });
          if (showToast) {
            showToast('Download completed successfully.');
          }
        } else if (showToast) {
          setStatus({
            phase: 'Failed',
            active: false,
            tone: 'error',
          });
          showToast('Download failed.', 'error');
        }
      });

      ytdlp.on('error', (err) => {
        dlSpinner.style.display = 'none';
        activeDownloadProcess = null;
        if (dlStopBtn) {
          dlStopBtn.disabled = true;
        }
        dlLog.textContent += `\nERROR: ${err}\n`;
        setStatus({
          phase: 'Error',
          active: false,
          tone: 'error',
        });
        handleYtDlpError(err, showToast, 'Download');
      });
    } catch (e) {
      dlSpinner.style.display = 'none';
      activeDownloadProcess = null;
      if (dlStopBtn) {
        dlStopBtn.disabled = true;
      }
      dlLog.textContent += `\nException: ${e}\n`;
      setStatus({
        phase: 'Error',
        active: false,
        tone: 'error',
      });
      handleYtDlpError(e, showToast, 'Download');
    }
  };

  if (dlFormatSelect) {
    dlFormatSelect.addEventListener('change', () =>
      updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight)
    );
    updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
  }

  if (btnFetchInfo && fetchSpinner && dlPreview && ytUrlInput) {
    const fetchVideoInfo = async () => {
      const rawUrl = ytUrlInput.value.trim();
      const urlCheck = validateUrl(rawUrl);
      if (!urlCheck.ok) {
        if (showToast) {
          showToast(urlCheck.message, 'error');
        }
        return;
      }

      if (dlPlaylistToggle) {
        dlPlaylistToggle.checked = false;
        dlPlaylistToggle.disabled = true;
      }
      isPlaylistDetected = false;

      if (activeInfoProcess) {
        activeInfoProcess.kill();
        activeInfoProcess = null;
      }
      if (activeInfoTimeout) {
        clearTimeout(activeInfoTimeout);
        activeInfoTimeout = null;
      }

      btnFetchInfo.disabled = true;
      btnFetchInfo.textContent = 'Fetching...';
      fetchSpinner.style.display = 'block';

      try {
        const fetchPath = resolvedFetchPath;
        console.log('yt-dlp info fetch path:', fetchPath);
        if (!fetchPath || !fs.existsSync(fetchPath)) {
          handleYtDlpError(
            `yt-dlp binary not found at ${fetchPath || 'unknown path'}`,
            showToast,
            'Info fetch'
          );
          btnFetchInfo.disabled = false;
          btnFetchInfo.textContent = 'Fetch Info';
          fetchSpinner.style.display = 'none';
          maxKnownHeight = null;
          updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
          return;
        }
        const ytdlp = spawn(
          fetchPath,
          [
            '--no-playlist',
            '--skip-download',
            '--no-warnings',
            '--format',
            'bestvideo+bestaudio/best',
            '--print',
            '%(title)s|%(duration)s|%(thumbnail)s|%(height)s',
            rawUrl,
          ],
          { windowsHide: true }
        );
        activeInfoProcess = ytdlp;
        activeInfoTimeout = setTimeout(() => {
          if (activeInfoProcess) {
            activeInfoProcess.kill();
            activeInfoProcess = null;
          }
          btnFetchInfo.disabled = false;
          btnFetchInfo.textContent = 'Fetch Info';
          fetchSpinner.style.display = 'none';
          if (showToast) {
            showToast('Fetching video info timed out. Try again.', 'error');
          }
        }, 20000);

        let output = '';
        let errorOutput = '';

        ytdlp.stdout.on('data', (data) => {
          output += data.toString();
        });

        ytdlp.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        ytdlp.on('error', (spawnError) => {
          if (activeInfoTimeout) {
            clearTimeout(activeInfoTimeout);
            activeInfoTimeout = null;
          }
          activeInfoProcess = null;
          btnFetchInfo.disabled = false;
          btnFetchInfo.textContent = 'Fetch Info';
          fetchSpinner.style.display = 'none';
          console.error('yt-dlp spawn error:', spawnError, 'path:', fetchPath);
          handleYtDlpError(
            `${spawnError?.message || spawnError} (path: ${fetchPath})`,
            showToast,
            'Info fetch'
          );
          maxKnownHeight = null;
          updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
        });

        ytdlp.on('close', (code) => {
          if (activeInfoTimeout) {
            clearTimeout(activeInfoTimeout);
            activeInfoTimeout = null;
          }
          activeInfoProcess = null;
          btnFetchInfo.disabled = false;
          btnFetchInfo.textContent = 'Fetch Info';
          fetchSpinner.style.display = 'none';

          if (code !== 0) {
            console.error('yt-dlp error:', errorOutput);
            handleYtDlpError(errorOutput || 'Failed to fetch video info', showToast, 'Info fetch');
            maxKnownHeight = null;
            updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
            return;
          }

          try {
            const line = output.trim().split('\n')[0];
            const parts = line.split('|');

            if (parts.length < 4) {
              if (showToast) {
                showToast('Invalid video info format received', 'error');
              }
              maxKnownHeight = null;
              updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
              return;
            }

            const title = parts[0] || 'Unknown Title';
            const durationSeconds = Number(parts[1]) || 0;
            const thumbnail = parts[2] || '';
            const height = Number(parts[3]) || null;
            const duration =
              durationSeconds > 0
                ? `${Math.floor(durationSeconds / 60)}:${String(
                    Math.floor(durationSeconds % 60)
                  ).padStart(2, '0')}`
                : 'Unknown';

            const titleElement = document.getElementById('dl-title');
            if (titleElement) {
              titleElement.textContent = title;
              titleElement.title = title;
            }

            const durationElement = document.getElementById('dl-duration');
            if (durationElement) {
              durationElement.textContent = `Duration: ${duration}`;
            }

            const thumbnailElement = document.getElementById('dl-thumbnail');
            if (thumbnailElement) {
              thumbnailElement.src = thumbnail;
            }

            maxKnownHeight = height || null;
            updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);

            dlPreview.style.display = 'flex';
            if (showToast) {
              showToast('Video info fetched successfully.');
            }

            const urlLooksPlaylist = isPlaylistUrl(rawUrl);
            isPlaylistDetected = urlLooksPlaylist;
            if (dlPlaylistToggle) {
              dlPlaylistToggle.disabled = !urlLooksPlaylist;
              dlPlaylistToggle.checked = false;
            }
            if (showToast) {
              showToast(
                urlLooksPlaylist
                  ? 'Playlist detected. You can enable playlist download.'
                  : 'No playlist detected.',
                urlLooksPlaylist ? 'success' : 'error'
              );
            }

            detectPlaylist(rawUrl, resolvedDownloadPath).then((playlistDetected) => {
              if (playlistDetected === urlLooksPlaylist) {
                return;
              }
              if (urlLooksPlaylist && !playlistDetected) {
                return;
              }
              isPlaylistDetected = playlistDetected;
              if (dlPlaylistToggle) {
                dlPlaylistToggle.disabled = !playlistDetected;
                dlPlaylistToggle.checked = false;
              }
              if (showToast) {
                showToast(
                  playlistDetected
                    ? 'Playlist detected. You can enable playlist download.'
                    : 'No playlist detected.',
                  playlistDetected ? 'success' : 'error'
                );
              }
            });
          } catch (parseError) {
            console.error('Parse error:', parseError, 'Output:', output);
            if (showToast) {
              showToast('Failed to parse video info', 'error');
            }
            maxKnownHeight = null;
            updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
          }
        });
      } catch (error) {
        if (activeInfoTimeout) {
          clearTimeout(activeInfoTimeout);
          activeInfoTimeout = null;
        }
        activeInfoProcess = null;
        btnFetchInfo.disabled = false;
        btnFetchInfo.textContent = 'Fetch Info';
        fetchSpinner.style.display = 'none';
        handleYtDlpError(error, showToast, 'Info fetch');
        maxKnownHeight = null;
        updateQualityOptions(dlFormatSelect, dlQualitySelect, maxKnownHeight);
      }
    };

    btnFetchInfo.onclick = fetchVideoInfo;
  }

  if (btnPaste && btnClearUrl && ytUrlInput && dlPreview) {
    btnPaste.onclick = async () => {
      try {
        const text = await navigator.clipboard.readText();
        ytUrlInput.value = text.trim();

        if (text.trim().length > 0) {
          btnClearUrl.style.display = 'flex';
        }

        if (showToast) {
          showToast('URL pasted successfully.');
        }

        ytUrlInput.focus();
        if (btnFetchInfo) {
          btnFetchInfo.click();
        }
      } catch (error) {
        console.error('Failed to read clipboard:', error);
        if (showToast) {
          showToast('Failed to paste from clipboard', 'error');
        }
        ytUrlInput.focus();
      }
    };

    btnClearUrl.onclick = () => {
      ytUrlInput.value = '';
      btnClearUrl.style.display = 'none';
      dlPreview.style.display = 'none';
      ytUrlInput.focus();
      if (showToast) {
        showToast('URL cleared', 'success');
      }
    };

    ytUrlInput.addEventListener('input', () => {
      if (ytUrlInput.value.trim().length > 0) {
        btnClearUrl.style.display = 'flex';
      } else {
        btnClearUrl.style.display = 'none';
      }
    });
  }
}

/**
 * Build yt-dlp arguments based on UI selections.
 * @param {Object} options - Builder options.
 * @param {string} options.url - Source URL.
 * @param {string} options.format - Output format.
 * @param {string} options.quality - Quality hint.
 * @param {string} options.outdir - Output directory.
 * @param {string} options.ffmpegPath - Path to ffmpeg.
 * @returns {string[]} yt-dlp arguments.
 */
function buildYtDlpArgs({ url, format, quality, outdir, ffmpegPath, allowPlaylist }) {
  const args = [url];

  args.push('--ffmpeg-location', ffmpegPath);
  args.push('--no-update');
  args.push(allowPlaylist ? '--yes-playlist' : '--no-playlist');
  args.push('--print', 'after_move:filepath');

  if (outdir && outdir.trim()) {
    args.push('-o', path.join(outdir, '%(title)s.%(ext)s'));
  }

  const wantAudioOnly = quality === 'audio' || format === 'mp3';
  const wantMP4 = format === 'mp4' || format === 'mov';
  const wantWEBM = format === 'webm';

  if (wantAudioOnly) {
    args.push('-f', 'bestaudio');
    if (format === 'mp3') {
      args.push('--extract-audio', '--audio-format', 'mp3');
      args.push('--audio-quality', AUDIO_QUALITY[quality] || AUDIO_QUALITY.best);
    }
    return args;
  }

  const resPref = VIDEO_RESOLUTIONS[quality] || DEFAULT_RESOLUTION;

  if (wantMP4) {
    args.push('-S', `${resPref},codec:avc:m4a`);
    args.push('-f', 'bv*+ba/b');
    args.push('--merge-output-format', 'mp4');
    return args;
  }

  if (wantWEBM) {
    args.push('-S', `${resPref},ext:webm`);
    args.push('-f', 'bv*+ba/b');
    return args;
  }

  args.push('-S', `${resPref},vcodec,acodec,ext`);
  args.push('-f', 'bv*+ba/b');
  return args;
}

/**
 * Update quality options based on selected format.
 * @param {HTMLSelectElement} formatSelect - Format select element.
 * @param {HTMLSelectElement} qualitySelect - Quality select element.
 * @param {number|null} maxHeight - Maximum available height in pixels.
 */
function updateQualityOptions(formatSelect, qualitySelect, maxHeight) {
  const format = formatSelect.value;
  const isAudio = format === 'mp3';

  qualitySelect.innerHTML = '';

  if (isAudio) {
    const audioOptions = [
      { value: 'best', text: 'Best (320kbps)' },
      { value: 'high', text: 'High (256kbps)' },
      { value: 'good', text: 'Good (192kbps)' },
      { value: 'standard', text: 'Standard (128kbps)' },
      { value: 'low', text: 'Low (96kbps)' },
    ];

    audioOptions.forEach((option) => {
      const opt = document.createElement('option');
      opt.value = option.value;
      opt.textContent = option.text;
      qualitySelect.appendChild(opt);
    });

    return;
  }

  const videoOptions = [
    { value: '2160', text: '4K (2160p)' },
    { value: '1440', text: '2K (1440p)' },
    { value: '1080', text: '1080p (Full HD)' },
    { value: '720', text: '720p (HD)' },
    { value: '480', text: '480p' },
    { value: '360', text: '360p' },
    { value: '240', text: '240p' },
    { value: '144', text: '144p' },
  ];

  let selectedValue = null;
  videoOptions.forEach((option) => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (Number.isFinite(maxHeight)) {
      const optionValue = Number(option.value);
      opt.disabled = optionValue > maxHeight;
      if (!opt.disabled && !selectedValue) {
        selectedValue = option.value;
      }
    }
    qualitySelect.appendChild(opt);
  });

  if (selectedValue) {
    qualitySelect.value = selectedValue;
  }
}

module.exports = {
  initializeDownloader,
  buildYtDlpArgs,
  updateQualityOptions,
};

async function detectPlaylist(url, ytdlpPath) {
  if (!url || !ytdlpPath || !fs.existsSync(ytdlpPath)) {
    return false;
  }

  return new Promise((resolve) => {
    const args = [
      '--flat-playlist',
      '--dump-single-json',
      '--no-warnings',
      '--yes-playlist',
      url,
    ];
    const proc = spawn(ytdlpPath, args, { windowsHide: true });
    let output = '';

    const timeout = setTimeout(() => {
      proc.kill();
      resolve(false);
    }, 5000);

    proc.stdout.on('data', (data) => {
      output += data.toString();
    });

    proc.on('close', () => {
      clearTimeout(timeout);
      try {
        const lines = output
          .trim()
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        const jsonLine = lines.length > 0 ? lines[lines.length - 1] : '';
        const info = JSON.parse(jsonLine);
        const isPlaylist =
          info &&
          (info._type === 'playlist' ||
            info._type === 'multi_video' ||
            (Array.isArray(info.entries) && info.entries.length > 0));
        resolve(isPlaylist);
      } catch {
        resolve(false);
      }
    });

    proc.on('error', () => {
      clearTimeout(timeout);
      resolve(false);
    });
  });
}

function isPlaylistUrl(input) {
  try {
    const url = new URL(input);
    if (url.searchParams.has('list')) {
      return true;
    }
    return url.pathname.includes('/playlist');
  } catch {
    return false;
  }
}
