/* ============================================================
   ENJIN TEMPLAT CAROUSEL PERMATA CAMAR (kanvas, resolusi tinggi)
   - Saiz utama: 2x2 = SEGI EMPAT SAMA (1:1). Eksport lalai 3840×3840 (4K).
   - Setiap gambar ada bingkai moden (mat krim + garis emas; tiada motif Islamik). Ruang kosong: tanda pangkah + nisbah + saiz gambar (hilang bila gambar dimasukkan).
   - Unit reka bentuk asas: lebar 1080; eksport didarab `scale`.
   - Reka bentuk DIKUNCI: ubah hanya bila user minta.
   ============================================================ */
(function (root) {
  'use strict';
  const CFG = root.CAMAR_CONFIG;
  const PI = Math.PI;

  // Templat SAIZ 2x2 SAHAJA (segi empat sama). Ruang gambar di dalam boleh ikut saiz TikTok 9:16.
  const FORMATS = {
    '1x1': { w: 1080, h: 1080, label: 'Segi empat sama 2x2 (1:1)' }
  };
  const EXPORT_WIDTHS = [1080, 2160, 3840];   // 3840 = 4K (lalai)

  const COL = {
    maroon: '#6E0F17', maroon2: '#7A1018', maroonDeep: '#4A000A',
    gold: '#B08D24', goldLight: '#E6C862', goldDark: '#8A6D1F', cream: '#FBF6EC'
  };

  let S = 1;
  let LOGO = null;
  let KHAT = null;   // { paths:[Path2D], x, y, w, h }
  const ICONS = {};
  const bgCache = new Map();

  /* ---------------- util ---------------- */
  function goldGrad(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#8A6D1F'); g.addColorStop(0.3, '#E6C862'); g.addColorStop(0.6, '#C9A43C'); g.addColorStop(1, '#8A6D1F');
    return g;
  }
  function bboxOf(s) {
    if (s.type === 'poly') {
      const xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
    }
    return { x: s.x, y: s.y, w: s.w, h: s.h };
  }
  // p = CanvasRenderingContext2D atau Path2D
  function tracePath(p, s) {
    if (p.beginPath) p.beginPath();
    if (s.type === 'poly') { s.pts.forEach((pt, i) => i ? p.lineTo(pt[0], pt[1]) : p.moveTo(pt[0], pt[1])); p.closePath(); return p; }
    p.roundRect(s.x, s.y, s.w, s.h, s.r == null ? RAD : s.r);
    return p;
  }
  const RAD = 14;  // bucu gambar sedikit bulat (bukan bingkai)
  const R = (x, y, w, h) => ({ type: 'rect', x, y, w, h });
  const inset = (z, a) => ({ x: z.x + a, y: z.y + a, w: z.w - 2 * a, h: z.h - 2 * a });

  /* ---------------- latar estetik (moden, lembut) ---------------- */
  function grainCanvas() {
    const c = document.createElement('canvas'); c.width = c.height = 240;
    const x = c.getContext('2d'), d = x.createImageData(240, 240);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c;
  }
  function blob(ctx, x, y, r, color, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace('A', a)); g.addColorStop(0.55, color.replace('A', a * 0.45)); g.addColorStop(1, color.replace('A', 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  /* ---------------- ornamen Islamik pudar (latar poster, di luar bingkai) ----------------
     Corak geometri bintang 8 (khatam) bersambung + roset 16 bucu di penjuru.
     Dilukis vektor (tajam pada 4K), dipudarkan: lebih lembut di tengah, lebih jelas di tepi. */
  function starPath(ctx, cx, cy, r) {
    for (const rot of [0, Math.PI / 4]) {
      ctx.moveTo(cx + r * Math.cos(rot + Math.PI / 4), cy + r * Math.sin(rot + Math.PI / 4));
      for (let k = 1; k <= 4; k++) { const a = rot + Math.PI / 4 + k * Math.PI / 2; ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
      ctx.closePath();
    }
  }
  function rosette(ctx, cx, cy, R) {
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.moveTo(cx + R * 0.94, cy); ctx.arc(cx, cy, R * 0.94, 0, 2 * Math.PI);
    for (let k = 0; k < 4; k++) {          // 16 bucu: 4 segi empat diputar 22.5°
      const rot = k * Math.PI / 8;
      for (let i = 0; i <= 4; i++) { const a = rot + Math.PI / 4 + i * Math.PI / 2, x = cx + R * 0.86 * Math.cos(a), y = cy + R * 0.86 * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    }
    starPath(ctx, cx, cy, R * 0.5);
    ctx.moveTo(cx + R * 0.24, cy); ctx.arc(cx, cy, R * 0.24, 0, 2 * Math.PI);
    ctx.moveTo(cx + R * 0.12, cy); ctx.arc(cx, cy, R * 0.12, 0, 2 * Math.PI);
    ctx.stroke();
  }
  function drawOrnament(ctx, W, H, scale) {
    const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
    const o = c.getContext('2d'); o.setTransform(scale, 0, 0, scale, 0, 0);
    o.lineJoin = 'round'; o.lineCap = 'round';
    const T = 84, rs = T * 0.27, d = T * 0.5 - rs * Math.cos(Math.PI / 8);
    o.strokeStyle = '#6E0F17'; o.lineWidth = 1.15; o.beginPath();
    for (let y = -T / 2; y < H + T; y += T) for (let x = -T / 2; x < W + T; x += T) {
      starPath(o, x, y, rs);
      o.moveTo(x + rs * 0.42, y); o.arc(x, y, rs * 0.42, 0, 2 * Math.PI);
      // penyambung ke bintang jiran (paksi & pepenjuru)
      const e = rs * 0.93;
      o.moveTo(x + e, y); o.lineTo(x + T - e, y); o.moveTo(x, y + e); o.lineTo(x, y + T - e);
      const q = rs * 0.72; o.moveTo(x + q, y + q); o.lineTo(x + T / 2 - 4, y + T / 2 - 4); o.moveTo(x - q + T, y + q); o.lineTo(x + T / 2 + 4, y + T / 2 - 4);
    }
    o.stroke();
    // bintang kecil emas di tengah setiap petak
    o.strokeStyle = '#B08D24'; o.lineWidth = 1; o.beginPath();
    for (let y = 0; y < H + T; y += T) for (let x = 0; x < W + T; x += T) starPath(o, x, y, T * 0.1);
    o.stroke();
    void d;
    // pudar: tengah lebih lembut (gambar & tajuk), tepi lebih jelas
    o.globalCompositeOperation = 'destination-in';
    const m = o.createRadialGradient(W / 2, H * 0.48, W * 0.12, W / 2, H * 0.48, W * 0.78);
    m.addColorStop(0, 'rgba(0,0,0,0.35)'); m.addColorStop(0.55, 'rgba(0,0,0,0.7)'); m.addColorStop(1, 'rgba(0,0,0,1)');
    o.fillStyle = m; o.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.075; ctx.drawImage(c, 0, 0, W, H); ctx.restore();
    // roset besar di penjuru (sangat pudar)
    ctx.save(); ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(176,141,36,0.16)'; rosette(ctx, W * 0.97, H * 0.03, W * 0.30);
    ctx.strokeStyle = 'rgba(110,15,23,0.08)'; rosette(ctx, W * 0.02, H * 0.86, W * 0.26);
    ctx.restore();
  }

  function buildBackground(F, scale) {
    const key = F.w + 'x' + F.h + '@' + scale;
    if (bgCache.has(key)) return bgCache.get(key);
    const c = document.createElement('canvas'); c.width = Math.round(F.w * scale); c.height = Math.round(F.h * scale);
    const ctx = c.getContext('2d'); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const W = F.w, H = F.h;
    let g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FBF7F0'); g.addColorStop(0.5, '#F5EDE1'); g.addColorStop(1, '#EEE2CF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // aura warna jenama (kabur lembut)
    blob(ctx, W * 0.92, H * 0.06, W * 0.62, 'rgba(176,141,36,A)', 0.26);
    blob(ctx, W * 0.04, H * 0.30, W * 0.55, 'rgba(122,16,24,A)', 0.10);
    blob(ctx, W * 0.80, H * 0.78, W * 0.60, 'rgba(230,200,98,A)', 0.20);
    blob(ctx, W * 0.30, H * 0.95, W * 0.50, 'rgba(122,16,24,A)', 0.08);
    blob(ctx, W * 0.50, H * 0.45, W * 0.55, 'rgba(255,255,255,A)', 0.55);
    drawOrnament(ctx, W, H, scale);
    // garis cahaya serong halus
    ctx.save(); ctx.globalAlpha = 0.35;
    g = ctx.createLinearGradient(0, H * 0.2, W, H * 0.6);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W * 0.15, 0); ctx.lineTo(W * 0.45, 0); ctx.lineTo(W * 0.85, H); ctx.lineTo(W * 0.55, H); ctx.closePath(); ctx.fill();
    ctx.restore();
    // butiran filem halus
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat'); ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
    bgCache.set(key, c);
    return c;
  }

  /* ---------------- geometri halaman ---------------- */
  function geom(F, slide) {
    const W = F.w, H = F.h, tall = H >= 1300;
    const safeTop = F.safeTop || 0, safeBottom = F.safeBottom || 0;
    const footerH = tall ? 160 : 132, footerTop = H - safeBottom - footerH;
    const lineY = footerTop - 30, webY = lineY - 16;
    const zoneBottom = webY - 64;          // jarak lega antara gambar & link
    const logoY = (tall ? 34 : 24) + safeTop, logoH = tall ? 116 : 92;
    let y = logoY + logoH, titleY = null, subY = null;
    if (slide.title) { titleY = y + (tall ? 58 : 50); y = titleY; }
    if (slide.subtitle) { subY = y + (slide.title ? 38 : 42); y = subY; }
    const zoneTop = y + (slide.title || slide.subtitle ? 46 : 50);   // jarak lega antara header/khat & gambar
    return { W, H, tall, safeBottom, footerH, footerTop, lineY, webY, logoY, logoH, titleY, subY,
      zone: { x: 40, y: zoneTop, w: W - 80, h: zoneBottom - zoneTop } };
  }

  /* ---------------- susun atur 2 gambar (bingkai moden setiap gambar) ---------------- */
  // Bingkai moden setiap gambar (gaya cetakan galeri): mat krim + garis emas halus. Tiada motif Islamik.
  const MAT = 12;              // lebar mat bingkai
  const GAP = 16 + 2 * MAT;    // jarak antara gambar (16 antara bingkai)
  const LAYOUTS = {
    /* --- Ruang gambar ikut saiz TikTok 9:16 (1080×1920) & landskap 16:9 (1920×1080): gambar masuk PENUH, tanpa dipotong --- */
    '916-kiri-kanan': {
      name: 'TikTok 9:16 × 2', hint: 'Dua ruang menegak 1080×1920 sebelah-menyebelah',
      build(z) {
        const h = Math.min(z.h, ((z.w - GAP * 2) / 2) * 16 / 9), w = h * 9 / 16, g = GAP * 2;
        const x0 = z.x + (z.w - (2 * w + g)) / 2, y0 = z.y + (z.h - h) / 2;
        return { slots: [{ img: 0, shape: R(x0, y0, w, h) }, { img: 1, shape: R(x0 + w + g, y0, w, h) }] };
      }
    },
    '916-berperingkat': {
      name: 'TikTok 9:16 Berperingkat', hint: 'Dua ruang menegak, selang tinggi',
      build(z) {
        const h = z.h * 0.9, w = h * 9 / 16, g = GAP * 2;
        const x0 = z.x + (z.w - (2 * w + g)) / 2;
        return { slots: [{ img: 0, shape: R(x0, z.y, w, h) }, { img: 1, shape: R(x0 + w + g, z.y + z.h - h, w, h) }] };
      }
    },
    '916-bertindih': {
      name: 'TikTok 9:16 Bertindih', hint: 'Ruang menegak besar + kecil bertindih',
      build(z) {
        const hA = z.h, wA = hA * 9 / 16, hB = z.h * 0.74, wB = hB * 9 / 16;
        const total = wA + wB * 0.72, xA = z.x + (z.w - total) / 2;
        return { slots: [
          { img: 0, shape: R(xA, z.y, wA, hA) },
          { img: 1, shape: R(xA + wA - wB * 0.28, z.y + z.h - hB, wB, hB), lift: true }] };
      }
    },
    '916-landskap': {
      name: 'TikTok 9:16 + Landskap', hint: 'A menegak 1080×1920, B melintang 1920×1080',
      build(z) {
        const hA = z.h, wA = hA * 9 / 16, g = GAP * 2;
        const wB = Math.min(z.w - wA - g, 640), hB = wB * 9 / 16;
        const x0 = z.x + (z.w - (wA + g + wB)) / 2;
        return { slots: [
          { img: 0, shape: R(x0, z.y, wA, hA) },
          { img: 1, shape: R(x0 + wA + g, z.y + (z.h - hB) / 2, wB, hB) }] };
      }
    },
    '169-atas-bawah': {
      name: 'Landskap 16:9 × 2', hint: 'Dua ruang melintang 1920×1080 atas-bawah',
      build(z) {
        const h = (z.h - GAP) / 2, w = Math.min(z.w, h * 16 / 9), hh = w * 9 / 16;
        const x0 = z.x + (z.w - w) / 2, y0 = z.y + (z.h - (2 * hh + GAP)) / 2;
        return { slots: [{ img: 0, shape: R(x0, y0, w, hh) }, { img: 1, shape: R(x0, y0 + hh + GAP, w, hh) }] };
      }
    },
    /* --- Susun atur bebas (gambar dipotong ikut ruang) --- */
    'kiri-kanan': {
      name: 'Kiri – Kanan', hint: 'Dua lajur sama besar',
      build(z) { const w = (z.w - GAP) / 2; return { slots: [
        { img: 0, shape: R(z.x, z.y, w, z.h) }, { img: 1, shape: R(z.x + w + GAP, z.y, w, z.h) }] }; }
    },
    'atas-bawah': {
      name: 'Atas – Bawah', hint: 'Sesuai 2 gambar landskap 1920',
      build(z) { const h = (z.h - GAP) / 2; return { slots: [
        { img: 0, shape: R(z.x, z.y, z.w, h) }, { img: 1, shape: R(z.x, z.y + h + GAP, z.w, h) }] }; }
    },
    'lebar-sempit': {
      name: 'Lebar + Sempit', hint: 'A utama, B sokongan',
      build(z) { const w = (z.w - GAP) * 0.62; return { slots: [
        { img: 0, shape: R(z.x, z.y, w, z.h) }, { img: 1, shape: R(z.x + w + GAP, z.y, z.w - w - GAP, z.h) }] }; }
    },
    'atas-besar': {
      name: 'Atas Besar', hint: 'A besar di atas, B di bawah',
      build(z) { const h = (z.h - GAP) * 0.62; return { slots: [
        { img: 0, shape: R(z.x, z.y, z.w, h) }, { img: 1, shape: R(z.x, z.y + h + GAP, z.w, z.h - h - GAP) }] }; }
    },
    'berperingkat': {
      name: 'Berperingkat', hint: 'Dua lajur selang tinggi',
      build(z) { const w = (z.w - GAP) / 2, h = z.h * 0.86; return { slots: [
        { img: 0, shape: R(z.x, z.y, w, h) }, { img: 1, shape: R(z.x + w + GAP, z.y + z.h - h, w, h) }] }; }
    },
    'bertindih': {
      name: 'Bertindih', hint: 'B kecil di atas A',
      build(z) {
        const wA = z.w * 0.76, hA = z.h * 0.80, wB = z.w * 0.44, hB = z.h * 0.50;
        return { slots: [
          { img: 0, shape: R(z.x, z.y, wA, hA) },
          { img: 1, shape: R(z.x + z.w - wB, z.y + z.h - hB, wB, hB), lift: true }] };
      }
    },
    'pepenjuru': {
      name: 'Belah Pepenjuru', hint: 'Satu ruang dibelah serong',
      build(z) {
        const outer = R(z.x, z.y, z.w, z.h), yl = z.y + z.h * 0.6, yr = z.y + z.h * 0.4, g = GAP / 2;
        return { shadowOnce: outer, slots: [
          { img: 0, shape: outer, clip: { type: 'poly', pts: [[z.x, z.y], [z.x + z.w, z.y], [z.x + z.w, yr - g], [z.x, yl - g]] } },
          { img: 1, shape: outer, clip: { type: 'poly', pts: [[z.x, yl + g], [z.x + z.w, yr + g], [z.x + z.w, z.y + z.h], [z.x, z.y + z.h]] } }] };
      }
    }
  };

  /* ---------------- gambar ---------------- */
  const outerOf = (s) => ({ type: 'rect', x: s.x - MAT, y: s.y - MAT, w: s.w + 2 * MAT, h: s.h + 2 * MAT, r: RAD + MAT * 0.6 });
  // Belakang bingkai: bayang lembut + mat krim + garis emas luar
  function frameBack(ctx, shape, strong) {
    const o = outerOf(shape);
    ctx.save();
    ctx.shadowColor = strong ? 'rgba(45,0,5,0.36)' : 'rgba(45,0,5,0.22)';
    ctx.shadowBlur = (strong ? 38 : 28) * S; ctx.shadowOffsetY = (strong ? 16 : 11) * S;
    tracePath(ctx, o);
    const g = ctx.createLinearGradient(o.x, o.y, o.x + o.w, o.y + o.h);
    g.addColorStop(0, '#FFFEFA'); g.addColorStop(1, '#F7EFE0');
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
    tracePath(ctx, o); ctx.lineWidth = 1.6; ctx.strokeStyle = goldGrad(ctx, o.x, o.y, o.w, o.h); ctx.stroke();
  }
  // Depan bingkai: garis emas halus di tepi gambar
  function frameFront(ctx, shape) {
    tracePath(ctx, shape); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(176,141,36,0.75)'; ctx.stroke();
  }
  function drawCover(ctx, img, bb, st) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const zoom = Math.max(1, st.zoom || 1);
    const s = Math.max(bb.w / iw, bb.h / ih) * zoom;
    const dw = iw * s, dh = ih * s, ex = (dw - bb.w) / 2, ey = (dh - bb.h) / 2;
    const ox = Math.max(-1, Math.min(1, st.x || 0)), oy = Math.max(-1, Math.min(1, st.y || 0));
    ctx.drawImage(img, bb.x - ex * (1 + ox), bb.y - ey * (1 + oy), dw, dh);
    return { s, ex, ey, iw, ih };
  }
  // Nisbah & saiz gambar yang sesuai untuk ruang (dipapar dalam ruang kosong sahaja)
  const NICE = [[1, 1], [4, 5], [5, 4], [3, 4], [4, 3], [2, 3], [3, 2], [9, 16], [16, 9], [1, 2], [2, 1], [5, 7], [7, 5], [3, 1], [1, 3], [21, 9]];
  function slotSpec(bb) {
    const r = bb.w / bb.h;
    const nice = NICE.find(([a, b]) => Math.abs(r / (a / b) - 1) < 0.015);
    const ratio = nice ? `${nice[0]} : ${nice[1]}` : r >= 1 ? `${r.toFixed(2)} : 1` : `1 : ${(1 / r).toFixed(2)}`;
    const ev = (n) => Math.round(n / 2) * 2;
    const rec = r >= 1 ? [1920, ev(1920 / r)] : [ev(1920 * r), 1920];      // ikut gambar 1920px user
    const k4 = Math.max(...EXPORT_WIDTHS) / 1080;                                     // 4K: 1 piksel gambar = 1 piksel eksport
    const full = [Math.round(bb.w * k4), Math.round(bb.h * k4)];
    return { ratio, rec, full, portrait: r < 1 };
  }
  function drawPlaceholder(ctx, bb, idx, shape) {
    const g = ctx.createLinearGradient(bb.x, bb.y, bb.x + bb.w, bb.y + bb.h);
    g.addColorStop(0, '#EFE4D0'); g.addColorStop(1, '#DCCAA9');
    ctx.fillStyle = g; ctx.fillRect(bb.x, bb.y, bb.w, bb.h);
    ctx.save();
    // tanda pangkah (X) penjuru ke penjuru + garis tengah halus
    ctx.strokeStyle = 'rgba(110,15,23,0.32)'; ctx.lineWidth = 1.3; ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(bb.x, bb.y); ctx.lineTo(bb.x + bb.w, bb.y + bb.h);
    ctx.moveTo(bb.x + bb.w, bb.y); ctx.lineTo(bb.x, bb.y + bb.h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(110,15,23,0.14)'; ctx.setLineDash([3, 6]); ctx.beginPath();
    ctx.moveTo(bb.x + bb.w / 2, bb.y); ctx.lineTo(bb.x + bb.w / 2, bb.y + bb.h);
    ctx.moveTo(bb.x, bb.y + bb.h / 2); ctx.lineTo(bb.x + bb.w, bb.y + bb.h / 2);
    ctx.stroke(); ctx.setLineDash([]);
    // label di tengah (atas plat krim supaya garisan tak ganggu teks)
    let cx = bb.x + bb.w / 2, cy = bb.y + bb.h / 2;
    if (shape && shape.type === 'poly') { cx = shape.pts.reduce((s, p) => s + p[0], 0) / shape.pts.length; cy = shape.pts.reduce((s, p) => s + p[1], 0) / shape.pts.length; }
    const sp = slotSpec(bb);
    const k = Math.max(0.5, Math.min(1, Math.min(bb.w, bb.h) / 300));
    const pw = Math.min(bb.w * 0.86, 250 * k), ph = 150 * k;
    ctx.fillStyle = 'rgba(255,254,250,0.92)'; ctx.strokeStyle = 'rgba(176,141,36,0.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 12 * k); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const line = (t, w, size, col, dy, ls = 0) => { ctx.letterSpacing = ls + 'px'; fitFont(ctx, t, w, size, 'Poppins', pw - 16 * k); ctx.fillStyle = col; ctx.fillText(t, cx + ls / 2, cy + dy); };
    line('GAMBAR ' + 'AB'[idx], 700, 15 * k, COL.goldDark, -ph * 0.34, 4 * k);
    line(sp.ratio, 700, 38 * k, COL.maroon, -ph * 0.08);
    line(`${sp.rec[0]} × ${sp.rec[1]} px`, 600, 17 * k, COL.maroonDeep, ph * 0.17);
    line(`Penuh 4K: ${sp.full[0]} × ${sp.full[1]} px`, 500, 11.5 * k, 'rgba(74,0,10,0.6)', ph * 0.36);
    ctx.letterSpacing = '0px';
    ctx.restore();
  }

  /* ---------------- kepala, laman web, footer ---------------- */
  function fitFont(ctx, text, weight, size, family, maxW) {
    let s = size; ctx.font = `${weight} ${s}px ${family}`;
    while (ctx.measureText(text).width > maxW && s > 14) { s -= 1; ctx.font = `${weight} ${s}px ${family}`; }
    return s;
  }
  function drawHeader(ctx, G, slide) {
    const W = G.W;
    // Logo + khat Jawi sebelah-menyebelah, dipusatkan sebagai satu kumpulan
    const lh = G.logoH, lw = LOGO ? lh * LOGO.width / LOGO.height : 0;
    const kh = KHAT ? lh * 0.62 : 0, kw = KHAT ? kh * KHAT.w / KHAT.h : 0, gap = KHAT ? 26 : 0;
    const x0 = W / 2 - (lw + gap + kw) / 2;
    if (LOGO) {
      ctx.save(); ctx.shadowColor = 'rgba(60,0,8,0.16)'; ctx.shadowBlur = 16 * S; ctx.shadowOffsetY = 5 * S;
      ctx.drawImage(LOGO, x0, G.logoY, lw, lh); ctx.restore();
    }
    if (KHAT) {
      const kx = x0 + lw + gap, ky = G.logoY + (lh - kh) / 2;
      ctx.save(); ctx.translate(kx, ky); ctx.scale(kh / KHAT.h, kh / KHAT.h); ctx.translate(-KHAT.x, -KHAT.y);
      ctx.fillStyle = COL.maroon; for (const p of KHAT.paths) ctx.fill(p, 'nonzero');
      ctx.restore();
    }
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (slide.title) {
      fitFont(ctx, slide.title, 700, G.tall ? 50 : 44, '"Playfair Display"', W - 200);
      ctx.fillStyle = COL.maroon; ctx.fillText(slide.title, W / 2, G.titleY);
    }
    if (slide.subtitle) {
      ctx.letterSpacing = '1px';
      fitFont(ctx, slide.subtitle, 500, G.tall ? 23 : 21, 'Poppins', W - 240);
      ctx.fillStyle = COL.goldDark; ctx.fillText(slide.subtitle, W / 2, G.subY);
      ctx.letterSpacing = '0px';
    }
    ctx.restore();
  }
  function drawWebsite(ctx, G) {
    const W = G.W, y = G.lineY;
    ctx.save();
    // garisan grid
    const g = ctx.createLinearGradient(40, 0, W - 40, 0);
    g.addColorStop(0, 'rgba(176,141,36,0)'); g.addColorStop(0.12, 'rgba(176,141,36,0.85)');
    g.addColorStop(0.5, '#C9A43C'); g.addColorStop(0.88, 'rgba(176,141,36,0.85)'); g.addColorStop(1, 'rgba(176,141,36,0)');
    ctx.fillStyle = g; ctx.fillRect(40, y - 1, W - 80, 2);
    // teks laman web (atas garisan)
    const label = CFG.website.label;
    ctx.font = '600 23px Poppins'; ctx.letterSpacing = '1.5px';
    const tw = ctx.measureText(label).width, iw = 24, gap = 12, sx = W / 2 - (tw + iw + gap) / 2;
    const ty = G.webY, icx = sx + iw / 2, icy = ty - 8.5, r = 10.5;
    ctx.strokeStyle = COL.goldDark; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(icx, icy, r, 0, PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(icx, icy, 4.6, r, 0, 0, PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(icx - r, icy); ctx.lineTo(icx + r, icy);
    ctx.moveTo(icx - 8.6, icy - 5.5); ctx.lineTo(icx + 8.6, icy - 5.5); ctx.moveTo(icx - 8.6, icy + 5.5); ctx.lineTo(icx + 8.6, icy + 5.5); ctx.stroke();
    ctx.fillStyle = COL.maroon; ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, sx + iw + gap, ty);
    ctx.restore();
  }
  function drawFooter(ctx, G, socials) {
    const W = G.W, H = G.H, top = G.footerTop;
    ctx.save();
    const g = ctx.createLinearGradient(0, top, W, H);
    g.addColorStop(0, COL.maroon2); g.addColorStop(1, COL.maroonDeep);
    ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
    const rg = ctx.createRadialGradient(W * 0.85, top, 10, W * 0.85, top, W * 0.55);
    rg.addColorStop(0, 'rgba(230,200,98,0.16)'); rg.addColorStop(1, 'rgba(230,200,98,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = goldGrad(ctx, 0, top, W, 0); ctx.fillRect(0, top, W, 3);
    // media sosial — jarak sama rata ikut lebar sebenar
    // senarai boleh diedit dalam aplikasi (opt.socials); lalai dari config.js
    const list = (socials || CFG.socials).filter(s => s.enabled && String(s.handle || '').trim());
    const cy = top + G.footerH / 2 + 2, ic = G.tall ? 52 : 46, gapIT = 13;
    let hs = G.tall ? 20 : 19, groups, gap;
    for (;;) {
      groups = list.map(s => {
        ctx.font = `500 ${hs}px Poppins`; ctx.letterSpacing = '0.3px';
        const w1 = ctx.measureText(s.handle).width;
        ctx.font = '600 12px Poppins'; ctx.letterSpacing = '3px';
        const w2 = ctx.measureText(s.label.toUpperCase()).width;
        return { s, w: ic + gapIT + Math.max(w1, w2) };
      });
      const sum = groups.reduce((a, q) => a + q.w, 0);
      gap = (W - 80 - sum) / (list.length - 1 || 1);
      if (gap >= 40 || hs <= 14) break;
      hs -= 0.5;
    }
    const sumW = groups.reduce((a, q) => a + q.w, 0);
    let x = list.length === 1 ? (W - sumW) / 2 : 40;
    // nama panjang / 4 platform: kecilkan seluruh baris supaya sentiasa muat (tiada teks bertindih)
    const GMIN = 30, need = sumW + GMIN * (list.length - 1);
    if (list.length > 1 && need > W - 80) {
      const f = (W - 80) / need;
      ctx.translate(W / 2, cy); ctx.scale(f, f); ctx.translate(-W / 2, -cy);
      gap = GMIN; x = W / 2 - need / 2;
    }
    groups.forEach(({ s, w }, k) => {
      const icx = x + ic / 2;
      ctx.beginPath(); ctx.arc(icx, cy, ic / 2, 0, PI * 2);
      ctx.fillStyle = goldGrad(ctx, icx - ic / 2, cy - ic / 2, ic, ic); ctx.fill();
      const path = ICONS[s.platform];
      if (path) {
        const sz = ic * 0.5; ctx.save(); ctx.translate(icx - sz / 2, cy - sz / 2); ctx.scale(sz / 24, sz / 24);
        ctx.fillStyle = COL.maroonDeep; ctx.fill(path); ctx.restore();
      }
      const tx = x + ic + gapIT;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = '600 12px Poppins'; ctx.letterSpacing = '3px'; ctx.fillStyle = COL.goldLight;
      ctx.fillText(s.label.toUpperCase(), tx, cy - 5);
      ctx.letterSpacing = '0.3px'; ctx.font = `500 ${hs}px Poppins`; ctx.fillStyle = '#FBF3DF';
      ctx.fillText(s.handle, tx, cy + 20);
      ctx.letterSpacing = '0px';
      x += w;
      if (k < groups.length - 1) {
        ctx.fillStyle = 'rgba(230,200,98,0.35)'; ctx.fillRect(x + gap / 2 - 0.5, cy - 26, 1, 52);
      }
      x += gap;
    });
    ctx.restore();
  }

  /* ---------------- API ---------------- */
  function layoutFor(slide, F) {
    const G = geom(F, slide);
    const L = LAYOUTS[slide.layout] || LAYOUTS['916-kiri-kanan'];
    return { G, lay: L.build(inset(G.zone, MAT)) };   // ruang untuk mat bingkai
  }

  // opt: { format, scale }
  // slide: { layout, title, subtitle, images: [ {img, zoom, x, y}, {…} ] }
  function render(canvas, slide, opt) {
    const F = FORMATS[opt.format] || FORMATS['1x1'];
    S = opt.scale || 1;
    canvas.width = Math.round(F.w * S); canvas.height = Math.round(F.h * S);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const { G, lay } = layoutFor(slide, F);
    ctx.drawImage(buildBackground(F, S), 0, 0, F.w, F.h);
    drawHeader(ctx, G, slide);
    if (lay.shadowOnce) frameBack(ctx, lay.shadowOnce, false);
    const info = [];
    for (const slot of lay.slots) {
      const st = (slide.images || [])[slot.img] || {};
      if (!lay.shadowOnce) frameBack(ctx, slot.shape, slot.lift);
      ctx.save();
      tracePath(ctx, slot.shape); ctx.clip();
      if (slot.clip) { tracePath(ctx, slot.clip); ctx.clip(); }
      const bb = bboxOf(slot.clip || slot.shape);
      let r = null;
      if (st.img) r = drawCover(ctx, st.img, bb, st); else drawPlaceholder(ctx, bb, slot.img, slot.clip);
      ctx.restore();
      if (!lay.shadowOnce) frameFront(ctx, slot.shape);
      else if (slot.clip) { tracePath(ctx, slot.clip); ctx.save(); tracePath(ctx, slot.shape); ctx.clip(); tracePath(ctx, slot.clip); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(176,141,36,0.75)'; ctx.stroke(); ctx.restore(); }
      info.push(Object.assign({ img: slot.img, shape: slot.shape, clip: slot.clip, bb }, r || {}));
    }
    drawWebsite(ctx, G);
    drawFooter(ctx, G, opt.socials);
    return { slots: info, width: canvas.width, height: canvas.height };
  }

  const hitCtx = (typeof document !== 'undefined') ? document.createElement('canvas').getContext('2d') : null;
  function hitTest(slide, format, x, y) {
    const { lay } = layoutFor(slide, FORMATS[format] || FORMATS['1x1']);
    for (let k = lay.slots.length - 1; k >= 0; k--) {
      const s = lay.slots[k];
      if (!hitCtx.isPointInPath(tracePath(new Path2D(), s.shape), x, y)) continue;
      if (s.clip && !hitCtx.isPointInPath(tracePath(new Path2D(), s.clip), x, y)) continue;
      return s.img;
    }
    return -1;
  }

  // Pilih susun atur ikut orientasi gambar. Pulangkan {layout, swap}
  function autoLayout(a, b) {
    const r = (im) => im ? (im.naturalWidth || im.width) / (im.naturalHeight || im.height) : 0.5625;
    const ra = r(a), rb = r(b), L = (x) => x > 1.15, P = (x) => x < 0.9;
    if (P(ra) && P(rb)) return { layout: '916-kiri-kanan', swap: false };   // 2 gambar TikTok menegak
    if (L(ra) && L(rb)) return { layout: '169-atas-bawah', swap: false };   // 2 gambar melintang
    if (P(ra) && L(rb)) return { layout: '916-landskap', swap: false };
    if (L(ra) && P(rb)) return { layout: '916-landskap', swap: true };
    return { layout: 'kiri-kanan', swap: false };
  }

  function loadImage(src) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  }
  let readyP = null;
  function ready(base) {
    if (readyP) return readyP;
    base = base || '';
    for (const k in CFG.icons) ICONS[k] = new Path2D(CFG.icons[k]);
    readyP = Promise.all([
      loadImage(base + CFG.logo).then(im => { LOGO = im; }),
      CFG.khat ? fetch(base + CFG.khat).then(r => r.text()).then(t => {
        const vb = (t.match(/viewBox="([^"]+)"/) || [])[1].split(/[\s,]+/).map(Number);
        const paths = [...t.matchAll(/ d="([^"]+)"/g)].map(m => new Path2D(m[1]));
        KHAT = { paths, x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
      }).catch(() => { KHAT = null; }) : null,
      document.fonts.load('700 50px "Playfair Display"'),
      document.fonts.load('500 20px Poppins'), document.fonts.load('600 20px Poppins'), document.fonts.load('700 20px Poppins')
    ]).then(() => document.fonts.ready);
    return readyP;
  }

  root.CamarCarousel = { FORMATS, EXPORT_WIDTHS, LAYOUTS, render, hitTest, autoLayout, ready, loadImage, geom, slotSpec, drawOrnament };
})(window);
