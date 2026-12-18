import React, { useCallback, useEffect, useRef, useState } from "react";
import type { PlayerRef } from "@remotion/player";
import {
  createDefaultProject,
  type AssetEntry,
  type ExportFormat,
  type ExportJob,
  type FomosProject,
  type ModelId,
  type SceneSpec,
} from "@fomos/schema";
import { api } from "./api/client";
import { Download, Film, SlidersHorizontal } from "lucide-react";
import { LeftSidebar } from "./components/LeftSidebar";
import { PreviewStage } from "./components/PreviewStage";
import { RightInspector, type InspectorTab } from "./components/RightInspector";
import { TimelineBar } from "./components/TimelineBar";
import { TopToolbar } from "./components/TopToolbar";

export const App: React.FC = () => {
  const [projects, setProjects] = useState<FomosProject[]>([createDefaultProject()]);
  const [activeId, setActiveId] = useState<string>("do-it-demo");
  const [selectedSceneId, setSelectedSceneId] = useState<string>("scene-hook");
  const [previewSingleScene, setPreviewSingleScene] = useState<boolean>(false);
  const [showSafeZone, setShowSafeZone] = useState<boolean>(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("scene");
  const [assets, setAssets] = useState<AssetEntry[]>([]);
  const [voices, setVoices] = useState<Array<{ id: string; name: string; lang: string }>>([]);
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([]);
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [undoStack, setUndoStack] = useState<FomosProject[]>([]);
  const [redoStack, setRedoStack] = useState<FomosProject[]>([]);
  const [mobileDrawer, setMobileDrawer] = useState<"none" | "left" | "right">("none");

  const playerRef = useRef<PlayerRef | null>(null);
  const saveTimer = useRef<number | null>(null);

  const activeProject =
    projects.find((p) => p.id === activeId) ?? projects[0] ?? createDefaultProject();
  const activeScene =
    activeProject.scenes.find((s) => s.id === selectedSceneId) ?? activeProject.scenes[0];

  useEffect(() => {
    api.listProjects().then((r) => {
      if (r.projects.length > 0) {
        setProjects(r.projects);
        setActiveId(r.projects[0].id);
        setSelectedSceneId(r.projects[0].scenes[0]?.id ?? "");
      }
    });
    api.listAssets().then((r) => setAssets(r.assets));
    api.listVoices().then((r) => setVoices(r.voices));
    api.listExports().then((r) => setExportJobs(r.jobs));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileDrawer("none");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Poll active export jobs
  useEffect(() => {
    const activeJobs = exportJobs.filter(
      (j) => j.status === "rendering" || j.status === "queued"
    );
    if (activeJobs.length === 0) return;
    const t = window.setInterval(async () => {
      const updated = await Promise.all(
        activeJobs.map((j) => api.getExportJob(j.id).then((r) => r.job).catch(() => j))
      );
      setExportJobs((prev) =>
        prev.map((j) => updated.find((u) => u.id === j.id) ?? j)
      );
    }, 1200);
    return () => window.clearInterval(t);
  }, [exportJobs]);

  const commitProject = useCallback(
    (updater: (prev: FomosProject) => FomosProject, recordHistory = true) => {
      setProjects((prevList) =>
        prevList.map((p) => {
          if (p.id !== activeProject.id) return p;
          if (recordHistory) {
            setUndoStack((u) => [...u.slice(-19), p]);
            setRedoStack([]);
          }
          const next = updater(p);
          setSaveState("saving");
          if (saveTimer.current) window.clearTimeout(saveTimer.current);
          saveTimer.current = window.setTimeout(() => {
            api.saveProject(next).finally(() => setSaveState("saved"));
          }, 350);
          return next;
        })
      );
    },
    [activeProject.id]
  );

  const handleUndo = () => {
    const prev = undoStack[undoStack.length - 1];
    if (!prev) return;
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, activeProject]);
    setProjects((list) => list.map((p) => (p.id === prev.id ? prev : p)));
    api.saveProject(prev);
  };

  const handleRedo = () => {
    const next = redoStack[redoStack.length - 1];
    if (!next) return;
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, activeProject]);
    setProjects((list) => list.map((p) => (p.id === next.id ? next : p)));
    api.saveProject(next);
  };

  const leftSidebarProps = {
    project: activeProject,
    selectedSceneId: activeScene.id,
    previewSingleScene,
    onSelectScene: (id: string) => setSelectedSceneId(id),
    onToggleSingleScenePreview: setPreviewSingleScene,
    onAddScene: () => {
      const newScene: SceneSpec = {
        id: `scene-${Date.now()}`,
        title: "New ",
        accent: "Scene",
        durationFrames: 90,
        prompt: "",
        modelId: activeProject.defaultModel,
        cameraPreset: "hero_tilt",
        backgroundColor: "#F2EDE4",
        assets: [],
        bubbles: [],
        sfx: [],
      };
      commitProject((p) => ({ ...p, scenes: [...p.scenes, newScene] }));
      setSelectedSceneId(newScene.id);
    },
    onDuplicateScene: (id: string) => {
      const src = activeProject.scenes.find((s) => s.id === id);
      if (!src) return;
      const copy: SceneSpec = {
        ...src,
        id: `scene-${Date.now()}`,
        accent: `${src.accent} (Copy)`,
      };
      commitProject((p) => ({ ...p, scenes: [...p.scenes, copy] }));
      setSelectedSceneId(copy.id);
    },
    onMoveScene: (id: string, dir: -1 | 1) => {
      commitProject((p) => {
        const idx = p.scenes.findIndex((s) => s.id === id);
        const nextIdx = idx + dir;
        if (idx < 0 || nextIdx < 0 || nextIdx >= p.scenes.length) return p;
        const arr = [...p.scenes];
        [arr[idx], arr[nextIdx]] = [arr[nextIdx], arr[idx]];
        return { ...p, scenes: arr };
      });
    },
    onDeleteScene: (id: string) => {
      commitProject((p) => {
        if (p.scenes.length <= 1) return p;
        const filtered = p.scenes.filter((s) => s.id !== id);
        if (selectedSceneId === id) setSelectedSceneId(filtered[0].id);
        return { ...p, scenes: filtered };
      });
    },
    assets,
    onUploadFiles: async (files: FileList | File[]) => {
      await api.uploadAssets(files);
      const r = await api.listAssets();
      setAssets(r.assets);
    },
    onAddAssetToScene: (asset: AssetEntry) => {
      commitProject((p) => ({
        ...p,
        scenes: p.scenes.map((s) =>
          s.id === activeScene.id
            ? {
                ...s,
                assets: [
                  ...s.assets,
                  {
                    id: `ast-${Date.now()}`,
                    url: asset.url,
                    label: asset.name.replace(/\.[^.]+$/, ""),
                    kind: "card",
                    scale: 1,
                  },
                ],
              }
            : s
        ),
      }));
    },
    onSetAudioFromAsset: (asset: AssetEntry, target: "bgm" | "vo") => {
      commitProject((p) => ({
        ...p,
        audio:
          target === "bgm"
            ? { ...p.audio, bgmUrl: asset.url }
            : { ...p.audio, voUrl: asset.url },
      }));
    },
    onSelectStyle: (videoStyle: FomosProject["videoStyle"]) =>
      commitProject((p) => ({ ...p, videoStyle })),
    onSelectTemplate: (frameTemplate: FomosProject["frameTemplate"]) =>
      commitProject((p) => ({ ...p, frameTemplate })),
  };

  const rightInspectorProps = {
    tab: inspectorTab,
    onChangeTab: setInspectorTab,
    project: activeProject,
    scene: activeScene,
    assets,
    voices,
    onUpdateProject: (patch: Partial<FomosProject>) =>
      commitProject((p) => ({ ...p, ...patch })),
    onUpdateScene: (patch: Partial<SceneSpec>) =>
      commitProject((p) => ({
        ...p,
        scenes: p.scenes.map((s) =>
          s.id === activeScene.id ? { ...s, ...patch } : s
        ),
      })),
    onApplyPrompt: async (prompt: string, modelId: ModelId) => {
      const res = await api.applyScenePrompt(
        activeProject.id,
        activeScene.id,
        prompt,
        modelId
      );
      setProjects((list) =>
        list.map((p) => (p.id === res.project.id ? res.project : p))
      );
      return res.appliedSummary;
    },
    onGenerateVoice: async () => {
      const res = await api.generateVoice({
        text: activeProject.audio.voScript,
        voiceId: activeProject.audio.voVoiceId,
        languageCode: activeProject.audio.voLang,
      });
      commitProject((p) => ({
        ...p,
        audio: { ...p.audio, voUrl: res.voUrl },
        subtitles: res.cues.length > 0 ? res.cues : p.subtitles,
      }));
      const assetRes = await api.listAssets();
      setAssets(assetRes.assets);
    },
    exportJobs,
    onStartExport: async (format: ExportFormat) => {
      await api.saveProject(activeProject);
      const res = await api.startExport(activeProject.id, format);
      setExportJobs((prev) => [res.job, ...prev]);
    },
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F5F5F7]">
      <TopToolbar
        projects={projects}
        activeProject={activeProject}
        onSelectProject={(id) => {
          setActiveId(id);
          const found = projects.find((p) => p.id === id);
          if (found?.scenes[0]) setSelectedSceneId(found.scenes[0].id);
        }}
        onCreateProject={async () => {
          const name = window.prompt("New Project Name:", "My Fomos Video");
          if (!name) return;
          const res = await api.createProject(name);
          setProjects((prev) => [res.project, ...prev]);
          setActiveId(res.project.id);
          setSelectedSceneId(res.project.scenes[0]?.id ?? "");
        }}
        onChangeAspect={(aspectPreset) =>
          commitProject((p) => ({ ...p, aspectPreset }))
        }
        onChangeModel={(defaultModel) =>
          commitProject((p) => ({ ...p, defaultModel }))
        }
        showSafeZone={showSafeZone}
        onToggleSafeZone={() => setShowSafeZone((v) => !v)}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        saveState={saveState}
        leftDrawerOpen={mobileDrawer === "left"}
        rightDrawerOpen={mobileDrawer === "right"}
        onToggleLeftDrawer={() =>
          setMobileDrawer((d) => (d === "left" ? "none" : "left"))
        }
        onToggleRightDrawer={() =>
          setMobileDrawer((d) => (d === "right" ? "none" : "right"))
        }
        onOpenExportTab={() => {
          setInspectorTab("export");
          if (window.innerWidth < 1280) {
            setMobileDrawer("right");
          }
        }}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <LeftSidebar
          {...leftSidebarProps}
          className="hidden lg:flex w-[264px] 2xl:w-[300px]"
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <PreviewStage
            playerRef={playerRef}
            project={activeProject}
            selectedSceneId={activeScene.id}
            previewSingleScene={previewSingleScene}
            onToggleSingleScene={setPreviewSingleScene}
            showSafeZone={showSafeZone}
          />
          <TimelineBar
            project={activeProject}
            selectedSceneId={activeScene.id}
            onSelectAndSeek={(sceneId, startFrame) => {
              setSelectedSceneId(sceneId);
              if (!previewSingleScene) {
                playerRef.current?.seekTo(startFrame);
              }
            }}
          />
        </main>

        <RightInspector
          {...rightInspectorProps}
          className="hidden xl:flex w-[320px] 2xl:w-[360px]"
        />

        {/* Tablet/Mobile Slide-Over Left Drawer */}
        {mobileDrawer === "left" && (
          <>
            <div
              onClick={() => setMobileDrawer("none")}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden"
            />
            <div className="fixed inset-y-0 left-0 z-50 w-[min(320px,88vw)] shadow-2xl lg:hidden flex">
              <LeftSidebar
                {...leftSidebarProps}
                className="w-full h-full border-r-0"
                onClose={() => setMobileDrawer("none")}
              />
            </div>
          </>
        )}

        {/* Tablet/Mobile Slide-Over Right Drawer */}
        {mobileDrawer === "right" && (
          <>
            <div
              onClick={() => setMobileDrawer("none")}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] xl:hidden"
            />
            <div className="fixed inset-y-0 right-0 z-50 w-[min(360px,92vw)] shadow-2xl xl:hidden flex">
              <RightInspector
                {...rightInspectorProps}
                className="w-full h-full border-l-0"
                onClose={() => setMobileDrawer("none")}
              />
            </div>
          </>
        )}
      </div>

      {/* Mobile Bottom Quick-Bar */}
      <nav className="md:hidden h-12 bg-white/95 backdrop-blur-xl border-t border-black/8 grid grid-cols-3 shrink-0 z-30 text-[11px] font-medium">
        <button
          onClick={() => setMobileDrawer((d) => (d === "left" ? "none" : "left"))}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            mobileDrawer === "left" ? "text-[#0071E3]" : "text-[#6E6E73]"
          }`}
        >
          <Film className="w-4 h-4" />
          <span>Library</span>
        </button>
        <button
          onClick={() => {
            setInspectorTab("scene");
            setMobileDrawer("right");
          }}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            mobileDrawer === "right" && inspectorTab === "scene"
              ? "text-[#0071E3]"
              : "text-[#6E6E73]"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Inspector</span>
        </button>
        <button
          onClick={() => {
            setInspectorTab("audio");
            setMobileDrawer("right");
          }}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            mobileDrawer === "right" && inspectorTab !== "scene"
              ? "text-[#0071E3]"
              : "text-[#6E6E73]"
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Audio / Export</span>
        </button>
      </nav>
    </div>
  );
};
