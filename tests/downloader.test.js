import { describe, it, expect } from 'vitest';
import { buildYtDlpArgs } from '../src/modules/downloader.js';

describe('downloader', () => {
  describe('buildYtDlpArgs', () => {
    it('builds mp3 audio args with quality and ffmpeg path', () => {
      const args = buildYtDlpArgs({
        url: 'https://example.com/video',
        format: 'mp3',
        quality: 'high',
        outdir: 'C:\\out',
        ffmpegPath: 'C:\\ffmpeg.exe',
      });

      expect(args).toContain('--ffmpeg-location');
      expect(args).toContain('C:\\ffmpeg.exe');
      expect(args).toContain('--no-update');
      expect(args).toContain('--extract-audio');
      expect(args).toContain('--audio-format');
      expect(args).toContain('mp3');
      expect(args).toContain('--audio-quality');
      expect(args).toContain('2');
    });

    it('builds mp4 video args with resolution preference', () => {
      const args = buildYtDlpArgs({
        url: 'https://example.com/video',
        format: 'mp4',
        quality: '1080',
        outdir: '',
        ffmpegPath: 'ffmpeg',
      });

      expect(args).toContain('-S');
      expect(args).toContain('res:1080,codec:avc:m4a');
      expect(args).toContain('--merge-output-format');
      expect(args).toContain('mp4');
    });
  });
});
