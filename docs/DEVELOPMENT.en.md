# Fomos developer guide

[Bahasa Indonesia](DEVELOPMENT.md) · **English** · [README](../README.en.md)

## Data flow

```mermaid
flowchart LR
    Studio["React Studio"] --> API["Express API"]
    MCP["MCP stdio"] --> API
    API --> Projects["Project JSON & assets"]
    API --> Render["Remotion CLI"]
    Render --> Output["MP4 / MP3"]
    Schema["Schema & presets"] --> Studio
    Schema --> Render
    Schema --> API
```

Definitions live in [schema](../packages/schema/src/); update scene/preset definitions there first. Rendering components never import server code. The editor uses the Vite proxy for API and asset requests.

## Storage

| Location | Contents |
|---|---|
| `data/projects/` | JSON projects; a default is created if the list is empty. |
| `data/assets/sample/` | Repository sample assets. |
| `data/assets/uploads/` | Uploaded files and generated voiceovers. |
| `data/exports/` | MP4/MP3 outputs and temporary props files. |

Back up projects **and their assets** before migrating. User uploads, projects and exports are ignored by Git. Never delete or overwrite production data as part of testing.

## Local API

Find route implementations in [routes](../packages/server/src/routes/).

| Endpoint | Purpose |
|---|---|
| GET `/api/health` | API status |
| GET/POST `/api/projects` | List/create projects |
| GET/PUT/DELETE `/api/projects/:id` | Read/update/delete project |
| POST `/api/projects/:id/scenes` | Add scene |
| PUT/DELETE `/api/projects/:id/scenes/:sceneId` | Edit/delete scene |
| POST `/api/projects/:id/scenes/reorder` | Reorder |
| POST `/api/projects/:id/scenes/:sceneId/prompt` | Store and apply prompt directives |
| GET `/api/projects/:id/subtitles.srt` | Download subtitles |
| GET `/api/assets`; POST `/api/assets/upload` | List/upload (multipart `files`) |
| DELETE `/api/assets/:name` | Delete asset |
| GET `/api/voice/voices`; POST `/api/voice/generate` | List voices/TTS (optional) |
| GET/POST `/api/export`; GET `/api/export/:jobId` | List/render/job status |

## MCP (after building)

Start the API first (`npm run dev:server`). Use the absolute checkout path in a client that supports stdio MCP:

```json
{
  "mcpServers": {
    "fomos": {
      "command": "node",
      "args": ["/absolute/path/to/fomos/packages/mcp-server/dist/index.js"],
      "env": { "FOMOS_API_URL": "http://localhost:4310" }
    }
  }
}
```

Project tools: `list_projects`, `get_project`, `create_project`, `update_project_settings`. Scene tools: `add_scene`, `update_scene`, `delete_scene`, `reorder_scenes`, `set_scene_prompt`. Asset/export tools: `list_assets`, `trigger_export`, `get_export_status`. See [tool definitions](../packages/mcp-server/src/index.ts) for argument schemas.

## QA checklist

1. Build and typecheck a clean clone, then run the server and studio locally.
2. Check health: `curl http://localhost:4310/api/health`.
3. Create a test project, add two scenes, change ratio/preset, reorder, then refresh to verify persistence.
4. Verify individual scene and full preview, subtitles and safe zones.
5. Render a brief MP4/MP3 with authorized assets; inspect status and open the output. Only use TTS with account and script-sharing permission.
6. Check MCP tool discovery and call `list_projects` against test data.

This is a verification procedure, not a claim that every test has been performed.
