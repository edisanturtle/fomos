import { Router } from "express";
import type { ModelId, SceneSpec } from "@fomos/schema";
import { getProject, saveProject } from "../store.js";

function applyPromptDirectives(scene: SceneSpec, prompt: string): string[] {
  const changes: string[] = [];
  const durMatch = prompt.match(/(\d+(?:\.\d+)?)\s*(?:s|sec|detik)/i);
  if (durMatch) {
    const sec = Math.max(1, Math.min(30, Number(durMatch[1])));
    scene.durationFrames = Math.round(sec * 30);
    changes.push(`duration=${sec}s (${scene.durationFrames}f)`);
  }
  const camMatch = prompt.match(/camera\s*:\s*(orbit|push_in|top_down|hero_tilt)/i);
  if (camMatch) {
    scene.cameraPreset = camMatch[1].toLowerCase() as SceneSpec["cameraPreset"];
    changes.push(`camera=${scene.cameraPreset}`);
  }
  const badgeMatch = prompt.match(/badge\s*:\s*([^\n;]+)/i);
  if (badgeMatch) {
    scene.infoBadge = badgeMatch[1].trim();
    changes.push(`badge="${scene.infoBadge}"`);
  }
  const bubbleMatch = prompt.match(/bubble\s*:\s*([^\n;]+)/i);
  if (bubbleMatch) {
    scene.bubbles = [
      ...scene.bubbles,
      {
        id: `b-${Date.now()}`,
        text: bubbleMatch[1].trim(),
        position: "bottom-right",
        delayFrames: 20,
      },
    ];
    changes.push(`added bubble`);
  }
  if (/meeple|4\s*warna|4\s*color/i.test(prompt)) {
    scene.showMeeples = true;
    changes.push("showMeeples=true");
  }
  if (changes.length === 0) {
    changes.push("Prompt & model saved for scene / MCP execution");
  }
  return changes;
}

export function createPromptRouter(): Router {
  const router = Router();

  router.post("/:id/scenes/:sceneId/prompt", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).json({ error: "Project not found" });
    const idx = proj.scenes.findIndex((s) => s.id === req.params.sceneId);
    if (idx === -1) return res.status(404).json({ error: "Scene not found" });

    const { prompt, modelId } = req.body as { prompt?: string; modelId?: ModelId };
    if (typeof prompt !== "string") {
      return res.status(400).json({ error: "prompt string is required" });
    }

    const scene = { ...proj.scenes[idx] };
    scene.prompt = prompt;
    if (modelId) scene.modelId = modelId;

    const changes = applyPromptDirectives(scene, prompt);
    const summary = changes.join(", ");
    scene.promptHistory = [
      {
        id: `pl-${Date.now()}`,
        prompt,
        modelId: scene.modelId,
        appliedSummary: summary,
        createdAt: new Date().toISOString(),
      },
      ...(scene.promptHistory ?? []),
    ].slice(0, 15);

    proj.scenes[idx] = scene;
    const saved = saveProject(proj);
    return res.json({ project: saved, scene, appliedSummary: summary });
  });

  return router;
}
