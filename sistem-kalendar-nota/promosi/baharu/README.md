# Carousel versi baharu (11 gambar, 2160 × 2160)

Setiap gambar ialah satu set 3D (Blender) dengan warna sendiri. Satu garisan dakwat bersambung dari gambar 1 hingga QR di gambar 11, jadi susunannya jangan diubah.
Gambar siap: `gambar/calendar-note-01.jpg` hingga `-11.jpg`. QR dan link: `https://geniusdigital.space/products/calendar-note`.

Jana semula (Python perlu `bpy`, `pillow`, `segno`, `fonttools`, `brotli`):

```bash
cd sistem-kalendar-nota/promosi/baharu && mkdir -p kerja/ss kerja/r
python fon.py                                              # dela.ttf, poppins.ttf; fon.ttf logo: ../../alat/render3d/fon_logo.py
python tulisan.py <folder svg_fonts npm hersheytext> kerja # nota tulisan tangan contoh
../../ujian/mula.sh; for k in tablet pen telefon dering helai laptop kad; do node skrin.mjs $k kerja; done; ../../ujian/henti.sh
python -c "import segno; segno.make('https://geniusdigital.space/products/calendar-note', error='q', micro=False).save('kerja/ss/qr.png', scale=40, border=1, dark='#0d1f6b', light=None)"
for n in $(seq 1 11); do python set3d.py $n 2160 kerja/r/$n.png kerja/ss 26; done   # 540 dan 9 untuk percubaan pantas
node teks.mjs kerja/r gambar
```
