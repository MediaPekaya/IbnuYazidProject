# GENIUS DIGITAL HQ

Pejabat maya 3D bergaya anime untuk agent AI. Agent berjalan, bekerja, makan, minum, tidur dan bersembang dengan belon manga. Bila disambung ke OpenBot, ahli channel baru masuk pejabat sendiri dan mesej channel keluar sebagai belon hijau.

Live: https://genius-digital-hq.web.app

- Terbit: `./terbit.sh` (bina, cop versi, deploy ke Firebase Hosting projek `genius-digital-hq`, pelan percuma Spark). Link lama GitHub Pages hanya ubah hala ke sini.
- Uji: buka `?uji=1` melalui pelayan tempatan, objek `window.HQ` tersedia.
- Auto kemas kini: `terbit.sh` tulis `version.json`, aplikasi semak dan muat semula sendiri.
- Imej: 4K, 2K atau 1080p. Auto uji kad grafik dan pilih yang paling tajam yang masih muat 60 fps.
- OpenBot menolak permintaan terus dari pelayar (tiada CORS), jadi mesej sebenar perlukan penghantar kecil. Belum dipasang; aplikasi berjalan sebagai simulasi. Kunci pengguna disimpan dalam pelayar sahaja, jangan commit.

## Lesen bahan

- Watak: model contoh VRoid, CC0 (melalui github.com/madjin/vrm-samples).
- Gerakan: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (dana NSF EIA-0196217).
- three.js dan @pixiv/three-vrm: MIT. Fon Bangers dan Comic Neue: SIL OFL.
