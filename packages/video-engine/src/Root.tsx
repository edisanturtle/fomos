import React from "react";
import { Composition, registerRoot } from "remotion";
import { ASPECT_PRESETS, createDefaultProject } from "@fomos/schema";
import { FomosAudioOnly, type FomosAudioOnlyProps } from "./FomosAudioOnly.js";
import { FomosComposition, type FomosCompositionProps } from "./FomosComposition.js";

export const FomosRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FomosMain"
        component={FomosComposition}
        durationInFrames={465}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          project: createDefaultProject(),
        }}
        calculateMetadata={({ props }) => {
          const p = (props as FomosCompositionProps).project ?? createDefaultProject();
          const preset = ASPECT_PRESETS[p.aspectPreset] ?? ASPECT_PRESETS.reels_9_16;
          const totalFrames = Math.max(
            30,
            p.scenes.reduce((acc, s) => acc + Math.max(15, s.durationFrames), 0)
          );
          return {
            durationInFrames: totalFrames,
            fps: 30,
            width: preset.width,
            height: preset.height,
          };
        }}
      />
      <Composition
        id="FomosAudioOnly"
        component={FomosAudioOnly}
        durationInFrames={465}
        fps={30}
        width={640}
        height={360}
        defaultProps={{
          project: createDefaultProject(),
        }}
        calculateMetadata={({ props }) => {
          const p = (props as FomosAudioOnlyProps).project ?? createDefaultProject();
          const totalFrames = Math.max(
            30,
            p.scenes.reduce((acc, s) => acc + Math.max(15, s.durationFrames), 0)
          );
          return {
            durationInFrames: totalFrames,
            fps: 30,
          };
        }}
      />
    </>
  );
};

registerRoot(FomosRoot);
