import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAssetUrl } from "../resolveAsset.js";
import type { StyleSceneProps } from "./types.js";

export const MinimalKineticScene: React.FC<StyleSceneProps> = ({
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
        background: "radial-gradient(circle at 50% 35%, #FFFFFF 0%, #F5F5F7 65%, #E8E8ED 100%)",
        alignItems: "center",
        justifyContent: "center",
        padding: isLandscape ? "80px 90px" : "280px 60px 250px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 32,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {scene.assets.map((asset, idx) => {
          const s = spring({
            frame: Math.max(0, frame - idx * 8),
            fps,
            config: { damping: 16, stiffness: 110 },
          });
          return (
            <div
              key={asset.id}
              style={{
                transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px) scale(${s})`,
                opacity: s,
                filter: "drop-shadow(0 24px 36px rgba(0, 0, 0, 0.14))",
              }}
            >
              <Img
                src={resolveAssetUrl(asset.url, assetBaseUrl)}
                style={{
                  maxWidth: isLandscape ? 340 : 380,
                  maxHeight: isLandscape ? 340 : 420,
                  objectFit: "contain",
                  borderRadius: 16,
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
