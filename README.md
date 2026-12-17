# MP3 Player

A desktop music player built with Electron and React. Plays local MP3 files, organizes music into folders/playlists, reads ID3 metadata, and can download audio from URLs using yt-dlp.

## Features

- **Library Scanner** — Recursively scans directories for MP3 files and reads ID3 tags (title, artist, album, year, duration, cover art)
- **Audio Playback** — Play/pause, next/previous, seek bar, volume control, shuffle, repeat (off/all/one)
- **Folder System** — Create named folders, assign tracks to multiple folders, drag-and-drop support, right-click context menu
- **Music Downloader** — Download audio from YouTube, SoundCloud, and other sites via yt-dlp with real-time progress
- **Search** — Real-time filtering across title, artist, and album
- **Keyboard Shortcuts** — Space (play/pause), Arrow keys (prev/next), Ctrl+F (search)
- **Dark Theme** — Spotify-inspired dark UI with green accent

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [npm](https://www.npmjs.com/)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) (optional, for downloading — install with `pip install yt-dlp`)
- [FFmpeg](https://ffmpeg.org/) (optional, required by yt-dlp for audio conversion)

## Setup

bash
cd mp3_player