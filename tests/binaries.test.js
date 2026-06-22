import { afterEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  ensureExecutable,
  findBundledBinary,
  resolveBundledBinary,
  resolveYtDlpPath,
} from '../src/utils/binaries.js';

const tempDirs = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jubagif-binaries-'));
  tempDirs.push(dir);
  return dir;
}

function touch(filePath, mode = 0o644) {
  fs.writeFileSync(filePath, '');
  fs.chmodSync(filePath, mode);
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('binary resolution', () => {
  it('prefers app root binaries in development', () => {
    const appRoot = makeTempDir();
    const binary = path.join(appRoot, 'yt-dlp-fetch');
    touch(binary);

    expect(findBundledBinary('yt-dlp-fetch', { appRoot, resourcesPath: null })).toBe(binary);
  });

  it('finds packaged extraResources binaries', () => {
    const appRoot = makeTempDir();
    const resourcesPath = makeTempDir();
    const binary = path.join(resourcesPath, 'yt-dlp-downloads');
    touch(binary);

    expect(findBundledBinary('yt-dlp-downloads', { appRoot, resourcesPath })).toBe(binary);
  });

  it('chooses exe binaries on Windows', () => {
    const appRoot = makeTempDir();
    const binary = path.join(appRoot, 'yt-dlp-fetch.exe');
    touch(binary);

    expect(resolveBundledBinary('yt-dlp-fetch', { appRoot, resourcesPath: null, platform: 'win32' })).toBe(
      binary
    );
  });

  it('repairs executable permissions on Unix-like platforms', () => {
    if (process.platform === 'win32') {
      return;
    }

    const appRoot = makeTempDir();
    const binary = path.join(appRoot, 'yt-dlp-fetch');
    touch(binary, 0o644);

    ensureExecutable(binary, 'darwin');

    expect(fs.statSync(binary).mode & 0o111).toBeGreaterThan(0);
  });

  it('recovers from a stale absolute yt-dlp path', () => {
    const appRoot = makeTempDir();
    const binary = path.join(appRoot, 'yt-dlp-fetch');
    touch(binary);

    expect(
      resolveYtDlpPath(path.join(appRoot, 'missing', 'yt-dlp-fetch'), 'yt-dlp-fetch', {
        appRoot,
        resourcesPath: null,
      })
    ).toBe(binary);
  });
});
