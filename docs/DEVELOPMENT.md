# Panduan developer Fomos

**Bahasa Indonesia** · [English](DEVELOPMENT.en.md) · [README](../README.md)

## Alur data

```mermaid
flowchart LR
    Studio["React Studio"] --> API["Express API"]
    MCP["MCP stdio"] --> API
    API --> Projects["JSON proyek & aset"]
    API --> Render["Remotion CLI"]
    Render --> Output["MP4 / MP3"]
    Schema["Schema & preset"] --> Studio
    Schema --> Render
    Schema --> API
```

Sumber definisi berada di [schema](../packages/schema/src/). Ubah definisi scene/preset di sana terlebih dahulu. Komponen render tidak mengimpor kode server. Editor memakai proxy Vite untuk API dan aset.

## Penyimpanan

| Lokasi | Isi |
|---|---|
| `data/projects/` | Proyek JSON; proyek default dibuat ketika daftar kosong. |
| `data/assets/sample/` | Aset contoh terikut repository. |
| `data/assets/uploads/` | File upload dan voiceover yang dihasilkan. |
| `data/exports/` | Hasil MP4/MP3 dan file props sementara. |

Cadangkan proyek **beserta asetnya** sebelum migrasi. Upload, proyek pengguna dan ekspor diabaikan Git. Jangan hapus atau timpa data produksi untuk pengujian.

## API lokal

Rute berikut dapat ditelusuri di [routes](../packages/server/src/routes/).

| Endpoint | Kegunaan |
|---|---|
| GET `/api/health` | Status API |
| GET/POST `/api/projects` | Daftar/buat proyek |
| GET/PUT/DELETE `/api/projects/:id` | Baca/perbarui/hapus proyek |
| POST `/api/projects/:id/scenes` | Tambah scene |
| PUT/DELETE `/api/projects/:id/scenes/:sceneId` | Edit/hapus scene |
| POST `/api/projects/:id/scenes/reorder` | Urut ulang |
| POST `/api/projects/:id/scenes/:sceneId/prompt` | Simpan dan terapkan directive prompt |
| GET `/api/projects/:id/subtitles.srt` | Unduh subtitle |
| GET `/api/assets`; POST `/api/assets/upload` | Daftar/upload (multipart `files`) |
| DELETE `/api/assets/:name` | Hapus aset |
| GET `/api/voice/voices`; POST `/api/voice/generate` | Daftar suara/TTS (opsional) |
| GET/POST `/api/export`; GET `/api/export/:jobId` | Daftar/render/status pekerjaan |

## MCP (setelah build)

Jalankan API lebih dahulu (`npm run dev:server`). Gunakan path absolut checkout pada konfigurasi klien yang mendukung MCP stdio:

```json
{
  "mcpServers": {
    "fomos": {
      "command": "node",
      "args": ["/absolute/path/to/fomos/packages/mcp-server/dist/index.js"],
      "env": { "FOMOS_API_URL": "http://localhost:4310" }
    }
  }
}
```

Tool proyek: `list_projects`, `get_project`, `create_project`, `update_project_settings`. Tool scene: `add_scene`, `update_scene`, `delete_scene`, `reorder_scenes`, `set_scene_prompt`. Tool aset/ekspor: `list_assets`, `trigger_export`, `get_export_status`. Lihat [definisi tool](../packages/mcp-server/src/index.ts) untuk skema argumen.

## Checklist QA

1. Build dan typecheck dari clone bersih; jalankan server/studio lokal.
2. Cek health: `curl http://localhost:4310/api/health`.
3. Buat proyek uji, tambahkan dua scene, ubah rasio/preset, urut ulang, lalu refresh untuk memeriksa persistensi.
4. Periksa preview scene penuh, subtitle dan safe zone.
5. Render klip pendek MP4/MP3 dengan aset yang berizin; periksa status dan buka hasil. TTS hanya bila akun dan pengiriman teks telah diizinkan.
6. Cek daftar tool MCP dan panggil `list_projects` pada data uji.

Checklist ini adalah langkah verifikasi, bukan laporan bahwa seluruh tes telah dijalankan.
