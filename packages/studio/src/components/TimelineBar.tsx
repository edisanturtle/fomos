import React from "react";
import type { FomosProject } from "@fomos/schema";
import { Captions, Clock, Music, Sparkles } from "lucide-react";

const SCENE_COLORS = [
  "#1F6F78",
  "#2E8B96",
  "#8B5A8E",
  "#3E7C59",
  "#C93638",
  "#182430",
];

type Props = {
  project: FomosProject;
  selectedSceneId: string;
  onSelectAndSeek: (sceneId: string, startFrame: number) => void;
};

export const TimelineBar: React.FC<Props> = ({
  project,
  selectedSceneId,
  onSelectAndSeek,
}) => {
  const totalFrames = Math.max(
    1,
    project.scenes.reduce((acc, s) => acc + Math.max(15, s.durationFrames), 0)
  );
  const totalSec = (totalFrames / project.fps).toFixed(1);

  let cursor = 0;

  return (
    <div className="h-[152px] bg-white border-t border-black/8 px-4 py-2.5 flex flex-col gap-2 shrink-0">
      <div className="flex items-center justify-between text-[11px] text-[#6E6E73]">
        <div className="flex items-center gap-3 font-medium">
          <span className="text-[#1D1D1F] font-semibold">Timeline</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3" /> {totalSec}s ({totalFrames} frames @ {project.fps}fps)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Music className="w-3 h-3 text-[#0071E3]" />{" "}
            {project.audio.bgmUrl ? "BGM Active" : "No BGM"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Captions className="w-3 h-3 text-amber-600" /> {project.subtitles.length} cues
          </span>
        </div>
      </div>

      {/* Track 1: Scene Blocks */}
      <div className="flex gap-1 h-11 w-full rounded-xl bg-[#F5F5F7] p-1 border border-black/6">
        {project.scenes.map((scene, idx) => {
          const startFrame = cursor;
          cursor += Math.max(15, scene.durationFrames);
          const pct = (Math.max(15, scene.durationFrames) / totalFrames) * 100;
          const active = scene.id === selectedSceneId;
          const bg = SCENE_COLORS[idx % SCENE_COLORS.length];
          return (
            <button
              key={scene.id}
              onClick={() => onSelectAndSeek(scene.id, startFrame)}
              style={{ width: `${pct}%`, backgroundColor: bg }}
              className={`h-full rounded-lg px-2 text-left text-white flex flex-col justify-center overflow-hidden transition relative ${
                active ? "ring-2 ring-[#0071E3] ring-offset-1" : "opacity-85 hover:opacity-100"
              }`}
            >
              <div className="text-[11px] font-bold truncate leading-tight">
                {idx + 1}. {scene.title}
                {scene.accent}
              </div>
              <div className="text-[10px] opacity-80 flex items-center gap-1">
                <span>{(scene.durationFrames / project.fps).toFixed(1)}s</span>
                {scene.sfx.length > 0 && <Sparkles className="w-2.5 h-2.5" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Track 2 & 3: Audio + Subtitles Overview */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="h-6 rounded-lg bg-[#0071E3]/8 border border-[#0071E3]/20 px-2.5 flex items-center justify-between text-[#0071E3] font-medium">
          <span className="truncate">
            VO: {project.audio.voUrl ? project.audio.voUrl.split("/").pop() : "None (Generate or Upload)"}
          </span>
          <span>BGM {Math.round(project.audio.bgmVolume * 100)}%</span>
        </div>
        <div className="h-6 rounded-lg bg-amber-500/10 border border-amber-500/25 px-2.5 flex items-center gap-2 overflow-hidden text-amber-900 font-medium">
          <span className="shrink-0 font-semibold">Subtitles:</span>
          <span className="truncate">
            {project.subtitles.map((c) => c.text).join(" • ") || "No cues yet"}
          </span>
        </div>
      </div>
    </div>
  );
};
