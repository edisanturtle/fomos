import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import {
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CameraPresetId, SceneAssetItem } from "@fomos/schema";
import { resolveAssetUrl } from "../resolveAsset.js";
import type { StyleSceneProps } from "./types.js";

function useSafeTexture(url: string): { tex: THREE.Texture | null; ratio: number } {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [ratio, setRatio] = useState<number>(1);

  useEffect(() => {
    if (!url) return;
    let mounted = true;
    const handle = delayRender(`load-tex-${url}`);
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      url,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        const img = loaded.image as { width?: number; height?: number } | undefined;
        if (mounted) {
          if (img?.width && img?.height) {
            setRatio(img.width / img.height);
          }
          setTex(loaded);
        }
        continueRender(handle);
      },
      undefined,
      () => {
        if (mounted) setTex(null);
        continueRender(handle);
      }
    );
    return () => {
      mounted = false;
    };
  }, [url]);

  return { tex, ratio };
}

const StandingAsset3D: React.FC<{
  asset: SceneAssetItem;
  assetBaseUrl?: string;
  position: [number, number, number];
  rotationY: number;
  scale: number;
}> = ({ asset, assetBaseUrl, position, rotationY, scale }) => {
  const url = resolveAssetUrl(asset.url, assetBaseUrl);
  const { tex, ratio } = useSafeTexture(url);

  if (asset.kind === "board") {
    const bw = 3.5;
    const bh = bw / Math.max(0.4, ratio);
    return (
      <mesh position={[position[0], 0.048, position[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[bw, bh]} />
        <meshStandardMaterial key={tex ? "t" : "p"} map={tex ?? undefined} color={tex ? "#FFFFFF" : "#EAE2D3"} roughness={0.55} />
      </mesh>
    );
  }

  const baseH = asset.kind === "token" ? 0.72 : 1.55;
  const w = baseH * Math.max(0.45, Math.min(2.0, ratio)) * (asset.scale ?? 1);
  const h = baseH * (asset.scale ?? 1);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.9, 0.12, 0.24]} />
        <meshStandardMaterial color="#4A2A18" roughness={0.7} />
      </mesh>
      <mesh position={[0, h / 2 + 0.08, 0]} castShadow>
        <boxGeometry args={[w, h, 0.04]} />
        <meshStandardMaterial
          key={tex ? "t" : "p"}
          map={tex ?? undefined}
          color={tex ? "#FFFFFF" : "#FFF9EE"}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
};

const Meeple3D: React.FC<{
  position: [number, number, number];
  color: string;
  scale?: number;
}> = ({ position, color, scale = 0.34 }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.34, 0);
    s.lineTo(0.34, 0);
    s.lineTo(0.24, 0.36);
    s.lineTo(0.44, 0.56);
    s.lineTo(0.18, 0.68);
    s.absarc(0, 0.88, 0.2, -0.35, Math.PI + 0.35, false);
    s.lineTo(-0.18, 0.68);
    s.lineTo(-0.44, 0.56);
    s.lineTo(-0.24, 0.36);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2 });
    g.center();
    return g;
  }, []);

  return (
    <mesh geometry={geo} position={position} scale={scale} castShadow>
      <meshStandardMaterial color={color} roughness={0.35} />
    </mesh>
  );
};

function getCameraPos(preset: CameraPresetId, progress: number): [number, number, number] {
  if (preset === "top_down") {
    return [interpolate(progress, [0, 1], [-0.2, 0.2]), 7.4, 5.2];
  }
  if (preset === "push_in") {
    return [0, interpolate(progress, [0, 1], [4.3, 3.8]), interpolate(progress, [0, 1], [8.8, 7.6])];
  }
  if (preset === "orbit") {
    return [interpolate(progress, [0, 1], [-0.65, 0.65]), 4.1, 8.2];
  }
  return [interpolate(progress, [0, 1], [-0.3, 0.3]), 4.2, 8.0];
}

export const Diorama3DScene: React.FC<StyleSceneProps> = ({
  scene,
  width,
  height,
  assetBaseUrl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, scene.durationFrames));
  const camPos = getCameraPos(scene.cameraPreset, progress);
  const { tex: mapTex } = useSafeTexture(
    scene.showTableMap ? resolveAssetUrl("/assets/sample/player_map_4colors.png", assetBaseUrl) : ""
  );

  const cards = scene.assets.filter((a) => a.kind !== "token" && a.kind !== "board");
  const tokens = scene.assets.filter((a) => a.kind === "token");
  const boards = scene.assets.filter((a) => a.kind === "board");

  const cardCount = cards.length;
  const cardSpread = cardCount <= 1 ? 0 : cardCount === 2 ? 1.85 : 1.3;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows="percentage"
      camera={{ fov: 36, position: camPos, near: 0.1, far: 60 }}
      style={{ backgroundColor: scene.backgroundColor || "#F2EDE4" }}
    >
      <color attach="background" args={[scene.backgroundColor || "#F2EDE4"]} />
      <ambientLight intensity={0.8} color="#FFF8EE" />
      <hemisphereLight args={["#FFFFFF", "#E6D8C3", 0.55]} />
      <directionalLight position={[4.5, 9.5, 5.5]} intensity={1.5} color="#FFF5E4" castShadow />

      {/* Cafe Tabletop & Playmat */}
      <group>
        <mesh position={[0, -0.18, 0]} receiveShadow>
          <boxGeometry args={[12.6, 0.36, 9.6]} />
          <meshStandardMaterial color="#C89662" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.03, 4.7]} />
          <meshStandardMaterial color="#FAF3E6" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.012, 0]} receiveShadow>
          <boxGeometry args={[6.56, 0.025, 4.86]} />
          <meshStandardMaterial color="#55A9B3" roughness={0.7} />
        </mesh>
        {scene.showTableMap && mapTex && (
          <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[4.6, 3.25]} />
            <meshStandardMaterial map={mapTex} roughness={0.55} />
          </mesh>
        )}
      </group>

      {/* Flat Board Assets */}
      {boards.map((b, i) => (
        <StandingAsset3D
          key={b.id}
          asset={b}
          assetBaseUrl={assetBaseUrl}
          position={[0, 0.048 + i * 0.004, 0.1]}
          rotationY={0}
          scale={1}
        />
      ))}

      {/* Standing Card Assets */}
      {cards.map((c, idx) => {
        const offset = (idx - (cardCount - 1) / 2) * cardSpread;
        const s = spring({
          frame: Math.max(0, frame - idx * 10),
          fps,
          config: { damping: 13, stiffness: 125 },
        });
        return (
          <StandingAsset3D
            key={c.id}
            asset={c}
            assetBaseUrl={assetBaseUrl}
            position={[offset, 0.05, -0.2]}
            rotationY={-offset * 0.12}
            scale={s}
          />
        );
      })}

      {/* Floating Token Assets */}
      {tokens.map((tok, idx) => {
        const offset = (idx - (tokens.length - 1) / 2) * 0.95;
        const floatY = Math.sin(frame * 0.1 + idx) * 0.07;
        const s = spring({
          frame: Math.max(0, frame - (idx * 10 + 18)),
          fps,
          config: { damping: 12, stiffness: 130 },
        });
        return (
          <StandingAsset3D
            key={tok.id}
            asset={tok}
            assetBaseUrl={assetBaseUrl}
            position={[offset, 1.65 + floatY, -0.25]}
            rotationY={0}
            scale={s}
          />
        );
      })}

      {/* Colorful 4-Player Wooden Meeples */}
      {scene.showMeeples &&
        [
          { x: -1.35, z: 0.75, c: "#D94A4A" },
          { x: -0.45, z: 0.9, c: "#E5B832" },
          { x: 0.45, z: 0.9, c: "#3FA36A" },
          { x: 1.35, z: 0.75, c: "#3B82C4" },
        ].map((m, idx) => (
          <Meeple3D
            key={idx}
            position={[m.x, 0.22 + Math.abs(Math.sin(frame * 0.14 + idx)) * 0.1, m.z]}
            color={m.c}
          />
        ))}
    </ThreeCanvas>
  );
};
