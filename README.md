# JubaGif3 — YouTube Downloader + Video/GIF Converter + Image Tools + Watermark

**Professional desktop app for video downloading, conversion, image processing, and watermarking.**

> **Note**: On first run, macOS/Windows may warn because the app isn't code-signed yet. It's safe, just not signed.

---

## Download

Get the newest Windows and macOS installers from the [latest GitHub release](https://github.com/jojojubah/JubGIF3/releases/latest).

---

## What it is

A desktop Electron app with four powerful modules:

1. **YouTube Downloader**: Downloads videos/audio with smart format/quality selection (yt-dlp)
2. **Video Converter**: Converts local videos with high-quality GIF support (ffmpeg palette workflow)
3. **Image Tools**: Convert images between formats with advanced size and quality controls
4. **Watermark**: Add custom text or image watermarks to videos/images

---

## Why JubaGif3?

- **Privacy-first**: 100% offline processing, no cloud dependencies
- **Professional quality**: HQ GIF conversion, smart format selection, optimized defaults
- **Modern UI**: Clean interface with light/dark theme support
- **Cross-platform**: Windows + macOS support with native installers
- **Modular architecture**: Maintainable, testable, well-documented codebase

---

## Features

### 🎬 YouTube Downloader
- Paste URL, fetch video info automatically
- **Format options**: MP4, WebM, MOV, MP3, M4A
- **Quality selection**: 4K (2160p), 2K (1440p), Full HD (1080p), HD (720p), 480p, 360p, 240p, 144p
- **Audio quality**: Best, High, Good, Standard, Low (VBR encoding)
- Smart format picking via yt-dlp `-S` rules for cross-player compatibility
- Progress tracking with real-time feedback

### 🎞️ Video Converter
- Load any local video (MP4, AVI, MOV, MKV, WebM)
- **Trim** videos with precise start/end times
- **Video effects**: Speed adjustment, reverse, mirror, rotation (90°/180°/270°)
- **FPS control**: 1-60 fps with live preview
- **Width control**: 240-1920px (aspect ratio preserved)
- **HQ GIF preset**: Two-pass `palettegen` → `paletteuse` with bayer dithering
- **Export formats**: GIF, MP4, WebM
- Custom output directory

### 🖼️ Image Tools
- Convert between formats: **JPEG, PNG, WebP, BMP, ICO, ICNS**
- **Size presets**: Original, 400px, 800px, 1200px, 1920px, or custom
- **Icon support**: Multi-size ICO (Windows) and ICNS (macOS) generation
- **File size targeting**: Automatically adjust quality to meet size limits
- **Image effects**: Brightness, contrast, rotation
- Format-specific optimization (quality settings per format)

### 🏷️ Watermark
- **Image watermarks**: Upload PNG/JPG logo with transparency support
- **Text watermarks**: Custom text with font size and color control
- **9 position options**: All corners, edges, and center
- **Opacity control**: 0-100% transparency
- Apply to videos or images

---

## Dev Quickstart

```bash
# Install dependencies
npm install

# Start development
npm start

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format
```

---

## Building Installers

### Windows (NSIS Installer)
```bash
npm run build:win
# Output: dist/JubaGif3-1.0.0-Setup.exe
```

### macOS (DMG)
```bash
npm run build:mac        # ARM64 (Apple Silicon)
npm run build:mac-intel  # x64 (Intel Macs)
npm run build:mac-universal  # Universal (both)
# Output: dist/JubaGif3-1.0.0-{arch}.dmg
```

### Both Platforms
```bash
npm run build:all
```

**Installer Features**:
- **Windows**: Step-by-step NSIS wizard, custom install directory, desktop/start menu shortcuts
- **macOS**: DMG with drag-to-Applications interface, notarization-ready

---

## Architecture

### File Structure

```
JubaGif3/
├── package.json                   # Dependencies and scripts
├── electron-builder.yml           # Build configuration
├── main.js                        # Electron main process
├── renderer.js                    # App initialization (91 lines)
├── index.html                     # UI layout
├── style.css                      # Styling (light/dark theme)
│
├── src/
│   ├── modules/                   # Feature modules
│   │   ├── downloader.js          # YouTube download module
│   │   ├── converter.js           # Video conversion module
│   │   ├── imageTools.js          # Image processing module
│   │   ├── watermark.js           # Watermarking module
│   │   ├── preview.js             # File preview generation
│   │   ├── navigation.js          # Tab navigation
│   │   ├── theme.js               # Theme switching
│   │   └── toast.js               # Toast notifications
│   │
│   └── utils/                     # Shared utilities
│       ├── constants.js           # App-wide constants (130+ values)
│       ├── FFmpegRunner.js        # Unified FFmpeg process spawning
│       ├── folderDialog.js        # Folder browser dialog
│       ├── watermarkPositions.js  # Watermark position calculations
│       └── errorHandler.js        # Centralized error handling
│
├── tests/                         # Test suite (53 tests, all passing)
│   ├── constants.test.js
│   ├── FFmpegRunner.test.js
│   ├── folderDialog.test.js
│   ├── watermarkPositions.test.js
│   ├── errorHandler.test.js
│   └── ... (module tests)
│
└── dist/                          # Build output (gitignored)
```

### Modular Design

**Before refactoring**: 1,279-line monolithic `renderer.js`
**After refactoring**: 91-line orchestrator + 8 focused modules + 5 utilities

**Benefits**:
- **Maintainability**: Each module handles one feature
- **Testability**: 53 unit tests with Vitest
- **Reusability**: Shared utilities eliminate ~150 lines of duplication
- **Readability**: Clear separation of concerns

---

## Technology Stack

### Core
- **Electron** (v31.0.0) - Desktop framework
- **Node.js** - Backend runtime
- **ffmpeg-static** (v5.2.0) - Video/image processing
- **yt-dlp-wrap** (v2.3.12) - YouTube downloading

### Development Tools
- **ESLint** (v9.17.0) - Code linting with flat config
- **Prettier** (v3.4.2) - Code formatting
- **Vitest** (v2.1.8) - Unit testing with happy-dom
- **electron-builder** (v25.1.8) - Professional installers

### Code Quality
- ✅ **Linted**: ESLint with consistent rules
- ✅ **Formatted**: Prettier with single quotes, 2-space indent
- ✅ **Tested**: 53 passing unit tests
- ✅ **Documented**: JSDoc comments throughout
- ✅ **Typed**: Constants extracted, no magic numbers

---

## Usage Guide

### 📥 Downloader Tab

1. Paste a YouTube URL (or click "Paste URL" button)
2. Click "Fetch Info" to load video details
3. Select **Format**: Video (MP4/WebM) or Audio (MP3/M4A)
4. Select **Quality**: Resolution for video, bitrate for audio
5. Choose output directory (optional)
6. Click "Download"
7. Monitor progress bar and wait for success toast

### 🎬 Converter Tab

1. Click "Browse" to select a local video file
2. Preview generates automatically with video info
3. **(Optional)** Trim: Set start time (e.g., `00:01:30`) and end time
4. **(Optional)** Effects: Speed, reverse, mirror, rotation
5. Adjust **FPS** (1-60) and **Width** (240-1920px)
6. Select output format: **GIF** (HQ palette), **MP4**, or **WebM**
7. Choose output directory (optional)
8. Click "Convert"
9. Wait for two-pass processing (GIF) or single-pass (video)

### 🖼️ Image Tools Tab

1. Click "Browse" to select an image file
2. Preview generates automatically with image info
3. Select output **Format**: JPEG, PNG, WebP, BMP, ICO, ICNS
4. Choose **Size**: Original, preset sizes, or multi-size for icons
5. **(Optional)** Enable "Target File Size" and set limit in KB
6. **(Optional)** Effects: Brightness, contrast, rotation
7. Choose output directory (optional)
8. Click "Convert"

### 🏷️ Watermark Tab

1. Click "Browse" to select base video/image
2. Choose watermark type:
   - **Image**: Upload logo/image file
   - **Text**: Enter custom text and font size
3. Select **Position**: 9 options (corners, edges, center)
4. Adjust **Opacity**: 0-100% (0 = invisible, 100 = opaque)
5. Choose output directory (optional)
6. Click "Apply Watermark"

---

## Technical Details

### Video Processing
- **GIF Quality**: Two-pass palette generation (`palettegen` + `paletteuse`)
  - Max colors: 256
  - Stats mode: `diff`
  - Dither: `bayer` with scale 5
  - Flags: `lanczos` scaling
- **MP4 Codec**: H.264 (`libx264`) with `yuv420p` pixel format
- **WebM Codec**: VP9 (`libvpx-vp9`) with CRF 30

### Image Processing
- **JPEG Quality**: FFmpeg scale 2 (high quality)
- **WebP Quality**: 90/100
- **Icon Sizes**:
  - ICO: 16, 32, 48, 64, 128, 256px
  - ICNS: 16, 32, 64, 128, 256, 512, 1024px

### Binary Resolution
- **Development**: Uses local binaries or npm packages
- **Production**: Binaries in `app.asar.unpacked` or `resources/app`
- **Fallback chain**: npm packages → local binaries → bundled resources

---

## Development

### Running Tests

```bash
npm test              # Watch mode
npm run test:run      # Single run
npm run test:coverage # Coverage report
```

### Code Quality

```bash
npm run lint          # Check for issues
npm run lint:fix      # Auto-fix issues
npm run format:check  # Check formatting
npm run format        # Auto-format
```

### Testing Checklist

See `INTEGRATION-TESTING-CHECKLIST.md` for comprehensive manual testing guide covering:
- All 4 feature modules
- All UI interactions
- Error handling
- Cross-platform compatibility

---

## Known Issues / Roadmap

### Planned Enhancements
- [ ] Security hardening (contextIsolation, preload script)
- [ ] Aria2c acceleration for downloads
- [ ] Split chapters support
- [ ] SponsorBlock integration
- [ ] Preset profiles (Discord 8MB, Twitter 4MB, etc.)
- [ ] Batch processing
- [ ] Command-line interface

### Completed ✅
- ✅ Modular architecture refactoring
- ✅ ESLint + Prettier + Vitest integration
- ✅ electron-builder migration (NSIS + DMG)
- ✅ Code duplication elimination (~150 lines)
- ✅ Constants extraction (130+ magic numbers)
- ✅ Unit test suite (53 tests)
- ✅ JSDoc documentation
- ✅ Error handling utilities

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test: `npm test && npm run lint`
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open a Pull Request

**Code Standards**:
- Follow ESLint rules (single quotes, semicolons, etc.)
- Run Prettier before committing
- Write tests for new utilities
- Update JSDoc comments
- Add constants to `constants.js` (no magic numbers)

---

## Releases

### Creating a Release

1. **Create or push a tag**:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. **Wait for GitHub Actions**:
   - The release workflow builds Windows and macOS installers.
   - It uploads the artifacts and `checksums.txt`.
   - It marks the release as the latest release.

3. **Share download link**:
   - https://github.com/jojojubah/JubGIF3/releases/latest

You can also run the release workflow manually from the GitHub Actions tab and provide a tag such as `v1.0.0`.

**Do NOT commit** `dist/` or installers to the repository.

---

## License

[Specify your license here]

---

## Credits

- **ffmpeg**: Video/image processing - https://ffmpeg.org/
- **yt-dlp**: YouTube downloading - https://github.com/yt-dlp/yt-dlp
- **Electron**: Desktop framework - https://www.electronjs.org/

---

## Support

Found a bug? Have a feature request?

- **Issues**: https://github.com/jojojubah/JubGIF3/issues
- **Email**: hello@jojojubah.com

Enjoy JubaGif3! 🎉
