import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleCue, SubtitleStyleId } from "@fomos/schema";

const FONT = "system-ui, -apple-system, 'Helvetica Neue', sans-serif";

export const SubtitleOverlay: React.FC<{
  cues: SubtitleCue[];
  styleId: SubtitleStyleId;
  width: number;
  height: number;
}> = ({ cues, styleId, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;
  const isLandscape = width > height;

  const activeCue = cues.find((c) => currentTime >= c.start && currentTime <= c.end);
  if (!activeCue) return null;

  const words = activeCue.text.trim().split(/\s+/).filter(Boolean);
  const cueDur = Math.max(0.1, activeCue.end - activeCue.start);
  const wordStep = cueDur / Math.max(1, words.length);

  if (styleId === "pill_box") {
    return (
      <div
        style={{
          position: "absolute",
          bottom: isLandscape ? 72 : 185,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "center",
          zIndex: 45,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(24, 36, 48, 0.86)",
            backdropFilter: "blur(10px)",
            color: "#FFFFFF",
            padding: "14px 26px",
            borderRadius: 18,
            fontFamily: FONT,
            fontSize: isLandscape ? 32 : 38,
            fontWeight: 800,
            textAlign: "center",
            boxShadow: "0 8px 24px rgba(0,0,0,0.28)",
          }}
        >
          {activeCue.text}
        </div>
      </div>
    );
  }

  if (styleId === "minimal_clean") {
    return (
      <div
        style={{
          position: "absolute",
          bottom: isLandscape ? 72 : 185,
          left: 64,
          right: 64,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: isLandscape ? 32 : 38,
          fontWeight: 700,
          color: "#FFFFFF",
          textShadow: "0 2px 12px rgba(0,0,0,0.85)",
          zIndex: 45,
          pointerEvents: "none",
        }}
      >
        {activeCue.text}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: isLandscape ? 72 : 190,
        left: 64,
        right: 64,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "6px 12px",
        textAlign: "center",
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      {words.map((w, idx) => {
        const wStart = activeCue.start + idx * wordStep;
        const wEnd = wStart + wordStep;
        const isActive = currentTime >= wStart - 0.04 && currentTime <= wEnd + 0.06;
        return (
          <span
            key={`${activeCue.id}-${idx}`}
            style={{
              fontFamily: FONT,
              fontSize: isLandscape ? 38 : 44,
              fontWeight: 900,
              lineHeight: 1.18,
              color:
                styleId === "karaoke_pop"
                  ? isActive
                    ? "#182430"
                    : "#FFFFFF"
                  : isActive
                    ? "#F4C430"
                    : "#FFFFFF",
              backgroundColor:
                styleId === "karaoke_pop" && isActive ? "#F4C430" : "transparent",
              padding: styleId === "karaoke_pop" && isActive ? "2px 10px" : 0,
              borderRadius: 10,
              WebkitTextStroke:
                styleId === "karaoke_pop" && isActive ? "0px" : "2.5px #111111",
              paintOrder: "stroke fill",
              textShadow: "0 4px 12px rgba(0,0,0,0.85)",
              transform: isActive ? "scale(1.06)" : "scale(1)",
              display: "inline-block",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
