# tiktok-downloader-api

A lightweight Node.js microservice that downloads TikTok videos via `yt-dlp` and streams them as binary responses. Built to run on Railway and integrate with n8n automation pipelines.

---

## Overview

This service sits inside a larger n8n pipeline:

1. n8n fetches viral TikTok video URLs (>100K plays) from a target account via RapidAPI
2. n8n calls this service's `/download` endpoint with the video URL
3. The service runs `yt-dlp`, streams the binary video back
4. n8n pipes the binary into a Google Drive Upload node

The service is stateless, has no database, and is intended to run inside Railway's private network — called only by n8n.

---

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Returns service status and uptime |
| GET | `/download?url=<url>` | Downloads video and streams MP4 binary |

### GET `/health`

```bash
curl https://<your-railway-url>/health
```

Response:
```json
{ "status": "ok", "uptime": 42.3 }
```

### GET `/download?url=<tiktok-url>`

```bash
curl -o video.mp4 "https://<your-railway-url>/download?url=https://www.tiktok.com/@user/video/123"
```

- Returns: `video/mp4` binary stream
- Filename header: `video.mp4`
- Error (missing/invalid url): `400 { "error": "..." }`
- Error (download failed): `500 { "error": "..." }`

---

## Local Setup

Requires `yt-dlp` installed locally: https://github.com/yt-dlp/yt-dlp#installation

```bash
npm install
node server.js
```

Server starts on `http://localhost:3000`.

---

## Docker

Build and run locally:

```bash
docker build -t tiktok-downloader-api .
docker run -p 3000:3000 tiktok-downloader-api
```

`yt-dlp` and `ffmpeg` are installed inside the image — no local dependencies needed.

---

## Railway Deploy

1. Push this repo to GitHub (already done)
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select `Tiktok-n8n`
4. Railway auto-detects the `Dockerfile` and builds it
5. Go to **Settings → Networking → Generate Domain** to get your public URL
6. Copy the URL — you'll use it in n8n

---

## n8n Integration

In your n8n workflow, add an **HTTP Request** node with:

| Field | Value |
|-------|-------|
| Method | GET |
| URL | `https://<your-railway-url>/download?url={{$json.downloadUrl}}` |
| Response Format | **File / Binary** |

Then connect the output directly into a **Google Drive → Upload File** node, mapping the binary field.

Example full workflow:
```
RapidAPI (fetch video list) → Filter (plays > 100K) → HTTP Request (this service) → Google Drive Upload
```
