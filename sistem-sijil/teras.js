// Teras sistem sijil: baca nama daripada senarai, tulis nama di atas PDF asal, zip.
// PDF asal tidak dilukis semula. Halaman asal disalin utuh, nama ditambah sebagai lapisan atas.
(function (g) {
  'use strict';

  // ---------- Kedudukan nama pada sijil (pt, asal bawah kiri; halaman 960 x 639.75) ----------
  const RUANG = {
    tengah: 479.9,          // tengah garisan nama
    garis: 357.75,          // tepi atas garisan nama
    lebar: 536,             // garisan 554 pt, tinggal sedikit tepi
    saiz: 30,               // sama dengan "SUKYA KE-13 2026"
    saizMin: 21,            // lebih kecil daripada ini, pecah dua baris
    saizDua: 24,
    warna: [0.019607844, 0.023529412, 0.09411765], // warna teks asal
  };

  // ---------- Baca nama ----------
  const BERI = /(^|\s)(BIN|BINTI|BT|BTE|BINTE|A\/L|A\/P|AL|AP|ANAK)(\s|$)/i;
  const BUKAN = /\b(SENARAI|SEKOLAH|RUMAH|ASRAMA|PROGRAM|SUKAN|KATEGORI|TARIKH|TEMPAT|JUMLAH|PENGURUS|JURULATIH|PASUKAN|KONTINJEN|PERTUBUHAN|KEBAJIKAN|PESERTA|NAMA|MUKA SURAT|DISEDIAKAN|DISAHKAN|TANDATANGAN|CATATAN|ALAMAT|NEGERI|KOMPLEKS|MALAYSIA|KEBANGSAAN|JAWATAN|UMUR|TINGKATAN|KELAS)\b/i;
  const KEPALA = /^(NAMA|NAME)\b/i;
  const KEPALA_LAIN = /^(NAMA|NAME)\s+(SEKOLAH|RUMAH|ASRAMA|PROGRAM|PASUKAN|BAPA|IBU|PENJAGA|WARIS|PERTUBUHAN|KONTINJEN|INSTITUSI|ACARA)/i;
  const NOMBOR = /^\(?\d{1,4}\s*[.):]?$/;

  function bersih(s) {
    return String(s).normalize('NFC')
      .replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'")
      .replace(/[\u2010-\u2015]/g, '-')
      .replace(/\b\d{6}\s*-?\s*\d{2}\s*-?\s*\d{4}\b/g, ' ')   // no. kad pengenalan
      .replace(/^\s*\(?\d{1,4}\s*[.):]?\s*(?=\D)/, '')        // nombor bilangan
      .replace(/\s+\d[\d\s\-\/]*$/, '')
      .replace(/[|_\u2022*]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s.,:;\-]+|[\s,:;\-]+$/g, '')
      .trim();
  }
  const macamNama = (s) => {
    const t = bersih(s);
    return t.length >= 3 && !/\d/.test(t) && /^[\p{L}\s.'@,\/()\-]+$/u.test(t) && !BUKAN.test(t) && !KEPALA.test(t);
  };

  // items: [{s, x, y, w, h}], y bertambah ke bawah
  function keBaris(items) {
    const it = items.filter((i) => i.s && i.s.trim()).sort((a, b) => a.y - b.y || a.x - b.x);
    const baris = [];
    for (const i of it) {
      const b = baris.find((r) => Math.abs(r.y - i.y) <= Math.max(2, Math.min(r.h, i.h) * 0.45));
      if (b) b.i.push(i); else baris.push({ y: i.y, h: i.h, i: [i] });
    }
    baris.sort((a, b) => a.y - b.y);
    for (const b of baris) {
      b.i.sort((a, c) => a.x - c.x);
      b.sel = [];
      for (const i of b.i) {
        const k = b.sel[b.sel.length - 1];
        const jarak = k ? i.x - k.r : 0;
        // nombor bilangan sentiasa sel sendiri walaupun dekat dengan nama
        if (k && jarak < i.h * 0.9 && !(NOMBOR.test(k.s.trim()) && jarak > i.h * 0.15)) {
          k.s += (jarak > i.h * 0.12 && !/\s$/.test(k.s) ? ' ' : '') + i.s; k.r = Math.max(k.r, i.x + i.w);
        } else b.sel.push({ s: i.s, x: i.x, r: i.x + i.w });
      }
      b.sel.forEach((c) => { c.s = c.s.replace(/\s+/g, ' ').trim(); });
    }
    return baris;
  }

  function lajurNama(b) {
    const hasil = [];
    b.sel.forEach((c, n) => {
      if (!KEPALA.test(c.s) || KEPALA_LAIN.test(c.s) || c.s.length > 40 || /:/.test(c.s)) return;
      let bil = null;
      for (let k = n - 1; k >= 0 && k >= n - 2; k--) if (/^(BIL|NO|#|NUM)\b\.?/i.test(b.sel[k].s)) { bil = b.sel[k]; break; }
      hasil.push({
        kiri: n ? b.sel[n - 1].r : -1e9,
        kanan: n < b.sel.length - 1 ? b.sel[n + 1].x : 1e9,
        bilX: bil ? [n >= 2 && b.sel[n - 2] !== bil ? b.sel[n - 2].r : bil.x - 40, bil.r + 25] : null,
      });
    });
    return hasil;
  }

  function dariLajur(baris, l) {
    const serpih = [], nom = [];
    for (const b of baris) {
      for (const c of b.sel) {
        const t = (c.x + c.r) / 2;
        if (NOMBOR.test(c.s) && (!l.bilX || (t >= l.bilX[0] && t <= l.bilX[1]))) { nom.push({ y: b.y, h: b.h, nama: [] }); continue; }
        // nombor dan nama dalam sel yang sama: "1. ALI BIN ABU"
        const gabung = /^\(?\d{1,4}\s*[.):]?\s+\p{L}/u.test(c.s) && (!l.bilX || c.x <= l.bilX[1]);
        if (gabung) { nom.push({ y: b.y, h: b.h, nama: [] }); serpih.push({ y: b.y, h: b.h, s: c.s }); continue; }
        if (t > l.kiri && t < l.kanan && c.x < l.kanan) serpih.push({ y: b.y, h: b.h, s: c.s });
      }
    }
    if (nom.length < 2) {                      // tiada bilangan: satu baris satu nama
      const out = [];
      for (const s of serpih) {
        if (!macamNama(s.s)) continue;
        const a = out[out.length - 1];
        const sambung = a && s.y - a.y < s.h * 1.8 && (/^(BIN|BINTI|A\/L|A\/P)\b/i.test(s.s) || /\b(BIN|BINTI|A\/L|A\/P)$/i.test(a.s));
        if (sambung) { a.s += ' ' + s.s; a.y = s.y; } else out.push({ ...s });
      }
      return out.map((o) => o.s);
    }
    const sama = (n, s) => Math.abs(n.y - s.y) <= Math.max(2, n.h * 0.45);
    for (const s of serpih) { const n = nom.find((k) => sama(k, s)); if (n) { n.sendiri = true; n.nama.push(s); s.guna = true; } }
    for (const s of serpih) {                  // nama yang turun ke baris kedua
      if (s.guna || BUKAN.test(s.s)) continue;
      let atas = null, bawah = null;
      for (const n of nom) { if (n.y < s.y) atas = n; else if (!bawah) bawah = n; }
      const d = (n) => (n ? Math.abs(n.y - s.y) : 1e9);
      const had = s.h * 2.6;
      let p;
      if (atas && bawah && atas.sendiri !== bawah.sendiri) p = atas.sendiri ? bawah : atas;
      else if (atas && atas.sendiri) p = atas;
      else p = d(atas) <= d(bawah) ? atas : bawah;
      if (p && d(p) > had) p = p === atas ? bawah : atas;
      if (p && d(p) <= had) p.nama.push(s);
    }
    return nom.map((n) => n.nama.sort((a, b) => a.y - b.y).map((s) => s.s).join(' '));
  }

  function tanpaKepala(baris) {
    const cari = (sel) => sel.find((c) => macamNama(c.s) && BERI.test(c.s)) || sel.find((c) => macamNama(c.s));
    const bernombor = baris.filter((b) => b.sel.length && /^\(?\d{1,4}\s*([.):]|$|\s+\p{L})/u.test(b.sel[0].s) && cari(b.sel));
    const guna = bernombor.length >= 2 ? bernombor : baris;
    return guna.map((b) => cari(b.sel)).filter(Boolean).map((c) => c.s)
      .filter((s) => bernombor.length >= 2 || BERI.test(s) || bersih(s).split(' ').length >= 2);
  }

  // muka: tatasusunan halaman, setiap satu tatasusunan items
  function cariNama(muka) {
    let out = [], lajur = null, jumpa = false;
    const semua = muka.map(keBaris);
    for (const baris of semua) {
      let mula = 0;
      const proses = (hingga) => { if (lajur) for (const l of lajur) out.push(...dariLajur(baris.slice(mula, hingga), l)); };
      baris.forEach((b, n) => {
        const l = lajurNama(b);
        if (l.length) { proses(n); lajur = l; mula = n + 1; jumpa = true; }
      });
      proses(baris.length);
    }
    out = out.map(bersih).filter(macamNama);
    if (!jumpa || !out.length) out = semua.flatMap(tanpaKepala).map(bersih).filter(macamNama);
    return out;
  }

  // ---------- Tulis nama ----------
  function susun(font, nama) {
    const lebar = (t, s) => font.widthOfTextAtSize(t, s);
    const muat = Math.min(RUANG.saiz, RUANG.saiz * RUANG.lebar / lebar(nama, RUANG.saiz));
    const kata = nama.split(' ');
    if (muat >= RUANG.saizMin || kata.length < 2) return { baris: [nama], saiz: muat };
    let baik = null;
    for (let i = 1; i < kata.length; i++) {
      const a = kata.slice(0, i).join(' '), b = kata.slice(i).join(' ');
      let skor = Math.max(lebar(a, 1), lebar(b, 1));
      if (/^(BIN|BINTI|A\/L|A\/P)$/i.test(kata[i])) skor *= 0.8;       // elok pecah sebelum BIN/BINTI
      if (/^(BIN|BINTI|A\/L|A\/P)$/i.test(kata[i - 1])) skor *= 1.5;
      if (!baik || skor < baik.skor) baik = { skor, baris: [a, b] };
    }
    const besar = Math.max(...baik.baris.map((t) => lebar(t, 1)));
    return { baris: baik.baris, saiz: Math.min(RUANG.saizDua, RUANG.lebar / besar) };
  }

  async function bina(PDFLib, fontkit, templat, fon, senarai, tajuk) {
    const asal = templat.context ? templat : await PDFLib.PDFDocument.load(templat, { updateMetadata: false });
    const out = await PDFLib.PDFDocument.create();
    out.registerFontkit(fontkit);
    if (tajuk) out.setTitle(tajuk);
    const f = await out.embedFont(fon, { subset: false });
    // satu panggilan: gambar dan fon asal dikongsi semua halaman, jadi fail gabungan kekal kecil
    const hal = await out.copyPages(asal, senarai.map(() => 0));
    senarai.forEach((nama, n) => {
      const p = out.addPage(hal[n]);
      const { baris, saiz } = susun(f, nama);
      const jarak = saiz * 1.12;
      const bawah = RUANG.garis + (baris.length > 1 ? 9 : 13);
      baris.forEach((t, i) => p.drawText(t, {
        x: RUANG.tengah - f.widthOfTextAtSize(t, saiz) / 2,
        y: bawah + (baris.length - 1 - i) * jarak,
        size: saiz, font: f, color: PDFLib.rgb(...RUANG.warna),
      }));
    });
    return out.save();
  }

  // aksara yang tiada dalam fon (cth. Jawi atau Cina)
  function aksaraTiada(fontkit, fon, nama) {
    const f = fontkit.create(fon);
    return [...new Set([...nama])].filter((c) => c !== ' ' && !f.hasGlyphForCodePoint(c.codePointAt(0)));
  }

  // ---------- ZIP tanpa mampatan (PDF memang sudah dimampat) ----------
  const JADUAL = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (let i = 0; i < b.length; i++) c = JADUAL[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  class Zip {
    constructor() { this.bahagian = []; this.pusat = []; this.pos = 0; }
    tambah(nama, data) {
      const n = new TextEncoder().encode(nama), c = crc(data);
      const kongsi = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, n.length, true); };
      const h = new Uint8Array(30 + n.length), v = new DataView(h.buffer);
      v.setUint32(0, 0x04034b50, true); kongsi(v, 4); h.set(n, 30);
      const p = new Uint8Array(46 + n.length), w = new DataView(p.buffer);
      w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); kongsi(w, 6); w.setUint32(42, this.pos, true); p.set(n, 46);
      this.bahagian.push(h, new Blob([data])); this.pusat.push(p); this.pos += h.length + data.length;
    }
    siap() {
      const saiz = this.pusat.reduce((a, p) => a + p.length, 0);
      const e = new Uint8Array(22), v = new DataView(e.buffer);
      v.setUint32(0, 0x06054b50, true); v.setUint16(8, this.pusat.length, true); v.setUint16(10, this.pusat.length, true);
      v.setUint32(12, saiz, true); v.setUint32(16, this.pos, true);
      return new Blob([...this.bahagian, ...this.pusat, e], { type: 'application/zip' });
    }
  }
  const namaFail = (n) => n.replace(/[\/\\]/g, '-').replace(/[:*?"<>|]/g, '').slice(0, 110).trim();

  g.Sijil = { RUANG, bersih, cariNama, susun, bina, aksaraTiada, Zip, namaFail };
})(typeof window !== 'undefined' ? window : globalThis);
