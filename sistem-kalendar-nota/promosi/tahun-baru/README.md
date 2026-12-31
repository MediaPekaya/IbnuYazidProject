# Banner Selamat Tahun Baru 2027

Banner 16:9 (2560 × 1440) ucapan kepada pengguna Calendar Note, dalam tiga tema: `zamrud` (hijau, gerbang emas), `langit` (biru, bandar dan awan), `mawar` (merah jambu, kipas kertas). Gambar siap ditulis ke `gambar/`, yang sengaja tidak dicommit (pengguna tidak boleh memuat turunnya). Tema `langit` dihantar kepada pengguna pada 1 Januari 2027.

```
python fon.py <folder-fon>                                   # fonttools, brotli
python set3d.py <tema> 2560 <set.png> <folder-fon> 32        # bpy
node banner.mjs <tema> <set.png> gambar/tahun-baru-2027-<tema>.jpg
```

Tahun depan: tukar `TAHUN` dalam `set3d.py`. Ayat ucapan ada dalam `banner.mjs`. Tema baharu ditambah dalam `TM`.
