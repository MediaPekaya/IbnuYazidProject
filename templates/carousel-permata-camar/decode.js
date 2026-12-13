/* ============================================================
   Terima SEMUA jenis gambar (kecuali video) — MedSoc Permata Camar
   - Cuba buka terus dalam pelayar dahulu (JPG, PNG, WebP, GIF, BMP, AVIF, ICO; HEIC/TIFF di Safari).
   - Jika pelayar tak boleh, tukar ikut jenis SEBENAR fail (dikesan dari isi fail, bukan nama):
       HEIC/HEIF → JPG (heic2any) · SVG → dilukis semula resolusi tinggi · TIFF → UTIF
       RAW kamera (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2, PEF, SRW…) → gambar JPEG penuh dalam fail RAW
       PSD → gambar gabungan (ag-psd) · JPEG XL → @jsquash/jxl
   - Penyahkod dimuat dari jsDelivr HANYA bila perlu.
   - Video (MOV, MP4, …) TIDAK diterima: template ini untuk gambar sahaja.
   ============================================================ */
(function (root) {
  'use strict';
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const VIDEO_EXT = /\.(mov|qt|mp4|m4v|avi|mkv|webm|3gp|3g2|hevc|mts|m2ts|ts|wmv|flv|mpg|mpeg|ogv|vob|mxf|insv|lrv)$/i;
  const RAW_EXT = /\.(dng|cr2|cr3|crw|nef|nrw|arw|srf|sr2|raf|orf|rw2|rwl|pef|ptx|srw|x3f|3fr|fff|erf|kdc|dcr|mef|mos|mrw|iiq|gpr)$/i;
  const IMG_EXT = /\.(jpe?g|jpe|jfif|pjpeg|pjp|png|apng|webp|gif|bmp|dib|avif|ico|cur|heic|heif|hif|tiff?|svgz?|jxl|psd|psb)$/i;
  const MAX_SIDE = 6000;            // had saiz selepas tukar (cukup untuk eksport 4K, selamat untuk iPhone)

  const isVideo = (name, type) => /^video\//i.test(type || '') || VIDEO_EXT.test(name || '');
  const isImageName = (name, type) => !isVideo(name, type) &&
    (/^image\//i.test(type || '') || IMG_EXT.test(name || '') || RAW_EXT.test(name || '') ||
     /photoshop|x-dcraw|x-canon|x-nikon|x-sony|x-adobe-dng|x-fuji|x-olympus|x-panasonic|x-pentax|x-samsung/i.test(type || ''));

  // ---- kesan jenis sebenar dari bait awal fail ----
  function sniff(h, name) {
    const s = (i, n) => String.fromCharCode(...h.slice(i, i + n));
    if (h[0] === 0xFF && h[1] === 0xD8 && h[2] === 0xFF) return 'jpeg';
    if (h[0] === 0x89 && s(1, 3) === 'PNG') return 'png';
    if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return 'webp';
    if (s(0, 3) === 'GIF') return 'gif';
    if (s(0, 2) === 'BM') return 'bmp';
    if (s(0, 4) === '8BPS') return 'psd';
    if ((h[0] === 0xFF && h[1] === 0x0A) || s(4, 4) === 'JXL ') return 'jxl';
    if (s(4, 4) === 'ftyp') {
      const brand = s(8, 4);
      if (/crx /.test(brand)) return 'raw';                       // Canon CR3
      if (/avif|avis/.test(brand)) return 'avif';
      if (/heic|heix|hevc|hevx|heim|heis|mif1|msf1|mif2/.test(brand)) return 'heic';
      return 'isobmff';
    }
    if (s(0, 8) === 'FUJIFILM') return 'raw';                      // RAF
    if ((s(0, 2) === 'II' || s(0, 2) === 'MM')) return RAW_EXT.test(name || '') ? 'raw' : 'tiff';  // TIFF & RAW berasaskan TIFF
    if (h[0] === 0 && h[1] === 0 && (h[2] === 1 || h[2] === 2) && h[3] === 0) return 'ico';
    const head = s(0, 256).trimStart();
    if (/^<\?xml|^<svg|<svg[\s>]/i.test(head)) return 'svg';
    if (RAW_EXT.test(name || '')) return 'raw';
    return 'unknown';
  }

  // ---- pemuat skrip/modul (sekali sahaja) ----
  const loaded = {};
  const script = (src) => loaded[src] || (loaded[src] = new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = src; sc.async = true;
    sc.onload = res; sc.onerror = () => { delete loaded[src]; rej(new Error('Penyahkod gagal dimuat (semak internet).')); };
    document.head.appendChild(sc);
  }));

  function imgFromBlob(blob) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(blob), im = new Image();
      im.onload = () => { if (im.naturalWidth > 0) res(im); else rej(new Error('kosong')); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('tidak boleh dibuka')); };
      im.src = url;
    });
  }
  const canDecode = async (blob) => { try { const im = await imgFromBlob(blob); URL.revokeObjectURL(im.src); return true; } catch (e) { return false; } };

  // lukis sumber ke kanvas (had saiz + putaran EXIF pilihan) → File
  async function toFile(src, w, h, name, { rotate = 1, alpha = false } = {}) {
    const k = Math.min(1, MAX_SIDE / Math.max(w, h));
    const dw = Math.round(w * k), dh = Math.round(h * k), swap = rotate >= 5 && rotate <= 8;
    const c = document.createElement('canvas'); c.width = swap ? dh : dw; c.height = swap ? dw : dh;
    const g = c.getContext('2d');
    if (!alpha) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    const T = { 2: [-1, 0, 0, 1, dw, 0], 3: [-1, 0, 0, -1, dw, dh], 4: [1, 0, 0, -1, 0, dh], 5: [0, 1, 1, 0, 0, 0], 6: [0, 1, -1, 0, dh, 0], 7: [0, -1, -1, 0, dh, dw], 8: [0, -1, 1, 0, 0, dw] }[rotate];
    if (T) g.setTransform(...T);
    g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, dw, dh);
    const type = alpha ? 'image/png' : 'image/jpeg';
    const blob = await new Promise(r => c.toBlob(r, type, 0.95));
    const base = (name || 'gambar').replace(/\.[^.]+$/, '');
    return new File([blob], base + (alpha ? '.png' : '.jpg'), { type });
  }
  const imageDataToFile = (data, name, alpha) => {
    const c = document.createElement('canvas'); c.width = data.width; c.height = data.height;
    c.getContext('2d').putImageData(data, 0, 0);
    return toFile(c, c.width, c.height, name, { alpha });
  };

  // ---- penukar ikut jenis ----
  async function fromHeic(file) {
    await script(CDN + 'heic2any@0.0.4/dist/heic2any.min.js');
    let out = await root.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.95 });
    if (Array.isArray(out)) out = out[0];
    return new File([out], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  }
  async function fromSvg(file) {
    let text = await file.text();
    if (/\.svgz$/i.test(file.name) && 'DecompressionStream' in root) text = await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text();
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml'), sv = doc.documentElement;
    const vb = (sv.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    let w = parseFloat(sv.getAttribute('width')) || vb[2] || 1000, h = parseFloat(sv.getAttribute('height')) || vb[3] || 1000;
    const k = 4000 / Math.max(w, h); w *= k; h *= k;           // lukis semula besar supaya tajam
    sv.setAttribute('width', w); sv.setAttribute('height', h);
    if (!sv.getAttribute('viewBox') && vb.length < 4) sv.setAttribute('viewBox', `0 0 ${w / k} ${h / k}`);
    const im = await imgFromBlob(new Blob([new XMLSerializer().serializeToString(sv)], { type: 'image/svg+xml' }));
    return toFile(im, w, h, file.name, { alpha: true });
  }
  async function fromTiff(file) {
    await script(CDN + 'pako@2.1.0/dist/pako.min.js');
    await script(CDN + 'utif@3.1.0/UTIF.js');
    const U = root.UTIF, buf = await file.arrayBuffer();
    const ifds = U.decode(buf);
    // pilih halaman terbesar
    let best = null;
    for (const ifd of ifds) { try { U.decodeImage(buf, ifd, ifds); if (!best || ifd.width * ifd.height > best.width * best.height) best = ifd; } catch (e) { /* abaikan */ } }
    if (!best || !best.width) throw new Error('TIFF tidak dapat dibaca');
    const rgba = U.toRGBA8(best);
    return imageDataToFile(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, best.width * best.height * 4), best.width, best.height), file.name, true);
  }
  async function fromPsd(file) {
    await script(CDN + 'ag-psd@28.2.1/dist/bundle.js');
    const psd = root.agPsd.readPsd(await file.arrayBuffer(), { skipLayerImageData: true, skipThumbnail: true, useImageData: false });
    if (!psd.canvas) throw new Error('PSD tiada gambar gabungan (simpan semula dengan "Maximize compatibility")');
    return toFile(psd.canvas, psd.canvas.width, psd.canvas.height, file.name, { alpha: true });
  }
  async function fromJxl(file) {
    const mod = await import(CDN + '@jsquash/jxl@1.3.0/decode.js');
    const data = await mod.default(await file.arrayBuffer());
    return imageDataToFile(data, file.name, true);
  }

  // Orientasi TIFF/EXIF (tag 0x0112) dari blok bermula dengan II/MM
  function tiffOrientation(b, base = 0) {
    try {
      const le = b[base] === 0x49, u16 = (o) => le ? b[base + o] | b[base + o + 1] << 8 : b[base + o] << 8 | b[base + o + 1];
      const u32 = (o) => le ? (b[base + o] | b[base + o + 1] << 8 | b[base + o + 2] << 16 | b[base + o + 3] << 24) >>> 0 : ((b[base + o] << 24) | b[base + o + 1] << 16 | b[base + o + 2] << 8 | b[base + o + 3]) >>> 0;
      const ifd = u32(4), n = u16(ifd);
      for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === 0x0112) return u16(e + 8); }
    } catch (e) { /* abaikan */ }
    return 1;
  }
  function jpegHasOrientation(b) {
    // cari APP1 Exif dalam JPEG pratonton
    let p = 2;
    while (p + 4 < b.length && b[p] === 0xFF) {
      const m = b[p + 1], len = b[p + 2] << 8 | b[p + 3];
      if (m === 0xE1 && String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]) === 'Exif') return tiffOrientation(b, p + 10) > 1;
      if (m === 0xDA) break;
      p += 2 + len;
    }
    return false;
  }
  // Cari semua JPEG lengkap dalam fail (RAW kamera menyimpan pratonton JPEG saiz penuh/besar)
  function findJpegs(b) {
    const out = [];
    for (let i = 0; i < b.length - 4; i++) {
      if (b[i] !== 0xFF || b[i + 1] !== 0xD8 || b[i + 2] !== 0xFF) continue;
      let p = i + 2, ok = false, sof = 0;
      while (p + 4 < b.length) {
        if (b[p] !== 0xFF) break;
        const m = b[p + 1];
        if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { p += 2; continue; }
        if (m === 0xFF) { p++; continue; }
        const len = b[p + 2] << 8 | b[p + 3];
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC && !sof) sof = m;
        if (m === 0xDA) {                                   // data imbasan: cari penanda seterusnya
          p += 2 + len;
          while (p + 1 < b.length) {
            if (b[p] === 0xFF && b[p + 1] !== 0 && !(b[p + 1] >= 0xD0 && b[p + 1] <= 0xD7)) break;
            p++;
          }
          if (b[p + 1] === 0xD9) { ok = true; p += 2; break; }
          continue;                                         // JPEG progresif: ada imbasan lain
        }
        if (m === 0xD9) { ok = true; p += 2; break; }
        p += 2 + len;
      }
      // hanya JPEG biasa (baseline/progressive) — JPEG "lossless" dalam RAW ialah data sensor mentah
      if (ok && p - i > 20000 && (sof === 0xC0 || sof === 0xC1 || sof === 0xC2)) out.push([i, p]);
      if (ok) i = p - 1;
    }
    return out.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]));
  }
  async function fromRaw(file) {
    const b = new Uint8Array(await file.arrayBuffer());
    const rot = (b[0] === 0x49 || b[0] === 0x4D) ? tiffOrientation(b) : 1;
    for (const [s, e] of findJpegs(b).slice(0, 4)) {
      const jp = b.subarray(s, e), blob = new Blob([jp], { type: 'image/jpeg' });
      try {
        const im = await imgFromBlob(blob);
        if (im.naturalWidth < 400) continue;                // abaikan lakaran kecil
        return await toFile(im, im.naturalWidth, im.naturalHeight, file.name, { rotate: jpegHasOrientation(jp) ? 1 : rot });
      } catch (e) { /* cuba JPEG seterusnya */ }
    }
    // tiada pratonton JPEG: cuba sebagai TIFF (cth. DNG tanpa mampatan)
    if (b[0] === 0x49 || b[0] === 0x4D) return fromTiff(file);
    throw new Error('fail RAW tiada gambar pratonton');
  }

  // ---- utama: pastikan fail boleh dibuka oleh pelayar ----
  async function normalize(file) {
    if (isVideo(file.name, file.type)) throw new Error('video tidak diterima');
    const head = new Uint8Array(await file.slice(0, 512).arrayBuffer());
    const kind = sniff(head, file.name);
    // jenis yang pelayar biasa boleh buka: cuba terus dahulu (tiada penukaran → kualiti asal)
    if (kind !== 'raw' && kind !== 'svg' && kind !== 'psd' && await canDecode(file)) return file;
    const conv = { heic: fromHeic, svg: fromSvg, tiff: fromTiff, raw: fromRaw, psd: fromPsd, jxl: fromJxl, isobmff: fromHeic, avif: fromHeic }[kind];
    if (conv) return conv(file);
    // tidak dikenali: cuba semua cara yang munasabah
    for (const f of [fromRaw, fromHeic]) { try { return await f(file); } catch (e) { /* seterusnya */ } }
    throw new Error('format gambar tidak dikenali');
  }

  root.CamarDecode = { normalize, isImageName, isVideo, sniff, findJpegs };
})(window);
