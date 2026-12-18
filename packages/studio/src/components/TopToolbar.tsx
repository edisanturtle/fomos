import React from "react";
import {
  ASPECT_PRESETS,
  AVAILABLE_MODELS,
  type AspectPresetId,
  type FomosProject,
  type ModelId,
} from "@fomos/schema";
import {
  Check,
  Cpu,
  Download,
  Film,
  FolderPlus,
  Layers,
  Redo2,
  ShieldCheck,
  Undo2,
} from "lucide-react";

type Props = {
  projects: FomosProject[];
  activeProject: FomosProject;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onChangeAspect: (preset: AspectPresetId) => void;
  onChangeModel: (model: ModelId) => void;
  showSafeZone: boolean;
  onToggleSafeZone: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  saveState: "saved" | "saving";
  onOpenExportTab: () => void;
};

export const TopToolbar: React.FC<Props> = ({
  projects,
  activeProject,
  onSelectProject,
  onCreateProject,
  onChangeAspect,
  onChangeModel,
  showSafeZone,
  onToggleSafeZone,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  saveState,
  onOpenExportTab,
}) => {
  return (
    <header className="h-14 px-4 bg-white/85 backdrop-blur-xl border-b border-black/8 flex items-center justify-between gap-3 shrink-0 z-20">
      {/* Brand + Project Picker */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#182430] text-[#F4C430] flex items-center justify-center shadow-sm">
            <Film className="w-4 h-4" />
          </div>
          <span className="font-semibold tracking-tight text-[15px] text-[#1D1D1F]">
            Fomos
          </span>
        </div>

        <div className="h-5 w-px bg-black/10" />

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Select Project"
            value={activeProject.id}
            onChange={(e) => onSelectProject(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-[#F5F5F7] border border-black/8 text-[13px] font-medium text-[#1D1D1F] max-w-[230px] truncate focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={onCreateProject}
            title="New Project"
            className="h-8 px-2.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-black/8 text-[12px] font-medium flex items-center gap-1.5 transition"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[#0071E3]" />
            <span className="hidden sm:inline">New</span>
          </button>
        </div>

        <span className="text-[11px] text-[#6E6E73] hidden md:inline-flex items-center gap-1">
          {saveState === "saving" ? (
            "Saving…"
          ) : (
            <>
              <Check className="w-3 h-3 text-emerald-600" /> Saved
            </>
          )}
        </span>
      </div>

      {/* Center: Platform Aspect Ratio + Model */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-[#F5F5F7] border border-black/8 rounded-lg px-2 h-8">
          <Layers className="w-3.5 h-3.5 text-[#6E6E73]" />
          <select
            aria-label="Platform & Aspect Ratio"
            value={activeProject.aspectPreset}
            onChange={(e) => onChangeAspect(e.target.value as AspectPresetId)}
            className="bg-transparent text-[12px] font-medium text-[#1D1D1F] focus:outline-none"
          >
            {Object.values(ASPECT_PRESETS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label} ({preset.ratioLabel} • {preset.width}×{preset.height})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onToggleSafeZone}
          className={`h-8 px-2.5 rounded-lg border text-[12px] font-medium flex items-center gap-1.5 transition ${
            showSafeZone
              ? "bg-[#0071E3]/10 border-[#0071E3]/40 text-[#0071E3]"
              : "bg-[#F5F5F7] border-black/8 text-[#6E6E73] hover:text-[#1D1D1F]"
          }`}
          title="Toggle Platform Safe-Zone Guide"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Safe Zone</span>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 bg-[#F5F5F7] border border-black/8 rounded-lg px-2 h-8">
          <Cpu className="w-3.5 h-3.5 text-[#6E6E73]" />
          <select
            aria-label="Default AI Model"
            value={activeProject.defaultModel}
            onChange={(e) => onChangeModel(e.target.value as ModelId)}
            className="bg-transparent text-[12px] font-medium text-[#1D1D1F] focus:outline-none"
          >
            {AVAILABLE_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.provider})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: Undo/Redo + Export */}
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-[#F5F5F7] border border-black/8 rounded-lg p-0.5">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            className="p-1.5 rounded-md disabled:opacity-35 hover:bg-white transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            className="p-1.5 rounded-md disabled:opacity-35 hover:bg-white transition"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={onOpenExportTab}
          className="h-8 px-3.5 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] font-medium flex items-center gap-1.5 shadow-sm transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
