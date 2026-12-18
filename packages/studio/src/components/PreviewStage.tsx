import React, { useMemo } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { ASPECT_PRESETS, type FomosProject } from "@fomos/schema";
import { FomosComposition } from "@fomos/video-engine";
import { Eye, Layers } from "lucide-react";

type Props = {
  playerRef: React.RefObject<PlayerRef | null>;
  project: FomosProject;
  selectedSceneId: string;
  previewSingleScene: boolean;
  onToggleSingleScene: (v: boolean) => void;
  showSafeZone: boolean;
};

export const PreviewStage: React.FC<Props> = ({
  playerRef,
  project,
  selectedSceneId,
  previewSingleScene,
  onToggleSingleScene,
  showSafeZone,
}) => {
  const preset = ASPECT_PRESETS[project.aspectPreset] ?? ASPECT_PRESETS.reels_9_16;
  const activeScene = project.scenes.find((s) => s.id === selectedSceneId) ?? project.scenes[0];

  const durationInFrames = useMemo(() => {
    if (previewSingleScene && activeScene) {
      return Math.max(15, activeScene.durationFrames);
    }
    return Math.max(
      30,
      project.scenes.reduce((acc, s) => acc + Math.max(15, s.durationFrames), 0)
    );
  }, [project.scenes, previewSingleScene, activeScene]);

  const inputProps = useMemo(
    () => ({
      project,
      previewSceneId: previewSingleScene ? selectedSceneId : null,
      showSafeZone,
    }),
    [project, previewSingleScene, selectedSceneId, showSafeZone]
  );

  const isLandscape = preset.width > preset.height;
  const isSquare = preset.width === preset.height;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 min-h-0 overflow-hidden bg-[#F5F5F7]">
      {/* Stage Top Pill */}
      <div className="mb-3 flex items-center gap-2 bg-white/90 border border-black/8 rounded-full px-3 py-1 shadow-sm text-[12px]">
        <span className="font-semibold text-[#1D1D1F]">{preset.label}</span>
        <span className="text-[#6E6E73]">
          {preset.width}×{preset.height} • {project.fps} fps
        </span>
        <div className="h-3.5 w-px bg-black/10 mx-1" />
        <button
          onClick={() => onToggleSingleScene(!previewSingleScene)}
          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
            previewSingleScene
              ? "bg-[#0071E3] text-white"
              : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]"
          }`}
        >
          {previewSingleScene ? <Eye className="w-3 h-3" /> : <Layers className="w-3 h-3" />}
          <span>{previewSingleScene ? "Scene Preview Only" : "Full Video Preview"}</span>
        </button>
      </div>

      {/* Aspect-Fitted Remotion Player */}
      <div
        className="relative rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.16)] border border-black/10 bg-[#182430] flex items-center justify-center"
        style={{
          aspectRatio: `${preset.width} / ${preset.height}`,
          height: isLandscape ? "auto" : "min(56vh, 520px)",
          width: isLandscape ? "min(44vw, 680px)" : isSquare ? "min(50vh, 460px)" : "auto",
          maxWidth: "100%",
          maxHeight: "100%",
        }}
      >
        <Player
          ref={playerRef}
          component={FomosComposition}
          inputProps={inputProps}
          durationInFrames={durationInFrames}
          compositionWidth={preset.width}
          compositionHeight={preset.height}
          fps={project.fps}
          controls
          loop
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
};
