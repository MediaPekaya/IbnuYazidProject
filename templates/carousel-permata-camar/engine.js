/* ============================================================
   ENJIN TEMPLAT CAROUSEL PERMATA CAMAR (kanvas, resolusi tinggi)
   - Unit reka bentuk asas: lebar 1080. Eksport didarab `scale`
     (2 = 2160px "4K", 3 = 3240px) supaya sentiasa tajam.
   - Reka bentuk DIKUNCI: ubah hanya bila user minta.
   ============================================================ */
(function (root) {
  'use strict';
  const CFG = root.CAMAR_CONFIG;
  const PI = Math.PI;

  const FORMATS = {
    '4x5': { w: 1080, h: 1350, label: 'Potret 4:5 (IG/FB) · 1080×1350' },
    '1x1': { w: 1080, h: 1080, label: 'Segi empat 1:1 · 1080×1080' }
  };

  const COL = {
    maroon: '#6E0F17', maroon2: '#7A1018', maroonDeep: '#4A000A', ink: '#2D0005',
    gold: '#B08D24', goldLight: '#E6C862', goldPale: '#F3DE8A', goldDark: '#8A6D1F',
    cream: '#FBF6EC', cream2: '#F1E7D3', mat: '#FFFBF3'
  };

  let S = 1;          // skala semasa (untuk shadowBlur yang tidak ikut transform)
  let LOGO = null;
  const ICONS = {};
  const bgCache = new Map();

  /* ---------------- util ---------------- */
  function goldGrad(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#7A5E18'); g.addColorStop(0.18, '#E6C862'); g.addColorStop(0.40, '#B08D24');
    g.addColorStop(0.58, '#F3DE8A'); g.addColorStop(0.80, '#B08D24'); g.addColorStop(1, '#7A5E18');
    return g;
  }
  function bboxOf(s) {
    if (s.type === 'circle') return { x: s.cx - s.r, y: s.cy - s.r, w: 2 * s.r, h: 2 * s.r };
    if (s.type === 'poly') {
      const xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
    }
    return { x: s.x, y: s.y, w: s.w, h: s.h };
  }
  function inset(z, a, b) { b = b == null ? a : b; return { x: z.x + a, y: z.y + b, w: z.w - 2 * a, h: z.h - 2 * b }; }

  /* ---------------- bentuk ---------------- */
  // p = CanvasRenderingContext2D atau Path2D
  function tracePath(p, s, d) {
    d = d || 0;
    if (p.beginPath) p.beginPath();
    if (s.type === 'circle') { p.moveTo(s.cx + s.r + d, s.cy); p.arc(s.cx, s.cy, s.r + d, 0, PI * 2); p.closePath(); return p; }
    if (s.type === 'poly') { s.pts.forEach((pt, i) => i ? p.lineTo(pt[0], pt[1]) : p.moveTo(pt[0], pt[1])); p.closePath(); return p; }
    const x = s.x - d, y = s.y - d, w = s.w + 2 * d, h = s.h + 2 * d;
    if (s.type === 'rect') notched(p, x, y, w, h, Math.max(6, (s.r || 34) - d));
    else if (s.type === 'arch') arch(p, x, y - d * 0.9, w, h + d * 0.9, (s.ah || s.w * 0.6) + d * 0.9);
    else if (s.type === 'dome') dome(p, x, y, w, h);
    return p;
  }
  // Bingkai segi empat bertakuk (sudut lekuk ke dalam — gaya Islamik)
  function notched(p, x, y, w, h, r) {
    p.moveTo(x + r, y); p.lineTo(x + w - r, y);
    p.arc(x + w, y, r, PI, PI / 2, true);
    p.lineTo(x + w, y + h - r);
    p.arc(x + w, y + h, r, 1.5 * PI, PI, true);
    p.lineTo(x + r, y + h);
    p.arc(x, y + h, r, 0, -PI / 2, true);
    p.lineTo(x, y + r);
    p.arc(x, y, r, PI / 2, 0, true);
    p.closePath();
  }
  // Gerbang kubah runcing (ogee) — padan bentuk kubah logo CAMAR
  function arch(p, x, y, w, h, ah) {
    const cx = x + w / 2, sy = y + ah;
    p.moveTo(x, y + h); p.lineTo(x, sy);
    p.bezierCurveTo(x, y + ah * 0.40, cx - w * 0.07, y + ah * 0.28, cx, y);
    p.bezierCurveTo(cx + w * 0.07, y + ah * 0.28, x + w, y + ah * 0.40, x + w, sy);
    p.lineTo(x + w, y + h); p.closePath();
  }
  function dome(p, x, y, w, h) {
    p.moveTo(x, y + h); p.lineTo(x, y + w / 2);
    p.arc(x + w / 2, y + w / 2, w / 2, PI, 0);
    p.lineTo(x + w, y + h); p.closePath();
  }
  function star8(p, cx, cy, R, r, rot) {
    rot = rot || 0;
    if (p.beginPath) p.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = -PI / 2 + rot + i * PI / 8, rr = i % 2 ? r : R;
      i ? p.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : p.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    p.closePath();
  }
  // Bintang khatam (dua segi empat bersilang) untuk corak latar
  function khatam(ctx, cx, cy, s) {
    const pts = (rot) => [0, 1, 2, 3].map(i => { const a = rot + PI / 4 + i * PI / 2; return [cx + Math.cos(a) * s * 1.414, cy + Math.sin(a) * s * 1.414]; });
    for (const rot of [0, PI / 4]) {
      const q = pts(rot); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath();
    }
  }
  function patternStroke(ctx, x0, y0, w, h, step, color, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
    for (let y = y0 - step; y < y0 + h + step; y += step) {
      for (let x = x0 - step; x < x0 + w + step; x += step) {
        khatam(ctx, x, y, step * 0.2);
        ctx.moveTo(x + step * 0.33, y); ctx.arc(x, y, step * 0.33, 0, PI * 2);
        const cx = x + step / 2, cy = y + step / 2, d = step * 0.1;
        ctx.moveTo(cx, cy - d); ctx.lineTo(cx + d, cy); ctx.lineTo(cx, cy + d); ctx.lineTo(cx - d, cy); ctx.closePath();
      }
    }
    ctx.stroke(); ctx.restore();
  }
  function rosette(ctx, cx, cy, R, alpha) {
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    const g = goldGrad(ctx, cx - R, cy - R, 2 * R, 2 * R);
    ctx.strokeStyle = g; ctx.lineWidth = 1.6;
    star8(ctx, cx, cy, R, R * 0.74); ctx.stroke();
    star8(ctx, cx, cy, R * 0.74, R * 0.56, PI / 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.14, 0, PI * 2); ctx.stroke();
    ctx.setLineDash([2, 7]); ctx.beginPath(); ctx.arc(cx, cy, R * 1.32, 0, PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = g; star8(ctx, cx, cy, R * 0.26, R * 0.12); ctx.fill();
    ctx.restore();
  }

  /* ---------------- latar ---------------- */
  function grainCanvas() {
    const c = document.createElement('canvas'); c.width = c.height = 220;
    const x = c.getContext('2d'), d = x.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c;
  }
  function mihrabShape(G) {
    return { type: 'arch', x: 30, y: G.logoY + G.logoH * 0.42, w: G.W - 60, h: G.footerTop + 30 - (G.logoY + G.logoH * 0.42), ah: G.hasTitle ? (G.tall ? 175 : 150) : (G.tall ? 330 : 280) };
  }
  // separuh lebar gerbang mihrab pada ketinggian y (sampel lengkung bezier)
  function archHalfWidthAt(m, y) {
    const sy = m.y + m.ah; if (y >= sy) return m.w / 2;
    const cx = m.x + m.w / 2, P = [[m.x, sy], [m.x, m.y + m.ah * 0.40], [cx - m.w * 0.07, m.y + m.ah * 0.28], [cx, m.y]];
    let best = 0;
    for (let t = 0; t <= 1; t += 0.002) {
      const u = 1 - t, bx = u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0];
      const by = u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1];
      if (by >= y) best = cx - bx; else break;
    }
    return best;
  }
  function buildBackground(F, G, scale) {
    const key = F.w + 'x' + F.h + '@' + scale + ':' + G.logoY + ':' + (G.hasTitle ? 1 : 0);
    if (bgCache.has(key)) return bgCache.get(key);
    const c = document.createElement('canvas'); c.width = F.w * scale; c.height = F.h * scale;
    const ctx = c.getContext('2d'); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const W = F.w, H = F.h;
    // asas krim hangat
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F6EEDF'); g.addColorStop(1, '#EADCC3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // corak geometri Islamik penuh
    patternStroke(ctx, 0, 0, W, H, 96, 'rgba(138,109,31,0.20)', 1.1);
    // tingkap mihrab: dalam gerbang lebih cerah & lembut
    const m = mihrabShape(G);
    ctx.save(); tracePath(ctx, m, 0); ctx.clip();
    g = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.5, H * 0.75);
    g.addColorStop(0, 'rgba(255,252,245,0.97)'); g.addColorStop(0.7, 'rgba(252,246,234,0.93)'); g.addColorStop(1, 'rgba(246,236,218,0.86)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    patternStroke(ctx, 0, 0, W, H, 96, 'rgba(176,141,36,0.06)', 1);
    ctx.restore();
    // cahaya emas lembut
    g = ctx.createRadialGradient(W / 2, -80, 10, W / 2, -80, W * 0.9);
    g.addColorStop(0, 'rgba(230,200,98,0.28)'); g.addColorStop(1, 'rgba(230,200,98,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(0, H, 10, 0, H, W * 0.8);
    g.addColorStop(0, 'rgba(122,16,24,0.10)'); g.addColorStop(1, 'rgba(122,16,24,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // garisan gerbang mihrab (dua lapis)
    ctx.strokeStyle = goldGrad(ctx, 0, 0, W, H); ctx.lineWidth = 2.4;
    tracePath(ctx, m, 0); ctx.stroke();
    ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
    tracePath(ctx, m, -12); ctx.stroke();
    ctx.globalAlpha = 1;
    // bintang di bahu gerbang
    const sy = m.y + m.ah;
    ctx.fillStyle = goldGrad(ctx, 0, sy - 12, W, 24);
    for (const sx of [m.x, m.x + m.w]) { star8(ctx, sx, sy, 11, 5); ctx.fill(); }
    // butiran kertas halus
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat'); ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
    bgCache.set(key, c);
    return c;
  }

  /* ---------------- geometri halaman ---------------- */
  function geom(F, slide) {
    const W = F.w, H = F.h, tall = H >= 1300;
    const footerH = tall ? 178 : 152, footerTop = H - footerH;
    const lineY = footerTop - 36, webY = lineY - 20;
    const zoneBottom = webY - 54;
    const logoY = tall ? 38 : 26, logoH = tall ? 124 : 98;
    let y = logoY + logoH, titleY = null, subY = null;
    if (slide.title) { titleY = y + (tall ? 64 : 54); y = titleY; }
    if (slide.subtitle) { subY = y + (slide.title ? 42 : 46); y = subY; }
    const zoneTop = y + (slide.title || slide.subtitle ? 48 : 34);
    return { W, H, tall, hasTitle: !!slide.title, footerH, footerTop, lineY, webY, logoY, logoH, titleY, subY,
      zone: { x: 72, y: zoneTop, w: W - 144, h: zoneBottom - zoneTop } };
  }

  /* ---------------- susun atur (2 gambar) ---------------- */
  const M = 22;          // ruang untuk mat bingkai
  const ARCH_TOP = 26;   // ruang untuk bintang di puncak kubah
  const LAYOUTS = {
    'kiri-kanan': {
      name: 'Kiri–Kanan · Kubah', hint: 'Sesuai 2 gambar potret',
      build(z) {
        const i = inset(z, M); i.y += ARCH_TOP; i.h -= ARCH_TOP;
        const g = 58, w = (i.w - g) / 2;
        return { slots: [
          { img: 0, shape: { type: 'arch', x: i.x, y: i.y, w, h: i.h, ah: w * 0.62 } },
          { img: 1, shape: { type: 'arch', x: i.x + w + g, y: i.y, w, h: i.h, ah: w * 0.62 } }] };
      }
    },
    'kiri-kanan-takuk': {
      name: 'Kiri–Kanan · Takuk', hint: 'Sesuai 2 gambar potret',
      build(z) {
        const i = inset(z, M), g = 58, w = (i.w - g) / 2;
        return { slots: [
          { img: 0, shape: { type: 'rect', x: i.x, y: i.y, w, h: i.h, r: 34 } },
          { img: 1, shape: { type: 'rect', x: i.x + w + g, y: i.y, w, h: i.h, r: 34 } }] };
      }
    },
    'atas-bawah': {
      name: 'Atas–Bawah · Takuk', hint: 'Sesuai 2 gambar landskap (1920×1080)',
      build(z) {
        const i = inset(z, M), g = 58, h = (i.h - g) / 2;
        return { slots: [
          { img: 0, shape: { type: 'rect', x: i.x, y: i.y, w: i.w, h, r: 36 } },
          { img: 1, shape: { type: 'rect', x: i.x, y: i.y + h + g, w: i.w, h, r: 36 } }],
          after(ctx) { const cy = i.y + h + g / 2; dividerOrnament(ctx, i.x + i.w / 2, cy, i.w); } };
      }
    },
    'panorama': {
      name: 'Kubah Atas + Panorama', hint: 'Gambar utama + 1 landskap',
      build(z) {
        const i = inset(z, M); i.y += ARCH_TOP; i.h -= ARCH_TOP;
        const g = 58, h1 = i.h * 0.56, h2 = i.h - h1 - g;
        return { slots: [
          { img: 0, shape: { type: 'arch', x: i.x, y: i.y, w: i.w, h: h1, ah: Math.min(h1 * 0.5, i.w * 0.3) } },
          { img: 1, shape: { type: 'rect', x: i.x, y: i.y + h1 + g, w: i.w, h: h2, r: 34 } }] };
      }
    },
    'kubah-medalion': {
      name: 'Kubah + Medalion', hint: 'Potret (A) + landskap/segi (B)',
      build(z) {
        const i = inset(z, M); i.y += ARCH_TOP; i.h -= ARCH_TOP;
        const wA = i.w * 0.62, r = Math.min(i.w * 0.235, i.h * 0.27);
        const cx = i.x + i.w - r - 4, cy = i.y + i.h - r - i.h * 0.05;
        return {
          before(ctx) { rosette(ctx, i.x + wA + (i.w - wA) / 2 + 10, i.y + i.h * 0.2, Math.min(70, (i.w - wA) * 0.34), 0.9); },
          slots: [
            { img: 0, shape: { type: 'arch', x: i.x, y: i.y, w: wA, h: i.h, ah: wA * 0.6 } },
            { img: 1, shape: { type: 'circle', cx, cy, r } }] };
      }
    },
    'bertindih': {
      name: 'Bertindih Serong', hint: 'Dua gambar bertindih, dinamik',
      build(z) {
        const i = inset(z, M), w = i.w * 0.68, h = i.h * 0.6;
        return {
          before(ctx) {
            const R = Math.min(64, (i.w - w) * 0.3);
            rosette(ctx, i.x + w + (i.w - w) / 2 + 6, i.y + (i.h - h) * 0.55 + 10, R, 0.9);
            rosette(ctx, i.x + (i.w - w) / 2 - 6, i.y + h + (i.h - h) * 0.45 - 10, R, 0.9);
          },
          slots: [
            { img: 0, shape: { type: 'rect', x: i.x, y: i.y, w, h, r: 34 } },
            { img: 1, shape: { type: 'rect', x: i.x + i.w - w, y: i.y + i.h - h, w, h, r: 34 } }] };
      }
    },
    'dua-medalion': {
      name: 'Dua Medalion', hint: 'Gambar bulat, gaya elegan',
      build(z) {
        const i = inset(z, M + 8), d = Math.min(i.w * 0.6, i.h * 0.58), r = d / 2;
        return {
          before(ctx) {
            const R = Math.min(70, d * 0.15);
            rosette(ctx, i.x + i.w - R * 1.6, i.y + R * 1.6, R, 0.9);
            rosette(ctx, i.x + R * 1.6, i.y + i.h - R * 1.6, R, 0.9);
          },
          slots: [
            { img: 0, shape: { type: 'circle', cx: i.x + r, cy: i.y + r, r } },
            { img: 1, shape: { type: 'circle', cx: i.x + i.w - r, cy: i.y + i.h - r, r } }] };
      }
    },
    'pepenjuru': {
      name: 'Belah Pepenjuru', hint: 'Satu bingkai, dua gambar',
      build(z) {
        const i = inset(z, M), outer = { type: 'rect', x: i.x, y: i.y, w: i.w, h: i.h, r: 36 };
        const yl = i.y + i.h * 0.6, yr = i.y + i.h * 0.4;
        const A = { type: 'poly', pts: [[i.x, i.y], [i.x + i.w, i.y], [i.x + i.w, yr], [i.x, yl]] };
        const B = { type: 'poly', pts: [[i.x, yl], [i.x + i.w, yr], [i.x + i.w, i.y + i.h], [i.x, i.y + i.h]] };
        return {
          before(ctx) { drawMat(ctx, outer); },
          slots: [
            { img: 0, frame: false, shape: outer, clip: A },
            { img: 1, frame: false, shape: outer, clip: B }],
          after(ctx) {
            ctx.save(); ctx.lineCap = 'butt';
            ctx.beginPath(); ctx.moveTo(i.x, yl); ctx.lineTo(i.x + i.w, yr);
            ctx.strokeStyle = COL.mat; ctx.lineWidth = 18; ctx.stroke();
            ctx.strokeStyle = goldGrad(ctx, i.x, yr, i.w, yl - yr); ctx.lineWidth = 5; ctx.stroke();
            ctx.restore();
            drawBorder(ctx, outer);
            const mx = i.x + i.w / 2, my = (yl + yr) / 2;
            medallion(ctx, mx, my, 30);
          } };
      }
    }
  };

  /* ---------------- bingkai ---------------- */
  function drawMat(ctx, s) {
    ctx.save();
    ctx.shadowColor = 'rgba(60,0,8,0.30)'; ctx.shadowBlur = 44 * S; ctx.shadowOffsetY = 20 * S;
    tracePath(ctx, s, 18); ctx.fillStyle = COL.mat; ctx.fill();
    ctx.restore();
    const b = bboxOf(s);
    tracePath(ctx, s, 18); ctx.lineWidth = 1.8; ctx.strokeStyle = goldGrad(ctx, b.x, b.y, b.w, b.h); ctx.stroke();
    tracePath(ctx, s, 12); ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(176,141,36,0.5)'; ctx.stroke();
  }
  function drawBorder(ctx, s) {
    const b = bboxOf(s);
    tracePath(ctx, s, 0); ctx.lineWidth = 8; ctx.strokeStyle = goldGrad(ctx, b.x, b.y, b.w, b.h); ctx.stroke();
    tracePath(ctx, s, 0); ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(90,7,16,0.45)'; ctx.stroke();
    tracePath(ctx, s, -11); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,250,235,0.85)'; ctx.stroke();
    ornaments(ctx, s);
  }
  function ornaments(ctx, s) {
    ctx.save();
    const fillStar = (x, y, R) => {
      ctx.fillStyle = goldGrad(ctx, x - R, y - R, 2 * R, 2 * R);
      star8(ctx, x, y, R, R * 0.45); ctx.fill();
      ctx.strokeStyle = 'rgba(90,7,16,0.35)'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = COL.maroon; ctx.beginPath(); ctx.arc(x, y, R * 0.18, 0, PI * 2); ctx.fill();
    };
    if (s.type === 'arch' || s.type === 'dome') fillStar(s.x + s.w / 2, s.y - 24, 15);
    else if (s.type === 'circle') { fillStar(s.cx, s.cy - s.r - 18, 13); fillStar(s.cx, s.cy + s.r + 18, 13); }
    else if (s.type === 'rect') {
      for (const [x, y] of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(PI / 4);
        ctx.fillStyle = goldGrad(ctx, -8, -8, 16, 16); ctx.fillRect(-7, -7, 14, 14);
        ctx.strokeStyle = 'rgba(90,7,16,0.4)'; ctx.lineWidth = 0.8; ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function medallion(ctx, x, y, R) {
    ctx.save();
    ctx.shadowColor = 'rgba(60,0,8,0.35)'; ctx.shadowBlur = 16 * S; ctx.shadowOffsetY = 5 * S;
    ctx.beginPath(); ctx.arc(x, y, R, 0, PI * 2); ctx.fillStyle = COL.maroon; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, R, 0, PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = goldGrad(ctx, x - R, y - R, 2 * R, 2 * R); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, x - R, y - R, 2 * R, 2 * R); star8(ctx, x, y, R * 0.62, R * 0.3); ctx.fill();
  }
  function dividerOrnament(ctx, cx, cy, w) {
    ctx.save();
    const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    g.addColorStop(0, 'rgba(176,141,36,0)'); g.addColorStop(0.5, 'rgba(176,141,36,0.9)'); g.addColorStop(1, 'rgba(176,141,36,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - w * 0.36, cy - 0.75, w * 0.72, 1.5);
    ctx.fillStyle = goldGrad(ctx, cx - 14, cy - 14, 28, 28); star8(ctx, cx, cy, 13, 6); ctx.fill();
    for (const dx of [-30, 30]) { ctx.beginPath(); ctx.arc(cx + dx, cy, 3, 0, PI * 2); ctx.fill(); }
    ctx.restore();
  }

  /* ---------------- gambar ---------------- */
  function drawCover(ctx, img, bb, st) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const zoom = Math.max(1, st.zoom || 1);
    const s = Math.max(bb.w / iw, bb.h / ih) * zoom;
    const dw = iw * s, dh = ih * s, ex = (dw - bb.w) / 2, ey = (dh - bb.h) / 2;
    const ox = Math.max(-1, Math.min(1, st.x || 0)), oy = Math.max(-1, Math.min(1, st.y || 0));
    ctx.drawImage(img, bb.x - ex * (1 + ox), bb.y - ey * (1 + oy), dw, dh);
    return { s, ex, ey, iw, ih };
  }
  function drawPlaceholder(ctx, bb, idx) {
    const g = ctx.createLinearGradient(bb.x, bb.y, bb.x + bb.w, bb.y + bb.h);
    g.addColorStop(0, '#EFE3CC'); g.addColorStop(1, '#DCC8A2');
    ctx.fillStyle = g; ctx.fillRect(bb.x, bb.y, bb.w, bb.h);
    patternStroke(ctx, bb.x, bb.y, bb.w, bb.h, 70, 'rgba(138,109,31,0.20)', 1);
    const cx = bb.x + bb.w / 2, cy = bb.y + bb.h / 2;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(110,15,23,0.75)'; ctx.font = '700 30px Poppins'; ctx.letterSpacing = '6px';
    ctx.fillText('GAMBAR ' + 'AB'[idx], cx + 3, cy - 10);
    ctx.letterSpacing = '0px'; ctx.font = '500 17px Poppins'; ctx.fillStyle = 'rgba(74,0,10,0.55)';
    ctx.fillText('Seret atau pilih gambar', cx, cy + 26);
    ctx.restore();
  }

  /* ---------------- kepala, laman web, footer ---------------- */
  function fitFont(ctx, text, weight, size, family, maxW) {
    let s = size; ctx.font = `${weight} ${s}px ${family}`;
    while (ctx.measureText(text).width > maxW && s > 14) { s -= 1; ctx.font = `${weight} ${s}px ${family}`; }
    return s;
  }
  function drawHeader(ctx, G, slide, opt) {
    const W = G.W;
    if (LOGO) {
      const lh = G.logoH, lw = lh * LOGO.width / LOGO.height;
      ctx.save(); ctx.shadowColor = 'rgba(60,0,8,0.18)'; ctx.shadowBlur = 18 * S; ctx.shadowOffsetY = 6 * S;
      ctx.drawImage(LOGO, W / 2 - lw / 2, G.logoY, lw, lh); ctx.restore();
    }
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (slide.title) {
      fitFont(ctx, slide.title, 700, G.tall ? 50 : 44, '"Playfair Display"', Math.min(W - 220, 2 * archHalfWidthAt(mihrabShape(G), G.titleY - 30) - 70));
      ctx.fillStyle = COL.maroon; ctx.fillText(slide.title, W / 2, G.titleY);
    }
    if (slide.subtitle) {
      ctx.letterSpacing = '1px';
      fitFont(ctx, slide.subtitle, 500, G.tall ? 23 : 21, 'Poppins', W - 240);
      ctx.fillStyle = COL.goldDark; ctx.fillText(slide.subtitle, W / 2, G.subY);
      ctx.letterSpacing = '0px';
      if (!slide.title) {
        const w = ctx.measureText(slide.subtitle).width / 2 + 26;
        ctx.fillStyle = COL.gold; for (const dx of [-w, w]) { star8(ctx, W / 2 + dx, G.subY - 8, 7, 3); ctx.fill(); }
      }
    }
    ctx.restore();
    if (opt.showCounter && opt.total > 1) {
      const txt = String(opt.index + 1).padStart(2, '0') + ' / ' + String(opt.total).padStart(2, '0');
      ctx.save(); ctx.font = '600 18px Poppins'; ctx.letterSpacing = '1px';
      const tw = ctx.measureText(txt).width, more = opt.index < opt.total - 1;
      const pw = tw + (more ? 64 : 40), ph = 40, px = W - 56 - pw, py = G.tall ? 48 : 36;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, ph / 2);
      ctx.fillStyle = COL.maroon; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = goldGrad(ctx, px, py, pw, ph); ctx.stroke();
      ctx.fillStyle = COL.cream; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(txt, px + 20, py + ph / 2 + 1);
      if (more) {
        const ax = px + pw - 26, ay = py + ph / 2;
        ctx.strokeStyle = COL.goldLight; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(ax - 7, ay); ctx.lineTo(ax + 6, ay); ctx.moveTo(ax + 1, ay - 5); ctx.lineTo(ax + 6, ay); ctx.lineTo(ax + 1, ay + 5); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawWebsite(ctx, G) {
    const W = G.W, y = G.lineY;
    ctx.save();
    // garisan grid (dua lapis, hujung pudar)
    let g = ctx.createLinearGradient(56, 0, W - 56, 0);
    g.addColorStop(0, 'rgba(176,141,36,0)'); g.addColorStop(0.15, 'rgba(176,141,36,0.9)');
    g.addColorStop(0.5, '#E6C862'); g.addColorStop(0.85, 'rgba(176,141,36,0.9)'); g.addColorStop(1, 'rgba(176,141,36,0)');
    ctx.fillStyle = g; ctx.fillRect(56, y - 1, W - 112, 2);
    ctx.globalAlpha = 0.5; ctx.fillRect(110, y + 6, W - 220, 1); ctx.globalAlpha = 1;
    // teks laman web
    const label = CFG.website.label;
    ctx.font = '600 25px Poppins'; ctx.letterSpacing = '2px';
    const tw = ctx.measureText(label).width, iw = 26, gap = 12, sx = W / 2 - (tw + iw + gap) / 2;
    const ty = G.webY, icx = sx + iw / 2, icy = ty - 9;
    ctx.strokeStyle = COL.goldDark; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(icx, icy, 11.5, 0, PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(icx, icy, 5, 11.5, 0, 0, PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(icx - 11.5, icy); ctx.lineTo(icx + 11.5, icy);
    ctx.moveTo(icx - 9.5, icy - 6); ctx.lineTo(icx + 9.5, icy - 6); ctx.moveTo(icx - 9.5, icy + 6); ctx.lineTo(icx + 9.5, icy + 6); ctx.stroke();
    ctx.fillStyle = COL.maroon; ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, sx + iw + gap, ty);
    ctx.restore();
  }
  function drawFooter(ctx, G) {
    const W = G.W, H = G.H, top = G.footerTop, rise = 22;
    const edge = (p, off) => { p.moveTo(-10, top + rise + off); p.quadraticCurveTo(W / 2, top - rise + off, W + 10, top + rise + off); };
    ctx.save();
    ctx.beginPath(); edge(ctx, 0); ctx.lineTo(W + 10, H + 10); ctx.lineTo(-10, H + 10); ctx.closePath();
    ctx.save(); ctx.shadowColor = 'rgba(45,0,5,0.35)'; ctx.shadowBlur = 30 * S; ctx.shadowOffsetY = -6 * S;
    const g = ctx.createLinearGradient(0, top - rise, 0, H);
    g.addColorStop(0, COL.maroon2); g.addColorStop(1, COL.maroonDeep);
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.save(); ctx.clip();
    patternStroke(ctx, 0, top - rise, W, H - top + rise, 84, 'rgba(230,200,98,0.10)', 1);
    const rg = ctx.createRadialGradient(W / 2, top, 10, W / 2, top, W * 0.6);
    rg.addColorStop(0, 'rgba(230,200,98,0.16)'); rg.addColorStop(1, 'rgba(230,200,98,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, top - rise, W, H);
    ctx.restore();
    ctx.lineWidth = 3.2; ctx.strokeStyle = goldGrad(ctx, 0, top, W, 30);
    ctx.beginPath(); edge(ctx, 0); ctx.stroke();
    ctx.lineWidth = 1; ctx.globalAlpha = 0.6; ctx.beginPath(); edge(ctx, 10); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = goldGrad(ctx, W / 2 - 16, top - rise - 16, 32, 32);
    star8(ctx, W / 2, top - rise + 1, 16, 7); ctx.fill();
    ctx.strokeStyle = COL.maroonDeep; ctx.lineWidth = 1; ctx.stroke();
    // media sosial — jarak sama rata ikut lebar sebenar setiap kumpulan
    const list = CFG.socials.filter(s => s.enabled);
    const cy = top + (H - top) / 2 + 12, ic = G.tall ? 54 : 48, gapIT = 14;
    let hs = G.tall ? 20 : 19, groups, gap;
    for (;;) {
      groups = list.map(s => {
        ctx.font = `500 ${hs}px Poppins`; ctx.letterSpacing = '0.3px';
        const w1 = ctx.measureText(s.handle).width;
        ctx.font = '600 12.5px Poppins'; ctx.letterSpacing = '3px';
        const w2 = ctx.measureText(s.label.toUpperCase()).width;
        return { s, w: ic + gapIT + Math.max(w1, w2) };
      });
      const sum = groups.reduce((a, g) => a + g.w, 0);
      gap = (W - 80 - sum) / (list.length - 1 || 1);
      if (gap >= 44 || hs <= 14) break;
      hs -= 0.5;
    }
    const sumW = groups.reduce((a, g) => a + g.w, 0);
    let x = list.length === 1 ? (W - sumW) / 2 : 40;
    groups.forEach(({ s, w }, k) => {
      const icx = x + ic / 2;
      ctx.beginPath(); ctx.arc(icx, cy, ic / 2, 0, PI * 2);
      ctx.fillStyle = goldGrad(ctx, icx - ic / 2, cy - ic / 2, ic, ic); ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.stroke();
      const path = ICONS[s.platform];
      if (path) {
        const sz = ic * 0.5; ctx.save(); ctx.translate(icx - sz / 2, cy - sz / 2); ctx.scale(sz / 24, sz / 24);
        ctx.fillStyle = COL.maroonDeep; ctx.fill(path); ctx.restore();
      }
      const tx = x + ic + gapIT;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = '600 12.5px Poppins'; ctx.letterSpacing = '3px'; ctx.fillStyle = COL.goldLight;
      ctx.fillText(s.label.toUpperCase(), tx, cy - 6);
      ctx.letterSpacing = '0.3px'; ctx.font = `500 ${hs}px Poppins`; ctx.fillStyle = '#FBF3DF';
      ctx.fillText(s.handle, tx, cy + 20);
      ctx.letterSpacing = '0px';
      x += w;
      if (k < groups.length - 1) {
        const lx = x + gap / 2, lg = ctx.createLinearGradient(0, cy - 34, 0, cy + 34);
        lg.addColorStop(0, 'rgba(230,200,98,0)'); lg.addColorStop(0.5, 'rgba(230,200,98,0.55)'); lg.addColorStop(1, 'rgba(230,200,98,0)');
        ctx.fillStyle = lg; ctx.fillRect(lx - 0.5, cy - 34, 1, 68);
        ctx.fillStyle = COL.goldLight; star8(ctx, lx, cy, 4.5, 2); ctx.fill();
      }
      x += gap;
    });
    ctx.restore();
  }

  /* ---------------- API ---------------- */
  function layoutFor(slide, F) {
    const G = geom(F, slide);
    const L = LAYOUTS[slide.layout] || LAYOUTS['kiri-kanan'];
    return { G, lay: L.build(G.zone) };
  }

  // opt: { format, scale, index, total, showCounter }
  // slide: { layout, title, subtitle, images: [ {img, zoom, x, y}, {…} ] }
  function render(canvas, slide, opt) {
    const F = FORMATS[opt.format] || FORMATS['4x5'];
    S = opt.scale || 1;
    canvas.width = Math.round(F.w * S); canvas.height = Math.round(F.h * S);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const { G, lay } = layoutFor(slide, F);
    ctx.drawImage(buildBackground(F, G, S), 0, 0, F.w, F.h);
    drawHeader(ctx, G, slide, opt);
    if (lay.before) lay.before(ctx);
    const info = [];
    for (const slot of lay.slots) {
      const st = (slide.images || [])[slot.img] || {};
      if (slot.frame !== false) drawMat(ctx, slot.shape);
      ctx.save();
      tracePath(ctx, slot.shape, 0); ctx.clip();
      if (slot.clip) { tracePath(ctx, slot.clip, 0); ctx.clip(); }
      const bb = bboxOf(slot.clip || slot.shape);
      let r = null;
      if (st.img) r = drawCover(ctx, st.img, bb, st); else drawPlaceholder(ctx, bb, slot.img);
      ctx.restore();
      if (slot.frame !== false) drawBorder(ctx, slot.shape);
      info.push(Object.assign({ img: slot.img, shape: slot.shape, clip: slot.clip, bb }, r || {}));
    }
    if (lay.after) lay.after(ctx);
    drawWebsite(ctx, G);
    drawFooter(ctx, G);
    return { slots: info, width: canvas.width, height: canvas.height };
  }

  // Cari slot di titik (unit asas 1080) — slot teratas dahulu
  const hitCtx = (typeof document !== 'undefined') ? document.createElement('canvas').getContext('2d') : null;
  function hitTest(slide, format, x, y) {
    const { lay } = layoutFor(slide, FORMATS[format] || FORMATS['4x5']);
    for (let k = lay.slots.length - 1; k >= 0; k--) {
      const s = lay.slots[k];
      const p = tracePath(new Path2D(), s.shape, 0);
      if (!hitCtx.isPointInPath(p, x, y)) continue;
      if (s.clip && !hitCtx.isPointInPath(tracePath(new Path2D(), s.clip, 0), x, y)) continue;
      return s.img;
    }
    return -1;
  }

  // Pilih susun atur ikut orientasi gambar. Pulangkan {layout, swap}
  function autoLayout(a, b) {
    const r = (im) => im ? (im.naturalWidth || im.width) / (im.naturalHeight || im.height) : 1;
    const ra = r(a), rb = r(b), L = (x) => x > 1.15, P = (x) => x < 0.9;
    if (L(ra) && L(rb)) return { layout: 'atas-bawah', swap: false };
    if (P(ra) && P(rb)) return { layout: 'kiri-kanan', swap: false };
    if (P(ra) && !P(rb)) return { layout: 'kubah-medalion', swap: false };
    if (!P(ra) && P(rb)) return { layout: 'kubah-medalion', swap: true };
    return { layout: 'dua-medalion', swap: false };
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
      document.fonts.load('700 50px "Playfair Display"'),
      document.fonts.load('500 20px Poppins'), document.fonts.load('600 20px Poppins'), document.fonts.load('700 20px Poppins')
    ]).then(() => document.fonts.ready);
    return readyP;
  }

  root.CamarCarousel = { FORMATS, LAYOUTS, render, hitTest, autoLayout, ready, loadImage, geom };
})(window);
