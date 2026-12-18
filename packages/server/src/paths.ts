import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(__dirname, "../../..");
export const DATA_DIR = path.join(ROOT_DIR, "data");
export const PROJECTS_DIR = path.join(DATA_DIR, "projects");
export const ASSETS_DIR = path.join(DATA_DIR, "assets");
export const SAMPLE_ASSETS_DIR = path.join(ASSETS_DIR, "sample");
export const UPLOADS_DIR = path.join(ASSETS_DIR, "uploads");
export const EXPORTS_DIR = path.join(DATA_DIR, "exports");
export const VIDEO_ENGINE_ENTRY = path.join(
  ROOT_DIR,
  "packages/video-engine/dist/Root.js"
);
export const SERVER_PORT = Number(process.env.FOMOS_PORT || 4310);
