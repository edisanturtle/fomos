import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Router } from "express";
import type { SubtitleCue } from "@fomos/schema";
import { UPLOADS_DIR } from "../paths.js";

function getElevenLabsKey(): string | null {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  try {
    const cfgPath = path.join(os.homedir(), ".gemini/antigravity/mcp_config.json");
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
      return cfg?.mcpServers?.elevenlabs?.env?.ELEVENLABS_API_KEY || null;
    }
  } catch {
    // ignore
  }
  return null;
}

function buildCuesFromAlignment(
  chars: string[],
  starts: number[],
  ends: number[]
): SubtitleCue[] {
  const words: Array<{ text: string; start: number; end: number }> = [];
  let cur = "";
  let wStart = 0;
  let wEnd = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (/\s/.test(ch)) {
      if (cur) {
        words.push({ text: cur, start: wStart, end: wEnd });
        cur = "";
      }
    } else {
      if (!cur) wStart = starts[i] ?? 0;
      cur += ch;
      wEnd = ends[i] ?? wStart + 0.1;
    }
  }
  if (cur) words.push({ text: cur, start: wStart, end: wEnd });

  const cues: SubtitleCue[] = [];
  let bucket: typeof words = [];
  for (const w of words) {
    bucket.push(w);
    if (bucket.length >= 6 || /[.!?…]$/.test(w.text)) {
      cues.push({
        id: `cue-${cues.length + 1}`,
        start: Number(bucket[0].start.toFixed(3)),
        end: Number(bucket[bucket.length - 1].end.toFixed(3)),
        text: bucket.map((b) => b.text).join(" "),
      });
      bucket = [];
    }
  }
  if (bucket.length > 0) {
    cues.push({
      id: `cue-${cues.length + 1}`,
      start: Number(bucket[0].start.toFixed(3)),
      end: Number(bucket[bucket.length - 1].end.toFixed(3)),
      text: bucket.map((b) => b.text).join(" "),
    });
  }
  return cues;
}

export function createVoiceRouter(): Router {
  const router = Router();

  router.get("/voices", (_req, res) => {
    res.json({
      voices: [
        { id: "FGY2WhTYpPnrIDTdsKH5", name: "Laura (Natural Female)", lang: "id / en / de" },
        { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah (Warm Narrator)", lang: "en / id" },
        { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel (Studio Clear)", lang: "en" },
      ],
    });
  });

  router.post("/generate", async (req, res) => {
    const apiKey = getElevenLabsKey();
    if (!apiKey) {
      return res.status(400).json({ error: "ELEVENLABS_API_KEY is not configured" });
    }
    const {
      text,
      voiceId = "FGY2WhTYpPnrIDTdsKH5",
      languageCode = "id",
      modelId = "eleven_v3",
    } = req.body as {
      text?: string;
      voiceId?: string;
      languageCode?: string;
      modelId?: string;
    };
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Script text is required" });
    }

    try {
      const resp = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`,
        {
          method: "POST",
          headers: {
            "xi-api-key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: text.trim(),
            model_id: modelId,
            language_code: languageCode,
            voice_settings: { stability: 0.0, similarity_boost: 0.8 },
          }),
        }
      );

      if (!resp.ok) {
        const errText = await resp.text();
        return res.status(resp.status).json({ error: errText });
      }

      const data = (await resp.json()) as {
        audio_base64: string;
        alignment?: {
          characters: string[];
          character_start_times_seconds: number[];
          character_end_times_seconds: number[];
        };
      };

      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      const filename = `vo_${languageCode}_${Date.now()}.mp3`;
      fs.writeFileSync(
        path.join(UPLOADS_DIR, filename),
        Buffer.from(data.audio_base64, "base64")
      );

      const cues = data.alignment
        ? buildCuesFromAlignment(
            data.alignment.characters,
            data.alignment.character_start_times_seconds,
            data.alignment.character_end_times_seconds
          )
        : [];

      return res.json({
        voUrl: `/assets/uploads/${filename}`,
        cues,
      });
    } catch (err) {
      return res.status(500).json({ error: String(err) });
    }
  });

  return router;
}
