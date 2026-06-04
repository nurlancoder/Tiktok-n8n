const express = require('express');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/download', (req, res) => {
  const { url } = req.query;

  if (!url || typeof url !== 'string' || !url.startsWith('http')) {
    return res.status(400).json({ error: 'Missing or invalid url parameter' });
  }

  const tmpFile = `/tmp/${Date.now()}_${Math.random().toString(36).slice(2)}.mp4`;

  try {
    execSync(`yt-dlp --no-playlist -o "${tmpFile}" "${url}"`);

    res.download(tmpFile, 'video.mp4', (err) => {
      try {
        fs.unlinkSync(tmpFile);
      } catch (_) {}

      if (err) {
        console.error(err.message);
      }
    });
  } catch (e) {
    console.error(e.message);

    try {
      fs.unlinkSync(tmpFile);
    } catch (_) {}

    return res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
