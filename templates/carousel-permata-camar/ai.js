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

  // Gaya penulisan: Bahasa Melayu baku + prinsip "humanizer" (buang tanda tulisan AI)
  const GAYA = `Anda penulis media Kompleks Anak Yatim Permata Camar (rumah anak yatim & miskin). Tulis dalam Bahasa Melayu baku yang tepat: ejaan dan tatabahasa mengikut Dewan Bahasa dan Pustaka, imbuhan betul, tanda baca kemas, istilah Inggeris dielakkan jika ada padanan Melayu yang lazim.

Tulis seperti manusia, bukan seperti AI:
- Nyatakan maklumat terus. Elakkan kontras kosong seperti "bukan sahaja ... malah ..." atau "ini bukan sekadar ..., tetapi ..." kecuali kedua-dua bahagian membawa fakta.
- Tiada ayat penutup dramatik satu baris yang mengulang maksud ("Itulah yang penting.", "Alhamdulillah, semuanya bermakna.") dan tiada deretan frasa pendek.
- Tiada pembuka berlakon seperti "Jom kita lihat", "Tahukah anda?", "Inilah yang anda perlu tahu".
- Jangan paksa senarai tiga perkara; sebut sebanyak yang benar-benar ada.
- Jangan guna em dash (—) atau en dash (–) sebagai penyambung ayat; guna koma, titik atau titik bertindih. Sempang dalam perkataan (anak-anak, gotong-royong) dan julat masa (8.00–10.00 pagi) dibenarkan.
- Elakkan kata besar dan klise: amat signifikan, memartabatkan, sinergi, holistik, landskap, impak yang luar biasa, tidak dapat dinafikan, sesungguhnya (berulang), di samping itu (berulang), seterusnya (berulang).
- Variasikan panjang ayat. Setiap ayat mesti menambah maklumat baharu.
- JANGAN reka fakta, nama, jawatan, angka, tarikh atau petikan kata-kata. Jika butiran tiada, tulis ayat umum yang jujur tanpa butiran itu. Konteks am yang benar tentang kebajikan anak yatim boleh digunakan.
- Jangan sekadar menyusun semula input baris demi baris. Fahami maklumat, kemudian karang tulisan yang lengkap, mengalir dan menarik.`;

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

  const taskBerita = ({ w, text, web }, chat) => `Tugas: tulis BERITA lengkap bergaya akhbar Malaysia tentang program Kompleks Anak Yatim Permata Camar.

Langkah:
1. Kenal pasti 5W1H daripada medan pengguna, teks tambahan dan lampiran (tentatif, poster atau gambar). Utamakan medan pengguna jika bercanggah. Isi setiap medan 5W1H dengan ayat ringkas (kosongkan jika benar-benar tiada maklumat).
2. Tulis "tajuk": padat dan informatif, 6–12 patah perkataan, huruf besar di awal perkataan utama, tanpa titik.
3. Tulis "berita": 5–8 perenggan, kira-kira 250–450 patah perkataan, dipisah dengan baris kosong (\\n\\n):
   - Perenggan pendahuluan: Siapa, Apa, Bila dan Di mana dalam satu atau dua ayat.
   - Latar dan tujuan program (Mengapa).
   - Perjalanan program dan aturcara mengikut urutan masa (Bagaimana), termasuk aktiviti, penceramah, tetamu atau penyumbang yang DISEBUT dalam maklumat sahaja.
   - Siapa yang terlibat atau mendapat manfaat (anak-anak, peserta, rakan kerjasama) jika ada dalam maklumat.
   - Penutup yang menyebut laman web rasmi ${web} untuk maklumat lanjut atau sumbangan.
   - Tiada petikan kata-kata (quote) melainkan ada dalam maklumat. Tiada subtajuk atau tanda bintang.

Medan pengguna: ${JSON.stringify(w || {})}
Teks tambahan / tentatif: ${text ? text.slice(0, 20000) : '(tiada)'}${chat ? '\n\nBalas dengan TAJUK di baris pertama, kemudian teks berita sahaja (tanpa senarai 5W1H, tanpa ulasan).' : ''}`;
  const claudeBerita = (a, onP) => claude({ system: GAYA, files: a.files, schema: SCHEMA_BERITA, effort: 'medium', text: taskBerita(a) }, onP);

  const taskCopy = ({ d, socials, web, berita }, chat) => {
    const soc = (socials || []).filter(s => s.enabled !== false && s.handle).map(s => `${s.label}: ${s.handle}`).join('; ');
    const jenis = { hebahan: 'hebahan / jemputan sebelum program', laporan: 'laporan atau liputan selepas program', derma: 'kempen derma / sumbangan', 'terima-kasih': 'ucapan terima kasih kepada penyumbang & sukarelawan' }[d.jenis] || d.jenis;
    return `Tugas: tulis copywriting media sosial yang lengkap, cantik dan siap disiarkan, TETAPI tidak terlalu panjang.
Jenis hantaran: ${jenis}.
Maklumat daripada pengguna: ${JSON.stringify(d)}
${berita ? 'Berita rujukan (untuk butiran tambahan):\n' + berita.slice(0, 6000) + '\n' : ''}Laman web rasmi (WAJIB ada dalam ketiga-tiga): ${web}
Media sosial rasmi: ${soc || '-'}

Kehendak setiap platform:
- "facebook": 90–160 patah perkataan. Baris pertama ialah pembuka yang menarik dan khusus kepada program ini (bukan klise). Kemudian 2–3 perenggan pendek yang bercerita, butiran tarikh/masa/tempat (berbaris dengan emoji yang sesuai seperti 📅 ⏰ 📍) jika ada, seruan tindakan yang jelas, baris "🌐 ${web}", baris media sosial, dan 5–7 hashtag relevan (#PermataCamar wajib).
- "tiktok": kapsyen pendek, maksimum 220 aksara sebelum hashtag. Baris pertama pembuka yang memancing tontonan, satu ayat isi, seruan tindakan, "🔗 ${web}", kemudian 5–7 hashtag (#PermataCamar wajib, #fyp dibenarkan).
- "whatsapp": 70–130 patah perkataan, format WhatsApp: tajuk *tebal* di baris pertama, salam "Assalamualaikum w.b.t.", isi ringkas, butiran berbaris dengan emoji dan label *tebal*, seruan tindakan, "🌐 *Laman web:* ${web}", senarai media sosial, dan ajakan untuk menyebarkan mesej. Tiada hashtag.
Emoji secukupnya, jangan berlebihan. Jangan ulang ayat yang sama di ketiga-tiga platform; setiap satu ditulis untuk gaya platformnya.${chat ? '\n\nBalas dengan tiga bahagian berlabel FACEBOOK, TIKTOK dan WHATSAPP sahaja, tanpa ulasan.' : ''}`;
  };
  const claudeCopy = (a, onP) => claude({ system: GAYA, schema: SCHEMA_COPY, effort: 'medium', text: taskCopy(a) }, onP);
  // Arahan penuh untuk ditampal di claude.ai (tanpa API key)
  const chatPrompt = (kind, a) => GAYA + '\n\n' + (kind === 'berita' ? taskBerita(a, true) : taskCopy(a, true));

  // Gemini (alternatif): arahan gaya yang sama, jawapan JSON
  async function aiBerita(a, onP) {
    const parts = [{ text: GAYA + '\n\n' + taskBerita(a) + '\n\nPulangkan JSON: {"apa":"","siapa":"","bila":"","dimana":"","mengapa":"","bagaimana":"","tajuk":"","berita":""}' }];
    for (const f of a.files || []) { onP && onP('Menghantar ' + (f.name || 'fail') + ' ke AI…'); parts.push(await filePart(f)); }
    return gemini(parts, onP);
  }
  const aiCopy = (a, onP) => gemini([{ text: GAYA + '\n\n' + taskCopy(a) + '\n\nPulangkan JSON: {"facebook":"","tiktok":"","whatsapp":""}' }], onP);

  // Pilih penulis: Claude (jika key ada) → Gemini → tiada (penjana terbina)
  const provider = () => claudeKey() ? 'claude' : aiKey() ? 'gemini' : '';
  const writeBerita = (a, onP) => provider() === 'claude' ? claudeBerita(a, onP) : aiBerita(a, onP);
  const writeCopy = (a, onP) => provider() === 'claude' ? claudeCopy(a, onP) : aiCopy(a, onP);
  root.CamarAI = { readText, aiKey, setAiKey, claudeKey, setClaudeKey, provider, writeBerita, writeCopy, chatPrompt, aiBerita, aiCopy, isPdf };
})(window);
