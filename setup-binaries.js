const fs = require('fs');
const https = require('https');

const isWindows = process.platform === 'win32';
const forceDownload = process.argv.includes('--force');

console.log('🔧 Setting up yt-dlp binaries for cross-platform support...');

function makeExecutable(filename) {
  if (!isWindows && fs.existsSync(filename)) {
    fs.chmodSync(filename, 0o755);
  }
}

// Define what we need for each platform
const binaries = {
  darwin: [
    {
      name: 'yt-dlp-downloads',
      url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos',
    },
    {
      name: 'yt-dlp-fetch',
      url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos',
    },
  ],
  win32: [
    {
      name: 'yt-dlp-downloads.exe',
      url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe',
    },
    {
      name: 'yt-dlp-fetch.exe',
      url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe',
    },
  ],
};

function downloadFile(url, filename) {
  return new Promise((resolve, reject) => {
    console.log(`📥 Downloading ${filename}...`);

    const tempFile = `${filename}.download`;
    const file = fs.createWriteStream(tempFile);

    https
      .get(url, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
          // Handle redirect
          file.close();
          fs.rmSync(tempFile, { force: true });
          return downloadFile(response.headers.location, filename).then(resolve).catch(reject);
        }

        if (response.statusCode !== 200) {
          file.close();
          fs.rmSync(tempFile, { force: true });
          return reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
        }

        response.pipe(file);

        file.on('finish', () => {
          file.close();

          fs.renameSync(tempFile, filename);
          makeExecutable(filename);

          console.log(`✅ Downloaded ${filename}`);
          resolve();
        });

        file.on('error', (err) => {
          file.close();
          fs.rmSync(tempFile, { force: true });
          reject(err);
        });
      })
      .on('error', (err) => {
        file.close();
        fs.rmSync(tempFile, { force: true });
        reject(err);
      });
  });
}

async function setupBinaries() {
  try {
    const platformBinaries = binaries[process.platform];

    if (!platformBinaries) {
      console.log(`⚠️  No binaries defined for platform: ${process.platform}`);
      return;
    }

    console.log(`🎯 Setting up binaries for ${process.platform}...`);

    for (const binary of platformBinaries) {
      if (fs.existsSync(binary.name) && !forceDownload) {
        makeExecutable(binary.name);
        console.log(`⏭️  ${binary.name} already exists, skipping...`);
        continue;
      }

      await downloadFile(binary.url, binary.name);
    }

    console.log('🎉 All binaries setup complete!');
    console.log('💡 You can now commit these binaries to your repo for others to use.');
    console.log('   Run: git add yt-dlp* && git commit -m "Add platform binaries"');
  } catch (error) {
    console.error('❌ Error setting up binaries:', error.message);
    process.exit(1);
  }
}

setupBinaries();
