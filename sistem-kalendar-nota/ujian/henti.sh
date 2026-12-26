#!/bin/bash
# hentikan hanya proses yang dihidupkan oleh mula.sh
cd "$(dirname "$0")" || exit 1; for f in .pid-emu .pid-web; do [ -f $f ] && kill "$(cat $f)" 2>/dev/null; rm -f $f; done; echo "berhenti"
