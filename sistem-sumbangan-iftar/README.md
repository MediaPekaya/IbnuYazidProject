# Sistem Tajaan & Sumbangan Iftar – Permata Camar

Laman statik (tanpa server/pangkalan data). Dihos di GitHub Pages; data tarikh dikunci = `data/tarikh-kunci.json` dalam repo.

- Penyumbang: nama → pakej/jumlah → tarikh (kalendar Masihi + Hijri JAKIM) → bayar → butang WhatsApp hantar tempahan & resit ke admin.
- Admin (`.../#admin`): tampal token GitHub → kunci/lepas tarikh. Setiap kunci = satu commit ke repo.
- Hijri: `hijri-jakim.js` (data JAKIM e-Solat hingga Dis 2027) + semakan langsung dari JAKIM setiap kali dibuka.

## Token admin
GitHub > Settings > Developer settings > Fine-grained tokens: repo `IbnuYazidProject` sahaja, Contents = Read and write. Jangan kongsi.
Jangan tulis no. telefon dalam catatan kunci (repo/halaman boleh dibaca umum).

## Semak sebelum live
- Ganti `aset/qr-permata-camar.png` dengan QR asal. Sahkan `AKAUN_NAMA` dalam index.html.
- Jika dipindah ke `main`, tukar `GITHUB_BRANCH` dalam `config.js`. Laman diterbitkan oleh .github/workflows/iftar-camar-web.yml ke https://mediapekaya.github.io/IbnuYazidProject/iftar-camar/
