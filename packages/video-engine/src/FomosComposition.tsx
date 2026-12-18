import React from "react";
import { AbsoluteFill, Audio, Sequence, useVideoConfig } from "remotion";
import { createDefaultProject, type FomosProject, type SceneSpec } from "@fomos/schema";
import { FrameTemplateOverlay } from "./overlays/FrameTemplateOverlay.js";
import { SubtitleOverlay } from "./overlays/SubtitleOverlay.js";
import { resolveAssetUrl } from "./resolveAsset.js";
import { ComicPopScene } from "./styles/ComicPopScene.js";
import { Diorama3DScene } from "./styles/Diorama3DScene.js";
import { Editorial2DScene } from "./styles/Editorial2DScene.js";
import { MinimalKineticScene } from "./styles/MinimalKineticScene.js";

export type FomosCompositionProps = {
  project?: FomosProject;
  assetBaseUrl?: string;
  previewSceneId?: string | null;
  showSafeZone?: boolean;
};

const SceneRenderer: React.FC<{
  project: FomosProject;
  scene: SceneSpec;
  width: number;
  height: number;
  assetBaseUrl?: string;
  showSafeZone?: boolean;
}> = ({ project, scene, width, height, assetBaseUrl, showSafeZone }) => {
  return (
    <AbsoluteFill>
      {project.videoStyle === "diorama_3d" && (
        <Diorama3DScene scene={scene} width={width} height={height} assetBaseUrl={assetBaseUrl} />
      )}
      {project.videoStyle === "editorial_2d" && (
        <Editorial2DScene scene={scene} width={width} height={height} assetBaseUrl={assetBaseUrl} />
      )}
      {project.videoStyle === "minimal_kinetic" && (
        <MinimalKineticScene scene={scene} width={width} height={height} assetBaseUrl={assetBaseUrl} />
      )}
      {project.videoStyle === "comic_pop" && (
        <ComicPopScene scene={scene} width={width} height={height} assetBaseUrl={assetBaseUrl} />
      )}

      {scene.sfx.map((sfx) => (
        <Sequence key={sfx.id} from={Math.max(0, sfx.offsetFrames)} durationInFrames={60}>
          <Audio src={resolveAssetUrl(sfx.url, assetBaseUrl)} volume={sfx.volume} />
        </Sequence>
      ))}

      <FrameTemplateOverlay
        project={project}
        scene={scene}
        width={width}
        height={height}
        assetBaseUrl={assetBaseUrl}
        showSafeZone={showSafeZone}
      />
    </AbsoluteFill>
  );
};

export const FomosComposition: React.FC<FomosCompositionProps> = ({
  project = createDefaultProject(),
  assetBaseUrl,
  previewSceneId = null,
  showSafeZone = false,
}) => {
  const { width, height } = useVideoConfig();

  const scenesToPlay = previewSceneId
    ? project.scenes.filter((s) => s.id === previewSceneId)
    : project.scenes;

  let cursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#182430" }}>
      {!previewSceneId && project.audio.voUrl && (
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

      {scenesToPlay.map((scene) => {
        const from = cursor;
        cursor += Math.max(15, scene.durationFrames);
        return (
          <Sequence
            key={scene.id}
            from={from}
            durationInFrames={Math.max(15, scene.durationFrames)}
          >
            <SceneRenderer
              project={project}
              scene={scene}
              width={width}
              height={height}
              assetBaseUrl={assetBaseUrl}
              showSafeZone={showSafeZone}
            />
          </Sequence>
        );
      })}

      {!previewSceneId && (
        <SubtitleOverlay
          cues={project.subtitles}
          styleId={project.subtitleStyle}
          width={width}
          height={height}
        />
      )}
    </AbsoluteFill>
  );
};
