import React, { useState } from "react";
import {
  AVAILABLE_MODELS,
  CAMERA_PRESETS,
  SUBTITLE_STYLES,
  type AssetEntry,
  type ExportFormat,
  type ExportJob,
  type FomosProject,
  type ModelId,
  type SceneSpec,
  type SubtitleStyleId,
} from "@fomos/schema";
import {
  Captions,
  Download,
  Loader2,
  Mic,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

export type InspectorTab = "scene" | "audio" | "subtitles" | "export";

type Props = {
  tab: InspectorTab;
  onChangeTab: (t: InspectorTab) => void;
  project: FomosProject;
  scene: SceneSpec;
  assets: AssetEntry[];
  voices: Array<{ id: string; name: string; lang: string }>;
  onUpdateProject: (patch: Partial<FomosProject>) => void;
  onUpdateScene: (patch: Partial<SceneSpec>) => void;
  onApplyPrompt: (prompt: string, modelId: ModelId) => Promise<string>;
  onGenerateVoice: () => Promise<void>;
  exportJobs: ExportJob[];
  onStartExport: (format: ExportFormat) => Promise<void>;
  className?: string;
  onClose?: () => void;
};

export const RightInspector: React.FC<Props> = ({
  tab,
  onChangeTab,
  project,
  scene,
  assets,
  voices,
  onUpdateProject,
  onUpdateScene,
  onApplyPrompt,
  onGenerateVoice,
  exportJobs,
  onStartExport,
  className,
  onClose,
}) => {
  const [promptBusy, setPromptBusy] = useState(false);
  const [promptMsg, setPromptMsg] = useState<string | null>(null);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [voiceErr, setVoiceErr] = useState<string | null>(null);

  const audioAssets = assets.filter((a) => a.kind === "audio");

  const handlePromptRun = async () => {
    setPromptBusy(true);
    setPromptMsg(null);
    try {
      const msg = await onApplyPrompt(scene.prompt, scene.modelId);
      setPromptMsg(msg);
    } catch (e) {
      setPromptMsg(String(e));
    } finally {
      setPromptBusy(false);
    }
  };

  const handleVoiceGen = async () => {
    setVoiceBusy(true);
    setVoiceErr(null);
    try {
      await onGenerateVoice();
    } catch (e) {
      setVoiceErr(String(e));
    } finally {
      setVoiceBusy(false);
    }
  };

  return (
    <aside
      className={`bg-white border-l border-black/8 flex flex-col shrink-0 min-h-0 ${
        className ?? "w-[360px]"
      }`}
    >
      {onClose && (
        <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
          <span className="text-[12px] font-semibold text-[#1D1D1F]">Inspector</span>
          <button
            onClick={onClose}
            aria-label="Close Inspector"
            className="p-1 rounded-lg hover:bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {/* Tab Bar */}
      <div className="p-3 border-b border-black/6">
        <div className="grid grid-cols-4 bg-[#F5F5F7] p-1 rounded-xl text-[11px] font-medium">
          {[
            { id: "scene" as const, label: "Scene", icon: Sliders },
            { id: "audio" as const, label: "Audio", icon: Mic },
            { id: "subtitles" as const, label: "Subs", icon: Captions },
            { id: "export" as const, label: "Export", icon: Download },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id)}
                className={`py-1.5 rounded-lg flex items-center justify-center gap-1 transition ${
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

      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12px]">
        {tab === "scene" && (
          <>
            {/* Per-Scene Prompt & Model */}
            <div className="rounded-xl bg-[#F5F5F7] border border-black/8 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#0071E3]" /> Scene Prompt & Model
                </span>
                <select
                  value={scene.modelId}
                  onChange={(e) => onUpdateScene({ modelId: e.target.value as ModelId })}
                  className="h-7 px-2 rounded-lg bg-white border border-black/10 text-[11px] font-medium"
                >
                  {AVAILABLE_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={3}
                value={scene.prompt}
                onChange={(e) => onUpdateScene({ prompt: e.target.value })}
                placeholder="Describe animation, e.g. '4s, camera: orbit, badge: OPEN AUCTION, show 4-color meeples'"
                className="w-full rounded-lg bg-white border border-black/10 p-2.5 text-[12px] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6E6E73] truncate">
                  {promptMsg || "Supports: 4s, camera: orbit, badge: …, bubble: …"}
                </span>
                <button
                  onClick={handlePromptRun}
                  disabled={promptBusy}
                  className="h-7 px-3 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium shrink-0 disabled:opacity-50"
                >
                  {promptBusy ? "Applying…" : "Apply Prompt"}
                </button>
              </div>
            </div>

            {/* Scene Copy & Duration */}
            <div className="space-y-2.5 min-w-0">
              <div className="grid grid-cols-2 gap-2 min-w-0">
                <div>
                  <label className="text-[11px] font-medium text-[#6E6E73]">Title Prefix</label>
                  <input
                    value={scene.title}
                    onChange={(e) => onUpdateScene({ title: e.target.value })}
                    className="mt-1 w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#6E6E73]">Accent Highlight</label>
                  <input
                    value={scene.accent}
                    onChange={(e) => onUpdateScene({ accent: e.target.value })}
                    className="mt-1 w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-medium text-[#6E6E73]">
                    Duration ({(scene.durationFrames / project.fps).toFixed(1)}s)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={900}
                    step={15}
                    value={scene.durationFrames}
                    onChange={(e) =>
                      onUpdateScene({ durationFrames: Math.max(15, Number(e.target.value) || 30) })
                    }
                    className="mt-1 w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#6E6E73]">Camera Motion</label>
                  <select
                    value={scene.cameraPreset}
                    onChange={(e) =>
                      onUpdateScene({
                        cameraPreset: e.target.value as SceneSpec["cameraPreset"],
                      })
                    }
                    className="mt-1 w-full h-8 px-2 rounded-lg bg-[#F5F5F7] border border-black/8"
                  >
                    {CAMERA_PRESETS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-medium text-[#6E6E73]">Info Number</label>
                  <input
                    value={scene.infoNum ?? ""}
                    onChange={(e) => onUpdateScene({ infoNum: e.target.value || undefined })}
                    placeholder="e.g. 10 KOIN"
                    className="mt-1 w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#6E6E73]">Info Badge</label>
                  <input
                    value={scene.infoBadge ?? ""}
                    onChange={(e) => onUpdateScene({ infoBadge: e.target.value || undefined })}
                    placeholder="e.g. OPEN AUCTION"
                    className="mt-1 w-full h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 text-[12px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(scene.showTableMap)}
                    onChange={(e) => onUpdateScene({ showTableMap: e.target.checked })}
                  />
                  <span>4-Color Table Map</span>
                </label>
                <label className="flex items-center gap-1.5 text-[12px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(scene.showMeeples)}
                    onChange={(e) => onUpdateScene({ showMeeples: e.target.checked })}
                  />
                  <span>4-Color Meeples</span>
                </label>
              </div>
            </div>

            {/* Scene Assets */}
            <div className="pt-2 border-t border-black/6 space-y-2">
              <div className="font-semibold text-[#1D1D1F]">
                Scene Assets ({scene.assets.length})
              </div>
              {scene.assets.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-2 bg-[#F5F5F7] rounded-lg p-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={a.url} alt={a.label} className="w-8 h-8 rounded object-contain bg-white" />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{a.label}</div>
                      <select
                        value={a.kind}
                        onChange={(e) =>
                          onUpdateScene({
                            assets: scene.assets.map((item) =>
                              item.id === a.id
                                ? { ...item, kind: e.target.value as typeof a.kind }
                                : item
                            ),
                          })
                        }
                        className="text-[10px] bg-white border border-black/10 rounded px-1 mt-0.5"
                      >
                        <option value="card">Standing Card</option>
                        <option value="board">Flat Board</option>
                        <option value="token">Floating Token</option>
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      onUpdateScene({
                        assets: scene.assets.filter((item) => item.id !== a.id),
                      })
                    }
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "audio" && (
          <div className="space-y-4">
            {/* BGM */}
            <div className="rounded-xl bg-[#F5F5F7] p-3 space-y-2.5 border border-black/6">
              <div className="font-semibold text-[#1D1D1F]">Background Music (BGM)</div>
              <select
                value={project.audio.bgmUrl ?? ""}
                onChange={(e) =>
                  onUpdateProject({
                    audio: { ...project.audio, bgmUrl: e.target.value || null },
                  })
                }
                className="w-full h-8 px-2 rounded-lg bg-white border border-black/10"
              >
                <option value="">No Background Music</option>
                {audioAssets.map((a) => (
                  <option key={a.url} value={a.url}>
                    {a.name}
                  </option>
                ))}
              </select>
              <div>
                <div className="flex justify-between text-[11px] text-[#6E6E73]">
                  <span>BGM Volume</span>
                  <span>{Math.round(project.audio.bgmVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.01}
                  value={project.audio.bgmVolume}
                  onChange={(e) =>
                    onUpdateProject({
                      audio: { ...project.audio, bgmVolume: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-[#0071E3]"
                />
              </div>
            </div>

            {/* ElevenLabs Voice Generator */}
            <div className="rounded-xl bg-[#F5F5F7] p-3 space-y-2.5 border border-black/6">
              <div className="font-semibold text-[#1D1D1F]">Voiceover (ElevenLabs v3)</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={project.audio.voVoiceId}
                  onChange={(e) =>
                    onUpdateProject({
                      audio: { ...project.audio, voVoiceId: e.target.value },
                    })
                  }
                  className="h-8 px-2 rounded-lg bg-white border border-black/10 text-[11px]"
                >
                  {voices.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <select
                  value={project.audio.voLang}
                  onChange={(e) =>
                    onUpdateProject({
                      audio: {
                        ...project.audio,
                        voLang: e.target.value as "id" | "en" | "de",
                      },
                    })
                  }
                  className="h-8 px-2 rounded-lg bg-white border border-black/10 text-[11px]"
                >
                  <option value="id">Indonesian (id)</option>
                  <option value="en">English (en)</option>
                  <option value="de">German (de)</option>
                </select>
              </div>
              <textarea
                rows={4}
                value={project.audio.voScript}
                onChange={(e) =>
                  onUpdateProject({
                    audio: { ...project.audio, voScript: e.target.value },
                  })
                }
                placeholder="Write voiceover script…"
                className="w-full rounded-lg bg-white border border-black/10 p-2 text-[12px]"
              />
              {voiceErr && <div className="text-[11px] text-red-600">{voiceErr}</div>}
              <button
                onClick={handleVoiceGen}
                disabled={voiceBusy}
                className="w-full h-8 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] text-white font-medium flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {voiceBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{voiceBusy ? "Generating Voice…" : "Generate Voice & Subtitles"}</span>
              </button>
              {project.audio.voUrl && (
                <div className="text-[11px] text-emerald-700 truncate">
                  Active VO: {project.audio.voUrl}
                </div>
              )}
            </div>

            {/* Scene SFX */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Scene Sound Effects ({scene.sfx.length})</span>
                <button
                  onClick={() => {
                    const firstAudio = audioAssets.find((a) => a.name.includes("sfx")) ?? audioAssets[0];
                    if (!firstAudio) return;
                    onUpdateScene({
                      sfx: [
                        ...scene.sfx,
                        {
                          id: `sfx-${Date.now()}`,
                          url: firstAudio.url,
                          label: firstAudio.name,
                          offsetFrames: 15,
                          volume: 0.4,
                        },
                      ],
                    });
                  }}
                  className="text-[#0071E3] font-medium flex items-center gap-0.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add SFX
                </button>
              </div>
              {scene.sfx.map((s) => (
                <div key={s.id} className="flex items-center gap-2 bg-[#F5F5F7] rounded-lg p-2">
                  <select
                    value={s.url}
                    onChange={(e) =>
                      onUpdateScene({
                        sfx: scene.sfx.map((x) =>
                          x.id === s.id ? { ...x, url: e.target.value } : x
                        ),
                      })
                    }
                    className="flex-1 h-7 px-1.5 rounded bg-white border border-black/10 text-[11px]"
                  >
                    {audioAssets.map((a) => (
                      <option key={a.url} value={a.url}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={s.offsetFrames}
                    onChange={(e) =>
                      onUpdateScene({
                        sfx: scene.sfx.map((x) =>
                          x.id === s.id ? { ...x, offsetFrames: Number(e.target.value) || 0 } : x
                        ),
                      })
                    }
                    className="w-14 h-7 px-1.5 rounded bg-white border border-black/10 text-[11px]"
                    title="Offset frames"
                  />
                  <button
                    onClick={() =>
                      onUpdateScene({ sfx: scene.sfx.filter((x) => x.id !== s.id) })
                    }
                    className="p-1 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "subtitles" && (
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Subtitle Style
              </label>
              <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                {Object.values(SUBTITLE_STYLES).map((st) => (
                  <button
                    key={st.id}
                    onClick={() =>
                      onUpdateProject({ subtitleStyle: st.id as SubtitleStyleId })
                    }
                    className={`p-2 rounded-xl border text-left transition ${
                      project.subtitleStyle === st.id
                        ? "bg-[#0071E3]/8 border-[#0071E3]/50"
                        : "bg-[#F5F5F7] border-black/6"
                    }`}
                  >
                    <div className="font-semibold text-[12px]">{st.name}</div>
                    <div className="text-[10px] text-[#6E6E73] line-clamp-2">{st.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-black/6">
              <span className="font-semibold">Subtitle Cues ({project.subtitles.length})</span>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/projects/${project.id}/subtitles.srt`}
                  className="text-[#0071E3] font-medium hover:underline"
                >
                  Download .srt
                </a>
                <button
                  onClick={() => {
                    const lastEnd = project.subtitles[project.subtitles.length - 1]?.end ?? 0;
                    onUpdateProject({
                      subtitles: [
                        ...project.subtitles,
                        {
                          id: `cue-${Date.now()}`,
                          start: Number((lastEnd + 0.2).toFixed(2)),
                          end: Number((lastEnd + 2.5).toFixed(2)),
                          text: "New subtitle line",
                        },
                      ],
                    });
                  }}
                  className="text-[#0071E3] font-medium flex items-center gap-0.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {project.subtitles.map((cue) => (
                <div key={cue.id} className="bg-[#F5F5F7] rounded-xl p-2 space-y-1.5 border border-black/6">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step={0.1}
                      value={cue.start}
                      onChange={(e) =>
                        onUpdateProject({
                          subtitles: project.subtitles.map((c) =>
                            c.id === cue.id ? { ...c, start: Number(e.target.value) } : c
                          ),
                        })
                      }
                      className="w-16 h-6 px-1.5 rounded bg-white border border-black/10 text-[11px]"
                    />
                    <span className="text-[#6E6E73]">→</span>
                    <input
                      type="number"
                      step={0.1}
                      value={cue.end}
                      onChange={(e) =>
                        onUpdateProject({
                          subtitles: project.subtitles.map((c) =>
                            c.id === cue.id ? { ...c, end: Number(e.target.value) } : c
                          ),
                        })
                      }
                      className="w-16 h-6 px-1.5 rounded bg-white border border-black/10 text-[11px]"
                    />
                    <button
                      onClick={() =>
                        onUpdateProject({
                          subtitles: project.subtitles.filter((c) => c.id !== cue.id),
                        })
                      }
                      className="ml-auto p-1 text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <input
                    value={cue.text}
                    onChange={(e) =>
                      onUpdateProject({
                        subtitles: project.subtitles.map((c) =>
                          c.id === cue.id ? { ...c, text: e.target.value } : c
                        ),
                      })
                    }
                    className="w-full h-7 px-2 rounded bg-white border border-black/10 text-[12px]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "export" && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F5F5F7] p-3 border border-black/8 space-y-2.5">
              <div className="font-semibold text-[13px]">Render & Export</div>
              <p className="text-[11px] text-[#6E6E73]">
                Exports at <strong>30 fps</strong> using Remotion. Video uses{" "}
                <strong>H.264 / AAC (.mp4)</strong>.
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => onStartExport("mp4")}
                  className="h-9 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Video + Audio (.mp4)</span>
                </button>
                <button
                  onClick={() => onStartExport("mp3")}
                  className="h-9 rounded-xl bg-white hover:bg-[#E8E8ED] border border-black/10 text-[#1D1D1F] font-semibold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-[#0071E3]" />
                  <span>Export Audio Only (.mp3)</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-[#1D1D1F]">Export Jobs</div>
              {exportJobs.length === 0 && (
                <div className="text-[#6E6E73] text-[11px]">No exports yet.</div>
              )}
              {exportJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl bg-[#F5F5F7] border border-black/6 p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase text-[11px]">
                      {job.format} • {job.status}
                    </span>
                    <span className="text-[11px] text-[#6E6E73]">{job.progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        job.status === "error"
                          ? "bg-red-500"
                          : job.status === "done"
                            ? "bg-emerald-500"
                            : "bg-[#0071E3]"
                      }`}
                      style={{ width: `${job.progress}%` }}
                    />
                  </div>
                  {job.outputUrl && (
                    <a
                      href={job.outputUrl}
                      download={job.filename}
                      className="inline-flex items-center gap-1 text-[#0071E3] font-semibold text-[11px] hover:underline"
                    >
                      <Download className="w-3 h-3" /> Download {job.filename}
                    </a>
                  )}
                  {job.error && (
                    <div className="text-[10px] text-red-600 break-words">{job.error}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
