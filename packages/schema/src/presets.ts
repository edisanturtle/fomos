import type {
  AspectPresetId,
  CameraPresetId,
  FrameTemplateId,
  ModelId,
  SubtitleStyleId,
  VideoStyleId,
} from "./types.js";

export type AspectPresetMeta = {
  id: AspectPresetId;
  label: string;
  platform: string;
  ratioLabel: string;
  width: number;
  height: number;
  safeZone: {
    topPct: number;
    bottomPct: number;
    rightPct: number;
    note: string;
  };
};

export const ASPECT_PRESETS: Record<AspectPresetId, AspectPresetMeta> = {
  reels_9_16: {
    id: "reels_9_16",
    label: "Instagram Reels",
    platform: "Instagram",
    ratioLabel: "9:16",
    width: 1080,
    height: 1920,
    safeZone: {
      topPct: 14,
      bottomPct: 22,
      rightPct: 14,
      note: "Keep titles above 22% bottom & clear of right-edge icons",
    },
  },
  tiktok_9_16: {
    id: "tiktok_9_16",
    label: "TikTok Vertical",
    platform: "TikTok",
    ratioLabel: "9:16",
    width: 1080,
    height: 1920,
    safeZone: {
      topPct: 12,
      bottomPct: 26,
      rightPct: 16,
      note: "TikTok bottom caption & right action bar safe zone",
    },
  },
  shorts_9_16: {
    id: "shorts_9_16",
    label: "YouTube Shorts",
    platform: "YouTube",
    ratioLabel: "9:16",
    width: 1080,
    height: 1920,
    safeZone: {
      topPct: 12,
      bottomPct: 24,
      rightPct: 15,
      note: "YouTube Shorts subscribe & title safe margin",
    },
  },
  carousel_4_5: {
    id: "carousel_4_5",
    label: "Carousel Portrait",
    platform: "Instagram / LinkedIn",
    ratioLabel: "4:5",
    width: 1080,
    height: 1350,
    safeZone: {
      topPct: 8,
      bottomPct: 10,
      rightPct: 6,
      note: "Balanced 4:5 feed & carousel card framing",
    },
  },
  carousel_1_1: {
    id: "carousel_1_1",
    label: "Carousel Square",
    platform: "Feed / Square",
    ratioLabel: "1:1",
    width: 1080,
    height: 1080,
    safeZone: {
      topPct: 8,
      bottomPct: 8,
      rightPct: 6,
      note: "Symmetric 1:1 square carousel framing",
    },
  },
  youtube_16_9: {
    id: "youtube_16_9",
    label: "YouTube Landscape",
    platform: "YouTube",
    ratioLabel: "16:9",
    width: 1920,
    height: 1080,
    safeZone: {
      topPct: 6,
      bottomPct: 12,
      rightPct: 5,
      note: "16:9 widescreen with lower-third subtitle margin",
    },
  },
};

export type VideoStyleMeta = {
  id: VideoStyleId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
};

export const VIDEO_STYLES: Record<VideoStyleId, VideoStyleMeta> = {
  diorama_3d: {
    id: "diorama_3d",
    name: "3D Diorama",
    tagline: "Tabletop 3D cafe stage, cards, coins & animated meeples",
    swatches: ["#F2EDE4", "#1F6F78", "#F4C430"],
  },
  editorial_2d: {
    id: "editorial_2d",
    name: "Editorial 2D",
    tagline: "Crisp layered motion cards with soft elevation & smooth spring",
    swatches: ["#F8FAFC", "#0F172A", "#38BDF8"],
  },
  minimal_kinetic: {
    id: "minimal_kinetic",
    name: "Minimal Kinetic",
    tagline: "Apple-inspired clean typography & floating product showcase",
    swatches: ["#F5F5F7", "#1D1D1F", "#0071E3"],
  },
  comic_pop: {
    id: "comic_pop",
    name: "Comic Pop",
    tagline: "Bold creator outlines, vibrant contrast & energetic bounce",
    swatches: ["#FFF7E6", "#182430", "#FF4D4F"],
  },
};

export type FrameTemplateMeta = {
  id: FrameTemplateId;
  name: string;
  description: string;
};

export const FRAME_TEMPLATES: Record<FrameTemplateId, FrameTemplateMeta> = {
  bambam_kingdom: {
    id: "bambam_kingdom",
    name: "Bambam Kingdom",
    description: "Mascot medallion, Mint-Teal header, Deep Navy & Crown Gold",
  },
  apple_minimal: {
    id: "apple_minimal",
    name: "Apple Minimal",
    description: "Translucent frosted pill header with SF-style clean typography",
  },
  creator_badge: {
    id: "creator_badge",
    name: "Creator Badge",
    description: "High-contrast floating pill badge + bold highlight accent",
  },
  full_bleed: {
    id: "full_bleed",
    name: "Full Bleed",
    description: "Edge-to-edge canvas with minimal corner watermark only",
  },
};

export type SubtitleStyleMeta = {
  id: SubtitleStyleId;
  name: string;
  description: string;
};

export const SUBTITLE_STYLES: Record<SubtitleStyleId, SubtitleStyleMeta> = {
  outlined_gold: {
    id: "outlined_gold",
    name: "Outlined Gold",
    description: "Bold white stroke captions with Crown Gold active word",
  },
  pill_box: {
    id: "pill_box",
    name: "Frosted Pill",
    description: "Dark translucent rounded pill with crisp centered text",
  },
  minimal_clean: {
    id: "minimal_clean",
    name: "Minimal Clean",
    description: "Lightweight lower-third subtitle with subtle drop shadow",
  },
  karaoke_pop: {
    id: "karaoke_pop",
    name: "Karaoke Pop",
    description: "Word-by-word animated scale & vibrant highlight pill",
  },
};

export type ModelMeta = {
  id: ModelId;
  name: string;
  provider: string;
  role: string;
};

export const AVAILABLE_MODELS: ModelMeta[] = [
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    role: "Scene architecture & complex choreography",
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    role: "Fast timeline & copy iteration",
  },
  {
    id: "claude-sonnet-4",
    name: "Claude Sonnet 4",
    provider: "Anthropic",
    role: "Storyboarding & React/Remotion codegen",
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    role: "Multimodal visual critique & scripting",
  },
  {
    id: "deepseek-v4-9router",
    name: "DeepSeek V4 (9Router)",
    provider: "9Router",
    role: "High-speed batch subtitle & prompt routing",
  },
  {
    id: "elevenlabs-v3",
    name: "ElevenLabs v3",
    provider: "ElevenLabs",
    role: "Natural multilingual voiceover & timestamps",
  },
];

export const CAMERA_PRESETS: Array<{ id: CameraPresetId; label: string }> = [
  { id: "hero_tilt", label: "Hero Tilt" },
  { id: "orbit", label: "Gentle Orbit" },
  { id: "push_in", label: "Smooth Push-In" },
  { id: "top_down", label: "Table Top-Down" },
];
