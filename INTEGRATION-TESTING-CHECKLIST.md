# Integration Testing Checklist

**Date**: January 5, 2026
**Testing**: Post-refactoring validation of all JubaGif3 features

## ✅ App Startup

- [ ] App launches without crashes
- [ ] No JavaScript errors in DevTools Console (press F12)
- [ ] Binary paths logged correctly:
  - `ffmpeg:` should show valid path
  - `yt-dlp (downloads):` should show valid path
  - `yt-dlp (fetch):` should show valid path

---

## ✅ Navigation Module (`src/modules/navigation.js`)

- [ ] All 4 tabs are visible: Downloader, Converter, Image Tools, Watermark
- [ ] Clicking each tab switches content correctly
- [ ] Active tab has correct visual styling
- [ ] Content for each tab displays properly

---

## ✅ Theme Module (`src/modules/theme.js`)

- [ ] Theme toggle button exists
- [ ] Clicking theme toggle switches between light/dark
- [ ] Theme persists after restart (close app, reopen - should remember theme)
- [ ] All UI elements properly styled in both themes

---

## ✅ Toast Module (`src/modules/toast.js`)

This will be tested implicitly through other features:
- [ ] Success toasts appear (green) when operations succeed
- [ ] Error toasts appear (red) when operations fail
- [ ] Toasts auto-dismiss after ~4 seconds
- [ ] Multiple toasts stack properly

---

## ✅ Downloader Module (`src/modules/downloader.js`)

### Basic Functionality
- [ ] URL input field accepts text
- [ ] Paste URL button works
- [ ] Clear URL button works
- [ ] Folder browser button opens folder dialog
- [ ] Selected folder path displays correctly

### Video Info Fetching
- [ ] Test URL: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- [ ] Click "Fetch Info" button
- [ ] Video info displays (title, duration, thumbnail)
- [ ] Quality dropdowns populate with available formats
- [ ] Audio quality dropdown shows: best, high, good, standard, low

### Downloads
Test each format:
- [ ] **Video (MP4)**: Downloads successfully with selected quality
- [ ] **Video (WebM)**: Downloads successfully
- [ ] **Audio (MP3)**: Downloads successfully with selected quality
- [ ] **Audio (M4A)**: Downloads successfully
- [ ] Progress bar updates during download
- [ ] Success toast appears when complete
- [ ] File appears in selected output folder

### Error Handling
- [ ] Invalid URL shows error toast
- [ ] Empty URL shows error toast
- [ ] Network error shows user-friendly message

---

## ✅ Preview Module (`src/modules/preview.js`)

### Video Previews
- [ ] Upload a video file in Converter tab
- [ ] Thumbnail generates automatically
- [ ] Thumbnail shows correct frame from video
- [ ] Video info displays (resolution, duration, codec)

### Image Previews
- [ ] Upload an image file in Image Tools tab
- [ ] Image preview displays
- [ ] Image info shows (resolution, format, size)

---

## ✅ Converter Module (`src/modules/converter.js`)

### File Upload
- [ ] Browse button opens file dialog
- [ ] Accepts video files (MP4, AVI, MOV, MKV, WebM)
- [ ] Preview generates after upload
- [ ] Video info displays

### Format Conversion
- [ ] **To GIF**:
  - [ ] Conversion succeeds
  - [ ] Output GIF plays correctly
  - [ ] Quality is acceptable
- [ ] **To MP4**: Conversion succeeds
- [ ] **To WebM**: Conversion succeeds

### Video Effects
- [ ] **Trim**: Start/end time trimming works
- [ ] **Speed**: Speed adjustment (0.5x, 2x, etc.) works
- [ ] **Reverse**: Video reverses correctly
- [ ] **Mirror**: Video flips horizontally
- [ ] **Rotate**: 90°/180°/270° rotation works
- [ ] **Multiple effects combined**: Works correctly

### Settings
- [ ] FPS slider adjusts (1-60)
- [ ] Width slider adjusts (240-1920)
- [ ] Quality slider affects output size/quality
- [ ] Custom output folder works

---

## ✅ Image Tools Module (`src/modules/imageTools.js`)

### Format Conversion
Test each output format:
- [ ] **JPEG**: Converts successfully
- [ ] **PNG**: Converts successfully
- [ ] **WebP**: Converts successfully
- [ ] **BMP**: Converts successfully
- [ ] **ICO**: Converts successfully (Windows icon)
- [ ] **ICNS**: Converts successfully (macOS icon)

### Size Options
- [ ] Dropdown shows format-appropriate sizes
- [ ] "Original" maintains original size
- [ ] Specific sizes (400, 800, 1200, etc.) work
- [ ] Multiple sizes for icons work

### File Size Target
- [ ] Enable file size limit checkbox
- [ ] Set target size (e.g., 100KB)
- [ ] Output file is close to target size
- [ ] Quality adjusts automatically

### Image Effects
- [ ] **Brightness**: Slider adjusts brightness (-1 to 1)
- [ ] **Contrast**: Slider adjusts contrast (-1 to 1)
- [ ] **Rotation**: 90°/180°/270° works
- [ ] **Multiple effects combined**: Works correctly

---

## ✅ Watermark Module (`src/modules/watermark.js`)

### Image Watermark
- [ ] Upload base video/image
- [ ] Upload watermark image (PNG with transparency works best)
- [ ] All 9 positions work:
  - [ ] top-left
  - [ ] top-center
  - [ ] top-right
  - [ ] center-left
  - [ ] center
  - [ ] center-right
  - [ ] bottom-left
  - [ ] bottom-center
  - [ ] bottom-right
- [ ] Opacity slider works (0-100%)
- [ ] Watermark appears in correct position with correct opacity

### Text Watermark
- [ ] Enter custom text
- [ ] Text appears as watermark
- [ ] All 9 positions work
- [ ] Font size adjustable
- [ ] Text color customizable (if implemented)
- [ ] Text appears clearly on video/image

---

## ✅ Folder Dialog Utility (`src/utils/folderDialog.js`)

Tested through each module:
- [ ] Folder browser works in Downloader tab
- [ ] Folder browser works in Converter tab
- [ ] Folder browser works in Image Tools tab
- [ ] Folder browser works in Watermark tab
- [ ] Selected folder persists in input field
- [ ] Files save to selected folder

---

## ✅ Error Handling

### User Input Validation
- [ ] Empty required fields show error
- [ ] Invalid time ranges show error (e.g., end < start)
- [ ] Invalid numeric values rejected
- [ ] Non-existent files handled gracefully

### Process Errors
- [ ] FFmpeg errors show user-friendly messages
- [ ] yt-dlp errors show user-friendly messages
- [ ] File permission errors handled
- [ ] Disk space errors handled

---

## ✅ Performance

- [ ] UI remains responsive during processing
- [ ] Progress indicators update smoothly
- [ ] Spinners show during long operations
- [ ] Large files process without crashes
- [ ] Memory usage acceptable

---

## ✅ Cross-Platform (if applicable)

### Windows
- [ ] All features work
- [ ] Binary paths resolve correctly
- [ ] File dialogs work
- [ ] Installers work (see BUILD-TESTING.md)

### macOS (if available)
- [ ] All features work
- [ ] Binary paths resolve correctly
- [ ] File dialogs work
- [ ] DMG installer works

---

## 🐛 Issues Found

Document any issues discovered during testing:

### Issue 1
- **Module**:
- **Description**:
- **Steps to reproduce**:
- **Expected behavior**:
- **Actual behavior**:

### Issue 2
- **Module**:
- **Description**:
- **Steps to reproduce**:
- **Expected behavior**:
- **Actual behavior**:

---

## 📝 Notes

Add any additional observations, suggestions, or comments:

---

**Testing completed by**: _______________
**Date**: _______________
**Pass/Fail**: _______________
