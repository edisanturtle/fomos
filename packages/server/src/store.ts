import fs from "node:fs";
import path from "node:path";
import { createDefaultProject, type FomosProject } from "@fomos/schema";
import { PROJECTS_DIR } from "./paths.js";

function ensureDir() {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
}

function projectPath(id: string): string {
  const safe = id.replace(/[^a-zA-Z0-9_-]/g, "");
  return path.join(PROJECTS_DIR, `${safe}.json`);
}

export function listProjects(): FomosProject[] {
  ensureDir();
  const files = fs.readdirSync(PROJECTS_DIR).filter((f) => f.endsWith(".json"));
  if (files.length === 0) {
    const def = createDefaultProject();
    saveProject(def);
    return [def];
  }
  const projects: FomosProject[] = [];
  for (const f of files) {
    try {
      const raw = fs.readFileSync(path.join(PROJECTS_DIR, f), "utf-8");
      projects.push(JSON.parse(raw) as FomosProject);
    } catch {
      // skip corrupt files
    }
  }
  return projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getProject(id: string): FomosProject | null {
  ensureDir();
  const p = projectPath(id);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf-8")) as FomosProject;
}

export function saveProject(project: FomosProject): FomosProject {
  ensureDir();
  const updated: FomosProject = {
    ...project,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(projectPath(updated.id), JSON.stringify(updated, null, 2), "utf-8");
  return updated;
}

export function deleteProject(id: string): boolean {
  const p = projectPath(id);
  if (!fs.existsSync(p)) return false;
  fs.unlinkSync(p);
  return true;
}
