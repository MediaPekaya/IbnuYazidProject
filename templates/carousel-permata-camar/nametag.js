/* ============================================================
   MedSoc Permata Camar — Jana Name Tag (tab ke-4)
   - Name tag KECIL untuk program (3 saiz, maksimum ¾ saiz duit kertas)
   - Gambar latar + overlay peach (pekat di bawah, makin ke atas makin pudar)
   - Logo PNG (strok putih) + khat Jawi: hitam bila latar cerah, putih bila latar gelap
   - Pilih fon, warna; pilih tag tertentu atau semua → terus jadi PDF (bukan gambar)
   - Setiap kali PDF dijana: direkod dalam Sejarah Name Tag (tarikh + nama yang dijana)
   ============================================================ */
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  if (!$('pane-nametag')) return;
  const CFG = root.CAMAR_CONFIG || {};
  const CC = root.CamarCarousel || {};
  const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const note = (m) => { const t = $('toast'); if (!t) return; $('toastMsg').textContent = m; $('toastUndo').hidden = true; t.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => t.classList.remove('on'), 2400); };
  const busy = (d) => { root.__camarBusy = Math.max(0, (root.__camarBusy || 0) + d); };
  const tick = () => new Promise(r => setTimeout(r, 0));

  /* ---------------- Saiz (mm) ---------------- */
  // Ikut saiz kad dalam bekas PVC name badge (arahan user; kod model bekas di kedai)
  const SIZES = {
    '2829': { w: 95, h: 55 },
    '2834': { w: 96, h: 60 },
    '2833': { w: 104, h: 71 },
    '2828': { w: 57, h: 90 },
    '2831': { w: 62, h: 97 },
    '2832': { w: 70, h: 102 },
    '2835': { w: 77, h: 102 },
    '2830': { w: 94, h: 141 }
  };
  const SIZE0 = '2829';
  // tetapan lama (s/m/l + orientasi) → saiz PVC terdekat
  const normSize = (o) => { if (o && !SIZES[o.size]) o.size = o.orient === 'v' ? '2828' : SIZE0; if (o) o.orient = SIZES[o.size].w >= SIZES[o.size].h ? 'h' : 'v'; return o; };
  /* ---------------- Fon ---------------- */
  const FONTS = [
    { f: 'Poppins', w: 700, p: 600, lbl: 'Poppins — moden' },
    { f: 'Playfair Display', w: 700, p: 700, lbl: 'Playfair Display — elegan' },
    { f: 'Montserrat', w: 700, p: 600, g: 'Montserrat:wght@600;700', lbl: 'Montserrat — tegas' },
    { f: 'Nunito', w: 800, p: 700, g: 'Nunito:wght@700;800', lbl: 'Nunito — mesra' },
    { f: 'Fredoka', w: 600, p: 500, g: 'Fredoka:wght@500;600', lbl: 'Fredoka — ceria (budak)' },
    { f: 'Oswald', w: 600, p: 500, g: 'Oswald:wght@500;600', lbl: 'Oswald — padat' },
    { f: 'Bebas Neue', w: 400, p: 400, g: 'Bebas+Neue', lbl: 'Bebas Neue — tajuk besar' },
    { f: 'Lora', w: 700, p: 600, g: 'Lora:wght@600;700', lbl: 'Lora — klasik' },
    { f: 'Merriweather', w: 900, p: 700, g: 'Merriweather:wght@700;900', lbl: 'Merriweather — serif tebal' },
    { f: 'Dancing Script', w: 700, p: 600, g: 'Dancing+Script:wght@600;700', lbl: 'Dancing Script — tulisan tangan' },
    { f: 'Great Vibes', w: 400, p: 400, g: 'Great+Vibes', lbl: 'Great Vibes — kaligrafi' }
  ];
  const fontOf = (name) => FONTS.find(x => x.f === name) || FONTS[0];
  const fontP = {};
  function ensureFont(name) {
    const F = fontOf(name);
    if (fontP[F.f]) return fontP[F.f];
    if (F.g && !document.querySelector(`link[data-ntfont="${F.f}"]`)) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.ntfont = F.f;
      l.href = `https://fonts.googleapis.com/css2?family=${F.g}&display=swap`; document.head.append(l);
    }
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const load = async () => {
      for (let i = 0; i < 20; i++) {   // stylesheet Google perlu dimuat dahulu
        try { const r = await document.fonts.load(`${F.w} 40px "${F.f}"`); await document.fonts.load(`${F.p} 40px "${F.f}"`); if (r && r.length) return true; } catch (e) { /* cuba lagi */ }
        if (!F.g) return true;
        await wait(250);
      }
      return false;
    };
    return (fontP[F.f] = Promise.race([load(), wait(6000).then(() => false)]));
  }

  /* ---------------- Tetapan (disimpan) ---------------- */
  const KEY = 'camar.nt';
  const DEF = {
    names: '', prog: 'MINGGU ORIENTASI', size: SIZE0, orient: 'h', upper: false,
    fName: 'Poppins', fProg: 'Poppins', cName: '#4A000A', cProg: '#6E0F17',
    peach: '#FFCBA4', peachA: 92, photoA: 100, zoom: 100, px: 50, py: 50,
    logo: 'both', jawiCol: 'auto', stroke: true, frame: true,
    // gaya reka bentuk (arahan user: ikut contoh kad seminar / panel tegak, warna maroon)
    style: 'seminar', accent: '#6E0F17', script: 'Peserta', ghost: 'ORIENTASI', role: '', year: (() => { const d = new Date(); return String(d.getFullYear() + (d.getMonth() >= 9 ? 1 : 0)); })(), fScript: 'Great Vibes',
    pdf: 'a4', gap: 0, cut: true, off: [],
    img: { photo: null, logo: null, jawi: null, logo2: null }
  };
  let S = normSize((() => { try { const o = JSON.parse(localStorage.getItem(KEY)); return Object.assign({}, DEF, o || {}, { img: Object.assign({}, DEF.img, (o && o.img) || {}) }); } catch (e) { return JSON.parse(JSON.stringify(DEF)); } })());
  let saveT;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* penuh */ } }, 250); };

  /* ---------------- Gambar (disimpan dalam IndexedDB Sejarah) ---------------- */
  const db = () => root.CamarSejarah && root.CamarSejarah.db;
  const IMG = { photo: null, logo: null, jawi: null, logo2: null };   // HTMLImageElement / ImageBitmap
  let DEF_LOGO = null, KHAT = null;
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Gambar gagal dibuka')); i.src = src; });
  const blobImg = async (blob) => { const u = URL.createObjectURL(blob); try { const i = await loadImg(u); return i; } finally { setTimeout(() => URL.revokeObjectURL(u), 4000); } };
  const newId = () => 'nt-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  async function putBlob(id, blob) { const d = db(); if (d) try { await d.put('blobs', blob, id); } catch (e) { /* abaikan */ } }
  async function getBlob(id) { const d = db(); if (!d || !id) return null; try { return await d.get('blobs', id); } catch (e) { return null; } }
  const isPng = async (file) => { const b = new Uint8Array(await file.slice(0, 8).arrayBuffer()); return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47; };
  const canvasBlob = (c, type, q) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('Gagal menyimpan gambar')), type, q));
  function fit(img, max) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  }
  // Strok / garis luar di sekeliling bentuk PNG (ikut lutsinar)
  function outline(src, r, color) {
    const w = src.width, h = src.height, p = Math.ceil(r) + 2;
    const m = document.createElement('canvas'); m.width = w + 2 * p; m.height = h + 2 * p;
    const mx = m.getContext('2d');
    const n = 24;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; mx.drawImage(src, p + Math.cos(a) * r, p + Math.sin(a) * r); }
    mx.drawImage(src, p, p);   // isi celah tengah
    mx.globalCompositeOperation = 'source-in'; mx.fillStyle = color; mx.fillRect(0, 0, m.width, m.height);
    mx.globalCompositeOperation = 'source-over'; mx.drawImage(src, p, p);
    return m;
  }
  function tint(src, color) {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c;
  }
  const PROC = {};   // cache logo diproses
  function procLogo(which) {
    const im = IMG[which]; if (!im) return null;
    const k = which + (S.stroke ? ':s' : '');
    if (PROC[which] && PROC[which].k === k && PROC[which].src === im) return PROC[which].c;
    const base = fit(im, 900);
    const c = S.stroke ? outline(base, Math.max(base.width, base.height) * 0.028, '#ffffff') : base;
    PROC[which] = { k, src: im, c }; return c;
  }
  async function loadDefaults() {
    try { DEF_LOGO = await loadImg(CFG.logo || 'aset/logo-camar.png'); } catch (e) { DEF_LOGO = null; }
    try {
      const svg = await (await fetch(CFG.khat || 'aset/khat-camar-maroon.svg')).text();
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      const vb = (doc.documentElement.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
      const paths = [...doc.querySelectorAll('path')].map(p => new Path2D(p.getAttribute('d')));
      if (paths.length && vb.length === 4) KHAT = { paths, x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
    } catch (e) { KHAT = null; }
  }
  async function loadSaved() {
    for (const k of Object.keys(IMG)) {
      IMG[k] = null;
      const b = await getBlob(S.img[k]);
      if (b) try { IMG[k] = await blobImg(b); } catch (e) { IMG[k] = null; }
    }
  }

  /* ---------------- Senarai nama ---------------- */
  const people = () => S.names.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(line => {
    const [n, ...r] = line.split(/\s*[|\t;]\s*/);
    return { line, nama: (n || '').replace(/\s+/g, ' ').trim(), grp: r.filter(Boolean).join(' · ').trim() };
  }).filter(p => p.nama);
  const isOn = (p) => !S.off.includes(p.line);
  const dims = () => { const z = SIZES[S.size] || SIZES[SIZE0]; return { w: z.w, h: z.h }; };
  const SAMPLE = { line: '', nama: 'Nama Pelajar', grp: '' };

  /* ---------------- Lukisan ---------------- */
  const hexRgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); const n = m ? parseInt(m[1], 16) : 0xFFCBA4; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function roundRect(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
  function lumAt(x, X, Y, W, H) {
    try {
      X = Math.max(0, Math.floor(X)); Y = Math.max(0, Math.floor(Y)); W = Math.max(1, Math.min(x.canvas.width - X, Math.ceil(W))); H = Math.max(1, Math.min(x.canvas.height - Y, Math.ceil(H)));
      const d = x.getImageData(X, Y, W, H).data; let s = 0, n = 0;
      const step = Math.max(4, Math.floor(d.length / 4 / 4000) * 4);
      for (let i = 0; i < d.length; i += step) { s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++; }
      return n ? s / n / 255 : 1;
    } catch (e) { return 1; }
  }
  // Susunan kepala: logo (kiri) · khat Jawi · logo tambahan — di tengah
  function headerItems() {
    const it = [], mode = S.logo;
    if (mode === 'none') return it;
    const L = IMG.logo ? procLogo('logo') : DEF_LOGO;
    if ((mode === 'both' || mode === 'logo') && L) it.push({ t: 'logo', src: L, ar: (L.naturalWidth || L.width) / (L.naturalHeight || L.height) });
    if (mode === 'both' || mode === 'jawi') {
      if (IMG.jawi) it.push({ t: 'jawi', img: IMG.jawi, ar: IMG.jawi.naturalWidth / IMG.jawi.naturalHeight });
      else if (KHAT) it.push({ t: 'jawi', ar: KHAT.w / KHAT.h });
    }
    const L2 = IMG.logo2 ? procLogo('logo2') : null;
    if (L2) it.push({ t: 'logo', src: L2, ar: L2.width / L2.height });
    return it;
  }
  function layout(W, H) {
    const land = W >= H, items = headerItems(), M = Math.min(W, H);
    const pad = M * 0.1;
    const L = { land, items, boxes: [], hb: M * 0.07 };
    if (items.length) {
      if (land) {
        const top = H * 0.08, hh = H * 0.27, gap = hh * 0.14, onlyJ = items.every(i => i.t === 'jawi');
        const hts = items.map(i => i.t === 'jawi' ? hh * (onlyJ ? 0.6 : 0.46) : hh);
        let tw = items.reduce((a, it, i) => a + hts[i] * it.ar, 0) + gap * (items.length - 1);
        const s = Math.min(1, (W - 2 * pad) / tw); tw *= s;
        let x = (W - tw) / 2;
        items.forEach((it, i) => { const h = hts[i] * s, w = h * it.ar; L.boxes.push({ it, x, y: top + (hh - h) / 2, w, h }); x += w + gap * s; });
        L.hb = top + hh;
      } else {
        const maxW = W - 2 * pad, top = H * 0.055;
        const logos = items.filter(i => i.t === 'logo'), jawi = items.find(i => i.t === 'jawi');
        let y = top;
        if (logos.length) {
          const gap = W * 0.05, hh0 = H * 0.2;
          let tw = logos.reduce((a, it) => a + hh0 * it.ar, 0) + gap * (logos.length - 1);
          const s = Math.min(1, maxW / tw), h = hh0 * s; tw *= s;
          let x = (W - tw) / 2;
          logos.forEach(it => { const w = h * it.ar; L.boxes.push({ it, x, y, w, h }); x += w + gap * s; });
          y += h + H * 0.025;
        }
        if (jawi) {
          const w = Math.min(maxW, H * (logos.length ? 0.095 : 0.13) * jawi.ar), h = w / jawi.ar;
          L.boxes.push({ it: jawi, x: (W - w) / 2, y, w, h }); y += h;
        }
        L.hb = y;
      }
    }
    // teks
    L.progFs = M * 0.085;
    L.progY = H - (land ? H * 0.13 : H * 0.075);
    L.grpFs = M * 0.068;
    L.grpY = L.progY - (land ? H * 0.13 : H * 0.075);
    L.nameTop = L.hb + M * (items.length ? 0.06 : 0.04);
    L.nameW = W - 2 * pad * (land ? 1 : 0.7);
    L.maxLines = land ? 2 : 3;
    L.nameCap = M * (land ? 0.25 : 0.2);
    return L;
  }
  function drawKhat(x, b, k, color) {
    // x dalam unit mm (transform k); garis luar warna bertentangan supaya jelas di atas apa-apa latar
    const halo = color === '#ffffff' ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.92)';
    x.save();
    if (b.it.img) {
      const base = fit(b.it.img, 1400);
      const src = S.jawiCol === 'asal' ? base : tint(base, color);
      const o = outline(src, Math.max(src.width, src.height) * 0.012, halo);
      const r = b.w / src.width, p = (o.width - src.width) / 2;
      x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 0.6 * k;
      x.drawImage(o, b.x - p * r, b.y - p * r, o.width * r, o.height * r);
    } else {
      const s = b.h / KHAT.h;
      x.translate(b.x, b.y); x.scale(s, s); x.translate(-KHAT.x, -KHAT.y);
      x.lineJoin = 'round'; x.lineWidth = 0.7 / s; x.strokeStyle = halo;
      for (const p of KHAT.paths) x.stroke(p);
      x.fillStyle = color;
      for (const p of KHAT.paths) x.fill(p, 'nonzero');
    }
    x.restore();
  }
  // Lapisan tetap (sama untuk semua nama): latar, gambar, peach, bingkai, logo
  const STATIC = new Map();
  function staticSig() { return JSON.stringify([S.style, S.accent, S.script, S.ghost, S.year, S.prog, S.fProg, S.fScript, S.peach, S.peachA, S.photoA, S.zoom, S.px, S.py, S.logo, S.jawiCol, S.stroke, S.frame, S.img, !!DEF_LOGO, !!KHAT]); }
  function buildStatic(W, H, k) {
    const key = `${W}x${H}@${k.toFixed(3)}|${staticSig()}`;
    if (STATIC.has(key)) return STATIC.get(key);
    if (S.style === 'seminar' || S.style === 'panel') {
      const o = buildStyled(W, H, k);
      if (STATIC.size > 6) STATIC.delete(STATIC.keys().next().value);
      STATIC.set(key, o); return o;
    }
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(k, 0, 0, k, 0, 0);
    // 1 · latar krim + ornamen Islamik pudar
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FBF7F0'); g.addColorStop(0.5, '#F5EDE1'); g.addColorStop(1, '#EEE2CF');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (CC.drawOrnament) { x.save(); x.scale(0.1, 0.1); try { CC.drawOrnament(x, W * 10, H * 10, k / 10); } catch (e) { /* abaikan */ } x.restore(); }
    // 2 · gambar di atas latar
    const P = IMG.photo;
    if (P) {
      const iw = P.naturalWidth, ih = P.naturalHeight, s = Math.max(W / iw, H / ih) * (S.zoom / 100);
      const dw = iw * s, dh = ih * s;
      x.save(); x.globalAlpha = S.photoA / 100; x.drawImage(P, (W - dw) * S.px / 100, (H - dh) * S.py / 100, dw, dh); x.restore();
    }
    // 3 · overlay peach: pekat di bawah, makin ke atas makin pudar
    const [r, gg, b] = hexRgb(S.peach), a = S.peachA / 100, rgba = (v) => `rgba(${r},${gg},${b},${Math.max(0, Math.min(1, v)).toFixed(3)})`;
    const lg = x.createLinearGradient(0, H, 0, 0);
    lg.addColorStop(0, rgba(a)); lg.addColorStop(0.4, rgba(a * 0.9)); lg.addColorStop(0.72, rgba(a * 0.38)); lg.addColorStop(1, rgba(0));
    x.fillStyle = lg; x.fillRect(0, 0, W, H);
    // 4 · bingkai emas nipis
    const M = Math.min(W, H);
    if (S.frame) {
      const i = M * 0.05; roundRect(x, i, i, W - 2 * i, H - 2 * i, M * 0.035);
      x.lineWidth = 0.3; x.strokeStyle = 'rgba(176,141,36,0.95)'; x.stroke();
      const j = i + 0.55; roundRect(x, j, j, W - 2 * j, H - 2 * j, M * 0.028);
      x.lineWidth = 0.12; x.strokeStyle = 'rgba(176,141,36,0.6)'; x.stroke();
    }
    // 5 · logo + khat
    const L = layout(W, H);
    let jawiColor = '#111111';
    const jb = L.boxes.find(bx => bx.it.t === 'jawi');
    if (jb) {
      if (S.jawiCol === 'white') jawiColor = '#ffffff';
      else if (S.jawiCol === 'auto') jawiColor = lumAt(x, jb.x * k, jb.y * k, jb.w * k, jb.h * k) < 0.55 ? '#ffffff' : '#111111';
    }
    for (const bx of L.boxes) {
      if (bx.it.t === 'jawi') { drawKhat(x, bx, k, jawiColor); continue; }
      x.save(); x.shadowColor = 'rgba(60,0,8,0.35)'; x.shadowBlur = 0.9 * k; x.shadowOffsetY = 0.25 * k;
      x.drawImage(bx.it.src, bx.x, bx.y, bx.w, bx.h); x.restore();
    }
    const out = { c, L, jawiColor };
    if (STATIC.size > 6) STATIC.delete(STATIC.keys().next().value);
    STATIC.set(key, out);
    return out;
  }
  // Muat nama ke dalam kotak: pilih bilangan baris yang beri saiz fon paling besar
  function fitName(x, text, font, weight, maxW, maxH, maxLines, cap) {
    const words = text.split(/\s+/).filter(Boolean), base = 100;
    const meas = (t) => { x.font = `${weight} ${base}px "${font}", Poppins, sans-serif`; return x.measureText(t).width; };
    let best = null;
    const tryLines = (lines) => {
      const mw = Math.max(...lines.map(meas)) || 1;
      const fs = Math.min(cap, maxH / (lines.length * 1.1), base * maxW / mw);
      if (!best || fs > best.fs * (1 + 0.06 * (lines.length - best.lines.length))) best = { lines, fs };
    };
    tryLines([words.join(' ')]);
    const n = words.length;
    if (maxLines >= 2 && n >= 2) for (let i = 1; i < n; i++) tryLines([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
    if (maxLines >= 3 && n >= 3) for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) tryLines([words.slice(0, i).join(' '), words.slice(i, j).join(' '), words.slice(j).join(' ')]);
    return best;
  }
  /* ---------------- Gaya moden: "Jalur nama" & "Panel tegak" (ikut contoh user, warna maroon) ---------------- */
  const balance2 = (t) => {
    const w = t.split(/\s+/).filter(Boolean); if (w.length < 2) return [t];
    let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { d, l: [a, b] }; }
    return best.l;
  };
  const setLS = (x, px) => { if ('letterSpacing' in x) x.letterSpacing = `${Math.max(0, px).toFixed(2)}px`; };
  // saiz fon (px) supaya teks muat lebar maxW (px); em = jarak huruf
  function fitPx(x, text, fontFn, maxW, cap, em = 0) {
    let fs = cap;
    for (let i = 0; i < 4; i++) { x.font = fontFn(fs); setLS(x, fs * em); const w = x.measureText(text).width - fs * em; if (w <= maxW) break; fs *= (maxW / w) * 0.995; }
    x.font = fontFn(fs); setLS(x, fs * em);
    return fs;
  }
  // teks di tengah (px) — betulkan anjakan jarak huruf di hujung
  function ctext(x, t, cx, cy, fs, em, mode) {
    const o = fs * em / 2;
    if (mode === 'stroke') x.strokeText(t, cx + o, cy); else x.fillText(t, cx + o, cy);
  }
  const UP = (t) => String(t || '').trim().toLocaleUpperCase('ms-MY');
  function buildStyled(W, H, k) {
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext('2d', { willReadFrequently: true });
    const land = W >= H, M = Math.min(W, H), A = /^#[0-9a-f]{6}$/i.test(S.accent || '') ? S.accent : '#6E0F17';
    const [ar, ag, ab] = hexRgb(A), rgbaA = (a) => `rgba(${ar},${ag},${ab},${a})`;
    const mix = (t, a) => { const [r, g, b] = hexRgb(t); return `rgb(${Math.round(ar + (r - ar) * a)},${Math.round(ag + (g - ag) * a)},${Math.round(ab + (b - ab) * a)})`; };
    const FP = fontOf(S.fProg), FS = fontOf(S.fScript || 'Great Vibes');
    const fP = (px) => `${FP.w} ${px.toFixed(2)}px "${FP.f}", Poppins, sans-serif`;
    const fP2 = (px) => `${FP.p} ${px.toFixed(2)}px "${FP.f}", Poppins, sans-serif`;
    const fS = (px) => `${FS.w} ${px.toFixed(2)}px "${FS.f}", "Great Vibes", cursive`;
    const out = { c, jawiColor: '#111111', styled: S.style };
    const items = headerItems(), pad = M * 0.07;
    const T = (fn) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = 'center'; x.textBaseline = 'middle'; fn(); x.restore(); };
    x.setTransform(k, 0, 0, k, 0, 0);
    // latar krim + ornamen Islamik pudar
    x.fillStyle = '#FBF8F3'; x.fillRect(0, 0, W, H);
    if (CC.drawOrnament) { x.save(); x.scale(0.1, 0.1); try { CC.drawOrnament(x, W * 10, H * 10, k / 10); } catch (e) { /* abaikan */ } x.restore(); }
    const drawPhoto = (alpha, comp) => {
      const P = IMG.photo; if (!P || alpha <= 0) return;
      const iw = P.naturalWidth, ih = P.naturalHeight, s = Math.max(W / iw, H / ih) * (S.zoom / 100), dw = iw * s, dh = ih * s;
      x.save(); x.globalAlpha = Math.min(1, alpha); if (comp) x.globalCompositeOperation = comp;
      x.drawImage(P, (W - dw) * S.px / 100, (H - dh) * S.py / 100, dw, dh); x.restore();
    };
    const drawItem = (b) => {
      if (b.it.t === 'jawi') {
        let col = '#111111';
        if (S.jawiCol === 'white') col = '#ffffff';
        else if (S.jawiCol === 'auto') col = lumAt(x, b.x * k, b.y * k, b.w * k, b.h * k) < 0.55 ? '#ffffff' : '#111111';
        out.jawiColor = col; drawKhat(x, b, k, col); return;
      }
      x.save(); x.shadowColor = 'rgba(40,0,6,0.3)'; x.shadowBlur = 0.7 * k; x.shadowOffsetY = 0.2 * k;
      x.drawImage(b.it.src, b.x, b.y, b.w, b.h); x.restore();
    };
    // satu baris logo/khat dalam kotak X0..X1 (logo kekal kecil)
    const row = (list, X0, X1, y, h, align) => {
      if (!list.length) return [];
      const hs = list.map(it => it.t === 'jawi' ? h * 0.58 : h), gap = h * 0.25;
      let tw = list.reduce((a, it, i) => a + hs[i] * it.ar, 0) + gap * (list.length - 1);
      const s = Math.min(1, (X1 - X0) / tw); tw *= s;
      let cx = align === 'l' ? X0 : align === 'r' ? X1 - tw : (X0 + X1 - tw) / 2;
      return list.map((it, i) => { const hh = hs[i] * s, ww = hh * it.ar, b = { it, x: cx, y: y + (h - hh) / 2, w: ww, h: hh }; cx += ww + gap * s; return b; });
    };
    const year = String(S.year || '').trim(), ghost = UP(S.ghost), script = String(S.script || '').trim(), prog = UP(S.prog);

    if (S.style === 'panel') {
      /* ===== Panel tegak: panel maroon di kiri + teks besar tegak di kanan ===== */
      const m = M * 0.045, px1 = W * (land ? 0.73 : 0.74), py1 = H - m, pw = px1 - m;
      x.save(); roundRect(x, m, m, pw, py1 - m, M * 0.03); x.clip();
      x.fillStyle = A; x.fillRect(0, 0, W, H);
      drawPhoto((S.photoA / 100) * 0.55, 'luminosity');
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(255,255,255,0.07)'; x.beginPath(); x.moveTo(m, H * 0.66); x.lineTo(px1, H * 0.4); x.lineTo(px1, H * 0.56); x.lineTo(m, H * 0.84); x.closePath(); x.fill();
      x.restore();
      if (S.frame) { roundRect(x, m - 0.6, m - 0.6, pw + 1.2, py1 - m + 1.2, M * 0.035); x.lineWidth = 0.25; x.strokeStyle = 'rgba(176,141,36,0.9)'; x.stroke(); }
      // jalur kanan: logo kecil di atas + teks besar tegak (penuh & garis luar)
      const sx0 = px1 + M * 0.03, sx1 = W - m * 0.8, sw = sx1 - sx0;
      const logos = items.filter(i => i.t === 'logo'), jawi = items.find(i => i.t === 'jawi');
      let top = m;
      if (logos[0]) {
        const it = logos[0], h0 = Math.min(land ? H * 0.2 : H * 0.095, sw * 0.82 / it.ar), b = { it, x: (sx0 + sx1) / 2 - h0 * it.ar / 2, y: m + M * 0.02, w: h0 * it.ar, h: h0 };
        drawItem(b); top = b.y + h0 + M * 0.035;
      }
      if (ghost) T(() => {
        const avail = (py1 - top) * k, colW = sw / 2;
        const fs = fitPx(x, ghost, fP, avail, colW * 1.32 * k, 0.03);
        [0, 1].forEach(i => {
          x.save(); x.translate((sx0 + colW * (i + 0.5)) * k, (top + (py1 - top) / 2) * k); x.rotate(Math.PI / 2);
          if (i === 0) { x.fillStyle = A; ctext(x, ghost, 0, fs * 0.04, fs, 0.03); }
          else { x.strokeStyle = A; x.lineWidth = 0.28 * k; x.lineJoin = 'round'; ctext(x, ghost, 0, fs * 0.04, fs, 0.03, 'stroke'); }
          x.restore();
        });
      });
      // dalam panel: khat Jawi (+ logo kedua) di atas
      const inner0 = m + pad * 0.55, inner1 = px1 - pad * 0.55, cxp = (m + px1) / 2;
      const topItems = [...(jawi ? [jawi] : []), ...logos.slice(1)];
      let y = m + M * 0.05;
      if (topItems.length) { const hh = land ? H * 0.12 : H * 0.07, bx = row(topItems, land && year ? inner0 + (inner1 - inner0) * 0.3 : inner0, land && year ? inner1 - (inner1 - inner0) * 0.3 : inner1, y, hh, 'c'); bx.forEach(drawItem); y += hh + M * 0.03; }
      else y += M * 0.04;
      // tajuk: perkataan pertama besar, selebihnya kecil berjarak
      const words = prog.split(/\s+/).filter(Boolean), big = words[0] || '', small = words.slice(1).join(' ');
      const nameY = land ? H * 0.53 : H * 0.47, nameH = land ? H * 0.2 : H * 0.2;
      const scMM = script ? (land ? H * 0.12 : M * 0.14) : 0;
      T(() => {
        x.fillStyle = '#ffffff';
        let yy = y;
        if (big) {
          const room = Math.max(M * 0.06, (nameY - y - scMM * 1.05 - M * 0.03) * (small ? 0.7 : 0.95));
          const fs = Math.min(fitPx(x, big, fP, (inner1 - inner0) * k, Math.min(land ? H * 0.2 : M * 0.3, room) * k, 0.02), room * k);
          x.font = fP(fs); setLS(x, fs * 0.02);
          x.shadowColor = 'rgba(0,0,0,0.25)'; x.shadowOffsetY = 0.35 * k; x.shadowBlur = 0.5 * k;
          ctext(x, big, cxp * k, yy * k + fs * 0.52, fs, 0.02); yy += fs / k * 0.98;
          x.shadowColor = 'transparent';
          if (small) {
            const f2 = fitPx(x, small, fP2, (inner1 - inner0) * k, fs * 0.36, 0.22);
            ctext(x, small, cxp * k, yy * k + f2 * 0.55, f2, 0.22); yy += f2 / k * 1.25;
          }
        }
        if (script) {
          const f3 = fitPx(x, script, fS, (inner1 - inner0) * k, scMM * k, 0);
          x.fillStyle = '#F3D9A4'; x.shadowColor = 'rgba(0,0,0,0.3)'; x.shadowBlur = 0.4 * k;
          ctext(x, script, cxp * k, Math.min(yy * k + f3 * 0.5, (nameY - M * 0.02) * k - f3 * 0.52), f3, 0);
          x.shadowColor = 'transparent';
        }
        if (year) {
          // melintang: tahun di penjuru atas kiri panel (supaya peranan di bawah tidak sempit)
          const f4 = fitPx(x, year, fP, (inner1 - inner0) * (land ? 0.26 : 0.6) * k, (land ? H * 0.085 : H * 0.075) * k, 0.04);
          x.textAlign = 'left'; x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 0.25 * k;
          if (land) x.strokeText(year, (m + M * 0.06) * k, (m + M * 0.06) * k + f4 * 0.5);
          else x.strokeText(year, inner0 * k, (py1 - M * 0.035) * k - f4 * 0.45);
        }
      });
      // kotak nama putih
      const bx0 = m + pad * 0.45, bx1 = px1 - pad * 0.45;
      x.save(); x.shadowColor = 'rgba(0,0,0,0.28)'; x.shadowBlur = 0.8 * k; x.shadowOffsetY = 0.25 * k;
      roundRect(x, bx0, nameY, bx1 - bx0, nameH, nameH * 0.16); x.fillStyle = '#ffffff'; x.fill(); x.restore();
      out.band = { x0: bx0 + 1, x1: bx1 - 1, y: nameY, h: nameH, color: mix('#000000', 0.25), maxLines: land ? 2 : 3 };
      const rW = bx1 - bx0;
      out.role = { y: nameY + nameH + (land ? H * 0.04 : H * 0.03), h: land ? H * 0.075 : H * 0.04, cx: cxp, maxW: Math.max(M * 0.3, rW), plain: true, color: '#ffffff' };
      return out;
    }

    /* ===== Jalur nama: tajuk besar, tulisan tangan, teks latar bergaris, jalur maroon ===== */
    drawPhoto(S.photoA / 100);
    if (IMG.photo) {
      const a = S.peachA / 100, g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(251,248,243,${a})`); g.addColorStop(0.6, `rgba(251,248,243,${(a * 0.85).toFixed(3)})`); g.addColorStop(1, `rgba(251,248,243,${(a * 0.45).toFixed(3)})`);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    else if (!land) {
      // tiada gambar: logo besar pudar di penjuru bawah (ganti gambar hiasan)
      const L0 = IMG.logo ? procLogo('logo') : DEF_LOGO;
      if (L0) { const ar0 = (L0.naturalWidth || L0.width) / (L0.naturalHeight || L0.height), hL = H * 0.3; x.save(); x.globalAlpha = 0.08; x.drawImage(L0, W - hL * ar0 * 0.78, H - hL * 1.02, hL * ar0, hL); x.restore(); }
    }
    if (S.frame) { const i = M * 0.035; roundRect(x, i, i, W - 2 * i, H - 2 * i, M * 0.03); x.lineWidth = 0.28; x.strokeStyle = rgbaA(0.55); x.stroke(); }
    const hy = land ? H * 0.065 : H * 0.045, hh = land ? H * 0.14 : H * 0.1;
    const boxes = items.length >= 2
      ? [...row([items[0]], pad, W * 0.36, hy, hh, 'l'), ...row(items.slice(1), W * 0.4, W - pad, hy, hh, 'r')]
      : row(items, pad, W - pad, hy, hh, 'c');
    boxes.forEach(drawItem);
    const bandY = land ? H * 0.5 : H * 0.53, bandH = land ? H * 0.21 : H * 0.15;
    const scMM = script ? (land ? H * 0.11 : M * 0.15) : 0;
    let y = items.length ? hy + hh + (land ? H * 0.025 : H * 0.03) : hy;
    T(() => {
      // tajuk besar
      const lines = land && prog.length <= 22 ? [prog] : balance2(prog);
      if (prog) {
        const room = Math.max(M * 0.06, (bandY - y - (script ? scMM * 0.95 : M * 0.1)) / lines.length);
        let fs = Math.min(room, land ? H * 0.15 : M * 0.2) * k;
        for (const l of lines) fs = Math.min(fs, fitPx(x, l, fP, (W - pad * 1.6) * k, fs, 0.03));
        x.font = fP(fs); setLS(x, fs * 0.03); x.fillStyle = A;
        x.shadowColor = 'rgba(40,0,6,0.28)'; x.shadowOffsetY = 0.3 * k; x.shadowBlur = 0.35 * k;
        lines.forEach((l, i) => ctext(x, l, W / 2 * k, y * k + fs * (0.52 + i * 1.0), fs, 0.03));
        x.shadowColor = 'transparent';
        y += fs / k * lines.length;
      }
      // teks besar bergaris di belakang jalur
      if (ghost) {
        const fs = fitPx(x, ghost, fP, (W - M * 0.02) * k, (land ? H * 0.17 : M * 0.21) * k, 0.02);
        x.strokeStyle = rgbaA(0.42); x.lineWidth = 0.22 * k; x.lineJoin = 'round';
        ctext(x, ghost, W / 2 * k, bandY * k - fs * 0.22, fs, 0.02, 'stroke');
      }
      if (script) {
        const fs = fitPx(x, script, fS, W * 0.8 * k, scMM * k, 0);
        x.fillStyle = '#2E2424'; x.shadowColor = 'rgba(251,248,243,0.9)'; x.shadowBlur = 0.8 * k;
        ctext(x, script, W / 2 * k, Math.max(y * k + fs * 0.5, (bandY * k) - fs * 0.62), fs, 0);
        x.shadowColor = 'transparent';
      }
      // tahun (separuh garis luar, separuh penuh) + bar bunyi di bawah
      const by = H - M * 0.07;
      let barX = pad;
      if (year) {
        const fs = fitPx(x, year, fP, W * 0.4 * k, (land ? H * 0.12 : H * 0.075) * k, 0.02);
        x.textAlign = 'left'; x.textBaseline = 'alphabetic';
        const h1 = year.slice(0, Math.ceil(year.length / 2)), h2 = year.slice(h1.length);
        x.strokeStyle = A; x.lineWidth = 0.26 * k; x.strokeText(h1, pad * k, by * k);
        const w1 = x.measureText(h1).width; x.fillStyle = A; x.fillText(h2, pad * k + w1, by * k);
        barX = pad + (w1 + x.measureText(h2).width) / k + M * 0.04;
      }
      x.fillStyle = rgbaA(0.5);
      const bw = 0.75, gap = 0.65, maxH = land ? H * 0.09 : H * 0.05;
      for (let bx = barX, i = 0; bx + bw <= W - pad; bx += bw + gap, i++) {
        const hgt = maxH * (0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
        x.fillRect(bx * k, (by - hgt) * k, bw * k, hgt * k);
      }
    });
    // jalur maroon (nama dilukis setiap orang)
    const g2 = x.createLinearGradient(0, bandY, 0, bandY + bandH); g2.addColorStop(0, mix('#ffffff', 0.1)); g2.addColorStop(1, mix('#000000', 0.12));
    x.save(); x.shadowColor = 'rgba(40,0,6,0.3)'; x.shadowBlur = 0.8 * k; x.shadowOffsetY = 0.25 * k; x.fillStyle = g2; x.fillRect(0, bandY, W, bandH); x.restore();
    const ix = pad * 0.6; x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 0.22;
    x.strokeRect(ix, bandY + bandH * 0.12, W - 2 * ix, bandH * 0.76);
    out.band = { x0: ix + 1, x1: W - ix - 1, y: bandY, h: bandH, color: '#ffffff' };
    out.role = { y: bandY + bandH + (land ? H * 0.035 : H * 0.022), h: land ? H * 0.085 : H * 0.042, cx: W / 2, maxW: W - pad * 2, fill: A, color: '#ffffff' };
    return out;
  }
  // nama + peranan (berbeza setiap orang) di atas lapisan gaya moden
  function drawStyledPerson(x, st, person, k) {
    const FN = fontOf(S.fName), FP = fontOf(S.fProg), b = st.band;
    const nm = S.upper ? person.nama.toLocaleUpperCase('ms-MY') : person.nama;
    const r = fitName(x, nm, FN.f, FN.w, (b.x1 - b.x0) * k * 0.92, b.h * k * 0.74, b.maxLines || 2, b.h * k * 0.56);
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `${FN.w} ${r.fs}px "${FN.f}", Poppins, sans-serif`; x.fillStyle = b.color;
    const lh = r.fs * 1.08, cy = (b.y + b.h / 2) * k, y0 = cy - lh * (r.lines.length - 1) / 2, cx = (b.x0 + b.x1) / 2 * k;
    r.lines.forEach((t, i) => x.fillText(t, cx, y0 + i * lh + r.fs * 0.04));
    const role = UP(person.grp || S.role), R = st.role;
    if (role && R) {
      const fpx = (px) => `${FP.p} ${px.toFixed(2)}px "${FP.f}", Poppins, sans-serif`;
      const fs = fitPx(x, role, fpx, R.maxW * k * (R.plain ? 1 : 0.86), R.h * k * 0.58, 0.16);
      const tw = x.measureText(role).width - fs * 0.16;
      if (!R.plain) { const pw = tw + fs * 1.6, ph = R.h * k; x.fillStyle = R.fill; x.fillRect(R.cx * k - pw / 2, R.y * k, pw, ph); }
      x.fillStyle = R.color; ctext(x, role, R.cx * k, R.y * k + R.h * k / 2 + fs * 0.03, fs, 0.16);
    }
    x.restore();
  }
  function drawTag(canvas, person, k) {
    const { w: W, h: H } = dims();
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    const x = canvas.getContext('2d');
    const st = buildStatic(W, H, k), L = st.L;
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(st.c, 0, 0);
    if (st.band) { drawStyledPerson(x, st, person, k); return canvas; }
    // teks dilukis dalam piksel (tepat pada semua saiz)
    const FN = fontOf(S.fName), FP = fontOf(S.fProg), M = Math.min(W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    // program
    const prog = (S.prog || '').trim();
    if (prog) {
      x.font = `${FP.p} ${L.progFs * k}px "${FP.f}", Poppins, sans-serif`;
      if ('letterSpacing' in x) x.letterSpacing = `${(L.progFs * 0.14 * k).toFixed(2)}px`;
      let fs = L.progFs; const maxW = W * 0.8;
      let tw = x.measureText(prog).width / k;
      if (tw > maxW) { fs *= maxW / tw; x.font = `${FP.p} ${fs * k}px "${FP.f}", Poppins, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = `${(fs * 0.14 * k).toFixed(2)}px`; tw = x.measureText(prog).width / k; }
      x.fillStyle = S.cProg; x.fillText(prog, W / 2 * k + (fs * 0.07 * k), L.progY * k);
      if ('letterSpacing' in x) x.letterSpacing = '0px';
      // garis emas kecil di kiri & kanan
      const gapL = fs * 0.9, len = Math.min(M * 0.12, (W - tw) / 2 - gapL - M * 0.08);
      if (len > M * 0.03) {
        x.strokeStyle = 'rgba(176,141,36,0.95)'; x.lineWidth = Math.max(1, 0.28 * k); x.lineCap = 'round';
        const y = L.progY * k, a = (W / 2 - tw / 2 - gapL) * k, b = (W / 2 + tw / 2 + gapL) * k;
        x.beginPath(); x.moveTo(a - len * k, y); x.lineTo(a, y); x.moveTo(b, y); x.lineTo(b + len * k, y); x.stroke();
      }
    }
    // kumpulan / kelas (pilihan)
    let nameBottom = (prog ? L.progY - L.progFs * 1.25 : H - M * 0.12);
    if (person.grp) {
      x.font = `italic 500 ${L.grpFs * k}px "${FP.f}", Poppins, sans-serif`; x.fillStyle = S.cProg;
      let gt = person.grp; while (x.measureText(gt).width > W * 0.84 * k && gt.length > 4) gt = gt.slice(0, -2).trimEnd() + '…';
      x.fillText(gt, W / 2 * k, L.grpY * k);
      nameBottom = L.grpY - L.grpFs * 0.95;
    }
    // nama
    const nm = S.upper ? person.nama.toLocaleUpperCase('ms-MY') : person.nama;
    const zoneH = Math.max(M * 0.12, nameBottom - L.nameTop);
    const fitR = fitName(x, nm, FN.f, FN.w, L.nameW * k, zoneH * k, L.maxLines, L.nameCap * k);
    x.font = `${FN.w} ${fitR.fs}px "${FN.f}", Poppins, sans-serif`;
    x.fillStyle = S.cName;
    x.shadowColor = 'rgba(255,255,255,0.55)'; x.shadowBlur = 0.6 * k;
    const lh = fitR.fs * 1.1, cy = (L.nameTop + zoneH / 2) * k, y0 = cy - lh * (fitR.lines.length - 1) / 2;
    fitR.lines.forEach((t, i) => x.fillText(t, W / 2 * k, y0 + i * lh + fitR.fs * 0.04));
    x.shadowColor = 'transparent'; x.shadowBlur = 0;
    return canvas;
  }

  /* ---------------- UI ---------------- */
  const sel = (id, opts, v) => { const s = $(id); s.innerHTML = ''; opts.forEach(([val, lbl]) => s.add(new Option(lbl, val, false, val === v))); };
  sel('ntFName', FONTS.map(F => [F.f, F.lbl]), S.fName);
  sel('ntFScript', FONTS.map(F => [F.f, F.lbl]), S.fScript);
  sel('ntFProg', FONTS.map(F => [F.f, F.lbl]), S.fProg);
  const sizeBox = $('ntSize');
  const sizeBtn = ([k, z]) => { const q = 26 / Math.max(z.w, z.h); return `<button type="button" data-v="${k}" title="Kad PVC ${k}: ${z.w} × ${z.h} mm"><i style="width:${(z.w * q).toFixed(1)}px;height:${(z.h * q).toFixed(1)}px"></i><b>${z.w} × ${z.h}</b><span>mm · ${k}</span></button>`; };
  const ent = Object.entries(SIZES).sort((p, q) => p[1].w * p[1].h - q[1].w * q[1].h);   // kecil → besar
  sizeBox.innerHTML = `<p>▭ Melintang</p><div>${ent.filter(([, z]) => z.w >= z.h).map(sizeBtn).join('')}</div><p>▯ Menegak</p><div>${ent.filter(([, z]) => z.w < z.h).map(sizeBtn).join('')}</div>`;
  const styleBox = $('ntStyle');
  styleBox.onclick = (e) => { const b = e.target.closest('button'); if (b) { S.style = b.dataset.v; changed(); } };
  const segSync = () => {
    styleBox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S.style));
    const mod = S.style === 'seminar' || S.style === 'panel';
    $('ntStyleBox').hidden = !mod;
    document.querySelectorAll('.nt-klasik').forEach(el => { el.hidden = mod; });
    $('ntPeachLbl').textContent = mod ? (S.style === 'panel' ? 'Kekuatan warna panel (tidak digunakan)' : 'Kekuatan lapisan krim atas gambar') : 'Kekuatan overlay peach';
    sizeBox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S.size));
  };
  sizeBox.onclick = (e) => { const b = e.target.closest('button'); if (b) { S.size = b.dataset.v; normSize(S); changed(); } };
  const bind = [
    ['ntNames', 'names', 'v'], ['ntProg', 'prog', 'v'], ['ntUpper', 'upper', 'c'], ['ntFName', 'fName', 'v'], ['ntFProg', 'fProg', 'v'],
    ['ntCName', 'cName', 'v'], ['ntCProg', 'cProg', 'v'], ['ntPeach', 'peach', 'v'], ['ntPeachA', 'peachA', 'n'], ['ntPhotoA', 'photoA', 'n'],
    ['ntZoom', 'zoom', 'n'], ['ntPx', 'px', 'n'], ['ntPy', 'py', 'n'], ['ntLogoMode', 'logo', 'v'], ['ntJawiCol', 'jawiCol', 'v'],
    ['ntStroke', 'stroke', 'c'], ['ntFrame', 'frame', 'c'], ['ntPdf', 'pdf', 'v'], ['ntGap', 'gap', 'n'], ['ntCut', 'cut', 'c'],
    ['ntScript', 'script', 'v'], ['ntGhost', 'ghost', 'v'], ['ntRole', 'role', 'v'], ['ntYear', 'year', 'v'], ['ntAccent', 'accent', 'v'], ['ntFScript', 'fScript', 'v']
  ];
  function toUI() {
    for (const [id, k, t] of bind) { const el = $(id); if (!el) continue; if (t === 'c') el.checked = !!S[k]; else if (document.activeElement !== el) el.value = String(S[k]); }
    segSync(); valLabels();
  }
  const valLabels = () => {
    const v = (id, t) => { const el = $(id); if (el) el.textContent = t; };
    v('ntPeachAV', S.peachA + '%'); v('ntPhotoAV', S.photoA + '%'); v('ntZoomV', S.zoom + '%');
  };
  for (const [id, k, t] of bind) {
    const el = $(id); if (!el) continue;
    const ev = t === 'c' || el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      S[k] = t === 'c' ? el.checked : t === 'n' ? +el.value : el.value;
      if (k === 'fName' || k === 'fProg' || k === 'fScript') ensureFont(S[k]).then(() => { STATIC.clear(); changed(); });
      changed(k === 'names');
    });
  }

  // gambar & logo
  function slotInfo() {
    const set = (id, img, def) => {
      const el = $(id); if (!el) return;
      el.innerHTML = img ? `<img class="thumb" src="${img.src}" alt="">` : def;
    };
    set('ntPhotoTh', IMG.photo, '<span class="thumb ph">🖼</span>');
    set('ntLogoTh', IMG.logo, DEF_LOGO ? `<img class="thumb" src="${DEF_LOGO.src}" alt="">` : '<span class="thumb ph">◎</span>');
    set('ntJawiTh', IMG.jawi, `<img class="thumb" src="${CFG.khat || 'aset/khat-camar-maroon.svg'}" alt="" style="object-fit:contain;background:#fff">`);
    set('ntLogo2Th', IMG.logo2, '<span class="thumb ph">＋</span>');
    $('ntPhotoMeta').textContent = IMG.photo ? `${IMG.photo.naturalWidth}×${IMG.photo.naturalHeight}px` : 'Tiada gambar (latar krim + ornamen)';
    $('ntLogoMeta').textContent = IMG.logo ? 'Logo PNG anda' : 'Logo Permata Camar (lalai, sudah ada strok putih)';
    $('ntJawiMeta').textContent = IMG.jawi ? 'Logo Jawi PNG anda' : 'Khat Kompleks Anak Yatim Permata Camar (lalai)';
    $('ntLogo2Meta').textContent = IMG.logo2 ? 'Logo tambahan PNG' : 'Pilihan: logo sekolah / penganjur';
    $('ntPhotoDel').hidden = !IMG.photo; $('ntLogoDel').hidden = !IMG.logo; $('ntJawiDel').hidden = !IMG.jawi; $('ntLogo2Del').hidden = !IMG.logo2;
    $('ntPhotoAdj').hidden = !IMG.photo;
  }
  const picker = $('ntFile'); let pickFor = null;
  async function setImage(which, file) {
    const st = $('ntImgStatus');
    try {
      let blob;
      if (which === 'photo') {
        const f = root.CamarDecode ? await root.CamarDecode.normalize(file) : file;
        const im = await blobImg(f);
        blob = await canvasBlob(fit(im, 2400), 'image/jpeg', 0.9);
      } else {
        if (!(await isPng(file))) { st.innerHTML = '<span class="warn">Logo mesti format PNG (sebaik-baiknya latar lutsinar). Fail ini bukan PNG.</span>'; return; }
        const im = await blobImg(file);
        blob = await canvasBlob(fit(im, 1400), 'image/png');
      }
      const id = newId(); await putBlob(id, blob);
      IMG[which] = await blobImg(blob); S.img[which] = id; delete PROC[which];
      st.innerHTML = `<span class="ok">✓ ${which === 'photo' ? 'Gambar latar' : 'Logo PNG'} dimasukkan.</span>`;
      slotInfo(); changed();
    } catch (e) { st.innerHTML = `<span class="warn">${esc(e.message || e)}</span>`; }
  }
  const pick = (which) => { pickFor = which; picker.value = ''; picker.accept = which === 'photo' ? 'image/*,.heic,.heif' : 'image/png,.png'; picker.click(); };
  picker.onchange = () => { const f = picker.files && picker.files[0]; if (f && pickFor) setImage(pickFor, f); };
  [['ntPhotoBtn', 'photo'], ['ntLogoBtn', 'logo'], ['ntJawiBtn', 'jawi'], ['ntLogo2Btn', 'logo2']].forEach(([id, w]) => { $(id).onclick = () => pick(w); });
  [['ntPhotoDel', 'photo'], ['ntLogoDel', 'logo'], ['ntJawiDel', 'jawi'], ['ntLogo2Del', 'logo2']].forEach(([id, w]) => { $(id).onclick = () => { IMG[w] = null; S.img[w] = null; delete PROC[w]; slotInfo(); changed(); }; });
  // seret & lepas gambar latar ke pratonton
  const stage = $('ntStage');
  stage.addEventListener('dragover', (e) => { e.preventDefault(); stage.classList.add('dropping'); });
  stage.addEventListener('dragleave', () => stage.classList.remove('dropping'));
  stage.addEventListener('drop', (e) => { e.preventDefault(); stage.classList.remove('dropping'); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) setImage('photo', f); });

  /* ---------------- Pratonton & senarai ---------------- */
  let focus = 0, renderT = null, gridJob = 0;
  const visible = () => $('pane-nametag').classList.contains('on');
  function changed(namesOnly) {
    save(); toUI();
    clearTimeout(renderT); renderT = setTimeout(() => renderAll(namesOnly), namesOnly ? 220 : 60);
  }
  function renderMain() {
    const list = people(); if (focus >= list.length) focus = Math.max(0, list.length - 1);
    const p = list[focus] || SAMPLE, cv = $('ntView'), box = stage.getBoundingClientRect();
    const { w, h } = dims();
    const dpr = Math.min(3, root.devicePixelRatio || 1);
    const cssW = Math.max(160, Math.min(box.width - 24, (Math.min(innerHeight * 0.5, 520)) * w / h));
    drawTag(cv, p, cssW * dpr / w);
    cv.style.width = cssW + 'px'; cv.style.height = (cssW * h / w) + 'px';
    $('ntPos').textContent = list.length ? `${focus + 1} / ${list.length}` : 'Contoh';
    $('ntDim').innerHTML = `Saiz cetak sebenar: <b>${w} × ${h} mm</b> · muat kad bekas PVC <b>${S.size}</b> (${w >= h ? 'melintang' : 'menegak'})`;
  }
  function pdfFit() {
    const { w, h } = dims(), g = +S.gap || 0, m = 6;
    const grid = (PW, PH) => ({ c: Math.max(0, Math.floor((PW - 2 * m + g) / (w + g))), r: Math.max(0, Math.floor((PH - 2 * m + g) / (h + g))) });
    const p = grid(210, 297), l = grid(297, 210);
    return p.c * p.r >= l.c * l.r ? { o: 'p', PW: 210, PH: 297, ...p, m, g } : { o: 'l', PW: 297, PH: 210, ...l, m, g };
  }
  function counts() {
    const list = people(), on = list.filter(isOn).length;
    $('ntCount').textContent = list.length ? `${list.length} nama · ${on} dipilih` : '';
    $('ntPdfSel').textContent = `⬇ PDF dipilih (${on})`;
    $('ntPdfAll').textContent = `⬇ PDF semua (${list.length})`;
    $('ntPdfSel').disabled = !on; $('ntPdfAll').disabled = !list.length; $('ntPrint').disabled = !on;
    const f = pdfFit();
    $('ntFit').innerHTML = S.pdf === 'a4'
      ? `A4 ${f.o === 'p' ? 'menegak' : 'melintang'}: <b>${f.c * f.r} tag setiap muka</b> (${f.c} × ${f.r})` + (on ? ` · ${Math.ceil(on / Math.max(1, f.c * f.r))} muka surat untuk ${on} tag dipilih` : '')
      : `Satu tag satu muka surat, saiz sebenar ${dims().w} × ${dims().h} mm.`;
  }
  function renderGrid() {
    const job = ++gridJob, grid = $('ntGrid'), list = people();
    grid.innerHTML = '';
    if (!list.length) { grid.innerHTML = '<p class="small nt-empty">Senarai nama masih kosong. Tulis atau tampal nama di sebelah kiri (satu nama setiap baris).</p>'; return; }
    const { w } = dims(), k = 240 / w;
    const items = list.map((p, i) => {
      const d = document.createElement('div'); d.className = 'nt-it' + (isOn(p) ? ' on' : '') + (i === focus ? ' cur' : ''); d.dataset.i = i;
      d.innerHTML = `<canvas></canvas><label><input type="checkbox" ${isOn(p) ? 'checked' : ''}><span>${esc(p.nama)}</span></label>`;
      grid.append(d); return [d, p];
    });
    let qi = 0;
    const step = () => {
      if (job !== gridJob) return;
      const t0 = performance.now();
      while (qi < items.length && performance.now() - t0 < 24) { const [d, p] = items[qi++]; drawTag(d.querySelector('canvas'), p, k); }
      if (qi < items.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $('ntGrid').addEventListener('click', (e) => {
    const d = e.target.closest('.nt-it'); if (!d) return;
    const i = +d.dataset.i, p = people()[i]; if (!p) return;
    if (e.target.matches('input[type=checkbox]')) {
      const on = e.target.checked; S.off = S.off.filter(x => x !== p.line); if (!on) S.off.push(p.line);
      d.classList.toggle('on', on); save(); counts(); return;
    }
    if (e.target.closest('label')) return;
    focus = i; document.querySelectorAll('#ntGrid .nt-it.cur').forEach(x => x.classList.remove('cur')); d.classList.add('cur'); renderMain();
    if (innerWidth < 1100) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  function renderAll() {
    if (!visible()) return;
    renderMain(); counts(); renderGrid();
  }
  $('ntPrev').onclick = () => { const n = people().length; if (n) { focus = (focus - 1 + n) % n; renderMain(); markCur(); } };
  $('ntNext').onclick = () => { const n = people().length; if (n) { focus = (focus + 1) % n; renderMain(); markCur(); } };
  const markCur = () => document.querySelectorAll('#ntGrid .nt-it').forEach(d => d.classList.toggle('cur', +d.dataset.i === focus));
  $('ntAll').onclick = () => { S.off = []; save(); counts(); document.querySelectorAll('#ntGrid .nt-it').forEach(d => { d.classList.add('on'); d.querySelector('input').checked = true; }); };
  $('ntNone').onclick = () => { S.off = people().map(p => p.line); save(); counts(); document.querySelectorAll('#ntGrid .nt-it').forEach(d => { d.classList.remove('on'); d.querySelector('input').checked = false; }); };
  $('ntEx').onclick = () => {
    S.names = ['Muhammad Aiman bin Abdullah', 'Nur Aisyah binti Ahmad | Kumpulan Ibnu Sina', 'Ahmad Danish Haikal', 'Siti Nur Qistina binti Rahman | Kumpulan Al-Farabi', 'Muhammad Adam', 'Nurul Iman binti Zulkifli'].join('\n');
    S.off = []; $('ntNames').value = S.names; changed(true);
  };
  $('ntClear').onclick = () => { if (!S.names.trim() || confirm('Kosongkan senarai nama?')) { S.names = ''; S.off = []; $('ntNames').value = ''; changed(true); } };
  $('ntHist').onclick = () => { if (root.CamarSejarah) root.CamarSejarah.open('nametag'); };

  /* ---------------- PDF (terus, bukan gambar) ---------------- */
  let pdfLib = null;
  const loadJsPdf = () => pdfLib || (pdfLib = new Promise((res, rej) => {
    if (root.jspdf) return res(root.jspdf);
    const s = document.createElement('script'); s.src = 'aset/lib/jspdf.umd.min.js';
    s.onload = () => root.jspdf ? res(root.jspdf) : rej(new Error('Pustaka PDF gagal dimuat'));
    s.onerror = () => { pdfLib = null; rej(new Error('Pustaka PDF gagal dimuat. Semak sambungan internet.')); };
    document.head.append(s);
  }));
  async function makePdf(list, onP) {
    const { jsPDF } = await loadJsPdf();
    await Promise.all([ensureFont(S.fName), ensureFont(S.fProg), ensureFont(S.fScript)]);
    const { w, h } = dims(), k = 300 / 25.4;   // 300 dpi
    const one = S.pdf === 'one', f = pdfFit();
    if (!one && f.c * f.r < 1) throw new Error('Saiz tag terlalu besar untuk A4.');
    const doc = one
      ? new jsPDF({ unit: 'mm', format: [w, h], orientation: w > h ? 'landscape' : 'portrait', compress: true })
      : new jsPDF({ unit: 'mm', format: 'a4', orientation: f.o === 'p' ? 'portrait' : 'landscape', compress: true });
    doc.setProperties({ title: `Name Tag — ${S.prog || 'Program'}`, subject: `${list.length} name tag`, creator: 'MedSoc Permata Camar' });
    const per = one ? 1 : f.c * f.r;
    const ox = one ? 0 : (f.PW - (f.c * w + (f.c - 1) * f.g)) / 2, oy = one ? 0 : (f.PH - (f.r * h + (f.r - 1) * f.g)) / 2;
    const cv = document.createElement('canvas');
    for (let i = 0; i < list.length; i++) {
      if (i && i % per === 0) one ? doc.addPage([w, h], w > h ? 'landscape' : 'portrait') : doc.addPage('a4', f.o === 'p' ? 'portrait' : 'landscape');
      const j = i % per, X = one ? 0 : ox + (j % f.c) * (w + f.g), Y = one ? 0 : oy + Math.floor(j / f.c) * (h + f.g);
      drawTag(cv, list[i], k);
      doc.addImage(cv.toDataURL('image/jpeg', 0.93), 'JPEG', X, Y, w, h, undefined, 'FAST');
      if (S.cut && !one) { doc.setDrawColor(150, 150, 150); doc.setLineWidth(0.1); doc.rect(X, Y, w, h); }
      onP && onP(i + 1, list.length);
      if (i % 3 === 2) await tick();
    }
    return doc;
  }
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`; };
  const slug = (t) => String(t || 'program').normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 40) || 'program';
  async function record(list) {
    if (!root.CamarSejarah) return;
    try {
      await root.CamarSejarah.addNametag({
        names: list.map(p => p.grp ? `${p.nama} | ${p.grp}` : p.nama),
        prog: S.prog, size: S.size, orient: S.orient,
        settings: Object.assign({}, S, { names: undefined, off: undefined })
      });
    } catch (e) { /* abaikan */ }
  }
  async function exportPdf(which, print) {
    const st = $('ntStatus'), all = people(), list = which === 'all' ? all : all.filter(isOn);
    if (!list.length) { st.innerHTML = '<span class="warn">Tiada nama dipilih.</span>'; return; }
    let win = null;
    if (print) { win = root.open('', '_blank'); if (win) win.document.write('<p style="font:16px sans-serif;padding:24px">Menyediakan PDF name tag…</p>'); }
    busy(1); ['ntPdfSel', 'ntPdfAll', 'ntPrint'].forEach(id => $(id).disabled = true);
    try {
      const doc = await makePdf(list, (n, t) => { st.textContent = `Menjana PDF… ${n}/${t}`; });
      const name = `name-tag-${slug(S.prog)}-${stamp()}.pdf`;
      if (print) {
        doc.autoPrint();
        const url = doc.output('bloburl');
        if (win) win.location.href = url; else { doc.save(name); }
        st.innerHTML = `<span class="ok">✓ PDF ${list.length} name tag dibuka untuk dicetak.</span>`;
      } else {
        doc.save(name);
        st.innerHTML = `<span class="ok">✓ PDF dimuat turun: ${list.length} name tag (${doc.getNumberOfPages()} muka surat).</span>`;
      }
      await record(list);
    } catch (e) {
      if (win) win.close();
      st.innerHTML = `<span class="warn">Gagal menjana PDF: ${esc(e.message || e)}</span>`;
    } finally { busy(-1); counts(); }
  }
  $('ntPdfSel').onclick = () => exportPdf('sel');
  $('ntPdfAll').onclick = () => exportPdf('all');
  $('ntPrint').onclick = () => exportPdf('sel', true);

  /* ---------------- API (Sejarah) ---------------- */
  root.__camarNametag = {
    async load(entry) {
      if (!entry) return;
      const keep = { names: S.names, off: S.off };
      if (entry.settings) S = Object.assign({}, DEF, entry.settings, { img: Object.assign({}, DEF.img, entry.settings.img || {}) });
      normSize(S);
      S.names = (entry.names || []).join('\n') || keep.names; S.off = [];
      if (entry.prog != null) S.prog = entry.prog;
      $('ntNames').value = S.names;
      await loadSaved(); slotInfo();
      await Promise.all([ensureFont(S.fName), ensureFont(S.fProg), ensureFont(S.fScript)]);
      changed();
    },
    images: () => Object.values(S.img).filter(Boolean),
    jawiColor: () => { const { w, h } = dims(); return buildStatic(w, h, 4).jawiColor; },
    // Lukis satu contoh (untuk halaman pratonton) tanpa ubah tetapan user
    async preview(person, widthPx, o = {}) {
      await initDone;
      const keepS = S, keepP = IMG.photo;
      S = Object.assign({}, S, o.set || {}, { img: Object.assign({}, S.img, { photo: o.photo ? 'pratonton' : null }) });
      if (o.photo !== undefined) IMG.photo = o.photo;
      STATIC.clear();
      try {
        await Promise.all([ensureFont(S.fName), ensureFont(S.fProg), ensureFont(S.fScript)]);
        const c = document.createElement('canvas');
        drawTag(c, Object.assign({ line: '', grp: '' }, person), widthPx / dims().w);
        return c.toDataURL('image/jpeg', 0.92);
      } finally { S = keepS; IMG.photo = keepP; STATIC.clear(); }
    },
    render: () => renderAll(),
    state: () => S
  };

  /* ---------------- Mula ---------------- */
  $('ntNames').value = S.names;
  toUI();
  addEventListener('camar:tab', (e) => { if (e.detail === 'nametag') requestAnimationFrame(renderAll); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => visible() && renderMain(), 150); });
  const initDone = (async () => {
    await loadDefaults();
    await (root.CamarSejarah ? root.CamarSejarah.ready : Promise.resolve());
    await loadSaved(); slotInfo();
    await Promise.all([ensureFont('Poppins'), ensureFont(S.fName), ensureFont(S.fProg), ensureFont(S.fScript)]);
    STATIC.clear(); renderAll();
  })();
})(window);
