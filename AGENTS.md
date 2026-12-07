# Arahan projek (Google Antigravity / ejen lain)

Repo ini sama seperti untuk Claude Code: arahan penuh ada dalam `CLAUDE.md`. Ringkasan untuk Antigravity:

- **Skills**: semua skill dalam `.claude/skills/` (indeks: `.claude/skills/INDEX.md`). Antigravity membacanya melalui `.agents/skills` (symlink ke `.claude/skills`). Guna skill yang sepadan dengan permintaan user, sesuaikan dengan konteks.
- **Bahasa**: balas dalam bahasa user (Bahasa Melayu / English).
- **Video**: tiada alat lalai. Pilih ikut tugasan antara Higgsfield MCP (`.agents/mcp_config.json`, panduan `docs/higgsfield-mcp.md`), Hyperframes, Remotion (`templates/video/remotion/`) dan Canva/Figma. Guna skill `video-auto-pipeline`. **Sentiasa sahkan kos kredit Higgsfield sebelum menjana.**
- **Drone**: mula dengan skill `drone-edit-pro`; alat percuma sahaja (ffmpeg, DaVinci Resolve free, Gyroflow).
- **Gaya subtitle tetap** (setiap video yang ada suara user): Poppins SemiBold (600), warna `#38BDF8`, perkataan Inggeris *italic*, teks Arab dalam font Traditional Arabic (regular, warna sama). Hanya untuk subtitle ucapan. Butiran: skill `video-subtitle-style`.
- **Repo baru**: jalankan `.claude/scripts/sync-skills.sh <repo-baru>` untuk salin skills (termasuk setup Antigravity).
- **Terbit**: bila skill/templat ditambah atau dikemas kini, commit, merge ke `main` dan push. Jangan commit API key/rahsia.
