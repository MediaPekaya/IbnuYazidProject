/* ============================================================
   Baca PDF / gambar tentatif + Gemini AI (pilihan)
   - PDF  → teks (pdf.js); PDF imbasan → OCR setiap halaman
   - Gambar (JPG, PNG, HEIC, …) → OCR Tesseract (Bahasa Melayu + Inggeris)
   - Gemini (jika key dimasukkan): baca fail terus & tulis berita / copywriting
   Semua perpustakaan dimuat dari jsDelivr HANYA bila diperlukan (aplikasi kekal ringan).
   Key Gemini disimpan dalam pelayar sahaja — JANGAN commit.
   ============================================================ */
(function (root) {
  'use strict';
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
  const PDFW = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
  const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const KEY = 'camar.aikey', MODEL_KEY = 'camar.aimodel';
  const MODELS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];

  const scripts = {};
  const loadScript = (src) => scripts[src] || (scripts[src] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.async = true; s.crossOrigin = 'anonymous';
    s.onload = res; s.onerror = () => { delete scripts[src]; rej(new Error('Gagal memuat pembaca (semak internet).')); };
    document.head.appendChild(s);
  }));
  let pdfjs = null;
  async function getPdf() {
    if (!pdfjs) { pdfjs = await import(PDFJS); pdfjs.GlobalWorkerOptions.workerSrc = PDFW; }
    return pdfjs;
  }
  let worker = null;
  async function getOcr(onP) {
    await loadScript(TESS);
    if (!worker) {
      onP && onP('Menyediakan pembaca gambar (sekali sahaja, ~4 MB)…');
      worker = await root.Tesseract.createWorker(['msa', 'eng'], 1, {
        logger: (m) => { if (onP && m.status === 'recognizing text') onP(`Membaca teks gambar… ${Math.round(m.progress * 100)}%`); }
      });
    }
    return worker;
  }

  const isPdf = (f) => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name || '');
  const canvasBlob = (c, q = 0.9) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('Gagal menyediakan gambar')), 'image/jpeg', q));

  // Gambar → <canvas> (saiz sesuai OCR/AI). HEIC/RAW/TIFF ditukar dahulu oleh decode.js.
  async function imageCanvas(file, max = 2400) {
    if (root.CamarDecode) file = await root.CamarDecode.normalize(file);
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Gambar tidak dapat dibuka.')); i.src = url; });
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return c;
    } finally { URL.revokeObjectURL(url); }
  }

  // PDF → { text, canvases (untuk halaman tanpa teks) }
  async function readPdf(file, onP, maxPages = 12) {
    const lib = await getPdf();
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const n = Math.min(doc.numPages, maxPages), out = [];
    for (let p = 1; p <= n; p++) {
      onP && onP(`Membaca PDF halaman ${p}/${n}…`);
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      // susun semula baris ikut kedudukan Y
      const rows = new Map();
      for (const it of tc.items) { if (!it.str) continue; const y = Math.round(it.transform[5] / 3); (rows.get(y) || rows.set(y, []).get(y)).push([it.transform[4], it.str]); }
      let text = [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, r]) => r.sort((a, b) => a[0] - b[0]).map(x => x[1]).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
      if (text.replace(/\s/g, '').length < 25) {       // halaman imbasan → OCR
        const vp = page.getViewport({ scale: 2 });
        const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        const w = await getOcr(onP); text = (await w.recognize(c)).data.text;
      }
      out.push(text);
    }
    return out.join('\n');
  }

  // Baca SATU fail (PDF / gambar) → teks
  async function readText(file, onP) {
    if (isPdf(file)) return readPdf(file, onP);
    const c = await imageCanvas(file, 2400);
    const w = await getOcr(onP);
    onP && onP('Membaca teks gambar…');
    return (await w.recognize(c)).data.text;
  }

  /* ---------------- Gemini ---------------- */
  const aiKey = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const setAiKey = (k) => { try { k ? localStorage.setItem(KEY, k.trim()) : localStorage.removeItem(KEY); } catch (e) { /* abaikan */ } };
  const b64 = async (blob) => { const u8 = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  async function filePart(file) {
    if (isPdf(file)) return { inline_data: { mime_type: 'application/pdf', data: await b64(file) } };
    const blob = await canvasBlob(await imageCanvas(file, 2000), 0.88);
    return { inline_data: { mime_type: 'image/jpeg', data: await b64(blob) } };
  }
  async function gemini(parts, onP) {
    const key = aiKey(); if (!key) throw new Error('Gemini API key belum dimasukkan.');
    let saved = ''; try { saved = localStorage.getItem(MODEL_KEY) || ''; } catch (e) { /* abaikan */ }
    const list = [...new Set([saved, ...MODELS].filter(Boolean))];
    let last = null;
    for (const m of list) {
      onP && onP('AI sedang menulis…');
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.7 } })
      });
      if (r.status === 404) { last = new Error('Model ' + m + ' tiada'); continue; }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = (j.error && j.error.message) || r.statusText;
        if (r.status === 400 && /API key not valid/i.test(msg)) throw new Error('Gemini API key tidak sah.');
        if (r.status === 403) throw new Error('Key tiada akses Gemini. Buat key percuma di aistudio.google.com (atau aktifkan "Generative Language API").');
        if (r.status === 429) throw new Error('Had percuma Gemini dicapai buat sementara. Cuba lagi sebentar, atau guna penjana tanpa AI.');
        throw new Error('Gemini: ' + msg);
      }
      try { localStorage.setItem(MODEL_KEY, m); } catch (e) { /* abaikan */ }
      const txt = (((j.candidates || [])[0] || {}).content || { parts: [] }).parts.map(p => p.text || '').join('');
      try { return JSON.parse(txt.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch (e) { throw new Error('Jawapan AI tidak lengkap. Cuba sekali lagi.'); }
    }
    throw last || new Error('Tiada model Gemini tersedia.');
  }


  /* ---------------- Claude (Anthropic) — penulis utama ----------------
     SDK rasmi @anthropic-ai/sdk dimuat dari jsDelivr bila perlu. Key pengguna disimpan
     dalam pelayar ini sahaja (localStorage) dan dihantar terus ke api.anthropic.com. */
  const CKEY = 'camar.claudekey';
  const SDK = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.20.0/+esm';
  const CLAUDE_MODEL = 'claude-opus-5-5';
  const claudeKey = () => { try { return localStorage.getItem(CKEY) || ''; } catch (e) { return ''; } };
  const setClaudeKey = (k) => { try { k ? localStorage.setItem(CKEY, k.trim()) : localStorage.removeItem(CKEY); } catch (e) { /* abaikan */ } };
  let sdkP = null;
  const getSdk = () => sdkP || (sdkP = import(SDK).then(m => m.default || m.Anthropic).catch(e => { sdkP = null; throw new Error('Gagal memuat Claude (semak internet).'); }));

  // Gaya penulisan (arahan user): ayat penyata & keterangan, tenang, umum, tidak beria-ria;
  // sebut nama kelab / pihak terlibat; AI mengarang keseluruhan ayat (pengguna beri perkara utama sahaja).
  const GAYA = `Anda ialah admin media sosial Kompleks Anak Yatim Permata Camar sendiri. Anda kenal rumah ini dengan baik dan menulis sebagai orang dalam ("kami", "anak-anak kami", "anak-anak Permata Camar") kepada pengikut yang sudah mengenali Permata Camar.

Profil Permata Camar (pengetahuan latar; guna secara semula jadi bila sesuai, jangan disalin sebagai pengenalan):
- Kompleks Anak Yatim Permata Camar, Kuantan, Pahang, dengan kerjasama Badan Nadwah Islamiah Pahang.
- Slogan: "Corak Anak Mengikut Ajaran Rasulullah". Pendekatan: "Mendidik dengan Kasih Sayang, Membentuk dengan Ilmu", berasaskan Model Minda 6T.
- Kehidupan harian anak-anak: kuliah Maghrib dan Dhuha, kelas tambahan Fardhu Ain, silat, kompang, sukan, aktiviti memasak dan gotong-royong bersama komuniti; ramai pelajar universiti, kelab, agensi dan syarikat datang menyantuni anak-anak.
- Sumbangan (kos operasi, makanan, peralatan) melalui laman web rasmi (FPX, kod QR atau pindahan akaun).
JANGAN memperkenalkan Permata Camar seolah-olah pembaca tidak pernah mendengarnya (contoh yang salah: "Kompleks Anak Yatim Permata Camar ialah sebuah rumah kebajikan yang ...").

Gaya penulisan:
- Bahasa Melayu baku yang sedap dibaca (ejaan dan tatabahasa DBP), mesra, bersahaja dan bermaklumat, seperti hantaran Facebook rumah kebajikan Islam di Malaysia yang ditulis dengan baik.
- Pembuka yang lazim dan sesuai: "Alhamdulillah", ungkapan syukur, terus mengucapkan terima kasih kepada pihak yang terlibat, atau kata-kata hikmah. Jika memetik hadis atau ayat al-Quran, guna HANYA salah satu petikan di bawah, tepat seperti tertulis bersama sumbernya; jika tidak, tulis kata-kata hikmah umum tanpa menyandarkannya kepada sesiapa:
  • Sabda Rasulullah SAW: "Aku dan orang yang menanggung anak yatim di syurga seperti ini." (HR al-Bukhari)
  • "Maka terhadap anak yatim, janganlah engkau berlaku sewenang-wenangnya." (Surah ad-Dhuha, ayat 9)
  • "Dan mereka memberikan makanan yang disukainya kepada orang miskin, anak yatim dan orang tawanan." (Surah al-Insan, ayat 8)
- Nada syukur dan penghargaan yang ikhlas, tidak melampau: elakkan "gilang-gemilang", "berjaya dengan jayanya", "sangat-sangat meriah", tanda seru bertalu-talu dan emoji yang terlalu banyak.
- Ceritakan dengan butiran: apa yang dibuat bersama anak-anak, siapa yang datang, suasana secara ringkas, dan manfaatnya kepada anak-anak. Pengguna hanya memberi perkara utama; anda yang mengarang dan mengembangkan ayat dengan konteks yang munasabah tentang kehidupan di Permata Camar.
- Jika ada nama kelab, persatuan, sekolah, universiti, syarikat, agensi, penaja atau tetamu, sebut nama itu dengan tepat dan penuh. Jangan tinggalkan mana-mana pihak.
- Sertakan doa penghargaan yang ringkas dan berbeza-beza (contohnya semoga Allah membalas kebaikan, diberkati rezeki, menjadi saham akhirat), bukan ayat yang sama setiap kali.
- Tulis nama bulan dengan penuh (contoh: 12 Disember 2026, bukan 12 Dis atau 12/12/2026).
- JANGAN reka fakta khusus: nama orang, jawatan, angka, tarikh, masa, tempat, jumlah sumbangan atau petikan kata-kata yang tiada dalam maklumat.
- Elakkan klise tulisan AI ("bukan sahaja ... malah ...", "tidak dapat dinafikan", "memartabatkan", "sinergi") dan jangan guna em dash (—) sebagai penyambung ayat.`;

  // Contoh gaya (rujukan nada & susunan; JANGAN disalin)
  const CONTOH = `Contoh gaya Facebook (rujukan nada dan susunan sahaja; jangan salin ayatnya, dan jangan ambil fakta daripadanya):
---
Alhamdulillah, terima kasih kepada Kelab Sukarelawan Belia Indera Mahkota yang meluangkan masa bersama anak-anak Permata Camar pada hujung minggu lalu. 🤍

Program bermula selepas Subuh dengan gotong-royong membersihkan kawasan asrama dan surau. Selepas sarapan bersama, anak-anak dibahagikan kepada beberapa kumpulan untuk sesi motivasi dan permainan berpasukan yang dikendalikan oleh para sukarelawan.

▪️ Gotong-royong kawasan asrama dan surau
▪️ Sesi motivasi berkumpulan
▪️ Permainan berpasukan dan cenderahati

Masa yang diberikan sangat bermakna buat anak-anak kami. Semoga Allah SWT membalas setiap kebaikan dengan ganjaran yang berlipat ganda dan memberkati usaha kelab.

🌐 Info lanjut & sumbangan: https://permatacamar.org

#PermataCamar #AnakYatim #Kuantan
---

Contoh gaya TikTok:
---
Pagi yang sibuk di Permata Camar 🧹 Terima kasih Kelab Sukarelawan Belia Indera Mahkota kerana bergotong-royong bersama anak-anak kami. 🤍
🔗 permatacamar.org
#PermataCamar #AnakYatim #GotongRoyong #Kuantan #fyp
---`;

  // Variasi rawak setiap penjanaan supaya hasil tidak sama
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const variasi = (list) => `\n\nVariasi untuk penjanaan ini (kod ${Math.random().toString(36).slice(2, 7)}): ${rnd(list)}. Pilih susunan ayat dan perkataan yang segar; jangan guna pembuka yang sama seperti biasa.`;
  const SUDUT_COPY = ['buka dengan Alhamdulillah dan terima kasih terus kepada pihak terlibat', 'buka dengan kata-kata hikmah tentang menyantuni anak yatim', 'buka dengan salah satu petikan hadis atau ayat yang dibenarkan', 'buka dengan gambaran suasana program di Permata Camar', 'buka dengan ungkapan syukur atas kunjungan atau sumbangan', 'buka dengan apa yang dilalui anak-anak sepanjang program'];
  const SUDUT_BERITA = ['ayat pendahuluan dimulakan dengan Siapa (penganjur atau pihak yang terlibat)', 'ayat pendahuluan dimulakan dengan Apa (nama program)', 'ayat pendahuluan dimulakan dengan golongan peserta jika maklumat ada; jika tiada, mulakan dengan penganjur'];

  const taskBerita = ({ w, text, web, copy, dl }, chat) => `Tugas: tulis BERITA mengikut format penulisan berita Bahasa Melayu yang betul, tentang program di Kompleks Anak Yatim Permata Camar, Kuantan. Gunakan nada laporan pihak ketiga yang berfakta (bukan suara "kami"). Pengguna hanya memberi perkara utama; anda yang menulis keseluruhan berita.

Langkah:
1. Kenal pasti 5W1H (Apa, Siapa, Bila, Di mana, Mengapa, Bagaimana) daripada medan pengguna, teks tambahan dan lampiran. Utamakan medan pengguna jika bercanggah. Isi setiap medan 5W1H dengan ayat ringkas (kosongkan jika tiada maklumat).
2. "tajuk": padat dan informatif, 6 hingga 12 patah perkataan, merumuskan berita, tanpa titik dan tanpa tanda seru.
3. "berita": ikut FORMAT BERITA dengan tepat (prinsip piramid terbalik: isi paling penting didahulukan, isi kurang penting dikemudiankan):
   a) Perenggan pertama WAJIB dimulakan dengan baris tarikh berita: nama tempat dalam HURUF BESAR, koma, tarikh atau hari, kemudian sempang. ${dl && dl.includes(',') ? `Gunakan tepat: "${dl}"` : `Contoh: "KUANTAN, 12 Disember –". Guna bandar sebenar program (lalai KUANTAN) dan tarikh daripada maklumat atau lampiran; jika tarikh tiada, tulis "KUANTAN –"`} diikuti satu jarak, kemudian terus ayat pendahuluan.
   b) Ayat pendahuluan (teras berita) ialah ringkasan keseluruhan peristiwa dalam satu atau dua ayat yang menjawab SIAPA, APA, BILA dan DI MANA (dan MENGAPA secara ringkas jika ada). JANGAN mulakan dengan cerita, suasana, kata-kata hikmah, latar Permata Camar atau aktiviti kecil. Contoh susunan: "KUANTAN, 12 Disember – Kelab ... dengan kerjasama Kompleks Anak Yatim Permata Camar telah menganjurkan Program ... di ... semalam/pada ... bagi ..."
   c) Perenggan kedua dan ketiga: MENGAPA, iaitu tujuan dan objektif program diterangkan dengan penuh (latar program, kepentingannya kepada anak-anak dan masyarakat).
   d) Beberapa perenggan seterusnya: BAGAIMANA, iaitu perjalanan program diceritakan dengan lengkap mengikut urutan masa (aturcara) dari awal hingga akhir: aktiviti satu demi satu, penceramah, tetamu, penyumbang dan peranan setiap kelab, persatuan, agensi atau rakan kerjasama yang DISEBUT (nama penuh).
   e) Huraian tambahan: golongan yang terlibat atau mendapat manfaat, suasana program, sumbangan yang disampaikan dan butiran sokongan lain yang ada dalam maklumat. Petikan kata-kata hanya jika ada dalam maklumat.
   f) Perenggan penutup: harapan dan kesinambungan program, serta sebut laman web rasmi ${web} untuk maklumat lanjut atau sumbangan.
   - TULIS PENUH, BUKAN RINGKASAN: 7 hingga 10 perenggan, kira-kira 400 hingga 650 patah perkataan, dipisah dengan baris kosong. Huraikan setiap bahagian 5W1H dengan lengkap menggunakan semua maklumat yang ada. Setiap ayat jelas dan tidak berjela, tetapi berita keseluruhannya mesti lengkap dan terperinci.
   - Ayat penyata, berfakta dan tenang. Tiada subtajuk, tanda bintang, emoji atau hashtag. Jika sebab (Mengapa) tidak diketahui, jangan reka.

Medan pengguna: ${JSON.stringify(w || {})}
Teks tambahan / tentatif: ${text ? text.slice(0, 20000) : '(tiada)'}${copy ? '\nCopywriting media sosial program yang sama (rujukan butiran sahaja seperti aktiviti, pihak terlibat dan suasana; tulis semula dalam nada berita pihak ketiga, buang emoji, hashtag dan ayat seruan): ' + copy.slice(0, 6000) : ''}${variasi(SUDUT_BERITA)}${chat ? '\n\nBalas dengan TAJUK di baris pertama, kemudian teks berita sahaja (tanpa senarai 5W1H, tanpa ulasan).' : ''}`;
  const claudeBerita = (a, onP) => claude({ system: GAYA, files: a.files, schema: SCHEMA_BERITA, effort: 'medium', text: taskBerita(a) }, onP);

  const taskCopy = ({ d, socials, web, berita }, chat) => {
    const soc = (socials || []).filter(s => s.enabled !== false && s.handle).map(s => `${s.label}: ${s.handle}`).join('; ');
    const jenis = { hebahan: 'hebahan / jemputan sebelum program', laporan: 'laporan atau liputan selepas program', derma: 'kempen derma / sumbangan', 'terima-kasih': 'ucapan terima kasih kepada penyumbang dan sukarelawan' }[d.jenis] || d.jenis;
    return `Tugas: tulis copywriting media sosial yang lengkap, cantik, terperinci dan siap disiarkan di halaman rasmi Permata Camar, tetapi tidak meleret. Pengguna hanya memberi perkara utama; anda yang mengarang keseluruhan ayat.
Jenis hantaran: ${jenis}.
Maklumat daripada pengguna: ${JSON.stringify(d)}
${berita ? 'Berita rujukan (untuk butiran tambahan):\n' + berita.slice(0, 6000) + '\n' : ''}Laman web rasmi (WAJIB ada dalam ketiga-tiga): ${web}
Media sosial rasmi: ${soc || '-'}

Kehendak setiap platform:
- "facebook": 120 hingga 220 patah perkataan, cantik dan terperinci. Susunan: pembuka (syukur / terima kasih kepada pihak terlibat / kata-kata hikmah), perenggan yang menceritakan program dengan butiran, senarai aktiviti atau butiran tarikh/masa/tempat berbaris dengan emoji ringkas (▪️ ✅ 📅 ⏰ 📍) jika ada lebih daripada satu perkara, perenggan manfaat kepada anak-anak, doa penghargaan, kemudian "🌐 ${web}", baris media sosial, dan 4 hingga 6 hashtag (#PermataCamar wajib). Perenggan pendek dengan baris kosong di antaranya supaya mudah dibaca.
- "tiktok": kapsyen yang menarik, 150 hingga 300 aksara sebelum hashtag: baris pertama pembuka yang membuat orang berhenti menonton (boleh soalan ringan, suasana atau kata-kata hikmah pendek), satu atau dua ayat yang menyebut aktiviti dan pihak terlibat, 1 hingga 3 emoji yang sesuai, "🔗 ${web}", kemudian 4 hingga 6 hashtag (#PermataCamar wajib, #fyp dibenarkan).
- "whatsapp": 60 hingga 130 patah perkataan, format WhatsApp: tajuk *tebal* di baris pertama, salam "Assalamualaikum w.b.t.", isi ringkas (sebut pihak terlibat), butiran berbaris dengan label *tebal*, "🌐 *Laman web:* ${web}" dan senarai media sosial. Tiada hashtag.
Ketiga-tiga ditulis berbeza mengikut gaya platform; jangan ulang ayat yang sama.

${CONTOH}${variasi(SUDUT_COPY)}${chat ? '\n\nBalas dengan tiga bahagian berlabel FACEBOOK, TIKTOK dan WHATSAPP sahaja, tanpa ulasan.' : ''}`;
  };
  const claudeCopy = (a, onP) => claude({ system: GAYA, schema: SCHEMA_COPY, effort: 'medium', text: taskCopy(a) }, onP);
  // Arahan penuh untuk ditampal di claude.ai (tanpa API key)
  const chatPrompt = (kind, a) => GAYA + '\n\n' + (kind === 'berita' ? taskBerita(a, true) : taskCopy(a, true));

  /* ---------------- Claude PERCUMA melalui Puter.js (tanpa API key) ----------------
     Pengguna log masuk akaun Puter percuma sekali (tetingkap timbul); penggunaan ditanggung
     oleh akaun Puter pengguna sendiri (ada peruntukan percuma bulanan). */
  const PUTER_SRC = 'https://js.puter.com/v2/';
  const PUTER_MODELS = ['claude-sonnet-5-5', 'claude-sonnet-4-6'];
  const PKEY = 'camar.puter';
  const puterOn = () => { try { return localStorage.getItem(PKEY) !== 'off'; } catch (e) { return true; } };
  const setPuterOn = (v) => { try { localStorage.setItem(PKEY, v ? 'on' : 'off'); } catch (e) { /* abaikan */ } };
  let puterP = null;
  const loadPuter = () => puterP || (puterP = new Promise((res, rej) => {
    if (root.puter && root.puter.ai) return res(root.puter);
    const sc = document.createElement('script'); sc.src = PUTER_SRC; sc.async = true;
    sc.onload = () => root.puter ? res(root.puter) : rej(new Error('Puter tidak dimuat'));
    sc.onerror = () => { puterP = null; sc.remove(); rej(new Error('Gagal memuat Claude percuma (semak internet).')); };
    document.head.append(sc);
  }));
  const puterSigned = () => !!(root.puter && root.puter.auth && root.puter.auth.isSignedIn());
  // Panggil terus dari klik butang (tetingkap log masuk perlukan klik pengguna)
  let signP = null;
  function puterSignIn() {
    if (puterSigned()) return Promise.resolve(true);
    if (signP) return signP;
    const go = () => puterSigned() ? true : root.puter.auth.signIn();
    signP = (root.puter && root.puter.auth ? Promise.resolve(go()) : loadPuter().then(go)).finally(() => { signP = null; });
    return signP;
  }
  const parseJSON = (t) => {
    t = String(t || '').trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
    try { return JSON.parse(t); } catch (e) { /* cari blok { ... } */ }
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { /* jatuh ke bawah */ } }
    throw new Error('Jawapan Claude tidak lengkap. Cuba sekali lagi.');
  };
  async function puterClaude(text, keys, onP) {
    onP && onP('Menyambung ke Claude…');
    const P = await loadPuter();
    if (!puterSigned()) { onP && onP('Sila log masuk akaun Puter (percuma) dalam tetingkap timbul…'); await puterSignIn(); }
    const messages = [{ role: 'system', content: GAYA }, { role: 'user', content: text + `\n\nPulangkan HANYA JSON yang sah (tanpa teks lain), dengan kunci: ${keys.map(k => '"' + k + '"').join(', ')}. Semua nilai ialah teks; gunakan \\n untuk baris baharu.` }];
    let last;
    for (const model of PUTER_MODELS) {
      try {
        onP && onP('Claude sedang menulis…');
        const r = await P.ai.chat(messages, { model, max_tokens: 8000, normalize: true });
        const c = r && r.message && r.message.content;
        const txt = typeof c === 'string' ? c : Array.isArray(c) ? c.filter(x => x && x.type === 'text').map(x => x.text).join('') : String(r || '');
        return parseJSON(txt);
      } catch (e) {
        const m = (e && (e.message || e.msg || (e.error && (e.error.message || e.error)))) || String(e);
        if (/insufficient_funds|402|usage_limited|funds/i.test(JSON.stringify(e) + m)) throw new Error('Peruntukan percuma akaun Puter bulan ini sudah habis. Cuba bulan depan, atau masukkan Claude API key.');
        if (/popup|sign.?in|auth/i.test(m) && !puterSigned()) throw new Error('Log masuk Puter dibatalkan atau disekat. Tekan butang sekali lagi dan benarkan tetingkap timbul.');
        last = new Error(String(m).slice(0, 160));
        if (/JSON|tidak lengkap/.test(m)) throw last;
      }
    }
    throw last || new Error('Claude tidak tersedia buat masa ini.');
  }
  async function puterBerita(a, onP) {
    let text = a.text || '';
    for (const f of a.files || []) text += '\n\n' + await readText(f, onP);   // fail dibaca dalam pelayar dahulu
    return puterClaude(taskBerita(Object.assign({}, a, { text: text.trim() })), ['apa', 'siapa', 'bila', 'dimana', 'mengapa', 'bagaimana', 'tajuk', 'berita'], onP);
  }
  const puterCopy = (a, onP) => puterClaude(taskCopy(a), ['facebook', 'tiktok', 'whatsapp'], onP);

  async function claude({ system, text, files, schema, effort = 'medium' }, onP) {
    const key = claudeKey(); if (!key) throw new Error('Claude API key belum dimasukkan.');
    onP && onP('Menyediakan Claude…');
    const Anthropic = await getSdk();
    const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 });
    const content = [];
    for (const f of files || []) {
      onP && onP('Menghantar ' + (f.name || 'fail') + ' ke Claude…');
      if (isPdf(f)) content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: await b64(f) } });
      else content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: await b64(await canvasBlob(await imageCanvas(f, 2000), 0.88)) } });
    }
    content.push({ type: 'text', text });
    const params = {
      model: CLAUDE_MODEL, max_tokens: 16000, system,
      messages: [{ role: 'user', content }],
      output_config: { effort, format: { type: 'json_schema', schema } }
    };
    onP && onP('Claude sedang menulis…');
    let res;
    try {
      // Sandaran pelayan jika model utama menolak (refusal) — model lain menyambung dalam panggilan yang sama
      res = await client.beta.messages.create(Object.assign({ betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }, params));
    } catch (e) {
      const st = e && e.status;
      if (st === 400 && /fallback/i.test(String(e.message))) res = await client.messages.create(params);
      else if (st === 401) throw new Error('Claude API key tidak sah.');
      else if (st === 403) throw new Error('Key Claude tiada kebenaran untuk model ini.');
      else if (st === 429) throw new Error('Had penggunaan Claude dicapai buat sementara. Cuba lagi sebentar.');
      else if (st === 402 || /credit|billing/i.test(String(e.message))) throw new Error('Baki kredit akaun Claude tidak mencukupi (console.anthropic.com → Billing).');
      else if (st === 529 || st >= 500) throw new Error('Pelayan Claude sibuk. Cuba lagi sebentar.');
      else throw new Error('Claude: ' + ((e && e.message) || e));
    }
    if (res.stop_reason === 'refusal') throw new Error('Claude menolak permintaan ini. Ubah sedikit maklumat dan cuba lagi.');
    if (res.stop_reason === 'max_tokens') throw new Error('Jawapan Claude terpotong. Cuba lagi.');
    const txt = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    try { return JSON.parse(txt); } catch (e) { throw new Error('Jawapan Claude tidak lengkap. Cuba sekali lagi.'); }
  }

  const S_STR = { type: 'string' };
  const obj = (keys) => ({ type: 'object', properties: Object.fromEntries(keys.map(k => [k, S_STR])), required: keys, additionalProperties: false });
  const SCHEMA_BERITA = obj(['apa', 'siapa', 'bila', 'dimana', 'mengapa', 'bagaimana', 'tajuk', 'berita']);
  const SCHEMA_COPY = obj(['facebook', 'tiktok', 'whatsapp']);

  // Gemini (alternatif): arahan gaya yang sama, jawapan JSON
  async function aiBerita(a, onP) {
    const parts = [{ text: GAYA + '\n\n' + taskBerita(a) + '\n\nPulangkan JSON: {"apa":"","siapa":"","bila":"","dimana":"","mengapa":"","bagaimana":"","tajuk":"","berita":""}' }];
    for (const f of a.files || []) { onP && onP('Menghantar ' + (f.name || 'fail') + ' ke AI…'); parts.push(await filePart(f)); }
    return gemini(parts, onP);
  }
  const aiCopy = (a, onP) => gemini([{ text: GAYA + '\n\n' + taskCopy(a) + '\n\nPulangkan JSON: {"facebook":"","tiktok":"","whatsapp":""}' }], onP);

  // Pilih penulis: Claude API key → Claude percuma (Puter) → Gemini key → penjana terbina
  const provider = () => claudeKey() ? 'claude' : puterOn() ? 'puter' : aiKey() ? 'gemini' : '';
  const writeBerita = (a, onP) => ({ claude: claudeBerita, gemini: aiBerita, puter: puterBerita })[provider()](a, onP);
  const writeCopy = (a, onP) => ({ claude: claudeCopy, gemini: aiCopy, puter: puterCopy })[provider()](a, onP);
  root.CamarAI = { readText, aiKey, setAiKey, claudeKey, setClaudeKey, provider, puterOn, setPuterOn, loadPuter, puterSigned, puterSignIn, writeBerita, writeCopy, chatPrompt, aiBerita, aiCopy, isPdf };
})(window);
