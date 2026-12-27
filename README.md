# Fomos — Studio Animasi Video

**Bahasa Indonesia** · [English](README.en.md)

Fomos adalah studio animasi 2D/3D modular untuk membuat video pendek dan konten sosial dari editor lokal. Satu proyek berisi pengaturan kanvas, urutan scene, aset, audio, subtitle dan preset visual. Preview menggunakan Remotion Player; hasil akhir dirender oleh Remotion CLI melalui server Express.

## Fitur

- Editor tiga panel dengan timeline, preview satu scene atau seluruh proyek, dan inspector.
- Enam preset kanvas: Reels, TikTok, Shorts (1080×1920), carousel portrait (1080×1350), square (1080×1080), dan landscape (1920×1080).
- Empat gaya: 3D Diorama, Editorial 2D, Minimal Kinetic, Comic Pop. Empat frame: Bambam Kingdom, Apple Minimal, Creator Badge, Full Bleed.
- BGM, efek suara per scene, voiceover ElevenLabs opsional, empat gaya subtitle, ekspor SRT.
- Ekspor video H.264/AAC MP4 atau audio MP3 melalui antrean render lokal.
- Integrasi agen melalui 12 tool MCP stdio; prompt scene mendukung instruksi terstruktur.

## Mulai cepat

**Prasyarat:** Git, Node.js ≥20.19.0, npm; browser modern. Renderer Remotion membutuhkan browser yang kompatibel serta dukungan WebGL untuk scene 3D.

```bash
git clone https://github.com/edisanturtle/fomos.git
cd fomos
npm ci
npx tsc -b packages/schema packages/video-engine packages/server packages/mcp-server --force
npm run build
npm run dev
```

Buka [Studio](http://localhost:5173). API berada di [localhost:4310/api/health](http://localhost:4310/api/health). Build awal diperlukan karena paket internal menggunakan output `dist/`.

Perintah TypeScript dengan `--force` membangun ulang cache kompilasi yang terikut Git agar deklarasi di `dist/` benar-benar tersedia pada clone bersih.

1. Pilih atau buat proyek, pilih rasio dan gaya, lalu tambahkan scene.
2. Atur teks, kamera, aset, timing, frame, audio dan subtitle.
3. Tinjau scene maupun timeline, lalu pilih MP4 atau MP3 dari panel ekspor.
4. Ambil file hasil dari panel ekspor; salinan tersedia di `data/exports/`.

## Arsitektur

| Paket | Tanggung jawab |
|---|---|
| [schema](packages/schema/) | Tipe TypeScript, preset, dan default proyek |
| [video-engine](packages/video-engine/) | Komposisi Remotion, React Three Fiber, overlay, empat scene style |
| [server](packages/server/) | API Express, penyimpanan JSON, upload, prompt, voiceover dan render |
| [studio](packages/studio/) | Editor React 19 + Vite + Tailwind CSS |
| [mcp-server](packages/mcp-server/) | Jembatan MCP stdio ke API lokal |

## Konfigurasi dan pemeriksaan

| Variabel | Keterangan |
|---|---|
| `FOMOS_PORT` | Port Express, default 4310; perubahan port juga memerlukan penyesuaian proxy Vite. |
| `FOMOS_API_URL` | URL server bagi MCP, default `http://localhost:4310`. |
| `ELEVENLABS_API_KEY` | Opsional untuk TTS. Server juga dapat mencari key pada konfigurasi ElevenLabs di Antigravity jika variabel tidak tersedia. |

Jangan menyimpan token ke Git. Voiceover mengirim teks ke ElevenLabs dan dapat memakai kuota akun. Fomos dirancang untuk penggunaan lokal, bukan server publik: API belum memiliki autentikasi bawaan dan CORS terbuka. Jangan mengekspos port API ke internet.

```bash
npm run typecheck
npm run build
```

Belum ada skrip unit test pada root. Panduan verifikasi manual, data dan MCP ada di [Panduan developer](docs/DEVELOPMENT.md).

## Batasan versi ini

Pemilihan model scene merupakan metadata: endpoint prompt menyimpan riwayat dan menerapkan aturan seperti durasi, kamera, badge, bubble dan meeple, bukan memanggil semua model AI secara langsung. Status antrean ekspor tersimpan di memori proses; file hasil tersimpan di disk. Aset contoh tersedia di `data/assets/sample/`; periksa hak pakai setiap aset sebelum publikasi.

Dokumentasi: [Panduan developer](docs/DEVELOPMENT.md) · [Konvensi agen](AGENTS.md) · [English](README.en.md). Tidak ada file lisensi eksplisit pada snapshot ini; status repo publik tidak otomatis memberikan izin penggunaan ulang.
