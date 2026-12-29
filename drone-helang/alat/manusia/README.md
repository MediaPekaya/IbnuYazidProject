# Model manusia (lapan orang ikut prompt user)

Hasil: `manusia/<k>.glb` (rangka 20 tulang, gerakan Idle, Walk, Run, Talk, Phone; tekstur warna, normal dan kekasaran) dan orang awam bandar (`aset/bandar/orang.*`). Semuanya percuma dan jalan atas CPU biasa.

| k | Orang | Tinggi |
|---|---|---|
| l1 | Lelaki dewasa, polo | 1.72 |
| l2 | Lelaki muda, hoodie | 1.72 |
| l3 | Pengawal keselamatan | 1.74 |
| l4 | Pak cik, kemeja | 1.68 |
| w1 | Wanita dewasa, blaus | 1.60 |
| w2 | Wanita muda, jaket pendek | 1.61 |
| w3 | Wanita berhijab, tunik | 1.60 |
| w4 | Mak cik, kardigan | 1.56 |

Prompt asal user (disesuaikan) ada dalam `prompt.py` dan `susun.py`.

## Aliran kerja
Salin folder ini ke satu folder kerja, kemudian `export KERJA=<folder kerja> REPO=<repo> MH=<aset MakeHuman>`. Berat model diletak dalam `wt/` (FLUX.2 klein 4B, TripoSG, MediaPipe pose dan face; dari Hugging Face dan Google storage) dan kod TripoSG dalam `kod/tsg/`. Berat ini besar (lebih 15 GB), jangan commit.

1. `pelukis.py` (biar berjalan) melukis apa-apa dalam `giliran/`; `beri.py 20 d:<k>` memohon gambar depan `d_<k>.png`. Semak: seorang sahaja, pose A, badan penuh, lima jari.
2. `pra.sh <k>`: buang latar, cari sendi, potong kepala.
3. `badan.sh <k>`: bentuk badan dan kepala, dicantum (`cantum.py`), diluruskan pada gambar, kemudian helaian liat berwarna `t_<k>.png`. **Semak helaian ini sebelum dilukis.** Ia terus memohon lukisan sisi dan belakang `v_<k>.png`.
4. `uji1.sh <k> <tinggi>`: bakar tekstur, pasang rangka, tangkap gambar `g_<k>.jpg`. `rangka.py` mesti dijalankan semula setiap kali selepas `bakar.py`.
   - Kepala yang keluar berongga (cangkerang nipis, biasa pada muka berkedut): `jaring_penuh.py hb_<k> 320`, kemudian `isi.py hb_<k> 4 [y,z,jejari sanggul]` memejalkannya dan boleh menambah sanggul, kemudian ulang dari `cantum.py`.
   - `padu.sh <k>` menyusun gambar badan, muka dan gerakan; `ujialir.py 1 <k>` menyemak lukisan sejajar dengan bentuk; `pinggang.json` = baris pinggang dalam gambar depan.
   - **Muka baharu tanpa mengubah badan (muka Melayu, kulit licin):** lukis muka depan `hm_<k>.png` dan sisi `hs_<k>.png` di atas helaian `liatsisi.py`, kemudian `siapmuka.py`, `licin.py`, `kulitv.py`, `kerja1.sh <k>`, `padamsisi.py` dan `betulsisi.py` (kening dan telinga sisi), `halusmuka.py`/`halus.py` (lekuk pipi, kain tudung), akhir sekali `uji2.sh <k> <tinggi>`. Semak dekat dengan `foto3.cjs <k> dekat` dan `gabmuka.py <k…>`.
5. `kecil.py <folder manusia> <k…>`: gambar kecil muka (daripada `f_<k>_dekat.png`). Salin `keluar/<k>.glb` ke `manusia/`.
6. Bandar: `HANYA=… ATLAS=… python3 alat/bandar/orang.py <krew>` untuk sepuluh jenis lama yang dikekalkan, `gabung.py <krew> <keluar>`, kemudian `node alat/bandar/padat.mjs <keluar>/orang.json <keluar> <keluar>/orang.bin 7000,1300,240`.

`pejal.json`: baju labuh yang mesti padat keliling, `[baris kelim, baris atas, labuh tudung di belakang]` dalam piksel gambar depan. Tanpanya kelim nipis jadi berlubang.

Jangan jalankan dua proses berat serentak pada mesin 16 GB.
