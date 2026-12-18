# Fomos — Video Animation Studio

**Fomos** is a modular, localhost-first 3D/2D Video Animation Studio built for creators and multi-harness AI workflows.

## Features
- **Apple HIG Studio UI (`@fomos/studio`)**: 3-pane visual editor (`http://localhost:5173`) with live `@remotion/player`, single-scene vs full-timeline preview, and multi-track timeline.
- **6 Platform Aspect Presets**: Instagram Reels (`9:16`), TikTok (`9:16`), YouTube Shorts (`9:16`), Instagram Carousel (`4:5` & `1:1`), and YouTube Landscape (`16:9`) with toggleable platform safe-zone guides.
- **4 Isolated Video Styles & 4 Frame Templates**: `3D Diorama`, `Editorial 2D`, `Minimal Kinetic`, `Comic Pop` paired with `Bambam Kingdom`, `Apple Minimal`, `Creator Badge`, or `Full Bleed` frames.
- **Audio, Voiceover & Subtitles**: BGM mixing, per-scene SFX triggers, ElevenLabs voice generation (`eleven_v3`), 4 subtitle styles, and `.srt` export.
- **30 fps Export (`@fomos/server`)**: Export H.264/AAC `.mp4` (video + audio) and `.mp3` (audio-only) via Remotion CLI on `http://localhost:4310`.
- **Per-Scene Prompting & Multi-Model Selection**: Choose AI model/harness per project or scene (`gemini-2.5-pro`, `gemini-2.5-flash`, `claude-sonnet-4`, `gpt-4o`, `deepseek-v4-9router`, `elevenlabs-v3`).
- **MCP Server (`@fomos/mcp-server`)**: 12 stdio MCP tools so any AI harness (Antigravity, Claude Code, Codex, Cursor) can inspect, edit, and export Fomos projects.

## Quick Start
```bash
npm install
npm run dev
```
- Studio UI: `http://localhost:5173`
- API Server: `http://localhost:4310`
