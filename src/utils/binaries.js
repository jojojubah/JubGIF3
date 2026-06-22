const fs = require('fs');
const path = require('path');

function getAppRoot() {
  return path.resolve(__dirname, '..', '..');
}

function getBinaryNames(baseName, platform = process.platform) {
  return platform === 'win32' ? [`${baseName}.exe`, baseName] : [baseName];
}

function getBinarySearchDirs({ appRoot = getAppRoot(), resourcesPath = process.resourcesPath } = {}) {
  return [
    appRoot,
    resourcesPath || null,
    resourcesPath ? path.join(resourcesPath, 'app') : null,
    process.cwd(),
  ].filter(Boolean);
}

function findBundledBinary(baseName, options = {}) {
  const names = getBinaryNames(baseName, options.platform);
  const dirs = getBinarySearchDirs(options);

  for (const dir of dirs) {
    for (const name of names) {
      const candidate = path.join(dir, name);
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return path.join(options.appRoot || getAppRoot(), names[0]);
}

function ensureWindowsExe(binaryPath, platform = process.platform) {
  if (platform !== 'win32' || !binaryPath || binaryPath.endsWith('.exe')) {
    return binaryPath;
  }
  const exePath = `${binaryPath}.exe`;
  return fs.existsSync(exePath) ? exePath : binaryPath;
}

function ensureExecutable(binaryPath, platform = process.platform) {
  if (platform === 'win32' || !binaryPath || !fs.existsSync(binaryPath)) {
    return binaryPath;
  }
  try {
    fs.accessSync(binaryPath, fs.constants.X_OK);
  } catch {
    try {
      fs.chmodSync(binaryPath, 0o755);
    } catch (chmodError) {
      console.warn(`Failed to make binary executable: ${binaryPath}`, chmodError);
    }
  }
  return binaryPath;
}

function resolveBundledBinary(baseName, options = {}) {
  const binaryPath = findBundledBinary(baseName, options);
  return ensureExecutable(ensureWindowsExe(binaryPath, options.platform), options.platform);
}

function resolveYtDlpPath(candidate, baseName, options = {}) {
  if (!candidate || candidate === 'yt-dlp' || !path.isAbsolute(candidate) || !fs.existsSync(candidate)) {
    return resolveBundledBinary(baseName, options);
  }
  return ensureExecutable(ensureWindowsExe(candidate, options.platform), options.platform);
}

module.exports = {
  ensureExecutable,
  ensureWindowsExe,
  findBundledBinary,
  getAppRoot,
  getBinaryNames,
  getBinarySearchDirs,
  resolveBundledBinary,
  resolveYtDlpPath,
};
