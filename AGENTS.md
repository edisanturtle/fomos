# AGENTS.md — Multi-Harness Architecture & Conventions

`fomos` is organized as an npm workspaces monorepo with strict separation of concerns so any AI harness or developer can modify one layer without breaking others:

1. **`packages/schema` (`@fomos/schema`)**:
   - Single source of truth for all TypeScript types (`FomosProject`, `SceneSpec`, `AspectPresetId`, `VideoStyleId`, `FrameTemplateId`, `SubtitleStyleId`, `ModelId`) and preset definitions.
   - Edit here first when adding a new aspect ratio, style, template, or scene field.

2. **`packages/video-engine` (`@fomos/video-engine`)**:
   - Pure Remotion + React Three Fiber rendering components. Never imports Node.js `fs` or server code.
   - Each video style (`src/styles/Diorama3DScene.tsx`, `Editorial2DScene.tsx`, `MinimalKineticScene.tsx`, `ComicPopScene.tsx`) is isolated behind a shared `StyleSceneProps` contract.
   - `FomosComposition` supports both full-timeline playback and isolated single-scene preview (`previewSceneId`).

3. **`packages/server` (`@fomos/server`)**:
   - Express API on `http://localhost:4310`. Persists projects in `data/projects/`, user uploads in `data/assets/uploads/`, and renders `.mp4`/`.mp3` into `data/exports/` via `npx remotion render`.

4. **`packages/studio` (`@fomos/studio`)**:
   - Vite + React 19 + Tailwind CSS localhost UI on `http://localhost:5173`. Communicates with `@fomos/server` via `/api`, `/assets`, `/exports` proxy.

5. **`packages/mcp-server` (`@fomos/mcp-server`)**:
   - Stdio MCP server exposing 12 project/scene/asset/export tools over `FOMOS_API_URL` (default `http://localhost:4310`).
