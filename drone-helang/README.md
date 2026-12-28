# HELANG X

Drone 3D sebenar milik Genius Digital: boleh dilihat 360 darjah, diterbangkan dari dalam kokpit atau dari luar, merakam video 4K 60 fps dan 1080p 120 fps, dan mengambil gambar 4K. Live: https://drone-helang-x.web.app (Firebase `drone-helang-x`, pelan percuma, tanpa kad).

| Bahagian | Fail |
|---|---|
| Model (ukiran SDF, dipasang dan dipanggang AO dalam Blender) | `alat/sdf.py`, `bentuk.py`, `dok.py`, `bina.py`, `blender.py`, `eksport.sh` → `aset/*.glb` |
| Armada lima drone lain | `alat/armada/*.py` (satu fail setiap drone, bahagian kongsi `kit.py`), `alat/armada_bina.py`, ukuran sebenar `alat/ukur.py`; sifat terbang, kamera dan spesifikasi `src/model.js` |
| Dunia (pulau, pokok 64 arah, langit HDRI) | `alat/pulau.py`, `impostor.py`, `langit.py`, `bumi.py` → `aset/dunia`, `aset/langit`; `src/dunia.js` |
| Fizik, kawalan | `src/terbang.js` (langkah tetap 1/120 s), `src/kawalan.js` |
| Rakaman | `src/rakam.js`, `src/main.js` (`janaVideo`): keadaan drone direkod 120 kali sesaat, kemudian setiap bingkai dilukis semula pada resolusi penuh. Jadi video sentiasa tepat 60 / 120 fps walaupun peranti perlahan |
| Galeri | `src/simpan.js` (IndexedDB + OPFS dalam peranti), `src/galeri.js` |
| API awan | `src/awan.js`, `firestore.rules`: dokumen `drone/{sha256(API key)}`, arahan, telemetri, media |
| SDK bandar | `sdk.js` (`src/sdk.js`, `sdk-inti.js`, `sdk-hud.js`), kawalan jauh `klien.js`, contoh `contoh/` |

## Armada

| Drone | Jenis | Saiz |
|---|---|---|
| HELANG X | pro, empat kipas, kamera tiga lensa | 637 mm antara motor |
| PIPIT | saku, empat kipas | 251 mm |
| LAYANG | FPV, kipas dalam saluran | 163 mm |
| RAJAWALI | sinema, enam kipas | 1,140 mm |
| ENGGANG | kargo, lapan kipas berkembar | 1,230 mm |
| CAMAR | sayap tetap, naik menegak (kipas angkat berhenti bila laju) | sayap 2,426 mm |

Pilih melalui butang nama drone di atas kanan. Drone dimuat bila dipilih sahaja dan yang lama dibuang daripada memori. API: arahan `drone {nama}`; SDK: `pasangDrone({ model: 'pipit', ... })`. 

**Rumah (arahan user: setiap drone ada rumah sendiri):** diukir `alat/rumah.py` (HELANG X: `alat/dok.py`), tinggi, lebar dan sudut pintu dalam `dok` di `src/model.js`. PIPIT sarang atas tiang, LAYANG kapsul kubah kaca, RAJAWALI stesen lapan segi berlaci bateri, ENGGANG depoh kargo, CAMAR hangar (pintu depan dan belakang). Pintu tutup sendiri selepas drone pulang dan terbuka sebelum berlepas. `python3 alat/semak_rumah.py` memastikan badan dan kipas muat dengan pintu tertutup. Drone baharu mesti ada rumah baharu.

Tambah drone: ukir `alat/armada/<nama>.py`, `python3 alat/armada_bina.py <nama>`, `alat/eksport.sh <nama>`, tambah entri dalam `src/model.js` dan gambar `aset/armada/<nama>.webp`.

## Aplikasi

- PC, Mac, iPad, iPhone: PWA (`manifest.webmanifest`, `sw.js`), dipasang dari tab Pasang (`#pasang`, `src/pasang.js`). Boleh dibuka tanpa internet selepas bukaan pertama.
- Android: `android/` (WebView skrin penuh yang memuat laman langsung), dibina dengan `android/bina.sh` ke `apk/HelangX.apk` dan disalin ke GitHub Pages oleh workflow: https://mediapekaya.github.io/IbnuYazidProject/helang-x/HelangX.apk. Firebase pelan percuma tidak menerima fail APK. Jangan tukar `applicationId` atau kunci tandatangan, dan jangan commit kunci; pemilik menyimpannya.
- Semua versi kemas kini sendiri tanpa butang: `terbit.sh` mengecop versi yang sama dalam `version.json` dan `index.html`, dan nama cache `sw.js` ikut isi `aset/`. Aplikasi menyemak setiap 45 saat, bila dibuka semula dan bila internet kembali; tidak mengganggu semasa terbang, merakam atau menonton. APK hanya perlu dibina semula bila kod dalam `android/` berubah.
- Ikon: `blender.py render ikon.png ikon 1024 40`, kemudian `alat/ikon.py`.

## Lancar di telefon, tablet dan PC

- Semua peranti sentuh guna versi ringan (`ringan` dalam `src/main.js`): model `aset/*-ringan.glb`, bayang ringkas `drone-bayang.glb`, shader bumi dan pokok yang lebih murah. Uji di PC dengan `?ringan`.
- Pokok, batu dan bumi ada tahap perincian ikut jarak dan yang di luar pandangan tidak dilukis (`tapis` dalam `src/dunia.js`). Semakan mudah: `HLX.r.info.render.triangles` sekitar 0.1 hingga 0.5 juta segi tiga setiap bingkai di telefon.
- Kanvas kekal setajam skrin; hanya dunia 3D dilukis pada saiz dalaman lebih kecil dan dibesarkan semula dengan penajam (`src/pos.js`). Pelaras `ukur` dalam `src/main.js` memilih saiz itu mengikut kelajuan peranti (60 fps, atau 30 fps mantap jika peranti lemah).
- Rakaman dan gambar tidak terjejas: sentiasa dilukis pada resolusi penuh.
- Bila aset berubah: jana dengan `alat/eksport.sh`, `N` (`sw.js`) dicop sendiri oleh `terbit.sh`.

Bina `npm run bina`, terbitkan `./terbit.sh` (memerlukan `FIREBASE_TOKEN`). `alat/_binaan` tidak disimpan: jana semula dengan `python3 alat/bina.py`, `alat/armada_bina.py` dan `alat/rumah.py`.

Had pelan percuma: gambar dan video sehingga 90 MB dihantar ke awan, 400 MB setiap API key, yang lama dibuang dahulu. Video lebih besar kekal dalam peranti; dari bandar ia dipindah melalui butang Galeri. API key tidak pernah dihantar atau disimpan dalam repo.

Bahan CC0 daripada Poly Haven (langit, tekstur, pokok, batu). Fon Michroma dan Saira (OFL).
