# Build & Installer Testing Guide

**Purpose**: Verify electron-builder produces working installers for Windows and macOS.

---

## Prerequisites

✅ All tests passing: `npm run test:run`
✅ Code linted: `npm run lint`
✅ Code formatted: `npm run format`
✅ App runs in dev: `npm start`
✅ Manual integration testing completed

---

## Windows Build Testing

### Step 1: Build Windows Installer

```bash
npm run build:win
```

**Expected output**:
- Build completes without errors
- Output file: `dist/JubaGif3-1.0.0-Setup.exe` (approximately 100-150MB)
- Console shows: "Building target: nsis", "Building NSIS installer"

**Common issues**:
- ❌ Icon error: Verify `icon.ico` is 256x256px (check with `file icon.ico`)
- ❌ Binary missing: Ensure `yt-dlp-downloads*` and `yt-dlp-fetch*` exist in root
- ❌ ASAR error: Check `electron-builder.yml` has correct `asarUnpack` and `extraResources`

---

### Step 2: Test Installer Execution

**Run installer**:
```bash
dist/JubaGif3-1.0.0-Setup.exe
```

**What to verify**:

#### Installation Flow
- [ ] Installer opens with JubaGif3 branding
- [ ] **Welcome screen** displays app name and version
- [ ] **License agreement** displays (if configured)
- [ ] **Installation directory** selection works
  - Default: `C:\Users\{username}\AppData\Local\Programs\JubaGif3`
  - Can change to custom directory
- [ ] **Installation options** screen shows:
  - [ ] "Create Desktop Shortcut" checkbox
  - [ ] "Create Start Menu Shortcut" checkbox
- [ ] **Installation progress** bar updates
- [ ] **Completion screen** with option to launch app

#### Post-Installation
- [ ] Desktop shortcut created (if selected)
- [ ] Start Menu entry exists: Start → Search "JubaGif3"
- [ ] App launches from shortcut
- [ ] App icon displays correctly in taskbar
- [ ] App window opens with correct title "JubaGif3"

---

### Step 3: Test Installed Application

**Launch from**: Desktop shortcut, Start Menu, or `.exe` in install directory

#### Binary Paths
- [ ] Open DevTools (F12) and check console logs
- [ ] Verify binary paths logged:
  ```
  Binary paths resolved:
  ffmpeg: C:\Users\{user}\AppData\Local\Programs\JubaGif3\resources\app.asar.unpacked\node_modules\ffmpeg-static\ffmpeg.exe
  yt-dlp (downloads): C:\Users\{user}\AppData\Local\Programs\JubaGif3\resources\yt-dlp-downloads.exe
  yt-dlp (fetch): C:\Users\{user}\AppData\Local\Programs\JubaGif3\resources\yt-dlp-fetch.exe
  ```
- [ ] No "file not found" errors

#### Functionality Tests
Run through integration testing checklist:
- [ ] **Navigation**: All tabs work
- [ ] **Theme**: Toggle between light/dark
- [ ] **Downloader**: Fetch video info, download a video
- [ ] **Converter**: Convert a video to GIF
- [ ] **Image Tools**: Convert an image format
- [ ] **Watermark**: Apply watermark to image
- [ ] **Folder dialogs**: Browse for output folders
- [ ] **File previews**: Upload files and see previews

#### Performance
- [ ] App launches in < 5 seconds
- [ ] UI is responsive during operations
- [ ] No memory leaks (check Task Manager after 5 minutes of use)
- [ ] Processing completes without crashes

---

### Step 4: Test Uninstallation

**Open**: Control Panel → Programs → Uninstall a program → JubaGif3 → Uninstall

**What to verify**:
- [ ] Uninstaller runs with progress bar
- [ ] Uninstaller completes successfully
- [ ] App directory removed: `C:\Users\{user}\AppData\Local\Programs\JubaGif3`
- [ ] Desktop shortcut removed (if was created)
- [ ] Start Menu entry removed
- [ ] No leftover files in Program Files or AppData

**Optional cleanup** (user data):
- Check `C:\Users\{user}\AppData\Roaming\jubagif3` for settings/cache
- Document if manual cleanup is needed

---

## macOS Build Testing

### Step 1: Build macOS Installer

**For Apple Silicon (M1/M2/M3)**:
```bash
npm run build:mac
```

**For Intel Macs**:
```bash
npm run build:mac-intel
```

**For Universal (both architectures)**:
```bash
npm run build:mac-universal
```

**Expected output**:
- Build completes without errors
- Output file: `dist/JubaGif3-1.0.0-arm64.dmg` or `dist/JubaGif3-1.0.0-x64.dmg`
- Console shows: "Building target: dmg"

**Common issues**:
- ❌ Icon error: Verify `icon.icns` exists and is valid
- ❌ Code signing: Warning if not signed (expected for now, app still works)
- ❌ Binary missing: Ensure yt-dlp binaries exist

---

### Step 2: Test DMG Installer

**Mount DMG**:
```bash
open dist/JubaGif3-1.0.0-arm64.dmg
```

**What to verify**:

#### DMG Interface
- [ ] DMG mounts and opens a Finder window
- [ ] Window shows:
  - [ ] JubaGif3.app icon
  - [ ] Arrow icon
  - [ ] Link to Applications folder
  - [ ] Proper background/layout
- [ ] Drag-to-Applications works: Drag JubaGif3.app to Applications

#### Post-Installation
- [ ] App appears in Applications folder: `/Applications/JubaGif3.app`
- [ ] App icon displays correctly in Finder
- [ ] App size is reasonable (100-200MB)

---

### Step 3: Launch Application

**First launch**:
```bash
open /Applications/JubaGif3.app
```

#### Security Warning (Expected)
- [ ] macOS shows: **"JubaGif3" can't be opened because it is from an unidentified developer**
- [ ] **Workaround**: Right-click → Open → "Open" button
- [ ] Or: System Settings → Privacy & Security → "Open Anyway"
- [ ] Document this in README for users

#### App Launch
- [ ] App opens with splash screen (if configured)
- [ ] Main window appears with correct title
- [ ] No crash on startup
- [ ] Menu bar shows: JubaGif3, File, Edit, View, Window, Help

---

### Step 4: Test Installed Application

#### Binary Paths
- [ ] Open DevTools (Cmd+Option+I) and check console
- [ ] Verify binary paths logged:
  ```
  Binary paths resolved:
  ffmpeg: /Applications/JubaGif3.app/Contents/Resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg
  yt-dlp (downloads): /Applications/JubaGif3.app/Contents/Resources/yt-dlp-downloads
  yt-dlp (fetch): /Applications/JubaGif3.app/Contents/Resources/yt-dlp-fetch
  ```
- [ ] No permission errors

#### Functionality Tests
Run through integration testing checklist:
- [ ] **Navigation**: All tabs work
- [ ] **Theme**: Toggle between light/dark
- [ ] **Downloader**: Fetch video info, download a video
- [ ] **Converter**: Convert a video to GIF
- [ ] **Image Tools**: Convert an image format
- [ ] **Watermark**: Apply watermark to image
- [ ] **Folder dialogs**: Native macOS file picker works
- [ ] **File previews**: Upload files and see previews

#### macOS-Specific Tests
- [ ] **Retina display**: UI scales correctly on high-DPI displays
- [ ] **Full-screen mode**: Cmd+Ctrl+F enters/exits full screen
- [ ] **Window management**: Minimize, maximize, close work correctly
- [ ] **Dock integration**: Right-click dock icon shows recent files (if implemented)
- [ ] **Dark mode**: Respects system dark mode (if implemented)

#### Performance
- [ ] App launches in < 5 seconds
- [ ] UI is responsive during operations
- [ ] No "beach ball" hangs
- [ ] Memory usage reasonable (check Activity Monitor)

---

### Step 5: Test Uninstallation

**Manual removal** (macOS has no automatic uninstaller):
```bash
rm -rf /Applications/JubaGif3.app
```

**What to verify**:
- [ ] App removed from Applications
- [ ] No leftover processes (check Activity Monitor)

**Optional cleanup** (user data):
```bash
# Check for app data
ls ~/Library/Application\ Support/jubagif3
ls ~/Library/Preferences/com.jubagif3.app.plist
ls ~/Library/Caches/jubagif3

# Remove if needed
rm -rf ~/Library/Application\ Support/jubagif3
rm ~/Library/Preferences/com.jubagif3.app.plist
rm -rf ~/Library/Caches/jubagif3
```

---

## Cross-Platform Comparison

Test the same workflow on both platforms and compare:

### Feature Parity
- [ ] All features work on both Windows and macOS
- [ ] UI looks consistent (accounting for platform differences)
- [ ] File formats supported equally
- [ ] Performance is comparable

### Platform-Specific Differences
Document any intentional differences:
- **File dialogs**: Native dialogs differ (Windows Explorer vs macOS Finder)
- **Keyboard shortcuts**: Ctrl on Windows, Cmd on macOS
- **Menus**: macOS has app menu in menu bar, Windows has in-window menu
- **Icons**: .ico for Windows, .icns for macOS

---

## Build Artifacts

### What to Keep
- ✅ **Installers**: `dist/JubaGif3-1.0.0-Setup.exe`, `dist/JubaGif3-1.0.0-arm64.dmg`
- ✅ **Build logs**: Save console output from build process
- ✅ **Checksums**: Generate SHA256 for release artifacts

### What to Ignore
- ❌ `dist/` directory (add to .gitignore)
- ❌ `dist/win-unpacked/` or `dist/mac/` (intermediate build artifacts)
- ❌ `.cache/` folders

---

## Troubleshooting

### Windows Issues

**Issue**: "Icon must be at least 256x256"
- **Fix**: Check icon size: `file icon.ico`
- **Fix**: Recreate icon at 256x256px or larger

**Issue**: "Binary not found" errors in installed app
- **Fix**: Verify `extraResources` in `electron-builder.yml`
- **Fix**: Check binaries have `.exe` extension on Windows

**Issue**: App crashes on launch
- **Fix**: Check DevTools console for errors
- **Fix**: Verify all dependencies are in `dependencies`, not `devDependencies`

---

### macOS Issues

**Issue**: "App is damaged and can't be opened"
- **Cause**: Gatekeeper quarantine
- **Fix**: `xattr -cr /Applications/JubaGif3.app`
- **Prevention**: Code sign the app (requires Apple Developer account)

**Issue**: Binary permission denied
- **Cause**: Binaries aren't executable
- **Fix**: Check binary permissions in `extraResources`
- **Fix**: Ensure `chmod +x` is set for Unix binaries

**Issue**: App doesn't respect dark mode
- **Cause**: Electron needs explicit dark mode support
- **Fix**: Add `nativeTheme.themeSource` handling in main.js

---

## Release Checklist

Before publishing installers publicly:

### Pre-Release
- [ ] All unit tests pass: `npm run test:run`
- [ ] All integration tests pass (manual)
- [ ] Both Windows and macOS installers built successfully
- [ ] Both installers tested on clean machines
- [ ] No critical bugs found
- [ ] Version number updated in `package.json`
- [ ] Changelog/release notes written

### Release
- [ ] Tag release in git: `git tag v1.0.0 && git push --tags`
- [ ] Upload installers to GitHub Releases
- [ ] Generate SHA256 checksums:
  ```bash
  sha256sum dist/JubaGif3-1.0.0-Setup.exe > dist/checksums.txt
  sha256sum dist/JubaGif3-1.0.0-arm64.dmg >> dist/checksums.txt
  ```
- [ ] Add checksums to release notes
- [ ] Update README with download links
- [ ] Announce release (social media, mailing list, etc.)

### Post-Release
- [ ] Monitor for bug reports
- [ ] Test download links work
- [ ] Document any discovered issues
- [ ] Plan for next release

---

## Automated Build Testing (Future)

Consider setting up CI/CD for automated builds:

**GitHub Actions workflow**:
- Build on push to main/tags
- Run tests before build
- Build for both platforms (requires macOS runner for DMG)
- Upload artifacts
- Create draft releases automatically

**Benefits**:
- Consistent builds
- No "works on my machine" issues
- Faster release cycle

---

## Notes

- **Code signing**: For production releases, get a code signing certificate
  - **Windows**: Microsoft Authenticode certificate (~$100-$300/year)
  - **macOS**: Apple Developer account ($99/year) + notarization
  - Eliminates security warnings for users

- **Auto-updates**: Consider adding `electron-updater` for automatic updates
  - Requires hosting update server or using GitHub Releases

- **Crash reporting**: Add Sentry or similar for production crash tracking

---

**Last updated**: January 5, 2026
**Tested on**: Windows 11, macOS (pending)
**electron-builder version**: 25.1.8
