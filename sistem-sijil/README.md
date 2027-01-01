# Sistem sijil SUKYA

Baca senarai nama daripada PDF, kemudian jana satu sijil untuk setiap nama. PDF sijil asal dipakai terus sebagai lapisan bawah dan tidak dilukis semula, jadi reka bentuk, warna dan tanda tangan kekal sama. Hanya nama yang ditambah di atas garisan.

**Repo ini public.** Jangan commit PDF sijil asal, `SijilSUKYA.html` (ada tanda tangan di dalamnya), senarai nama atau sijil yang siap. `.gitignore` di sini sudah menapis semuanya.

## Bina aplikasi

Minta PDF sijil asal daripada user, kemudian:

```bash
cd sistem-sijil && npm install && node bina.mjs <sijil-asal.pdf> <keluar>/SijilSUKYA.html
```

Hasilnya satu fail HTML yang jalan tanpa internet. Senarai berbentuk gambar sahaja perlu internet, sebab pembaca tulisan (Tesseract) dimuat dari CDN. Nama tidak dihantar ke mana-mana.

## Versi web

Live: https://mediapekaya.github.io/IbnuYazidProject/sijil-sukya/

Laman ini awam, jadi sijil asal tiada di dalamnya. User memasukkan PDF sijil asal sekali pada setiap peranti dan ia disimpan dalam IndexedDB. CSP laman menghalang data dihantar ke tempat lain (pengecualian: jsDelivr, untuk memuat pembaca tulisan).

Selepas ubah `sumber.html` atau `teras.js`, jalankan `node bina.mjs --web`, commit `web/` dan merge ke `main`. Workflow `iftar-camar-web.yml` menyalinnya ke GitHub Pages.

## Jana dari terminal

```bash
node jana.mjs <SijilSUKYA.html> <folder keluar> <senarai.pdf> --semak
```

`--semak` memaparkan nama yang dibaca sahaja. Buang `--semak` untuk dapat satu PDF gabungan dan satu ZIP. Kalau ada nama yang salah baca, simpan senarai yang betul dalam `.txt` (satu baris satu nama) dan guna fail itu.

## Fail

- `teras.js`: pembaca nama, kedudukan nama (`RUANG`), penjana PDF dan ZIP
- `sumber.html`: antara muka
- `fon/Caladea-Bold.ttf`: fon yang sama dengan tajuk acara pada sijil (lesen Apache 2.0)

Nama bermula pada 30 pt dan mengecil sampai 21 pt. Nama yang lebih panjang dipecah dua baris, seboleh-bolehnya sebelum BIN atau BINTI.

Selepas mengubah kod, banding sijil siap dengan PDF asal pada 200 dpi: piksel yang berbeza mesti berada dalam kotak nama sahaja.
