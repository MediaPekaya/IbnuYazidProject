/* Tetapan sampul duit raya MP103 (Reka 1 = depan/belakang di bawah; Reka 2 = reka2) — ubah teks/warna di sini sahaja.
   Ukuran die-line TIDAK diubah (diambil tepat dari PDF-MP103). */
window.SAMPUL_CONFIG = {
  depan: {
    atas: 'Selamat Hari Raya',
    utama: 'Aidilfitri',
    tahun: '1 Syawal 1448H',
    bawah: 'Maaf Zahir & Batin'
  },
  belakang: {
    nama: 'Kompleks Anak Yatim Permata Camar',
    web: 'permatacamar.org',
    ucapan: 'Ikhlas daripada keluarga besar'
  },
  // ---- REKA 2 (spesifikasi user: marun + emas, khat CalliPro, akaun bank di belakang) ----
  reka2: {
    depan: {
      nama: 'Kompleks Anak Yatim Permata Camar',   // bawah khat Jawi
      tajuk: 'Salam Aidilfitri',
      sub: 'Maaf Zahir & Batin'
    },
    belakang: {
      akaun: [
        { bank: 'MAYBANK', no: '5560 9324 1185' },
        { bank: 'CIMB BANK', no: '8603 2193 87' }
      ],
      badan: 'BADAN KEBAJIKAN ANAK ANAK YATIM DAN MISKIN NADWAH PERMATA CAMAR',
      web: 'https://permatacamar.org'      // paling bawah
    }
  },
  warna: {
    marun: '#6E0F17',
    marunGelap: '#3F070C',
    emas: '#C9A24A',
    emasCerah: '#EED9A0',
    krim: '#F7EFDF'
  },
  logo: '../carousel-permata-camar/aset/logo-camar.png',
  khat: '../carousel-permata-camar/aset/khat-camar-maroon.svg',
  fonts: '../carousel-permata-camar/aset/fonts/'
};
