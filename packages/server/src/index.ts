import cors from "cors";
import express from "express";
import { ASSETS_DIR, EXPORTS_DIR, SERVER_PORT } from "./paths.js";
import { createAssetsRouter } from "./routes/assets.js";
import { createExportRouter } from "./routes/export.js";
import { createProjectsRouter } from "./routes/projects.js";
import { createPromptRouter } from "./routes/prompt.js";
import { createVoiceRouter } from "./routes/voice.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "fomos-server", port: SERVER_PORT });
});

app.use("/assets", express.static(ASSETS_DIR));
app.use("/exports", express.static(EXPORTS_DIR));

app.use("/api/projects", createProjectsRouter());
app.use("/api/projects", createPromptRouter());
app.use("/api/assets", createAssetsRouter());
app.use("/api/voice", createVoiceRouter());
app.use("/api/export", createExportRouter());

app.listen(SERVER_PORT, () => {
  console.log(`Fomos server listening on http://localhost:${SERVER_PORT}`);
});
