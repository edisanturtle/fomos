import { Router } from "express";
import {
  createDefaultProject,
  type FomosProject,
  type SceneSpec,
  type SubtitleCue,
} from "@fomos/schema";
import { deleteProject, getProject, listProjects, saveProject } from "../store.js";

function toSrtTime(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(rem).padStart(3, "0")}`;
}

export function createProjectsRouter(): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json({ projects: listProjects() });
  });

  router.post("/", (req, res) => {
    const body = req.body as Partial<FomosProject>;
    const base = createDefaultProject();
    const id = (body.id || `proj-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, "");
    const created: FomosProject = {
      ...base,
      ...body,
      id,
      name: body.name || "Untitled Fomos Project",
      scenes: body.scenes && body.scenes.length > 0 ? body.scenes : base.scenes,
    };
    res.status(201).json({ project: saveProject(created) });
  });

  router.get("/:id", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).json({ error: "Project not found" });
    return res.json({ project: proj });
  });

  router.put("/:id", (req, res) => {
    const existing = getProject(req.params.id);
    if (!existing) return res.status(404).json({ error: "Project not found" });
    const body = req.body as Partial<FomosProject>;
    const merged: FomosProject = { ...existing, ...body, id: existing.id };
    return res.json({ project: saveProject(merged) });
  });

  router.delete("/:id", (req, res) => {
    const ok = deleteProject(req.params.id);
    if (!ok) return res.status(404).json({ error: "Project not found" });
    return res.json({ deleted: true });
  });

  router.post("/:id/scenes", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).json({ error: "Project not found" });
    const body = req.body as Partial<SceneSpec>;
    const scene: SceneSpec = {
      id: body.id || `scene-${Date.now()}`,
      title: body.title ?? "New ",
      accent: body.accent ?? "Scene",
      pill: body.pill,
      infoNum: body.infoNum,
      infoSub: body.infoSub,
      infoBadge: body.infoBadge,
      infoBadgeColor: body.infoBadgeColor,
      durationFrames: body.durationFrames ?? 90,
      prompt: body.prompt ?? "",
      modelId: body.modelId ?? proj.defaultModel,
      cameraPreset: body.cameraPreset ?? "hero_tilt",
      backgroundColor: body.backgroundColor ?? "#F2EDE4",
      showTableMap: body.showTableMap ?? false,
      showMeeples: body.showMeeples ?? false,
      assets: body.assets ?? [],
      bubbles: body.bubbles ?? [],
      sfx: body.sfx ?? [],
    };
    proj.scenes.push(scene);
    return res.status(201).json({ project: saveProject(proj), scene });
  });

  router.put("/:id/scenes/:sceneId", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).json({ error: "Project not found" });
    const idx = proj.scenes.findIndex((s) => s.id === req.params.sceneId);
    if (idx === -1) return res.status(404).json({ error: "Scene not found" });
    proj.scenes[idx] = { ...proj.scenes[idx], ...(req.body as Partial<SceneSpec>), id: req.params.sceneId };
    return res.json({ project: saveProject(proj), scene: proj.scenes[idx] });
  });

  router.delete("/:id/scenes/:sceneId", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).json({ error: "Project not found" });
    if (proj.scenes.length <= 1) {
      return res.status(400).json({ error: "Project must keep at least 1 scene" });
    }
    proj.scenes = proj.scenes.filter((s) => s.id !== req.params.sceneId);
    return res.json({ project: saveProject(proj) });
  });

  router.post("/:id/scenes/reorder", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).json({ error: "Project not found" });
    const { sceneIds } = req.body as { sceneIds: string[] };
    const map = new Map(proj.scenes.map((s) => [s.id, s]));
    const reordered = sceneIds.map((sid) => map.get(sid)).filter((s): s is SceneSpec => Boolean(s));
    if (reordered.length !== proj.scenes.length) {
      return res.status(400).json({ error: "Invalid sceneIds list" });
    }
    proj.scenes = reordered;
    return res.json({ project: saveProject(proj) });
  });

  router.get("/:id/subtitles.srt", (req, res) => {
    const proj = getProject(req.params.id);
    if (!proj) return res.status(404).send("Not found");
    const srt = (proj.subtitles as SubtitleCue[])
      .map((c, i) => `${i + 1}\n${toSrtTime(c.start)} --> ${toSrtTime(c.end)}\n${c.text}`)
      .join("\n\n");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${proj.id}.srt"`);
    return res.send(srt);
  });

  return router;
}
