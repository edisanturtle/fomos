#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const API_BASE = (process.env.FOMOS_API_URL || "http://localhost:4310").replace(
  /\/$/,
  ""
);

async function apiFetch(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  return data;
}

const TOOLS = [
  {
    name: "list_projects",
    description: "List all Fomos video animation projects.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_project",
    description: "Get full JSON details of a Fomos project by ID.",
    inputSchema: {
      type: "object",
      properties: { project_id: { type: "string" } },
      required: ["project_id"],
    },
  },
  {
    name: "create_project",
    description: "Create a new Fomos video project.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        aspect_preset: { type: "string" },
        video_style: { type: "string" },
        frame_template: { type: "string" },
      },
      required: ["name"],
    },
  },
  {
    name: "update_project_settings",
    description:
      "Update project settings: aspectPreset, videoStyle, frameTemplate, subtitleStyle, defaultModel, brandHandle, brandLabel, audio, or subtitles.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        patch: { type: "object" },
      },
      required: ["project_id", "patch"],
    },
  },
  {
    name: "add_scene",
    description: "Add a new scene to a Fomos project.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        scene: { type: "object" },
      },
      required: ["project_id", "scene"],
    },
  },
  {
    name: "update_scene",
    description: "Update an existing scene in a Fomos project.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        scene_id: { type: "string" },
        patch: { type: "object" },
      },
      required: ["project_id", "scene_id", "patch"],
    },
  },
  {
    name: "delete_scene",
    description: "Delete a scene from a Fomos project.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        scene_id: { type: "string" },
      },
      required: ["project_id", "scene_id"],
    },
  },
  {
    name: "reorder_scenes",
    description: "Reorder scenes in a Fomos project.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        scene_ids: { type: "array", items: { type: "string" } },
      },
      required: ["project_id", "scene_ids"],
    },
  },
  {
    name: "set_scene_prompt",
    description:
      "Set a detailed prompt and AI modelId for a scene and apply structured directives.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        scene_id: { type: "string" },
        prompt: { type: "string" },
        model_id: { type: "string" },
      },
      required: ["project_id", "scene_id", "prompt"],
    },
  },
  {
    name: "list_assets",
    description: "List all available sample and uploaded image/audio assets.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "trigger_export",
    description: "Trigger a 30fps H.264/AAC .mp4 or .mp3 export job.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: { type: "string" },
        format: { type: "string", enum: ["mp4", "mp3"] },
      },
      required: ["project_id", "format"],
    },
  },
  {
    name: "get_export_status",
    description: "Check progress and output URL of an export job.",
    inputSchema: {
      type: "object",
      properties: { job_id: { type: "string" } },
      required: ["job_id"],
    },
  },
];

const server = new Server(
  { name: "fomos-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args = {} } = req.params;
  const a = args as Record<string, any>;
  try {
    let result: unknown;
    switch (name) {
      case "list_projects":
        result = await apiFetch("/api/projects");
        break;
      case "get_project":
        result = await apiFetch(`/api/projects/${a.project_id}`);
        break;
      case "create_project":
        result = await apiFetch("/api/projects", {
          method: "POST",
          body: JSON.stringify({
            name: a.name,
            aspectPreset: a.aspect_preset,
            videoStyle: a.video_style,
            frameTemplate: a.frame_template,
          }),
        });
        break;
      case "update_project_settings":
        result = await apiFetch(`/api/projects/${a.project_id}`, {
          method: "PUT",
          body: JSON.stringify(a.patch),
        });
        break;
      case "add_scene":
        result = await apiFetch(`/api/projects/${a.project_id}/scenes`, {
          method: "POST",
          body: JSON.stringify(a.scene),
        });
        break;
      case "update_scene":
        result = await apiFetch(`/api/projects/${a.project_id}/scenes/${a.scene_id}`, {
          method: "PUT",
          body: JSON.stringify(a.patch),
        });
        break;
      case "delete_scene":
        result = await apiFetch(`/api/projects/${a.project_id}/scenes/${a.scene_id}`, {
          method: "DELETE",
        });
        break;
      case "reorder_scenes":
        result = await apiFetch(`/api/projects/${a.project_id}/scenes/reorder`, {
          method: "POST",
          body: JSON.stringify({ sceneIds: a.scene_ids }),
        });
        break;
      case "set_scene_prompt":
        result = await apiFetch(
          `/api/projects/${a.project_id}/scenes/${a.scene_id}/prompt`,
          {
            method: "POST",
            body: JSON.stringify({ prompt: a.prompt, modelId: a.model_id }),
          }
        );
        break;
      case "list_assets":
        result = await apiFetch("/api/assets");
        break;
      case "trigger_export":
        result = await apiFetch("/api/export", {
          method: "POST",
          body: JSON.stringify({ projectId: a.project_id, format: a.format }),
        });
        break;
      case "get_export_status":
        result = await apiFetch(`/api/export/${a.job_id}`);
        break;
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  } catch (err) {
    return {
      isError: true,
      content: [{ type: "text", text: String(err) }],
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
