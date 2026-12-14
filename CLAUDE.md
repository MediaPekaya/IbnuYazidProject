# Project guidance

This repo carries the shared Pekaya skill set in `.claude/skills/` (index: `.claude/skills/INDEX.md`):
18 prompt skills (research, summary, ideas, strategy, marketing, content, social, YouTube script, email,
code, debug, website, presentation, learning plan, automation, personas, competitors, custom workflow)
plus video skills (`video-2d-infographic-style`, `video-storyboard`, `shot-list`, `short-form-video-script`, `voiceover-script`, `video-thumbnail-title`, `video-content-calendar`) with templates in `.claude/templates/video/`.
Extra BM video skills: `video-script-bm`, `video-hook-library`, `video-remotion-builder`, `video-sound-and-captions`, with Remotion components in `templates/video/remotion/`.
Drone video skills (professional editor workflow): start with `drone-edit-pro`, plus `drone-footage-prep`, `drone-stabilize-and-fix`, `drone-color-grading`, `drone-cinematic-storytelling`, `drone-sound-design`, `drone-export-delivery`, `drone-free-footage`. Drone skills use FREE tools only (ffmpeg, DaVinci Resolve free, Gyroflow, stock footage); no API key needed.

Video tools have **no default**: auto-pick per task between **Higgsfield MCP** (`.mcp.json`, guide `docs/higgsfield-mcp.md`; AI images, video, voice, upscale, ads), **Hyperframes**, **Remotion** and Canva/Figma, combining them as needed. Use `video-auto-pipeline`; always confirm Higgsfield credit cost before generating.

- Use the matching skill whenever the user's request fits; adapt it to context rather than copying it rigidly.
- Reply in the user's language (Bahasa Melayu / English).
- When creating a NEW repo, run `.claude/scripts/sync-skills.sh <new-repo-path>` to copy these skills into it.

Also included: 52 marketing skills from marketingskills (start with `product-marketing`; upstream `marketing-plan` is `marketing-plan-corey`) and `free-llm-apis`. Sources: `.claude/skills/SOURCES.md`.

Also included: Anthropic cloud skills (`docs`, `docx`, `pdf`, `pptx`, `xlsx`, `google-workspace`, `import-memory`, `morning`, `setup-writing-style`, `skill-creator`, `session-start-hook`).

## Templat carousel Permata Camar (dikunci)
Poster/carousel 2 gambar setiap slaid dengan **bingkai moden kemas setiap gambar (mat krim + garis emas; tiada frame/motif Islamik pada bingkai)** + **latar poster krim dengan ornamen Islamik pudar** (corak bintang-8 + roset penjuru, arahan user) untuk Permata Camar, **templat saiz 2x2 (segi empat sama) sahaja**, eksport 4K; ruang gambar di dalam ikut saiz TikTok 9:16 (1080×1920) / 16:9 supaya gambar tak dipotong; logo + khat Jawi marun sebelah-menyebelah, tiada nombor slaid, link penuh `https://permatacamar.org`: skill `carousel-permata-camar`, fail `templates/carousel-permata-camar/` (jana: `node render.mjs --auto a.jpg b.jpg …`). Reka bentuk, footer (FB/IG/TikTok) dan `permatacamar.org` **kekal** sehingga user minta ubah (nama media sosial footer boleh diedit sendiri oleh user dalam aplikasi; asal dalam `config.js`). Aplikasi PWA "MedSoc Permata Camar" (pilih banyak gambar / link Google Drive, auto-update tanpa butang): https://mediapekaya.github.io/IbnuYazidProject/medsocpermatacamar/ — Google API key disimpan dalam pelayar sahaja, jangan commit.
**Pratonton wajib (arahan tetap user):** setiap kali templat/aplikasi ini dikemas kini, selepas push jana halaman pratonton (`node templates/carousel-permata-camar/pratonton.mjs --menegak a.jpg b.jpg --melintang c.jpg d.jpg --nota "apa yang berubah" --html <scratchpad>/artifact/index.html`) dan **terbit semula ke artifact Claude yang sama** (slug `a49b9bc5-a1db-4209-b904-d970ede20393`, https://claude.ai/artifact/MKwGt6s2P2kzPooJBx8LgA; `get_artifact` → `publish_files` dengan `base_version`), kemudian beri user link itu. Artifact terbuka di panel kanan & link di dalamnya boleh ditekan + butang Salin. **Jangan guna PDF sebagai pratonton panel** — panel Claude papar PDF tanpa link aktif (PDF `--out` hanya jika user minta fail). Link pasang aplikasi = `…/medsocpermatacamar/#pasang`.
**Arkib ikut bulan:** import gambar baharu → sesi lama disimpan automatik ke repo GitHub PRIVATE `GeniusDigitalDeveloper/medsoc-camar-arkib` (`YYYY-MM/<sesi>/…`, satu commit setiap sesi, `arkib.js`); bahagian *Arkib ikut bulan* dalam aplikasi untuk lihat/buka semula. Token GitHub disimpan dalam pelayar sahaja, jangan commit. Tajuk/sub-tajuk lalai = semua slaid (kanvas, jalur bawah, eksport). Aplikasi ada **3 tab**: Templat Gambar · Copywriting (FB/TikTok/WhatsApp, wajib sebut permatacamar.org) · Berita 5W1H (6 bar + contoh, baca tentatif PDF/gambar dengan pdf.js/OCR); ketiga-tiga berkait: Templat → Copywriting → Berita (dan Berita → Copywriting). Berita ikut format sebenar: baris tarikh `KUANTAN, 12 Disember –` + pendahuluan 5W (Siapa/Apa/Bila/Di mana), kemudian Mengapa → Bagaimana → penutup. **Penjanaan copywriting & berita = Claude AI** (`ai.js`; user beri perkara utama, AI karang semua ayat sebagai admin yang kenal Permata Camar (pembuka Alhamdulillah/terima kasih/kata hikmah, FB terperinci, TikTok menarik): ayat penyata/keterangan tenang & umum, tidak beria-ria, sebut nama kelab/pihak terlibat, variasi rawak setiap jana; lalai Claude percuma via Puter.js tanpa key, atau Claude API key; lengkap tapi padat; key Claude/Gemini dalam pelayar sahaja, jangan commit; tanpa key → salin arahan ke Claude.ai / penjana terbina). Latar aplikasi juga ornamen Islamik pudar.

## Google Antigravity
Repo ini juga sedia untuk Antigravity: `.agents/skills` (symlink ke `.claude/skills`), `AGENTS.md` (rules), `.agents/mcp_config.json` (Higgsfield). Panduan: `docs/antigravity.md`; baiki/sediakan dengan `.claude/scripts/antigravity-setup.sh`.

## New repos (important)
Every NEW repo must get these skills: run `.claude/scripts/sync-skills.sh <new-repo-path>` right after creating/cloning it (it only adds missing skills, never overwrites) and commit the result. For an existing repo with a different skill set, run it again to top up.

## Gaya subtitle tetap (semua video)
Setiap video yang ada suara user bercakap (Hyperframes, Remotion, infografik, ffmpeg, apa-apa): subtitle ucapan = **Poppins SemiBold (600)**, warna **biru air cerah `#38BDF8`**, **perkataan Inggeris (contoh *actually*) dalam italic**, dan **teks Bahasa Arab dalam font Traditional Arabic (regular, tanpa bold/italic, warna sama `#38BDF8`)**. Ini hanya untuk subtitle ucapan, bukan font infografik. Butiran: skill `video-subtitle-style`, komponen `templates/video/remotion/Subtitle.tsx`.

## Terbitkan terus (arahan tetap user)
Setiap kali skill/templat ditambah atau dikemas kini dalam repo ini: commit, kemudian **merge terus ke `main` dan push** (tak perlu tanya lagi, user dah beri kebenaran tetap). Repo ini tiada server untuk deploy; `main` yang dipush = versi live. Jika skill baru perlu ke repo lain juga (IbnuYazidProject ↔ video-drone), jalankan `.claude/scripts/sync-skills.sh <repo>` dan push `main` repo itu juga. Jangan commit API key/rahsia (repo `video-drone` public).
