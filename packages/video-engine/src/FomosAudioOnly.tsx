import React from "react";
import { AbsoluteFill, Audio, Sequence } from "remotion";
import { createDefaultProject, type FomosProject } from "@fomos/schema";
import { resolveAssetUrl } from "./resolveAsset.js";

export type FomosAudioOnlyProps = {
  project?: FomosProject;
  assetBaseUrl?: string;
};

export const FomosAudioOnly: React.FC<FomosAudioOnlyProps> = ({
  project = createDefaultProject(),
  assetBaseUrl,
}) => {
  let cursor = 0;
  return (
    <AbsoluteFill>
      {project.audio.voUrl && (
        <Audio
          src={resolveAssetUrl(project.audio.voUrl, assetBaseUrl)}
          volume={project.audio.voVolume}
        />
      )}
      {project.audio.bgmUrl && (
        <Audio
          src={resolveAssetUrl(project.audio.bgmUrl, assetBaseUrl)}
          loop={project.audio.bgmLoop}
          volume={project.audio.bgmVolume}
        />
      )}
      {project.scenes.map((scene) => {
        const sceneStart = cursor;
        cursor += Math.max(15, scene.durationFrames);
        return scene.sfx.map((sfx) => (
          <Sequence
            key={`${scene.id}-${sfx.id}`}
            from={sceneStart + Math.max(0, sfx.offsetFrames)}
            durationInFrames={60}
          >
            <Audio src={resolveAssetUrl(sfx.url, assetBaseUrl)} volume={sfx.volume} />
          </Sequence>
        ));
      })}
    </AbsoluteFill>
  );
};
