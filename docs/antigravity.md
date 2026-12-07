# Sambung repo ini ke Google Antigravity

Repo ini sudah disediakan untuk Antigravity (App, IDE dan CLI `agy`):

| Fail | Fungsi |
|---|---|
| `.agents/skills` | Symlink ke `.claude/skills`: semua skill yang sama digunakan oleh Claude Code dan Antigravity |
| `AGENTS.md` | Rules workspace (Antigravity membacanya secara automatik) |
| `.agents/mcp_config.json` | MCP workspace: Higgsfield (`serverUrl`) |
| `.claude/scripts/antigravity-setup.sh` | Sediakan/baiki setup di atas (juga dijalankan oleh `sync-skills.sh`) |

## Langkah
1. Clone repo: `git clone https://github.com/MediaPekaya/IbnuYazidProject.git`
2. Buka folder itu dalam Antigravity (File → Open Folder / `agy` dalam folder itu).
3. Semak **Customizations**: skills dan rules sepatutnya tersenarai.
4. **Higgsfield MCP**: kali pertama, Antigravity akan minta log masuk (OAuth). Jika IDE tak baca MCP workspace, salin isi `.agents/mcp_config.json` ke config global `~/.gemini/config/mcp_config.json` (MCP Store → View raw config).
5. **Windows**: jika `.agents/skills` muncul sebagai fail teks (symlink tak disokong), jalankan dalam Git Bash:
   `bash .claude/scripts/antigravity-setup.sh` (ia akan salin skills ke `.agents/skills`; ulang selepas skill dikemas kini).
   Atau clone dengan `git clone -c core.symlinks=true ...` (perlu Developer Mode).

## Had yang perlu tahu
- Antigravity ada bajet ~20k token untuk nama+penerangan skill, workflow dan alat MCP. Dengan 100+ skill, bajet hampir penuh; jika ada amaran, buang skill yang tak digunakan dari `.agents/skills` (guna salinan, bukan symlink).
- Fail rules dipotong pada 24 KB.

Rujukan: antigravity.google/docs/skills, /docs/rules, /docs/mcp.
