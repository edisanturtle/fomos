export type AspectPresetId =
  | "reels_9_16"
  | "tiktok_9_16"
  | "shorts_9_16"
  | "carousel_4_5"
  | "carousel_1_1"
  | "youtube_16_9";

export type VideoStyleId =
  | "diorama_3d"
  | "editorial_2d"
  | "minimal_kinetic"
  | "comic_pop";

export type FrameTemplateId =
  | "bambam_kingdom"
  | "apple_minimal"
  | "creator_badge"
  | "full_bleed";

export type SubtitleStyleId =
  | "outlined_gold"
  | "pill_box"
  | "minimal_clean"
  | "karaoke_pop";

export type ModelId =
  | "gemini-2.5-pro"
  | "gemini-2.5-flash"
  | "claude-sonnet-4"
  | "gpt-4o"
  | "deepseek-v4-9router"
  | "elevenlabs-v3";

export type CameraPresetId = "orbit" | "push_in" | "top_down" | "hero_tilt";

export type SceneAssetItem = {
  id: string;
  url: string;
  label: string;
  kind: "image" | "board" | "card" | "token";
  scale?: number;
  x?: number;
  y?: number;
};

export type SceneSfxTrigger = {
  id: string;
  url: string;
  label: string;
  offsetFrames: number;
  volume: number;
};

export type SceneSpeechBubble = {
  id: string;
  text: string;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  delayFrames: number;
};

export type ScenePromptLog = {
  id: string;
  prompt: string;
  modelId: ModelId;
  appliedSummary: string;
  createdAt: string;
};

export type SceneSpec = {
  id: string;
  title: string;
  accent: string;
  pill?: string;
  infoNum?: string;
  infoSub?: string;
  infoBadge?: string;
  infoBadgeColor?: string;
  durationFrames: number;
  prompt: string;
  modelId: ModelId;
  cameraPreset: CameraPresetId;
  backgroundColor: string;
  showTableMap?: boolean;
  showMeeples?: boolean;
  assets: SceneAssetItem[];
  bubbles: SceneSpeechBubble[];
  sfx: SceneSfxTrigger[];
  promptHistory?: ScenePromptLog[];
};

export type AudioConfig = {
  bgmUrl: string | null;
  bgmVolume: number;
  bgmLoop: boolean;
  voUrl: string | null;
  voVolume: number;
  voVoiceId: string;
  voLang: "id" | "en" | "de";
  voScript: string;
};

export type SubtitleCue = {
  id: string;
  start: number;
  end: number;
  text: string;
};

export type FomosProject = {
  id: string;
  name: string;
  aspectPreset: AspectPresetId;
  videoStyle: VideoStyleId;
  frameTemplate: FrameTemplateId;
  subtitleStyle: SubtitleStyleId;
  defaultModel: ModelId;
  fps: 30;
  brandHandle: string;
  brandLabel: string;
  brandLogoUrl: string | null;
  scenes: SceneSpec[];
  audio: AudioConfig;
  subtitles: SubtitleCue[];
  updatedAt: string;
};

export type ExportFormat = "mp4" | "mp3";

export type ExportJob = {
  id: string;
  projectId: string;
  projectName: string;
  format: ExportFormat;
  status: "queued" | "rendering" | "done" | "error";
  progress: number;
  outputUrl?: string;
  filename?: string;
  error?: string;
  createdAt: string;
  finishedAt?: string;
};

export type AssetEntry = {
  name: string;
  url: string;
  source: "sample" | "upload";
  kind: "image" | "audio";
  sizeBytes: number;
};
