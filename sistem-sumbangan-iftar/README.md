# Sistem Tajaan & Sumbangan Iftar – Permata Camar

Laman web satu halaman (tanpa build). Penyumbang: isi nama → pilih pakej/jumlah → pilih tarikh pada kalendar
(Masihi + Hijri JAKIM, waktu Malaysia/Pahang) → bayar (Maybank/CIMB/QR) → hantar resit ke WhatsApp.
Admin (`#admin`): sahkan tajaan, kunci/lepas tarikh, lihat jumlah, salin CSV.

## Hijri
`hijri-jakim.js` = data JAKIM (API e-Solat, zon PHG02) hingga 31 Dis 2027. Pelayar juga muat data langsung
dari JAKIM dan menggantikannya jika berjaya. 1 Ramadan 1448H = 8 Feb 2027 (unjuran JAKIM; sahkan selepas rukyah).

## Mod demo vs sebenar
- Kosong `config.js` = demo (data dalam pelayar, PIN admin 1234).
- Sebenar: cipta projek Supabase, jalankan `supabase.sql`, matikan sign-up e-mel, cipta akaun admin,
  isi `SUPABASE_URL` + `SUPABASE_ANON_KEY` (anon/publishable sahaja) dalam `config.js`, kemudian hos folder ini
  (GitHub Pages / Cloudflare Pages).

## Semak sebelum live
- Ganti `aset/qr-permata-camar.png` dengan fail QR asal (yang ini dipotong daripada poster).
- Sahkan nama pemegang akaun (`AKAUN_NAMA` dalam index.html).
