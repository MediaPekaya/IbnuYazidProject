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

  const RULES = (web) => `Peraturan: tulis dalam Bahasa Melayu baku (ejaan DBP), nada mesra & profesional. JANGAN reka fakta, nama, angka atau petikan kata-kata yang tiada dalam maklumat. Organisasi: Kompleks Anak Yatim Permata Camar. Laman web rasmi WAJIB disebut: ${web}.`;

  // Berita 5W1H dari medan + teks + fail (PDF/gambar)
  async function aiBerita({ w, text, files, web }, onP) {
    const parts = [{ text:
`Anda penulis berita untuk Kompleks Anak Yatim Permata Camar. ${RULES(web)}
Tugas: kenal pasti 5W1H daripada maklumat & lampiran (tentatif/poster/gambar) dan tulis BERITA bergaya akhbar: tajuk padat, perenggan pertama mengandungi Siapa+Apa+Bila+Di mana, kemudian Mengapa, Bagaimana (aturcara), dan perenggan penutup yang menyebut laman web. 4–7 perenggan.
Medan yang diisi pengguna (utamakan jika ada): ${JSON.stringify(w || {})}
Teks tambahan: ${text ? text.slice(0, 12000) : '(tiada)'}
Pulangkan JSON: {"apa":"","siapa":"","bila":"","dimana":"","mengapa":"","bagaimana":"","tajuk":"","berita":"perenggan dipisah \\n\\n"}` }];
    for (const f of files || []) { onP && onP('Menghantar ' + (f.name || 'fail') + ' ke AI…'); parts.push(await filePart(f)); }
    return gemini(parts, onP);
  }
  // Copywriting 3 platform
  async function aiCopy({ d, socials, web, berita }, onP) {
    const soc = (socials || []).filter(s => s.enabled !== false && s.handle).map(s => `${s.label}: ${s.handle}`).join(', ');
    return gemini([{ text:
`Anda copywriter media sosial untuk Kompleks Anak Yatim Permata Camar. ${RULES(web)}
Media sosial rasmi: ${soc || '-'}.
Jenis: ${d.jenis}. Maklumat: ${JSON.stringify(d)}${berita ? '\nBerita rujukan: ' + berita.slice(0, 4000) : ''}
Tulis 3 kapsyen siap guna:
- facebook: 120–220 patah perkataan, hook menarik, emoji sederhana, butiran tarikh/masa/tempat jika ada, seruan tindakan, laman web, media sosial, 5–8 hashtag.
- tiktok: pendek & padat (maks 300 aksara sebelum hashtag), hook baris pertama, laman web, 5–7 hashtag termasuk #PermataCamar.
- whatsapp: format WhatsApp (*tebal*, _condong_), salam pembuka, butiran berbaris dengan emoji, laman web, media sosial, ajakan sebarkan.
Pulangkan JSON: {"facebook":"","tiktok":"","whatsapp":""}` }], onP);
  }

  root.CamarAI = { readText, aiKey, setAiKey, aiBerita, aiCopy, isPdf };
})(window);
