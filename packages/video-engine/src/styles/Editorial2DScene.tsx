import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAssetUrl } from "../resolveAsset.js";
import type { StyleSceneProps } from "./types.js";

export const Editorial2DScene: React.FC<StyleSceneProps> = ({
  scene,
  width,
  height,
  assetBaseUrl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLandscape = width > height;
  const maxCardW = isLandscape ? 320 : 340;
  const maxCardH = isLandscape ? 320 : 380;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(155deg, #F8FAFC 0%, #E2E8F0 100%)",
        alignItems: "center",
        justifyContent: "center",
        padding: isLandscape ? "90px 80px" : "300px 64px 260px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 28,
          justifyContent: "center",
          alignItems: "center",
          maxWidth: width - 120,
        }}
      >
        {scene.assets.map((asset, idx) => {
          const s = spring({
            frame: Math.max(0, frame - idx * 7),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          const floatY = Math.sin(frame * 0.08 + idx) * 6;
          return (
            <div
              key={asset.id}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 24,
                padding: 18,
                border: "1px solid rgba(15, 23, 42, 0.08)",
                boxShadow: "0 20px 44px rgba(15, 23, 42, 0.12)",
                transform: `translateY(${interpolate(s, [0, 1], [30, 0]) + floatY}px) scale(${interpolate(s, [0, 1], [0.88, 1])})`,
                opacity: s,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Img
                src={resolveAssetUrl(asset.url, assetBaseUrl)}
                style={{
                  maxWidth: maxCardW,
                  maxHeight: maxCardH,
                  objectFit: "contain",
                  borderRadius: 12,
                }}
              />
              <span
                style={{
                  fontFamily: "system-ui, -apple-system, sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#334155",
                }}
              >
                {asset.label}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
