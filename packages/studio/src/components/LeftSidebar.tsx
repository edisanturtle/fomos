import React, { useRef, useState } from "react";
import {
  FRAME_TEMPLATES,
  VIDEO_STYLES,
  type AssetEntry,
  type FomosProject,
  type FrameTemplateId,
  type SceneSpec,
  type VideoStyleId,
} from "@fomos/schema";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  Film,
  Image as ImageIcon,
  Music,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type LeftTab = "scenes" | "assets" | "styles";

type Props = {
  project: FomosProject;
  selectedSceneId: string;
  previewSingleScene: boolean;
  onSelectScene: (id: string) => void;
  onToggleSingleScenePreview: (val: boolean) => void;
  onAddScene: () => void;
  onDuplicateScene: (id: string) => void;
  onMoveScene: (id: string, dir: -1 | 1) => void;
  onDeleteScene: (id: string) => void;
  assets: AssetEntry[];
  onUploadFiles: (files: FileList | File[]) => Promise<void>;
  onAddAssetToScene: (asset: AssetEntry) => void;
  onSetAudioFromAsset: (asset: AssetEntry, target: "bgm" | "vo") => void;
  onSelectStyle: (style: VideoStyleId) => void;
  onSelectTemplate: (tpl: FrameTemplateId) => void;
  className?: string;
  onClose?: () => void;
};

export const LeftSidebar: React.FC<Props> = ({
  project,
  selectedSceneId,
  previewSingleScene,
  onSelectScene,
  onToggleSingleScenePreview,
  onAddScene,
  onDuplicateScene,
  onMoveScene,
  onDeleteScene,
  assets,
  onUploadFiles,
  onAddAssetToScene,
  onSetAudioFromAsset,
  onSelectStyle,
  onSelectTemplate,
  className,
  onClose,
}) => {
  const [tab, setTab] = useState<LeftTab>("scenes");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredAssets = assets.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      await onUploadFiles(files);
    } finally {
      setUploading(false);
    }
  };

  return (
    <aside
      className={`bg-white border-r border-black/8 flex flex-col shrink-0 min-h-0 ${
        className ?? "w-[300px]"
      }`}
    >
      {onClose && (
        <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
          <span className="text-[12px] font-semibold text-[#1D1D1F]">Library</span>
          <button
            onClick={onClose}
            aria-label="Close Library"
            className="p-1 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {/* Segmented Control */}
      <div className="p-3 border-b border-black/6">
        <div className="grid grid-cols-3 bg-[#F5F5F7] p-1 rounded-xl text-[12px] font-medium">
          {[
            { id: "scenes" as const, label: "Scenes", icon: Film },
            { id: "assets" as const, label: "Assets", icon: ImageIcon },
            { id: "styles" as const, label: "Styles", icon: Palette },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  active
                    ? "bg-white text-[#1D1D1F] shadow-sm"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {tab === "scenes" && (
          <>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Grouped Scenes ({project.scenes.length})
              </span>
              <button
                onClick={onAddScene}
                className="h-7 px-2.5 rounded-lg bg-[#0071E3]/10 hover:bg-[#0071E3]/15 text-[#0071E3] text-[12px] font-medium flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Scene
              </button>
            </div>

            {project.scenes.map((scene: SceneSpec, idx: number) => {
              const selected = scene.id === selectedSceneId;
              const sec = (scene.durationFrames / project.fps).toFixed(1);
              return (
                <div
                  key={scene.id}
                  onClick={() => onSelectScene(scene.id)}
                  className={`rounded-xl p-3 border cursor-pointer transition ${
                    selected
                      ? "bg-[#0071E3]/5 border-[#0071E3]/45 shadow-sm"
                      : "bg-[#F5F5F7]/65 border-black/6 hover:bg-[#F5F5F7]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#6E6E73]">
                        Scene {idx + 1} • {sec}s ({scene.durationFrames}f)
                      </div>
                      <div className="text-[13px] font-semibold text-[#1D1D1F] truncate mt-0.5">
                        {scene.title}
                        <span className="text-[#0071E3]">{scene.accent}</span>
                      </div>
                    </div>
                    {selected && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSingleScenePreview(!previewSingleScene);
                        }}
                        title="Preview only this scene"
                        className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 shrink-0 ${
                          previewSingleScene
                            ? "bg-[#0071E3] text-white"
                            : "bg-white border border-black/10 text-[#1D1D1F]"
                        }`}
                      >
                        <Eye className="w-3 h-3" />
                        <span>{previewSingleScene ? "Solo" : "Preview"}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-black/5">
                    <div className="flex items-center gap-2 text-[11px] text-[#6E6E73]">
                      <span>{scene.assets.length} assets</span>
                      {scene.prompt && (
                        <span className="inline-flex items-center gap-0.5 text-amber-700 bg-amber-100/80 px-1.5 py-0.5 rounded">
                          <Sparkles className="w-2.5 h-2.5" /> Prompt
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onMoveScene(scene.id, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-white disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onMoveScene(scene.id, 1)}
                        disabled={idx === project.scenes.length - 1}
                        className="p-1 rounded hover:bg-white disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onDuplicateScene(scene.id)}
                        className="p-1 rounded hover:bg-white"
                        title="Duplicate"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onDeleteScene(scene.id)}
                        disabled={project.scenes.length <= 1}
                        className="p-1 rounded hover:bg-red-50 text-red-600 disabled:opacity-30"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab === "assets" && (
          <>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFiles(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-black/15 hover:border-[#0071E3] rounded-xl p-4 text-center cursor-pointer bg-[#F5F5F7]/70 transition"
            >
              <Upload className="w-5 h-5 mx-auto text-[#0071E3] mb-1.5" />
              <div className="text-[12px] font-semibold text-[#1D1D1F]">
                {uploading ? "Uploading…" : "Upload Images or Audio"}
              </div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                Drop PNG, JPG, MP3, WAV or click
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,audio/*"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter assets…"
              className="w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8 text-[12px] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
            />

            <div className="grid grid-cols-2 gap-2">
              {filteredAssets.map((a) => (
                <div
                  key={a.url}
                  className="rounded-xl border border-black/8 bg-[#F5F5F7]/60 p-2 flex flex-col gap-1.5"
                >
                  {a.kind === "image" ? (
                    <div className="h-20 rounded-lg bg-white flex items-center justify-center overflow-hidden border border-black/5">
                      <img src={a.url} alt={a.name} className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="h-20 rounded-lg bg-[#182430] text-[#F4C430] flex flex-col items-center justify-center gap-1">
                      <Music className="w-5 h-5" />
                      <span className="text-[10px] font-medium uppercase">Audio</span>
                    </div>
                  )}
                  <div className="text-[11px] font-medium truncate text-[#1D1D1F]" title={a.name}>
                    {a.name}
                  </div>
                  {a.kind === "image" ? (
                    <button
                      onClick={() => onAddAssetToScene(a)}
                      className="h-6 rounded-md bg-white hover:bg-[#0071E3] hover:text-white border border-black/8 text-[11px] font-medium transition"
                    >
                      + Add to Scene
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        onClick={() => onSetAudioFromAsset(a, "bgm")}
                        className="h-6 rounded-md bg-white hover:bg-[#0071E3] hover:text-white border border-black/8 text-[10px] font-medium"
                      >
                        Set BGM
                      </button>
                      <button
                        onClick={() => onSetAudioFromAsset(a, "vo")}
                        className="h-6 rounded-md bg-white hover:bg-[#0071E3] hover:text-white border border-black/8 text-[10px] font-medium"
                      >
                        Set VO
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "styles" && (
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-2">
                Video Animation Style
              </div>
              <div className="space-y-2">
                {Object.values(VIDEO_STYLES).map((st) => {
                  const active = project.videoStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => onSelectStyle(st.id)}
                      className={`w-full text-left rounded-xl p-2.5 border transition ${
                        active
                          ? "bg-[#0071E3]/6 border-[#0071E3]/50 shadow-sm"
                          : "bg-[#F5F5F7]/65 border-black/6 hover:bg-[#F5F5F7]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#1D1D1F]">
                          {st.name}
                        </span>
                        <div className="flex items-center gap-1">
                          {st.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-[#6E6E73] mt-1 leading-snug">
                        {st.tagline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-2">
                Frame Template
              </div>
              <div className="space-y-2">
                {Object.values(FRAME_TEMPLATES).map((tpl) => {
                  const active = project.frameTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => onSelectTemplate(tpl.id)}
                      className={`w-full text-left rounded-xl p-2.5 border transition ${
                        active
                          ? "bg-[#0071E3]/6 border-[#0071E3]/50 shadow-sm"
                          : "bg-[#F5F5F7]/65 border-black/6 hover:bg-[#F5F5F7]"
                      }`}
                    >
                      <div className="text-[13px] font-semibold text-[#1D1D1F]">
                        {tpl.name}
                      </div>
                      <p className="text-[11px] text-[#6E6E73] mt-0.5 leading-snug">
                        {tpl.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
