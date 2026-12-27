# Fomos — Video Animation Studio

[Bahasa Indonesia](README.md) · **English**

Fomos is a modular, local-first 2D/3D animation studio for producing short videos and social content. Projects store canvas settings, ordered scenes, assets, audio, subtitles and visual presets. Remotion Player powers the preview; an Express server renders the final output using the Remotion CLI.

## Features

- Three-pane editor with a timeline, single-scene or full-project preview, and inspector.
- Six canvas presets: Reels, TikTok, Shorts (1080×1920), portrait carousel (1080×1350), square (1080×1080), and landscape (1920×1080).
- Four styles: 3D Diorama, Editorial 2D, Minimal Kinetic, Comic Pop. Four frames: Bambam Kingdom, Apple Minimal, Creator Badge, Full Bleed.
- Background music, per-scene sound effects, optional ElevenLabs voiceover, four subtitle styles, and SRT export.
- H.264/AAC MP4 video or MP3 audio export through a local render queue.
- Agent integration via 12 stdio MCP tools; structured scene-prompt directives.

## Quick start

**Prerequisites:** Git, Node.js ≥20.19.0, npm, and a modern browser. Remotion rendering requires a compatible browser and WebGL support for 3D scenes.

```bash
git clone https://github.com/edisanturtle/fomos.git
cd fomos
npm ci
npx tsc -b packages/schema packages/video-engine packages/server packages/mcp-server --force
npm run build
npm run dev
```

Open the [Studio](http://localhost:5173). The API health endpoint is [localhost:4310/api/health](http://localhost:4310/api/health). Build first because internal packages reference compiled `dist/` output.

The TypeScript `--force` command rebuilds the checked-in incremental compiler cache so declarations in `dist/` are actually generated in a clean clone.

1. Choose or create a project, select an aspect ratio and style, and add a scene.
2. Configure text, camera, assets, timing, frame, audio and subtitles.
3. Review the scene and timeline, then select MP4 or MP3 in the export panel.
4. Retrieve the rendered file from the export panel; copies are stored in `data/exports/`.

## Architecture

| Package | Responsibility |
|---|---|
| [schema](packages/schema/) | TypeScript types, presets and project defaults |
| [video-engine](packages/video-engine/) | Remotion compositions, React Three Fiber, overlays and four scene styles |
| [server](packages/server/) | Express API, JSON storage, uploads, prompts, voiceover and rendering |
| [studio](packages/studio/) | React 19 + Vite + Tailwind CSS editor |
| [mcp-server](packages/mcp-server/) | Stdio MCP bridge to the local API |

## Configuration and checks

| Variable | Description |
|---|---|
| `FOMOS_PORT` | Express port, defaults to 4310; changing it also requires updating the Vite proxy. |
| `FOMOS_API_URL` | MCP API URL, defaults to `http://localhost:4310`. |
| `ELEVENLABS_API_KEY` | Optional for TTS. The server may also look up the ElevenLabs key in Antigravity's configuration when the variable is absent. |

Never commit tokens. Voiceover sends the script to ElevenLabs and may consume account quota. Fomos is intended for local use, not public hosting: the API has no built-in authentication and permits cross-origin requests. Do not expose its API port to the internet.

```bash
npm run typecheck
npm run build
```

There is no root unit-test script. See the [developer guide](docs/DEVELOPMENT.en.md) for manual verification, storage and MCP.

## Current limitations

Scene model selection is metadata: the prompt endpoint stores history and applies rules for duration, camera, badges, bubbles and meeples, rather than directly invoking every selected AI model. Export queue status lives in process memory; rendered files remain on disk. Sample assets are included in `data/assets/sample/`; verify each asset's usage rights before publication.

Documentation: [Developer guide](docs/DEVELOPMENT.en.md) · [Agent conventions](AGENTS.md) · [Bahasa Indonesia](README.md). No explicit license file is present in this snapshot; public repository visibility does not itself grant reuse permission.
