import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import type { AssetEntry } from "@fomos/schema";
import { SAMPLE_ASSETS_DIR, UPLOADS_DIR } from "../paths.js";

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 48);
    cb(null, `${base}_${Date.now()}${ext}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

function classifyKind(filename: string): "image" | "audio" {
  const ext = path.extname(filename).toLowerCase();
  if ([".mp3", ".wav", ".aac", ".m4a", ".ogg"].includes(ext)) return "audio";
  return "image";
}

function scanDir(dir: string, source: "sample" | "upload"): AssetEntry[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => !f.startsWith("."))
    .map((f) => {
      const st = fs.statSync(path.join(dir, f));
      return {
        name: f,
        url: `/assets/${source === "sample" ? "sample" : "uploads"}/${f}`,
        source,
        kind: classifyKind(f),
        sizeBytes: st.size,
      };
    });
}

export function createAssetsRouter(): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    const assets = [
      ...scanDir(UPLOADS_DIR, "upload"),
      ...scanDir(SAMPLE_ASSETS_DIR, "sample"),
    ];
    res.json({ assets });
  });

  router.post("/upload", upload.array("files", 20), (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const uploaded: AssetEntry[] = files.map((f) => ({
      name: f.filename,
      url: `/assets/uploads/${f.filename}`,
      source: "upload",
      kind: classifyKind(f.filename),
      sizeBytes: f.size,
    }));
    res.status(201).json({ uploaded });
  });

  router.delete("/:name", (req, res) => {
    const safe = path.basename(req.params.name);
    const target = path.join(UPLOADS_DIR, safe);
    if (!fs.existsSync(target)) {
      return res.status(404).json({ error: "Uploaded asset not found" });
    }
    fs.unlinkSync(target);
    return res.json({ deleted: true });
  });

  return router;
}
