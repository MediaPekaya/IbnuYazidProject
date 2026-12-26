#!/bin/bash
# hidupkan emulator Firebase (data palsu, bukan data pengguna) dan pelayan ujian 5056. Berhenti: ./henti.sh
cd "$(dirname "$0")" || exit 1; [ -d node_modules/firebase-tools ] || npm install --no-audit --no-fund --silent || exit 1
cp ../firestore.rules firestore.rules   # salinan sementara, emulator tidak menerima fail di luar foldernya
nohup node_modules/.bin/firebase emulators:start --config emulator.json --only auth,firestore --project kalendar-nota-bayu > emu.log 2>&1 & echo $! > .pid-emu
nohup python3 -I pelayan.py > pelayan.log 2>&1 & echo $! > .pid-web
for i in $(seq 1 45); do grep -q "All emulators ready" emu.log && curl -s -o /dev/null http://127.0.0.1:5056/ && { echo "sedia"; exit 0; }; grep -q "^Error" emu.log && break; sleep 1; done; echo "GAGAL"; tail -5 emu.log; exit 1
