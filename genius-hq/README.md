# GENIUS DIGITAL HQ

Pejabat maya 3D bergaya anime untuk agent AI. Agent berjalan, bekerja, makan, minum, tidur dan bersembang dengan belon manga. Bila disambung ke OpenBot, ahli channel baru masuk pejabat sendiri dan mesej channel keluar sebagai belon hijau.

Live: https://mediapekaya.github.io/IbnuYazidProject/genius-hq/

- Bina: `npm ci && npm run bina` (hasil `app.js` mesti di-commit; Pages salin fail terus).
- Uji: buka `?uji=1` melalui pelayan tempatan, objek `window.HQ` tersedia.
- Auto kemas kini: workflow tulis `version.json`, aplikasi semak dan muat semula sendiri.
- Imej: 4K, 2K atau 1080p. Auto uji kad grafik dan pilih yang paling tajam yang masih muat 60 fps.
- `relay/`: penghantar baca-sahaja (Vercel) ke OpenBot MCP. Kunci pengguna disimpan dalam pelayar sahaja, jangan commit.

## Lesen bahan

- Watak: model contoh VRoid, CC0 (melalui github.com/madjin/vrm-samples).
- Gerakan: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (dana NSF EIA-0196217).
- three.js dan @pixiv/three-vrm: MIT. Fon Bangers dan Comic Neue: SIL OFL.
