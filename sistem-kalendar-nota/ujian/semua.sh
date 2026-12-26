#!/bin/bash
# jalankan senarai ujian, 3 serentak
cd "$(dirname "$0")" || exit 1; printf '%s\n' "$@" | xargs -P 3 -I{} sh -c 'timeout 90 node {}.mjs > r-{}.log 2>&1; echo "{} keluar $? lulus $(grep -c ^LULUS r-{}.log) gagal $(grep -c ^GAGAL r-{}.log)"; grep -vE "^LULUS|readback|^\[\]" r-{}.log | cut -c1-420 | head -8'
