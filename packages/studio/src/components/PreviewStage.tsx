import React, { useEffect, useMemo, useRef, useState } from "react";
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState<{ width: number; height: number }>({
    width: 360,
    height: 480,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setAvail({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  const { boxWidth, boxHeight } = useMemo(() => {
    const maxW = Math.max(120, avail.width - 8);
    const maxH = Math.max(120, avail.height - 8);
    const ratio = preset.width / preset.height;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { boxWidth: Math.floor(w), boxHeight: Math.floor(h) };
  }, [avail.width, avail.height, preset.width, preset.height]);

  return (
    <div className="flex-1 flex flex-col items-center p-2 sm:p-4 min-h-0 overflow-hidden bg-[#F5F5F7]">
      {/* Stage Top Pill */}
      <div className="mb-2 sm:mb-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-white/90 border border-black/8 rounded-2xl sm:rounded-full px-2.5 sm:px-3 py-1 shadow-sm text-[11px] sm:text-[12px] max-w-full">
        <span className="font-semibold text-[#1D1D1F] truncate max-w-[140px] sm:max-w-none">
          {preset.label}
        </span>
        <span className="hidden sm:inline text-[#6E6E73]">
          {preset.width}×{preset.height} • {project.fps} fps
        </span>
        <div className="h-3.5 w-px bg-black/10 mx-0.5 sm:mx-1" />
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
        ref={containerRef}
        className="flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="relative rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.16)] border border-black/10 bg-[#182430] flex items-center justify-center shrink-0"
          style={{
            width: boxWidth,
            height: boxHeight,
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
    </div>
  );
};
