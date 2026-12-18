import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import type { ExportFormat, ExportJob } from "@fomos/schema";
import { EXPORTS_DIR, ROOT_DIR, SERVER_PORT, VIDEO_ENGINE_ENTRY } from "../paths.js";
import { getProject } from "../store.js";

fs.mkdirSync(EXPORTS_DIR, { recursive: true });
const jobs = new Map<string, ExportJob>();

export function createExportRouter(): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    const list = Array.from(jobs.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    res.json({ jobs: list });
  });

  router.get("/:jobId", (req, res) => {
    const job = jobs.get(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Export job not found" });
    return res.json({ job });
  });

  router.post("/", (req, res) => {
    const { projectId, format = "mp4" } = req.body as {
      projectId?: string;
      format?: ExportFormat;
    };
    if (!projectId) {
      return res.status(400).json({ error: "projectId is required" });
    }
    const project = getProject(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const jobId = `exp_${Date.now()}`;
    const ext = format === "mp3" ? "mp3" : "mp4";
    const filename = `${project.id}_${Date.now()}.${ext}`;
    const outPath = path.join(EXPORTS_DIR, filename);

    const job: ExportJob = {
      id: jobId,
      projectId: project.id,
      projectName: project.name,
      format,
      status: "rendering",
      progress: 1,
      filename,
      createdAt: new Date().toISOString(),
    };
    jobs.set(jobId, job);

    const propsFile = path.join(EXPORTS_DIR, `.props_${jobId}.json`);
    fs.writeFileSync(
      propsFile,
      JSON.stringify({
        project,
        assetBaseUrl: `http://localhost:${SERVER_PORT}`,
      }),
      "utf-8"
    );

    const compId = format === "mp3" ? "FomosAudioOnly" : "FomosMain";
    const args = [
      "remotion",
      "render",
      VIDEO_ENGINE_ENTRY,
      compId,
      outPath,
      `--props=${propsFile}`,
      ...(format === "mp3"
        ? ["--codec=mp3"]
        : ["--codec=h264", "--audio-codec=aac", "--gl=angle"]),
    ];

    const env = { ...process.env };
    if (!env.NODE_EXTRA_CA_CERTS && fs.existsSync("/etc/ssl/cert.pem")) {
      env.NODE_EXTRA_CA_CERTS = "/etc/ssl/cert.pem";
    }

    const child = spawn("npx", args, {
      cwd: ROOT_DIR,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let lastLog = "";
    const parseProgress = (chunk: Buffer) => {
      const text = chunk.toString();
      lastLog = (lastLog + text).slice(-4000);
      const m = text.match(/(\d+)\s*\/\s*(\d+)/);
      if (m) {
        const cur = Number(m[1]);
        const tot = Math.max(1, Number(m[2]));
        job.progress = Math.min(99, Math.max(job.progress, Math.round((cur / tot) * 100)));
      }
    };

    child.stdout.on("data", parseProgress);
    child.stderr.on("data", parseProgress);

    child.on("close", (code) => {
      try {
        if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
      } catch {
        // ignore
      }
      if (code === 0 && fs.existsSync(outPath)) {
        job.status = "done";
        job.progress = 100;
        job.outputUrl = `/exports/${filename}`;
        job.finishedAt = new Date().toISOString();
      } else {
        job.status = "error";
        job.error = lastLog.slice(-600) || `Remotion exited with code ${code}`;
        job.finishedAt = new Date().toISOString();
      }
    });

    return res.status(202).json({ job });
  });

  return router;
}
