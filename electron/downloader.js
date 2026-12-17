const { spawn } = require('child_process');
const path = require('path');

function downloadAudio(url, outputDir, onProgress) {
  return new Promise((resolve, reject) => {
    const outputTemplate = path.join(outputDir, '%(title)s.%(ext)s');
    const args = [
      '--extract-audio',
      '--audio-format', 'mp3',
      '--audio-quality', '0',
      '--newline',
      '-o', outputTemplate,
      '--print', 'after_move:filepath',
      url,
    ];

    const proc = spawn('yt-dlp', args);
    let outputFilePath = '';
    let stderrData = '';

    proc.stdout.on('data', (data) => {
      const lines = data.toString().split('\n');
      for (const line of lines) {
        const progressMatch = line.match(/\[download\]\s+([\d.]+)%\s+of\s+~?\s*([\d.]+\w+)\s+at\s+([\d.]+\w+\/s)\s+ETA\s+(\S+)/);
        if (progressMatch && onProgress) {
          onProgress({
            percent: parseFloat(progressMatch[1]),
            size: progressMatch[2],
            speed: progressMatch[3],
            eta: progressMatch[4],
          });
          continue;
        }

        const simpleProgress = line.match(/\[download\]\s+([\d.]+)%/);
        if (simpleProgress && onProgress) {
          onProgress({ percent: parseFloat(simpleProgress[1]) });
          continue;
        }

        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('[') && !trimmed.startsWith('Deleting')) {
          outputFilePath = trimmed;
        }
      }
    });

    proc.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0 && outputFilePath) {
        resolve({ success: true, filePath: outputFilePath });
      } else if (code === 0) {
        resolve({ success: true, filePath: null });
      } else {
        reject(new Error(stderrData || `yt-dlp exited with code ${code}`));
      }
    });

    proc.on('error', (err) => {
      if (err.code === 'ENOENT') {
        reject(new Error('yt-dlp is not installed or not found in PATH. Install it with: pip install yt-dlp'));
      } else {
        reject(err);
      }
    });
  });
}

module.exports = { downloadAudio };