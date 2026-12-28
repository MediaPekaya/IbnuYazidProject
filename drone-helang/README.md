# HELANG X

Drone 3D sebenar milik Genius Digital: boleh dilihat 360 darjah, diterbangkan dari dalam kokpit atau dari luar, merakam video 4K 60 fps dan 1080p 120 fps, dan mengambil gambar 4K. Live: https://drone-helang-x.web.app (Firebase `drone-helang-x`, pelan percuma, tanpa kad).

| Bahagian | Fail |
|---|---|
| Model (ukiran SDF, dipasang dan dipanggang AO dalam Blender) | `alat/sdf.py`, `bentuk.py`, `dok.py`, `bina.py`, `blender.py`, `eksport.sh` → `aset/*.glb` |
| Dunia (pulau, pokok 64 arah, langit HDRI) | `alat/pulau.py`, `impostor.py`, `langit.py`, `bumi.py` → `aset/dunia`, `aset/langit`; `src/dunia.js` |
| Fizik, kawalan | `src/terbang.js` (langkah tetap 1/120 s), `src/kawalan.js` |
| Rakaman | `src/rakam.js`, `src/main.js` (`janaVideo`): keadaan drone direkod 120 kali sesaat, kemudian setiap bingkai dilukis semula pada resolusi penuh. Jadi video sentiasa tepat 60 / 120 fps walaupun peranti perlahan |
| Galeri | `src/simpan.js` (IndexedDB + OPFS dalam peranti), `src/galeri.js` |
| API awan | `src/awan.js`, `firestore.rules`: dokumen `drone/{sha256(API key)}`, arahan, telemetri, media |
| SDK bandar | `sdk.js` (`src/sdk.js`, `sdk-inti.js`, `sdk-hud.js`), kawalan jauh `klien.js`, contoh `contoh/` |

## Lancar di telefon, tablet dan PC

- Semua peranti sentuh guna versi ringan (`ringan` dalam `src/main.js`): model `aset/*-ringan.glb`, bayang ringkas `drone-bayang.glb`, shader bumi dan pokok yang lebih murah. Uji di PC dengan `?ringan`.
- Pokok, batu dan bumi ada tahap perincian ikut jarak dan yang di luar pandangan tidak dilukis (`tapis` dalam `src/dunia.js`). Semakan mudah: `HLX.r.info.render.triangles` sekitar 0.1 hingga 0.5 juta segi tiga setiap bingkai di telefon.
- Kanvas kekal setajam skrin; hanya dunia 3D dilukis pada saiz dalaman lebih kecil dan dibesarkan semula dengan penajam (`src/pos.js`). Pelaras `ukur` dalam `src/main.js` memilih saiz itu mengikut kelajuan peranti (60 fps, atau 30 fps mantap jika peranti lemah).
- Rakaman dan gambar tidak terjejas: sentiasa dilukis pada resolusi penuh.
- Bila aset berubah: jana dengan `alat/eksport.sh`, naikkan `VA` (`src/drone.js`) dan `N` (`sw.js`).

Bina `npm run bina`, terbitkan `./terbit.sh` (memerlukan `FIREBASE_TOKEN`). `alat/_binaan` tidak disimpan: jana semula dengan `python3 alat/bina.py`.

Had pelan percuma: gambar dan video sehingga 90 MB dihantar ke awan, 400 MB setiap API key, yang lama dibuang dahulu. Video lebih besar kekal dalam peranti; dari bandar ia dipindah melalui butang Galeri. API key tidak pernah dihantar atau disimpan dalam repo.

Bahan CC0 daripada Poly Haven (langit, tekstur, pokok, batu). Fon Michroma dan Saira (OFL).
