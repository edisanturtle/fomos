import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAssetUrl } from "../resolveAsset.js";
import type { StyleSceneProps } from "./types.js";

export const ComicPopScene: React.FC<StyleSceneProps> = ({
  scene,
  width,
  height,
  assetBaseUrl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLandscape = width > height;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFF7E6",
        backgroundImage:
          "radial-gradient(rgba(24, 36, 48, 0.10) 2px, transparent 2px)",
        backgroundSize: "24px 24px",
        alignItems: "center",
        justifyContent: "center",
        padding: isLandscape ? "80px 80px" : "290px 56px 260px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 24,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {scene.assets.map((asset, idx) => {
          const s = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 10, stiffness: 150 },
          });
          const tilt = idx % 2 === 0 ? -2.5 : 2.5;
          return (
            <div
              key={asset.id}
              style={{
                backgroundColor: "#FFFFFF",
                border: "4px solid #182430",
                borderRadius: 20,
                padding: 14,
                boxShadow: "8px 8px 0px #182430",
                transform: `rotate(${tilt}deg) scale(${interpolate(s, [0, 1], [0.5, 1])})`,
                opacity: s,
              }}
            >
              <Img
                src={resolveAssetUrl(asset.url, assetBaseUrl)}
                style={{
                  maxWidth: isLandscape ? 300 : 330,
                  maxHeight: isLandscape ? 300 : 360,
                  objectFit: "contain",
                  borderRadius: 10,
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
