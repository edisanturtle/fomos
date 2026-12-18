import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ASPECT_PRESETS, type FomosProject, type SceneSpec } from "@fomos/schema";
import { resolveAssetUrl } from "../resolveAsset.js";

const FONT = "system-ui, -apple-system, 'Helvetica Neue', sans-serif";

export const FrameTemplateOverlay: React.FC<{
  project: FomosProject;
  scene: SceneSpec;
  width: number;
  height: number;
  assetBaseUrl?: string;
  showSafeZone?: boolean;
}> = ({ project, scene, width, height, assetBaseUrl, showSafeZone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLandscape = width > height;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const safe = ASPECT_PRESETS[project.aspectPreset].safeZone;

  const bubblePosStyle = (pos: "top-left" | "top-right" | "bottom-left" | "bottom-right"): React.CSSProperties => {
    const topVal = isLandscape ? 160 : 420;
    const botVal = isLandscape ? 140 : 360;
    if (pos === "top-left") return { top: topVal, left: 48 };
    if (pos === "top-right") return { top: topVal, right: 48 };
    if (pos === "bottom-left") return { bottom: botVal, left: 48 };
    return { bottom: botVal, right: 48 };
  };

  return (
    <>
      {project.frameTemplate !== "full_bleed" && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            paddingTop: isLandscape ? 36 : 84,
            paddingLeft: isLandscape ? 52 : 44,
            paddingRight: isLandscape ? 52 : 44,
            paddingBottom: 28,
            background:
              project.frameTemplate === "bambam_kingdom"
                ? "linear-gradient(180deg, rgba(236,249,250,0.96) 0%, rgba(236,249,250,0.88) 65%, rgba(236,249,250,0) 100%)"
                : project.frameTemplate === "apple_minimal"
                  ? "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 100%)"
                  : "linear-gradient(180deg, rgba(24,36,48,0.88) 0%, rgba(24,36,48,0) 100%)",
            zIndex: 30,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
              opacity: enter,
            }}
          >
            {project.frameTemplate === "bambam_kingdom" && project.brandLogoUrl && (
              <div
                style={{
                  width: isLandscape ? 72 : 88,
                  height: isLandscape ? 72 : 88,
                  borderRadius: 999,
                  overflow: "hidden",
                  border: "4px solid #F4C430",
                  backgroundColor: "#145361",
                  flexShrink: 0,
                }}
              >
                <Img
                  src={resolveAssetUrl(project.brandLogoUrl, assetBaseUrl)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: isLandscape ? 16 : 19,
                  fontWeight: 900,
                  letterSpacing: "0.09em",
                  color:
                    project.frameTemplate === "creator_badge"
                      ? "#F4C430"
                      : project.frameTemplate === "apple_minimal"
                        ? "#0071E3"
                        : "#1F6F78",
                }}
              >
                {project.brandLabel}
              </div>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: isLandscape ? 42 : 50,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  color: project.frameTemplate === "creator_badge" ? "#FFFFFF" : "#182430",
                }}
              >
                {scene.title}
                <span
                  style={{
                    backgroundColor:
                      project.frameTemplate === "apple_minimal" ? "#0071E3" : "#F4C430",
                    color: project.frameTemplate === "apple_minimal" ? "#FFFFFF" : "#182430",
                    padding: "2px 14px",
                    borderRadius: 12,
                    display: "inline-block",
                  }}
                >
                  {scene.accent}
                </span>
              </div>
            </div>
          </div>

          {scene.pill && (
            <div
              style={{
                display: "inline-block",
                marginTop: 12,
                marginLeft: project.frameTemplate === "bambam_kingdom" ? 104 : 0,
                backgroundColor: "#182430",
                color: "#F4C430",
                border: "2px solid #F4C430",
                padding: "7px 18px",
                borderRadius: 999,
                fontFamily: FONT,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: "0.06em",
              }}
            >
              {scene.pill}
            </div>
          )}

          {(scene.infoNum || scene.infoBadge) && (
            <div
              style={{
                marginTop: 14,
                display: "inline-flex",
                flexDirection: "column",
                alignItems: "flex-start",
              }}
            >
              {scene.infoNum && (
                <div
                  style={{
                    backgroundColor: "rgba(255, 249, 238, 0.96)",
                    border: "2px solid #55A9B3",
                    borderRadius: 18,
                    padding: "10px 20px",
                  }}
                >
                  <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 900, color: "#182430", lineHeight: 1 }}>
                    {scene.infoNum}
                  </div>
                  {scene.infoSub && (
                    <div style={{ marginTop: 4, fontFamily: FONT, fontSize: 16, fontWeight: 800, color: "#2E6F78" }}>
                      {scene.infoSub}
                    </div>
                  )}
                </div>
              )}
              {scene.infoBadge && (
                <div
                  style={{
                    marginTop: scene.infoNum ? -8 : 0,
                    backgroundColor: scene.infoBadgeColor || "#1F6F78",
                    color: "#FFF9EE",
                    padding: "8px 18px",
                    borderRadius: 10,
                    fontFamily: FONT,
                    fontSize: 19,
                    fontWeight: 900,
                  }}
                >
                  {scene.infoBadge}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Scene Speech Bubbles */}
      {scene.bubbles.map((b) => {
        if (frame < b.delayFrames) return null;
        const bs = spring({ frame: Math.max(0, frame - b.delayFrames), fps, config: { damping: 12, stiffness: 150 } });
        return (
          <div
            key={b.id}
            style={{
              position: "absolute",
              ...bubblePosStyle(b.position),
              backgroundColor: "#FFF9EE",
              color: "#182430",
              padding: "12px 22px",
              borderRadius: 18,
              border: "3px solid #182430",
              fontFamily: FONT,
              fontSize: 24,
              fontWeight: 900,
              boxShadow: "0 10px 24px rgba(0,0,0,0.2)",
              transform: `scale(${interpolate(bs, [0, 1], [0.6, 1])})`,
              opacity: bs,
              zIndex: 35,
            }}
          >
            {b.text}
          </div>
        );
      })}

      {/* Brand Handle Footer */}
      <div
        style={{
          position: "absolute",
          bottom: isLandscape ? 26 : 96,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 23,
          fontWeight: 800,
          color: "rgba(255, 255, 255, 0.92)",
          textShadow: "0 2px 8px rgba(0, 0, 0, 0.75)",
          zIndex: 35,
          pointerEvents: "none",
        }}
      >
        {project.brandHandle}
      </div>

      {/* Optional Platform Safe-Zone Guide (Preview Only) */}
      {showSafeZone && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 60,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: `${safe.topPct}%`,
              bottom: `${safe.bottomPct}%`,
              left: "4%",
              right: `${safe.rightPct}%`,
              border: "2px dashed rgba(0, 113, 227, 0.75)",
              borderRadius: 16,
              backgroundColor: "rgba(0, 113, 227, 0.04)",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 8,
                left: 12,
                backgroundColor: "rgba(0, 113, 227, 0.88)",
                color: "#FFFFFF",
                padding: "4px 10px",
                borderRadius: 6,
                fontFamily: FONT,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              SAFE ZONE • {ASPECT_PRESETS[project.aspectPreset].label}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
