import type {
  AssetEntry,
  ExportFormat,
  ExportJob,
  FomosProject,
  ModelId,
  SceneSpec,
  SubtitleCue,
} from "@fomos/schema";

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  listProjects: () => req<{ projects: FomosProject[] }>("/api/projects"),
  createProject: (name: string) =>
    req<{ project: FomosProject }>("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }),
  saveProject: (project: FomosProject) =>
    req<{ project: FomosProject }>(`/api/projects/${project.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    }),
  applyScenePrompt: (
    projectId: string,
    sceneId: string,
    prompt: string,
    modelId: ModelId
  ) =>
    req<{ project: FomosProject; scene: SceneSpec; appliedSummary: string }>(
      `/api/projects/${projectId}/scenes/${sceneId}/prompt`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, modelId }),
      }
    ),
  listAssets: () => req<{ assets: AssetEntry[] }>("/api/assets"),
  uploadAssets: async (files: FileList | File[]) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    return req<{ uploaded: AssetEntry[] }>("/api/assets/upload", {
      method: "POST",
      body: fd,
    });
  },
  deleteAsset: (name: string) =>
    req<{ deleted: boolean }>(`/api/assets/${encodeURIComponent(name)}`, {
      method: "DELETE",
    }),
  listVoices: () =>
    req<{ voices: Array<{ id: string; name: string; lang: string }> }>(
      "/api/voice/voices"
    ),
  generateVoice: (payload: {
    text: string;
    voiceId: string;
    languageCode: string;
  }) =>
    req<{ voUrl: string; cues: SubtitleCue[] }>("/api/voice/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  startExport: (projectId: string, format: ExportFormat) =>
    req<{ job: ExportJob }>("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, format }),
    }),
  getExportJob: (jobId: string) => req<{ job: ExportJob }>(`/api/export/${jobId}`),
  listExports: () => req<{ jobs: ExportJob[] }>("/api/export"),
};
