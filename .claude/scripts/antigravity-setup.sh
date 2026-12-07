#!/usr/bin/env bash
# Sediakan repo untuk Google Antigravity: antigravity-setup.sh [repo-path]
# - .agents/skills  -> symlink ke .claude/skills (atau salinan jika symlink tak disokong, cth. Windows tanpa core.symlinks)
# - .agents/mcp_config.json (Higgsfield MCP) jika belum ada
# - AGENTS.md disalin dari repo sumber jika belum ada
set -euo pipefail
src="$(cd "$(dirname "$0")/../.." && pwd)"; dst="$(cd "${1:-$src}" && pwd)"
mkdir -p "$dst/.agents"
if [ ! -e "$dst/.agents/skills" ] || { [ -f "$dst/.agents/skills" ] && [ ! -L "$dst/.agents/skills" ]; }; then
  rm -f "$dst/.agents/skills"
  if ln -s ../.claude/skills "$dst/.agents/skills" 2>/dev/null && [ -d "$dst/.agents/skills/" ]; then
    echo "Symlink .agents/skills -> .claude/skills"
  else
    rm -f "$dst/.agents/skills"; cp -r "$dst/.claude/skills" "$dst/.agents/skills"
    echo "Symlink gagal; .claude/skills disalin ke .agents/skills (jalankan semula selepas skill dikemas kini)"
  fi
fi
[ -f "$dst/.agents/mcp_config.json" ] || cp "$src/.agents/mcp_config.json" "$dst/.agents/mcp_config.json"
[ -f "$dst/AGENTS.md" ] || cp "$src/AGENTS.md" "$dst/AGENTS.md"
echo "Antigravity sedia: $dst"
