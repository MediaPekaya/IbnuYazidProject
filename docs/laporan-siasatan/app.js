/* Sistem Laporan Siasatan — borang, pratonton langsung, simpan PDF + Word. */
(() => {
'use strict';

/* ---------- Data asas ---------- */
const PRESETS = ['#6B1D2A', '#8B1E3F', '#1E3A5F', '#14532D', '#4C1D95', '#0F766E', '#7C2D12', '#1F2937'];

const blank = () => ({
  v: 2,
  color: '#6B1D2A',
  logo: 'default', // 'default' = logo asal (logo-default.png), null = tiada logo, atau {src, w, h}
  header: { org: 'Rumah Anak Yatim Permata Camar', title: 'Laporan Hasil Siasatan', sub: 'Permohonan Kemasukan Pelajar Baharu', name: '' },
  infoTitle: 'Maklumat Pemohon',
  info: [
    { k: 'Nama Pemohon', v: '' },
    { k: 'Bilangan Adik-beradik', v: '' },
    { k: 'Kedudukan dalam Keluarga', v: '' },
    { k: 'Tempat Tinggal', v: '' },
    { k: 'Sekolah', v: '' },
    { k: 'Status', v: '' },
  ],
  sections: [
    { t: 'Latar Belakang Keluarga', b: '' },
    { t: 'Keadaan Kewangan Keluarga', b: '' },
    { t: 'Keadaan Tempat Tinggal dan Pengurusan Persekolahan', b: '' },
    { t: 'Maklumat Tambahan Hasil Temu Bual', b: '' },
    { t: 'Ulasan dan Penilaian Pegawai Penyiasat', b: '' },
  ],
  syor: { t: 'Syor dan Cadangan', lab: 'Faktor Pertimbangan', factors: [], b: '' },
  sign: [
    { t: 'Disediakan oleh', f: [{ k: 'Nama Pegawai Penyiasat', v: '' }, { k: 'Tarikh Siasatan', v: '' }, { k: 'Tandatangan', v: '' }] },
    { t: 'Pengesahan Pihak Pengurusan', f: [{ k: 'Nama', v: '' }, { k: 'Tarikh', v: '' }, { k: 'Tandatangan dan Cop', v: '' }] },
  ],
  apxTitle: 'Lampiran A: Gambar Siasatan',
  photos: [], // {src, w, h, cap}
  footer: '',
});

const sample = () => {
  const s = blank();
  s.header.name = '';
  s.info = [
    { k: 'Nama Pemohon', v: 'Ahmad Danial bin Abdullah (contoh)' },
    { k: 'Bilangan Adik-beradik', v: '3 orang (2 lelaki, 1 perempuan)' },
    { k: 'Kedudukan dalam Keluarga', v: 'Anak sulung' },
    { k: 'Tempat Tinggal', v: 'Menumpang di rumah ahli keluarga' },
    { k: 'Sekolah', v: 'Sekolah Kebangsaan Taman Contoh' },
    { k: 'Status', v: 'Anak yatim (bapa meninggal dunia)' },
  ];
  s.sections[0].b = 'Pemohon ialah anak yatim. Bapanya meninggal dunia dua tahun lalu. Ibu pemohon ialah ibu tunggal yang tidak bekerja dan memikul sendiri tanggungjawab mengurus serta menyara ketiga-tiga orang anaknya.';
  s.sections[1].b = 'Berdasarkan maklumat yang diperoleh semasa siasatan, ibu pemohon tidak mempunyai pekerjaan atau pendapatan tetap. Keluarga ini hanya bergantung pada bantuan bulanan untuk menampung keperluan harian.';
  s.sections[2].b = 'Siasatan mendapati pemohon, ibunya dan adik-beradiknya tinggal menumpang di rumah ahli keluarga lain.\n\nIbu pemohon menguruskan sendiri pengangkutan anak-anaknya, iaitu menghantar dan mengambil mereka dari sekolah setiap hari.';
  s.sections[3].b = 'Menurut bapa saudara pemohon, pemohon tidak mempunyai sebarang masalah tingkah laku atau masalah pembelajaran.';
  s.sections[4].b = 'Berdasarkan keseluruhan maklumat yang diperoleh, keluarga pemohon menghadapi kekangan kewangan dan masih bergantung pada ahli keluarga lain untuk tempat tinggal.';
  s.syor.factors = ['Anak yatim', 'Tiada pendapatan tetap', 'Ibu tunggal menjaga 3 orang anak'];
  s.syor.b = 'Berdasarkan hasil siasatan dan latar belakang keluarga, permohonan kemasukan pemohon wajar dipertimbangkan. Status pemohon sebagai anak yatim dan keadaan kewangan keluarga merupakan faktor yang wajar diberi perhatian oleh pihak pengurusan.';
  return s;
};

let S = blank();

/* ---------- Utiliti ---------- */
const $ = (q, el = document) => el.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paras = (t) => String(t || '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const studentName = () => (S.header.name || (S.info[0] && S.info[0].v) || '').trim();
const footerText = () => S.footer.trim() || [S.header.title, S.header.org].filter(Boolean).join(' · ');

function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(h, w) { const c = hexToRgb(h); return '#' + c.map((x) => Math.round(x + (255 - x) * w).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function palette() { const m = S.color.toUpperCase(); return { main: m, accent: mix(m, 0.28), soft: mix(m, 0.93), line: mix(m, 0.78), tint: mix(m, 0.72) }; }

function getPath(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }

let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }

/* ---------- Simpanan draf (IndexedDB) ---------- */
const DB = {
  open() { return new Promise((res, rej) => { const r = indexedDB.open('laporan-siasatan', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async get(k) { const db = await this.open(); return new Promise((res) => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); }); },
  async set(k, v) { const db = await this.open(); return new Promise((res) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => res(); }); },
};
let saveT;
function persist() {
  $('#saveState').textContent = 'Menyimpan draf…';
  clearTimeout(saveT);
  saveT = setTimeout(async () => { try { await DB.set('draft', S); $('#saveState').textContent = 'Draf disimpan automatik'; } catch { $('#saveState').textContent = 'Draf tidak dapat disimpan'; } }, 350);
}

/* ---------- Gambar ---------- */
function fileToImage(file) {
  return new Promise((res, rej) => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => res({ i, u }); i.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Gambar tidak dapat dibaca')); }; i.src = u; });
}
async function processImage(file, max, keepAlpha) {
  const { i, u } = await fileToImage(file);
  const sc = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
  const w = Math.max(1, Math.round(i.naturalWidth * sc)), h = Math.max(1, Math.round(i.naturalHeight * sc));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (!keepAlpha) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }
  x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, w, h); URL.revokeObjectURL(u);
  return { src: keepAlpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85), w, h };
}
// Logo PNG asal (lutsinar, tanpa bingkai) untuk PDF dan Word: {src (data URL), w, h} atau null
const DEFAULT_LOGO = 'logo-default.png';
let defaultLogoCache = null;
function loadDefaultLogo() {
  if (defaultLogoCache) return Promise.resolve(defaultLogoCache);
  return new Promise((res) => {
    const i = new Image();
    i.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight;
        c.getContext('2d').drawImage(i, 0, 0);
        defaultLogoCache = { src: c.toDataURL('image/png'), w: c.width, h: c.height }; res(defaultLogoCache);
      } catch { res(null); }
    };
    i.onerror = () => res(null); i.src = DEFAULT_LOGO;
  });
}
const logoSrc = () => (S.logo === 'default' ? DEFAULT_LOGO : S.logo ? S.logo.src : null);
async function logoData() { if (!S.logo) return null; if (S.logo === 'default') return loadDefaultLogo(); return S.logo; }

/* ---------- Borang ---------- */
const X = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.7 5.3 12 10.6l5.3-5.3 1.4 1.4-5.3 5.3 5.3 5.3-1.4 1.4-5.3-5.3-5.3 5.3-1.4-1.4 5.3-5.3-5.3-5.3z"/></svg>';
const UP = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m12 6 6 6-1.4 1.4-3.6-3.6V19h-2V9.8l-3.6 3.6L6 12z"/></svg>';
const DOWN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m12 18-6-6 1.4-1.4 3.6 3.6V5h2v9.2l3.6-3.6L18 12z"/></svg>';
const inp = (k, ph = '', cls = '') => `<input type="text" data-k="${k}" value="${esc(getPath(S, k))}" placeholder="${esc(ph)}" class="${cls}">`;
const area = (k, ph = '', rows = 5) => `<textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(getPath(S, k))}</textarea>`;

function renderForm() {
  const n0 = 1, nSyor = S.sections.length + 2;
  const f = [];
  const ls = logoSrc();
  f.push(`<div class="card"><h3>Borang Kosong</h3><p class="hint">Jana borang yang belum diisi, dalam format PDF atau Word, untuk ditulis tangan. Logo, tajuk dan label kekal. Semua ruang isian dikosongkan.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="blank" data-kind="pdf">Borang kosong (PDF)</button><button class="btn" data-act="blank" data-kind="docx">Borang kosong (Word)</button></div></div>`);
  f.push(`<div class="card"><h3>Tema dan Logo</h3><p class="hint">Pilih warna utama laporan dan masukkan logo PNG. Logo dipaparkan di penjuru kanan kepala laporan tanpa bingkai.</p>
    <div class="theme">${PRESETS.map((c) => `<button class="swatch ${c.toUpperCase() === S.color.toUpperCase() ? 'on' : ''}" style="background:${c}" data-act="color" data-v="${c}" aria-label="Warna ${c}"></button>`).join('')}
    <label class="picker"><input type="color" id="colorIn" value="${S.color}"> Warna lain</label></div>
    <div class="logo-box" style="margin-top:14px"><div class="logo-prev">${ls ? `<img src="${ls}" alt="Logo">` : 'Tiada logo'}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" data-act="logo">${ls ? 'Tukar logo' : 'Masukkan logo'}</button>${S.logo !== 'default' ? '<button class="btn small" data-act="logo-def">Guna logo asal</button>' : ''}${ls ? '<button class="btn small danger" data-act="logo-del">Buang logo</button>' : ''}</div>
    <input type="file" id="logoFile" accept="image/*" hidden></div></div>`);

  f.push(`<div class="card"><h3>Kepala Laporan</h3><p class="hint">Semua teks di kepala laporan boleh diubah.</p>
    <label class="f"><span>Nama organisasi (baris atas)</span>${inp('header.org', 'Contoh: Rumah Anak Yatim …')}</label>
    <label class="f"><span>Tajuk laporan</span>${inp('header.title', 'Laporan Hasil Siasatan')}</label>
    <label class="f"><span>Subtajuk</span>${inp('header.sub', 'Permohonan Kemasukan Pelajar Baharu')}</label>
    <label class="f"><span>Nama pelajar di kepala laporan</span>${inp('header.name', 'Kosongkan untuk guna Nama Pemohon')}</label></div>`);

  f.push(`<div class="card"><div class="sec-head"><span class="num">${n0}</span>${inp('infoTitle', 'Maklumat Pemohon', 'title-in')}</div>
    ${S.info.map((r, i) => `<div class="row2">${inp(`info.${i}.k`, 'Label')}${inp(`info.${i}.v`, 'Isi maklumat')}<button class="iconbtn" data-act="del" data-list="info" data-i="${i}" aria-label="Buang baris">${X}</button></div>`).join('')}
    <button class="btn small" data-act="add-info">+ Tambah baris</button></div>`);

  f.push(`<div class="card"><h3>Bahagian Laporan</h3><p class="hint">Tinggalkan satu baris kosong antara perenggan. Semua perenggan diselaraskan kiri dan kanan.</p>
    ${S.sections.map((s, i) => `<div class="sec"><div class="sec-head"><span class="num">${i + 2}</span>${inp(`sections.${i}.t`, 'Tajuk bahagian', 'title-in')}
      <button class="iconbtn" data-act="mv" data-list="sections" data-i="${i}" data-d="-1" aria-label="Naik">${UP}</button><button class="iconbtn" data-act="mv" data-list="sections" data-i="${i}" data-d="1" aria-label="Turun">${DOWN}</button><button class="iconbtn" data-act="del" data-list="sections" data-i="${i}" aria-label="Buang bahagian">${X}</button></div>
      ${area(`sections.${i}.b`, 'Tulis isi bahagian ini…')}</div>`).join('')}
    <button class="btn small" data-act="add-sec">+ Tambah bahagian</button></div>`);

  f.push(`<div class="card"><div class="sec-head"><span class="num">${nSyor}</span>${inp('syor.t', 'Syor dan Cadangan', 'title-in')}</div>
    <label class="f"><span>Label faktor</span>${inp('syor.lab', 'Faktor Pertimbangan')}</label>
    <div class="chips">${S.syor.factors.map((c, i) => `<span class="chip">${esc(c)}<button data-act="del" data-list="syor.factors" data-i="${i}" aria-label="Buang">×</button></span>`).join('') || '<span class="empty" style="font-size:.85em">Belum ada faktor</span>'}</div>
    <div class="inline" style="margin-bottom:12px"><input type="text" id="factorIn" placeholder="Taip faktor, kemudian tekan Tambah"><button class="btn small" data-act="add-factor">Tambah</button></div>
    <label class="f"><span>Syor</span>${area('syor.b', 'Tulis syor dan cadangan…')}</label></div>`);

  f.push(`<div class="card"><h3>Tandatangan</h3><p class="hint">Isi jika mahu dicetak. Kosongkan untuk ditulis tangan.</p>
    ${S.sign.map((g, gi) => `<div class="sec">${inp(`sign.${gi}.t`, 'Tajuk', 'title-in')}<div style="height:8px"></div>
      ${g.f.map((x, i) => `<div class="row2" style="grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr)">${inp(`sign.${gi}.f.${i}.k`, 'Label')}${inp(`sign.${gi}.f.${i}.v`, 'Isi (pilihan)')}</div>`).join('')}</div>`).join('')}</div>`);

  f.push(`<div class="card"><h3>Gambar Siasatan</h3><p class="hint">Gambar diletakkan dalam lampiran, dua gambar sehalaman.</p>
    <label class="f"><span>Tajuk lampiran</span>${inp('apxTitle', 'Lampiran A: Gambar Siasatan')}</label>
    <div class="drop" id="drop" tabindex="0" role="button"><b>Tekan untuk pilih gambar</b><br><small>atau seret gambar ke sini. Boleh pilih banyak gambar sekali gus.</small></div>
    <input type="file" id="photoFile" accept="image/*" multiple hidden>
    <div class="photos">${S.photos.map((p, i) => `<div class="ph"><img src="${p.src}" alt="Gambar ${i + 1}" loading="lazy"><div class="ph-body">${area(`photos.${i}.cap`, 'Kapsyen gambar…', 2)}
      <div class="ph-tools"><span>Gambar ${i + 1}</span><div><button class="iconbtn" data-act="mv" data-list="photos" data-i="${i}" data-d="-1" aria-label="Ke depan">${UP}</button><button class="iconbtn" data-act="mv" data-list="photos" data-i="${i}" data-d="1" aria-label="Ke belakang">${DOWN}</button><button class="iconbtn" data-act="del" data-list="photos" data-i="${i}" aria-label="Buang gambar">${X}</button></div></div></div></div>`).join('')}</div></div>`);

  f.push(`<div class="card"><h3>Kaki Halaman</h3>${inp('footer', footerText())}</div>`);
  f.push(`<div class="card"><h3>Simpan Laporan</h3><p class="hint">Pilih format fail. Butang di bahagian atas menyimpan kedua-duanya sekali gus.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-act="save" data-kind="both">PDF + Word</button><button class="btn" data-act="save" data-kind="pdf">PDF sahaja</button><button class="btn" data-act="save" data-kind="docx">Word sahaja</button></div></div>`);
  $('#form').innerHTML = f.join('');
}

/* ---------- Pratonton (halaman A4 sebenar, satu halaman sekali lihat) ---------- */
// Ukuran A4 pada 96 dpi, sama dengan margin PDF (pt x 4/3).
const A4 = { w: 794, h: 1123, top: 68, side: 76, bottom: 76 };
const BODY_H = A4.h - A4.top - A4.bottom;
let pageIdx = 0, pageCount = 1;

// Senarai unit kandungan. Tajuk bahagian dicantum dengan perenggan pertama supaya tidak tertinggal di hujung halaman.
function previewUnits() {
  const nm = studentName(), U = [];
  const hero = `<div class="pv-hero"><div class="t"><div class="org">${esc(S.header.org)}</div><h1>${esc(S.header.title)}</h1><div class="sub">${esc(S.header.sub)}${nm ? ' &nbsp;·&nbsp; ' + esc(nm) : ''}</div><div class="bar"></div></div>${logoSrc() ? `<img class="logo" src="${logoSrc()}" alt="Logo">` : ''}</div>`;
  const h2 = (n, t) => `<div class="pv-h2"><span class="n">${n}</span>${esc(t)}</div>`;
  U.push({ html: hero });
  U.push({ html: h2(1, S.infoTitle) + `<table class="pv-info">${S.info.map((x) => `<tr><td class="k">${esc(x.k)}</td><td>${esc(x.v) || '<span class="empty">—</span>'}</td></tr>`).join('')}</table>` });
  S.sections.forEach((s, i) => {
    const ps = paras(s.b);
    if (!ps.length) { U.push({ html: h2(i + 2, s.t) + '<p class="empty">Belum diisi.</p>' }); return; }
    ps.forEach((p, j) => U.push({ text: p, pre: j ? '' : h2(i + 2, s.t) }));
  });
  const ps = paras(S.syor.b);
  U.push({ html: h2(S.sections.length + 2, S.syor.t) + `<div class="pv-syor">${S.syor.factors.length ? `<div class="lab">${esc(S.syor.lab)}</div><div class="fac">${S.syor.factors.map(esc).join(' &nbsp;•&nbsp; ')}</div>` : ''}${ps.length ? ps.map((p) => `<p>${esc(p)}</p>`).join('') : '<p class="empty">Belum diisi.</p>'}</div>` });
  U.push({ html: `<div class="pv-sign">${S.sign.map((g) => `<div><h4>${esc(g.t)}</h4>${g.f.map((x) => `<div class="fl ${/tandatangan/i.test(x.k) ? 'big' : ''}">${esc(x.k)}<i>${esc(x.v)}</i></div>`).join('')}</div>`).join('')}</div>` });
  for (let i = 0; i < S.photos.length; i += 2) {
    U.push({ brk: true, html: `<div class="pv-apx">${esc(S.apxTitle)}${i ? ' (Sambungan)' : ''}</div>` +
      S.photos.slice(i, i + 2).map((p, j) => `<figure class="pv-fig"><div class="fr"><img src="${p.src}" alt=""></div><figcaption><b>Gambar ${i + j + 1}:</b> ${esc(p.cap)}</figcaption></figure>`).join('') });
  }
  return U;
}
const pHtml = (pre, words) => `${pre || ''}<p>${esc(words).replace(/\n/g, '<br>')}</p>`;

function paginate(units) {
  let m = document.getElementById('pvMeasure');
  if (!m) { m = document.createElement('div'); m.id = 'pvMeasure'; m.className = 'a4 measure'; m.innerHTML = '<div class="pg-body"></div>'; document.body.appendChild(m); }
  const body = m.firstChild, pages = [];
  let cur = [];
  const fits = (extra) => { body.innerHTML = cur.concat(extra).join(''); return body.scrollHeight <= BODY_H + 1; };
  const flush = () => { if (cur.length) pages.push(cur); cur = []; };
  for (const u of units) {
    if (u.brk) flush();
    if (u.html !== undefined) { if (!fits(u.html) && cur.length) { flush(); } cur.push(u.html); continue; }
    // Perenggan: muatkan seberapa banyak perkataan yang boleh, sambung ke halaman seterusnya
    let words = u.text.split(/(\s+)/), pre = u.pre;
    while (words.length) {
      const all = words.join('');
      if (fits(pHtml(pre, all))) { cur.push(pHtml(pre, all)); break; }
      let lo = 0, hi = words.length; // cari bilangan token maksimum yang muat
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (fits(pHtml(pre, words.slice(0, mid).join('')))) lo = mid; else hi = mid - 1; }
      if (lo < 6) { if (cur.length) { flush(); continue; } lo = Math.max(lo, 1); }
      cur.push(pHtml(pre, words.slice(0, lo).join('').trimEnd()) .replace('<p>', '<p class="cont">'));
      words = words.slice(lo); while (words.length && !words[0].trim()) words.shift();
      pre = ''; flush();
    }
  }
  flush();
  return pages.length ? pages : [[]];
}

function renderPreview() {
  const P = palette();
  const r = document.documentElement.style;
  r.setProperty('--main', P.main); r.setProperty('--accent', P.accent); r.setProperty('--soft', P.soft); r.setProperty('--line', P.line);
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = P.main;
  const pages = paginate(previewUnits()), ft = esc(footerText());
  pageCount = pages.length; pageIdx = Math.min(pageIdx, pageCount - 1);
  $('#track').innerHTML = pages.map((p, i) => `<div class="slide" aria-roledescription="halaman" aria-label="Halaman ${i + 1} daripada ${pageCount}"><div class="sheet"><div class="a4"><div class="pg-body">${p.join('')}</div><div class="pg-foot"><span>${ft}</span><b>Halaman ${i + 1} / ${pageCount}</b></div></div></div></div>`).join('');
  $('#dots').innerHTML = pages.map((_, i) => `<button data-pg="${i}" aria-label="Pergi ke halaman ${i + 1}"></button>`).join('');
  fitPages(); showPage(pageIdx, true);
}
function fitPages() {
  const vp = $('#viewport'); if (!vp || !vp.clientWidth) return;
  const wide = window.matchMedia('(min-width: 1100px)').matches;
  let s = vp.clientWidth / A4.w;
  if (wide) s = Math.min(s, (window.innerHeight - 190) / A4.h);
  s = Math.max(0.2, s);
  document.documentElement.style.setProperty('--pg-s', s.toFixed(4));
}
function showPage(i, instant) {
  pageIdx = Math.max(0, Math.min(pageCount - 1, i));
  const t = $('#track'); if (!t) return;
  t.classList.toggle('instant', !!instant);
  t.style.transform = `translateX(${-pageIdx * 100}%)`;
  $('#pgLabel').textContent = `Halaman ${pageIdx + 1} / ${pageCount}`;
  $('#pgPrev').disabled = pageIdx === 0; $('#pgNext').disabled = pageIdx >= pageCount - 1;
  $('#dots').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === pageIdx));
  $('#viewport').closest('.preview-wrap').classList.toggle('multi', pageCount > 1);
}
function bindPager() {
  $('#pgPrev').addEventListener('click', () => showPage(pageIdx - 1));
  $('#pgNext').addEventListener('click', () => showPage(pageIdx + 1));
  $('#dots').addEventListener('click', (e) => { const b = e.target.closest('[data-pg]'); if (b) showPage(+b.dataset.pg); });
  const vp = $('#viewport');
  vp.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); showPage(pageIdx + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); showPage(pageIdx - 1); } });
  // Leret ke kiri / kanan seperti menyelak muka surat
  let sx = 0, sy = 0, drag = false;
  vp.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; drag = true; });
  vp.addEventListener('pointerup', (e) => { if (!drag) return; drag = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) showPage(pageIdx + (dx < 0 ? 1 : -1)); });
  vp.addEventListener('pointercancel', () => { drag = false; });
  let rz; window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitPages(); showPage(pageIdx, true); }); });
}
let pvRaf;
function schedulePreview() { cancelAnimationFrame(pvRaf); pvRaf = requestAnimationFrame(renderPreview); }
function changed(structural) { if (structural) renderForm(); schedulePreview(); persist(); }

/* ---------- Peristiwa borang ---------- */
function bind() {
  const form = $('#form');
  form.addEventListener('input', (e) => {
    const k = e.target.dataset.k;
    if (k) { setPath(S, k, e.target.value); changed(false); }
    if (e.target.id === 'colorIn') { S.color = e.target.value; form.querySelectorAll('.swatch').forEach((s) => s.classList.remove('on')); schedulePreview(); persist(); }
  });
  form.addEventListener('keydown', (e) => { if (e.target.id === 'factorIn' && e.key === 'Enter') { e.preventDefault(); addFactor(); } });
  form.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) { if (e.target.closest('#drop')) $('#photoFile').click(); return; }
    const a = b.dataset.act;
    if (a === 'color') { S.color = b.dataset.v; changed(true); }
    else if (a === 'logo') $('#logoFile').click();
    else if (a === 'logo-del') { S.logo = null; changed(true); }
    else if (a === 'logo-def') { S.logo = 'default'; changed(true); }
    else if (a === 'blank') saveBlank(b.dataset.kind);
    else if (a === 'save') saveReport(b.dataset.kind);
    else if (a === 'add-info') { S.info.push({ k: '', v: '' }); changed(true); }
    else if (a === 'add-sec') { S.sections.push({ t: 'Bahagian Baharu', b: '' }); changed(true); }
    else if (a === 'add-factor') addFactor();
    else if (a === 'del') { getPath(S, b.dataset.list).splice(+b.dataset.i, 1); changed(true); }
    else if (a === 'mv') { const L = getPath(S, b.dataset.list), i = +b.dataset.i, j = i + +b.dataset.d; if (j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; changed(true); } }
  });
  form.addEventListener('change', async (e) => {
    if (e.target.id === 'logoFile' && e.target.files[0]) {
      try { S.logo = await processImage(e.target.files[0], 700, true); changed(true); toast('Logo dimasukkan'); } catch (err) { toast(err.message); }
    }
    if (e.target.id === 'photoFile' && e.target.files.length) addPhotos(e.target.files);
  });
  form.addEventListener('dragover', (e) => { const d = e.target.closest('#drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
  form.addEventListener('dragleave', (e) => { const d = e.target.closest('#drop'); if (d) d.classList.remove('over'); });
  form.addEventListener('drop', (e) => { const d = e.target.closest('#drop'); if (d) { e.preventDefault(); d.classList.remove('over'); addPhotos(e.dataTransfer.files); } });
  form.addEventListener('keydown', (e) => { if (e.target.id === 'drop' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#photoFile').click(); } });

  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; document.body.dataset.tab = b.dataset.tab; $('#tabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); window.scrollTo({ top: 0 }); if (b.dataset.tab === 'preview') { fitPages(); showPage(pageIdx, true); } });
  $('#btnNew').addEventListener('click', () => { if (confirm('Mula laporan baharu? Draf semasa akan dikosongkan.')) { const c = S.color, l = S.logo, h = { ...S.header, name: '' }; S = blank(); S.color = c; S.logo = l; S.header = h; changed(true); toast('Laporan baharu dimulakan'); } });
  $('#btnSample').addEventListener('click', () => { if (confirm('Isi borang dengan contoh? Draf semasa akan diganti.')) { const c = S.color, l = S.logo; S = sample(); S.color = c; S.logo = l; changed(true); toast('Contoh dimuatkan'); } });
  $('#btnSave').addEventListener('click', saveBoth);
}
function addFactor() { const i = $('#factorIn'); const v = i.value.trim(); if (!v) return; S.syor.factors.push(v); changed(true); setTimeout(() => $('#factorIn') && $('#factorIn').focus(), 0); }
async function addPhotos(files) {
  const list = [...files].filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|heic|webp)$/i.test(f.name));
  if (!list.length) return;
  toast(`Memproses ${list.length} gambar…`, 8000);
  for (const f of list) { try { const p = await processImage(f, 1600, false); S.photos.push({ ...p, cap: '' }); } catch { toast(`Gambar ${f.name} tidak dapat dibaca`); } }
  changed(true); toast(`${list.length} gambar dimasukkan`);
}

/* ---------- Muat pustaka bila perlu ---------- */
const loaded = {};
function loadScript(src) { return loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); })); }
const libs = () => Promise.all([loadScript('vendor/pdfmake.min.js').then(() => loadScript('vendor/vfs_fonts.js')), loadScript('vendor/docx.iife.js')]);

/* ---------- PDF (pdfmake) ---------- */
async function buildPdf(blank = false) {
  const P = palette(), W = 481, nm = blank ? '' : studentName(), lg = await logoData();
  // Garisan kosong untuk ditulis tangan (mod borang kosong)
  const lines = (n, w = W, gap = 22) => ({ canvas: Array.from({ length: n }, (_, k) => ({ type: 'line', x1: 0, y1: gap * (k + 1), x2: w, y2: gap * (k + 1), lineWidth: 0.5, lineColor: '#B8C0C8' })), margin: [0, 0, 0, 8] });
  const lgFit = lg ? (lg.w / lg.h >= 1.25 ? [150, 92] : [120, 108]) : null;
  const heroText = { stack: [
    { text: S.header.org.toUpperCase(), color: P.tint, fontSize: 8, bold: true, characterSpacing: 1.4 },
    { text: S.header.title, color: '#fff', fontSize: 21, bold: true, margin: [0, 5, 0, 3] },
    { text: S.header.sub + (nm ? '  ·  ' + nm : ''), color: '#F3E9EA', fontSize: 10 },
    { canvas: [{ type: 'rect', x: 0, y: 0, w: 46, h: 3.4, r: 1.7, color: P.tint }], margin: [0, 12, 0, 0] },
  ] };
  const hero = { table: { widths: ['*'], body: [[{ fillColor: P.main, columns: lg ? [heroText, { image: lg.src, fit: lgFit, width: lgFit[0], alignment: 'right' }] : [heroText], columnGap: 10 }]] },
    layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 22, paddingRight: () => 20, paddingTop: () => 20, paddingBottom: () => 18 } };
  const h2 = (n, t) => ({ stack: [
    { columns: [
      { width: 18, stack: [{ canvas: [{ type: 'ellipse', x: 8.5, y: 8.5, r1: 8.5, r2: 8.5, color: P.main }] }, { text: String(n), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center', relativePosition: { x: 0, y: -14.2 }, width: 17 }] },
      { text: (t || '').toUpperCase(), color: P.main, bold: true, fontSize: 11.5, margin: [6, 2, 0, 0] },
    ] },
    { canvas: [{ type: 'line', x1: 0, y1: 4, x2: W, y2: 4, lineWidth: 0.7, lineColor: P.line }] },
  ], margin: [0, 16, 0, 7], unbreakable: true });
  const body = (t) => { const ps = paras(t); return ps.length ? ps.map((p) => ({ text: p, alignment: 'justify', margin: [0, 0, 0, 7], lineHeight: 1.3 })) : [{ text: ' ' }]; };
  const lineTbl = { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => P.line, vLineColor: () => P.line, paddingLeft: () => 9, paddingRight: () => 9, paddingTop: () => 5, paddingBottom: () => 5 };

  const C = [hero, h2(1, S.infoTitle), { table: { widths: ['36%', '*'], body: S.info.map((x) => [{ text: x.k, bold: true, color: P.main, fillColor: P.soft, margin: blank ? [0, 5, 0, 5] : 0 }, { text: blank ? ' ' : (x.v || ' ') }]) }, layout: lineTbl }];
  S.sections.forEach((s, i) => { C.push(h2(i + 2, s.t)); C.push(...(blank ? [lines(7)] : body(s.b))); });
  C.push(h2(S.sections.length + 2, S.syor.t));
  const sy = [];
  if (blank) { sy.push({ text: S.syor.lab.toUpperCase(), color: P.accent, bold: true, fontSize: 7.5, characterSpacing: 1.2 }, lines(2, W - 36), lines(6, W - 36)); }
  else if (S.syor.factors.length) { sy.push({ text: S.syor.lab.toUpperCase(), color: P.accent, bold: true, fontSize: 7.5, characterSpacing: 1.2 }); sy.push({ text: S.syor.factors.join('   •   '), color: P.main, bold: true, fontSize: 9.5, margin: [0, 3, 0, 8] }); }
  if (!blank) sy.push(...body(S.syor.b));
  C.push({ table: { widths: ['*'], body: [[{ stack: sy, fillColor: P.soft }]] }, layout: { hLineWidth: () => 0, vLineWidth: (i) => (i === 0 ? 4 : 0), vLineColor: () => P.accent, paddingLeft: () => 16, paddingRight: () => 16, paddingTop: () => 12, paddingBottom: () => 6 } });
  const signCell = (g) => ({ stack: [{ text: g.t.toUpperCase(), bold: true, color: P.main, fontSize: 8.5, characterSpacing: 1, margin: [0, 0, 0, 8] }, ...g.f.flatMap((x) => {
    const big = /tandatangan/i.test(x.k);
    return [{ text: x.k, fontSize: 8.5, color: '#52606D' }, { text: blank ? ' ' : (x.v || ' '), fontSize: 9.5, margin: [0, big ? 18 : 6, 0, 1] }, { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 208, y2: 0, lineWidth: 0.6, lineColor: '#9AA5B1' }], margin: [0, 0, 0, 10] }];
  })] });
  C.push({ table: { widths: ['*', '*'], body: [[signCell(S.sign[0]), signCell(S.sign[1])]] }, layout: { ...lineTbl, paddingLeft: () => 12, paddingRight: () => 12, paddingTop: () => 12, paddingBottom: () => 2 }, margin: [0, 18, 0, 0], unbreakable: true });

  if (blank) {
    C.push({ stack: [{ text: S.apxTitle.toUpperCase(), bold: true, color: P.main, fontSize: 11.5 }, { canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.6, lineColor: P.main }] }], pageBreak: 'before', margin: [0, 0, 0, 14] });
    [1, 2].forEach((n) => C.push({ stack: [
      { canvas: [{ type: 'rect', x: 0, y: 0, w: W, h: 250, r: 6, lineWidth: 0.8, lineColor: P.line, dash: { length: 5, space: 4 } }] },
      { text: 'Tampal gambar di sini', color: '#9AA5B1', fontSize: 10, alignment: 'center', relativePosition: { x: 0, y: -132 } },
      { columns: [{ text: `Gambar ${n}:`, bold: true, color: P.main, fontSize: 9.5, width: 'auto', margin: [0, 10, 6, 0] }, lines(1, W - 60, 20)], margin: [0, 6, 0, 16] },
    ], unbreakable: true }));
  }
  for (let i = 0; !blank && i < S.photos.length; i += 2) {
    C.push({ stack: [{ text: S.apxTitle.toUpperCase() + (i ? ' (SAMBUNGAN)' : ''), bold: true, color: P.main, fontSize: 11.5 }, { canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.6, lineColor: P.main }] }], pageBreak: 'before', margin: [0, 0, 0, 14] });
    S.photos.slice(i, i + 2).forEach((p, j) => {
      C.push({ stack: [
        { image: p.src, fit: [W, 262], alignment: 'center' },
        { text: [{ text: `Gambar ${i + j + 1}:  `, bold: true, color: P.main }, p.cap || ''], fontSize: 9.5, margin: [0, 6, 0, 18], alignment: 'justify' },
      ], unbreakable: true });
    });
  }
  const doc = {
    pageSize: 'A4', pageMargins: [56.7, 51, 56.7, 56.7], content: C,
    defaultStyle: { font: 'Roboto', fontSize: 10.5, color: '#1F2933', lineHeight: 1.15 },
    footer: (cur, tot) => ({ columns: [{ text: footerText(), color: '#7B8794' }, { text: `Halaman ${cur} / ${tot}`, alignment: 'right', color: P.main, bold: true }], fontSize: 7.5, margin: [56.7, 22, 56.7, 0] }),
    info: { title: blank ? `${S.header.title} - Borang Kosong` : `${S.header.title} - ${nm}`, author: S.header.org, subject: S.header.sub },
  };
  return new Promise((res) => pdfMake.createPdf(doc).getBlob(res));
}

/* ---------- Word (docx) ---------- */
function b64ToBytes(dataUrl) { const b = atob(dataUrl.split(',')[1]); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
async function buildDocx(blank = false) {
  const D = window.docx, P = palette(), hx = (c) => c.replace('#', ''), nm = blank ? '' : studentName(), lg = await logoData();
  const badge = lg ? lg.src : null;
  const lgSc = lg ? Math.min(150 / lg.w, 122 / lg.h) : 0; const LGW = 2500;
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, ImageRun, BorderStyle, Footer, PageNumber, TabStopType, PageBreak, VerticalAlign } = D;
  const FONT = 'Calibri';
  const run = (text, o = {}) => new TextRun({ text, font: FONT, size: Math.round((o.size || 10.5) * 2), bold: o.bold, color: o.color ? hx(o.color) : undefined, characterSpacing: o.sp });
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const noB = { top: none, bottom: none, left: none, right: none };
  const ln = (c = P.line, s = 6) => ({ style: BorderStyle.SINGLE, size: s, color: hx(c) });
  const allB = { top: ln(), bottom: ln(), left: ln(), right: ln() };
  const shade = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: hx(c) });
  const W = 9638; // 170 mm dalam twip
  const just = (text) => new Paragraph({ children: [run(text)], alignment: AlignmentType.JUSTIFIED, spacing: { after: 140, line: 312 } });
  const body = (t) => { const ps = paras(t); return ps.length ? ps.map(just) : [new Paragraph('')]; };
  // Garisan kosong untuk ditulis tangan (mod borang kosong)
  const wlines = (n, w = W) => {
    const ul = { style: BorderStyle.SINGLE, size: 4, color: 'B8C0C8' };
    return [new Table({ width: { size: w, type: WidthType.DXA }, columnWidths: [w],
      borders: { top: none, left: none, right: none, bottom: ul, insideHorizontal: ul, insideVertical: none },
      rows: Array.from({ length: n }, (_, k) => new TableRow({ height: { value: 440, rule: 'exact' }, children: [new TableCell({ width: { size: w, type: WidthType.DXA }, borders: { top: k ? ul : none, bottom: ul, left: none, right: none }, children: [new Paragraph('')] })] })) })];
  };
  const h2 = (n, t) => new Paragraph({ children: [run(`${n}.  `, { size: 12, bold: true, color: P.accent }), run((t || '').toUpperCase(), { size: 12, bold: true, color: P.main })], spacing: { before: 280, after: 120 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: hx(P.line), space: 3 } } });

  const heroKids = [
    new Paragraph({ children: [run(S.header.org.toUpperCase(), { size: 8.5, bold: true, color: P.tint, sp: 20 })], spacing: { before: 120 } }),
    new Paragraph({ children: [run(S.header.title, { size: 22, bold: true, color: '#FFFFFF' })], spacing: { before: 60, after: 40 } }),
    new Paragraph({ children: [run(S.header.sub + (nm ? '  ·  ' + nm : ''), { size: 10.5, color: '#F3E9EA' })], spacing: { after: 140 } }),
  ];
  const heroCells = [new TableCell({ children: heroKids, shading: shade(P.main), borders: noB, margins: { left: 300, right: 200, top: 120, bottom: 120 }, verticalAlign: VerticalAlign.CENTER, width: { size: badge ? W - LGW : W, type: WidthType.DXA } })];
  if (badge) heroCells.push(new TableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: /^data:image\/jpe?g/.test(badge) ? 'jpg' : 'png', data: b64ToBytes(badge), transformation: { width: Math.round(lg.w * lgSc), height: Math.round(lg.h * lgSc) } })] })], shading: shade(P.main), borders: noB, margins: { left: 80, right: 240, top: 120, bottom: 120 }, verticalAlign: VerticalAlign.CENTER, width: { size: LGW, type: WidthType.DXA } }));
  const K = [new Table({ rows: [new TableRow({ children: heroCells })], width: { size: W, type: WidthType.DXA }, columnWidths: badge ? [W - LGW, LGW] : [W], borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none } })];

  K.push(h2(1, S.infoTitle));
  K.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [3470, W - 3470], rows: S.info.map((x) => new TableRow({ children: [
    new TableCell({ children: [new Paragraph({ children: [run(x.k, { size: 10, bold: true, color: P.main })], spacing: { before: 60, after: 60 } })], shading: shade(P.soft), borders: allB, margins: { left: 140, right: 140 }, width: { size: 3470, type: WidthType.DXA } }),
    new TableCell({ children: [new Paragraph({ children: [run(blank ? '' : (x.v || ''), { size: 10 })], spacing: { before: blank ? 120 : 60, after: blank ? 120 : 60 } })], borders: allB, margins: { left: 140, right: 140 }, width: { size: W - 3470, type: WidthType.DXA } }),
  ] })) }));
  S.sections.forEach((s, i) => { K.push(h2(i + 2, s.t)); K.push(...(blank ? wlines(7) : body(s.b))); });
  K.push(h2(S.sections.length + 2, S.syor.t));
  const sy = [];
  if (blank) { sy.push(new Paragraph({ children: [run(S.syor.lab.toUpperCase(), { size: 8, bold: true, color: P.accent, sp: 16 })], spacing: { before: 100 } }), ...wlines(2, W - 600), new Paragraph({ spacing: { after: 60 } }), ...wlines(6, W - 600), new Paragraph({ spacing: { after: 60 } })); }
  else if (S.syor.factors.length) { sy.push(new Paragraph({ children: [run(S.syor.lab.toUpperCase(), { size: 8, bold: true, color: P.accent, sp: 16 })], spacing: { before: 100 } })); sy.push(new Paragraph({ children: [run(S.syor.factors.join('   •   '), { size: 9.5, bold: true, color: P.main })], spacing: { after: 120 } })); }
  if (!blank) sy.push(...body(S.syor.b));
  K.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ children: [new TableCell({ children: sy, shading: shade(P.soft), borders: { ...noB, left: { style: BorderStyle.SINGLE, size: 36, color: hx(P.accent) } }, margins: { left: 280, right: 280, top: 100, bottom: 60 }, width: { size: W, type: WidthType.DXA } })] })] }));
  K.push(new Paragraph({ spacing: { after: 200 } }));
  const half = Math.floor(W / 2);
  const signCell = (g) => new TableCell({ borders: allB, margins: { left: 200, right: 200, top: 140, bottom: 80 }, width: { size: half, type: WidthType.DXA }, children: [
    new Paragraph({ children: [run(g.t.toUpperCase(), { size: 8.5, bold: true, color: P.main, sp: 14 })], spacing: { after: 120 } }),
    ...g.f.flatMap((x) => [
      new Paragraph({ children: [run(x.k, { size: 8.5, color: '#52606D' })], spacing: { before: 80 } }),
      new Paragraph({ children: [run(blank ? ' ' : (x.v || ' '), { size: 9.5 })], spacing: { before: /tandatangan/i.test(x.k) ? 360 : 100 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '9AA5B1', space: 2 } } }),
    ]),
  ] });
  K.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [half, W - half], rows: [new TableRow({ cantSplit: true, children: [signCell(S.sign[0]), signCell(S.sign[1])] })] }));

  if (blank) {
    K.push(new Paragraph({ children: [new PageBreak(), run(S.apxTitle.toUpperCase(), { size: 12, bold: true, color: P.main })], spacing: { after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: hx(P.main), space: 3 } } }));
    const dash = { style: BorderStyle.DASHED, size: 6, color: hx(P.line) };
    [1, 2].forEach((n) => {
      K.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ height: { value: 4900, rule: 'exact' }, cantSplit: true, children: [new TableCell({ borders: { top: dash, bottom: dash, left: dash, right: dash }, verticalAlign: VerticalAlign.CENTER, width: { size: W, type: WidthType.DXA }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run('Tampal gambar di sini', { size: 10, color: '#9AA5B1' })] })] })] })] }));
      K.push(new Paragraph({ spacing: { before: 160, after: 320 }, children: [run(`Gambar ${n}:  `, { size: 9.5, bold: true, color: P.main }), run('_'.repeat(70), { size: 9.5, color: '#B8C0C8' })] }));
    });
  }
  for (let i = 0; !blank && i < S.photos.length; i += 2) {
    K.push(new Paragraph({ children: [new PageBreak(), run(S.apxTitle.toUpperCase() + (i ? ' (SAMBUNGAN)' : ''), { size: 12, bold: true, color: P.main })], spacing: { after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: hx(P.main), space: 3 } } }));
    S.photos.slice(i, i + 2).forEach((p, j) => {
      const maxW = 620, maxH = 340; const sc = Math.min(maxW / p.w, maxH / p.h);
      K.push(new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, children: [new ImageRun({ type: 'jpg', data: b64ToBytes(p.src), transformation: { width: Math.round(p.w * sc), height: Math.round(p.h * sc) } })] }));
      K.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { before: 80, after: 280 }, children: [run(`Gambar ${i + j + 1}:  `, { size: 9.5, bold: true, color: P.main }), run(p.cap || '', { size: 9.5 })] }));
    });
  }
  const doc = new Document({
    creator: S.header.org, title: blank ? `${S.header.title} - Borang Kosong` : `${S.header.title} - ${nm}`,
    styles: { default: { document: { run: { font: FONT, size: 21 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1020, bottom: 1020, left: 1134, right: 1134 } } },
      footers: { default: new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: W }], children: [run(footerText(), { size: 7.5, color: '#7B8794' }), new TextRun({ font: FONT, size: 15, bold: true, color: hx(P.main), children: ['\tHalaman ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES] })] })] }) },
      children: K,
    }],
  });
  return Packer.toBlob(doc);
}

/* ---------- Simpan kedua-dua ---------- */
function fileBase() {
  const nm = studentName().replace(/\(.*?\)/g, '').trim() || 'Tanpa_Nama';
  return ('Laporan_Siasatan_' + nm).replace(/[^\p{L}\p{N}]+/gu, '_').replace(/_+$/, '').slice(0, 90);
}
function download(blob, name) { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
const DESK = window.desktopApp && window.desktopApp.isDesktop ? window.desktopApp : null;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobile = () => isIOS() || /Android|Mobi/i.test(navigator.userAgent);
const photoFiles = (base) => S.photos.map((p, i) => new File([b64ToBytes(p.src)], `${base}_Gambar_${i + 1}.jpg`, { type: 'image/jpeg' }));

// Hantar fail ke peranti: Windows terus ke Documents\Data Sistem Siasatan, iPhone kongsi ke Fail,
// Android/komputer muat turun. withPhotos: gambar lampiran disimpan juga (Galeri / folder Gambar).
async function deliver(items, msgOk, base, withPhotos) {
  if (DESK) {
    const files = await Promise.all(items.map(async ([b, n, t]) => ({ name: n, kind: t === PDF_T ? 'pdf' : 'word', data: new Uint8Array(await b.arrayBuffer()) })));
    if (withPhotos) files.push(...S.photos.map((p, i) => ({ name: `Gambar_${i + 1}.jpg`, kind: 'gambar', sub: base, overwrite: true, data: b64ToBytes(p.src) })));
    const r = await DESK.saveFiles(files);
    showSaved(`Disimpan dalam folder ${r.root}`, [{ t: 'Buka folder', f: () => DESK.openFolder() }]);
    return;
  }
  const files = items.map(([b, n, t]) => new File([b], n, { type: t }));
  if (isIOS() && navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title: base }); } catch (e) { if (e.name === 'AbortError') return; items.forEach(([b, n], i) => setTimeout(() => download(b, n), i * 700)); }
    if (withPhotos && S.photos.length) showSaved('Fail sedia dalam Fail. Simpan gambar ke Galeri pula:', [{ t: 'Simpan gambar ke Galeri', f: () => shareToGallery(base) }]);
    else toast('Pilih "Simpan ke Fail" dan folder Data Sistem Siasatan.');
    return;
  }
  items.forEach(([b, n], i) => setTimeout(() => download(b, n), i * 700));
  if (withPhotos && isMobile() && S.photos.length) {
    photoFiles(base).forEach((f, i) => setTimeout(() => download(f, f.name), 1400 + i * 500));
    showSaved('Fail disimpan dalam Fail (folder Download). Gambar disimpan ke Galeri.', []);
    return;
  }
  toast(msgOk);
}
const PDF_T = 'application/pdf', DOCX_T = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
async function withBusy(text, fn) {
  const busy = $('#busy'); busy.querySelector('p').textContent = text; busy.classList.add('show');
  try { await fn(); } catch (e) { console.error(e); toast('Gagal menyimpan: ' + e.message, 5000); } finally { busy.classList.remove('show'); }
}
function saveReport(kind = 'both') {
  const label = kind === 'pdf' ? 'PDF' : kind === 'docx' ? 'Word' : 'PDF dan Word';
  return withBusy(`Menyediakan ${label}…`, async () => {
    await libs();
    const base = fileBase(), items = [];
    if (kind !== 'docx') items.push([await buildPdf(), base + '.pdf', PDF_T]);
    if (kind !== 'pdf') items.push([await buildDocx(), base + '.docx', DOCX_T]);
    $('#busy').classList.remove('show');
    await deliver(items, `${label} dimuat turun`, base, true);
  });
}
const saveBoth = () => saveReport('both');
function saveBlank(kind = 'pdf') {
  const label = kind === 'pdf' ? 'PDF' : 'Word';
  return withBusy(`Menyediakan ${label} borang kosong…`, async () => {
    await libs();
    const base = ('Borang_Kosong_' + (S.header.title || 'Laporan')).replace(/[^\p{L}\p{N}]+/gu, '_').replace(/_+$/, '');
    const item = kind === 'pdf' ? [await buildPdf(true), base + '.pdf', PDF_T] : [await buildDocx(true), base + '.docx', DOCX_T];
    $('#busy').classList.remove('show');
    await deliver([item], `${label} borang kosong dimuat turun`, base, false);
  });
}
async function shareToGallery(base) {
  const files = photoFiles(base);
  try { if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  files.forEach((f, i) => setTimeout(() => download(f, f.name), i * 500));
}
function showSaved(msg, acts) {
  let d = $('#savedBox');
  if (!d) { d = document.createElement('div'); d.id = 'savedBox'; d.className = 'saved'; d.setAttribute('role', 'status'); document.body.appendChild(d); }
  d.innerHTML = `<p>${esc(msg)}</p><div>${acts.map((a, i) => `<button class="btn small primary" data-i="${i}">${esc(a.t)}</button>`).join('')}<button class="btn small" data-x>Tutup</button></div>`;
  d.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i !== undefined) acts[+b.dataset.i].f(); d.classList.remove('show'); };
  d.classList.add('show'); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('show'), 15000);
}

/* ---------- Kemas kini automatik ---------- */
function autoUpdate() {
  if (location.protocol === 'file:') return;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && navigator.serviceWorker.controller) { reloaded = true; safeReload(); } });
  }
  let cur = null;
  const check = async () => {
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); const v = (await r.json()).version;
      if (cur === null) cur = v; else if (v !== cur) { cur = v; navigator.serviceWorker?.getRegistration().then((g) => g && g.update()); safeReload(); }
    } catch {}
  };
  check(); setInterval(check, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  window.addEventListener('online', check);
}
let lastInput = Date.now();
document.addEventListener('input', () => { lastInput = Date.now(); }, true);
async function safeReload() {
  clearTimeout(saveT); try { await DB.set('draft', S); } catch {}
  const go = () => { if (document.hidden || Date.now() - lastInput > 2500) location.reload(); else setTimeout(go, 1000); };
  toast('Versi terbaharu dimuatkan…', 2500); go();
}

/* ---------- Mula ---------- */
(async () => {
  document.body.dataset.tab = 'form';
  try {
    const d = await DB.get('draft');
    if (d && d.v === 1) { d.v = 2; if (!d.logo) d.logo = 'default'; }
    if (d && d.v === 2) S = Object.assign(blank(), d);
  } catch {}
  if (DESK) {
    const b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'btnFolder'; b.title = 'Buka folder Data Sistem Siasatan';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3 6a2 2 0 0 1 2-2h4.6l2 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span>Folder Data</span>';
    b.addEventListener('click', () => DESK.openFolder()); $('.actions').prepend(b);
  }
  renderForm(); bindPager(); renderPreview(); bind(); autoUpdate();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => renderPreview());
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
  idle(() => libs().catch(() => {}));
})();
})();
