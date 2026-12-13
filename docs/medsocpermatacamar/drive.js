/* ============================================================
   Import gambar dari Google Drive (pelayar)
   - Tampal link folder / fail Drive (boleh banyak, satu baris satu link)
   - Kesan SEMUA gambar dalam folder (termasuk sub-folder & shortcut). Video & fail lain diabaikan.
   - HEIC (iPhone) dimuat turun dan ditukar ke JPG dalam aplikasi (index.html → toJpegIfHeic).
   - Perlu: folder dikongsi "Sesiapa yang ada pautan" + Google API key (Drive API).
     Key disimpan dalam localStorage pelayar ini sahaja — TIDAK dimasukkan ke repo.
   ============================================================ */
(function (root) {
  'use strict';
  const API = 'https://www.googleapis.com/drive/v3/files';
  const FOLDER = 'application/vnd.google-apps.folder';
  const SHORTCUT = 'application/vnd.google-apps.shortcut';
  // Format yang pelayar boleh baca terus
  const OK_MIME = /^image\/(jpeg|jpg|pjpeg|png|webp|gif|bmp|avif)$/i;
  const OK_EXT = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;
  // HEIC/HEIF (gambar iPhone): dimuat turun & ditukar ke JPG dalam aplikasi
  const HEIC_MIME = /^image\/(heic|heif|heic-sequence|heif-sequence)$/i;
  const HEIC_EXT = /\.(heic|heif)$/i;
  const RAW_EXT = /\.(dng|cr2|cr3|nef|arw|raf|orf|rw2)$/i;

  function parseLinks(text) {
    const out = [], seen = new Set();
    for (const raw of String(text).split(/[\s,]+/)) {
      if (!raw) continue;
      let m, type = null, id = null;
      if ((m = raw.match(/\/folders\/([\w-]{10,})/))) { type = 'folder'; id = m[1]; }
      else if ((m = raw.match(/\/file\/d\/([\w-]{10,})/))) { type = 'file'; id = m[1]; }
      else if ((m = raw.match(/[?&]id=([\w-]{10,})/))) { type = 'auto'; id = m[1]; }
      else if (/^[\w-]{25,}$/.test(raw)) { type = 'auto'; id = raw; }
      if (!id || seen.has(id)) continue;
      const rk = (raw.match(/[?&]resourcekey=([\w-]+)/) || [])[1];
      seen.add(id); out.push({ type, id, resourceKey: rk });
    }
    return out;
  }

  async function api(path, params, key, rk, allDrives = true) {
    const u = new URL(API + path);
    for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
    u.searchParams.set('key', key);
    if (allDrives) u.searchParams.set('supportsAllDrives', 'true');
    const headers = rk ? { 'X-Goog-Drive-Resource-Keys': rk } : undefined;
    const r = await fetch(u, { headers });
    if (!r.ok) {
      let msg = r.status + '';
      try { const j = await r.json(); msg = (j.error && j.error.message) || msg; } catch (e) { /* abaikan */ }
      if (r.status === 404) msg = 'Folder/fail tidak dijumpai atau belum dikongsi "Sesiapa yang ada pautan" (semak link disalin penuh).';
      else if (r.status === 403 || r.status === 400) msg = 'Akses ditolak: ' + msg + ' (semak API key: Drive API dibenarkan & laman mediapekaya.github.io/* ditambah; tunggu ±5 minit selepas buat key).';
      throw new Error(msg);
    }
    return r;
  }

  // Kelaskan satu fail Drive
  function kind(f) {
    const mt = f.mimeType || '', nm = f.name || '';
    if (mt === FOLDER) return 'folder';
    if (OK_MIME.test(mt)) return 'img';
    if (HEIC_MIME.test(mt) || HEIC_EXT.test(nm)) return 'heic';
    if (/^video\//.test(mt)) return 'video';
    if (OK_EXT.test(nm) && (/^image\//.test(mt) || mt === 'application/octet-stream' || !mt)) return 'img';
    if (RAW_EXT.test(nm) || /^image\//.test(mt)) return 'raw';
    return 'other';
  }

  // Senarai semua gambar dalam folder (rekursif). onProgress(teks)
  // Pulang: { images, skipped, stats, folders } — stats untuk mesej jelas bila tiada gambar.
  async function listImages(links, key, onProgress) {
    const images = [], skipped = [], folders = [];
    const stats = { img: 0, heic: 0, video: 0, raw: 0, other: 0, folder: 0, shortcut: 0 };
    const visit = new Set();
    const FIELDS = 'nextPageToken, files(id, name, mimeType, resourceKey, shortcutDetails(targetId, targetMimeType, targetResourceKey))';
    const take = (f) => {
      const k = kind(f);
      if (k === 'img' || k === 'heic') { stats[k]++; images.push(f); }
      else { stats[k]++; if (k === 'raw') skipped.push(f); }
    };
    async function listChildren(id, rk, allDrives) {
      const files = []; let pageToken = '';
      do {
        const params = { q: `'${id}' in parents and trashed = false`, fields: FIELDS, pageSize: '1000' };
        if (allDrives) params.includeItemsFromAllDrives = 'true';
        if (pageToken) params.pageToken = pageToken;
        const j = await (await api('', params, key, rk ? `${id}/${rk}` : '', allDrives)).json();
        files.push(...(j.files || [])); pageToken = j.nextPageToken;
      } while (pageToken);
      return files;
    }
    async function walkFolder(id, depth, rk) {
      if (visit.has(id) || depth > 8) return;
      visit.add(id);
      let files = await listChildren(id, rk, true);
      if (!files.length) files = await listChildren(id, rk, false);   // cuba sekali lagi tanpa mod Shared Drive
      for (const f of files) {
        if (f.mimeType === SHORTCUT && f.shortcutDetails) {
          stats.shortcut++;
          const t = { id: f.shortcutDetails.targetId, name: f.name, mimeType: f.shortcutDetails.targetMimeType, resourceKey: f.shortcutDetails.targetResourceKey };
          if (t.mimeType === FOLDER) { stats.folder++; await walkFolder(t.id, depth + 1, t.resourceKey); } else take(t);
        } else if (f.mimeType === FOLDER) { stats.folder++; await walkFolder(f.id, depth + 1, f.resourceKey); }
        else take(f);
      }
      onProgress && onProgress(`Mengesan… ${images.length} gambar dijumpai`);
    }
    for (const l of links) {
      // semak folder/fail boleh dibaca dahulu (beri nama folder dalam mesej)
      const meta = await (await api('/' + l.id, { fields: 'id, name, mimeType, resourceKey, shortcutDetails(targetId, targetMimeType, targetResourceKey)' }, key, l.resourceKey ? `${l.id}/${l.resourceKey}` : '')).json();
      let f = meta;
      if (meta.mimeType === SHORTCUT && meta.shortcutDetails) f = { id: meta.shortcutDetails.targetId, name: meta.name, mimeType: meta.shortcutDetails.targetMimeType, resourceKey: meta.shortcutDetails.targetResourceKey };
      if (f.mimeType === FOLDER) { folders.push(f.name); await walkFolder(f.id, 0, l.resourceKey || f.resourceKey); }
      else take(f);
    }
    // susun ikut nama (nombor dikira betul: 2 sebelum 10)
    images.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    return { images, skipped, stats, folders };
  }

  async function download(file, key) {
    const r = await api('/' + file.id, { alt: 'media' }, key, file.resourceKey ? `${file.id}/${file.resourceKey}` : '');
    const blob = await r.blob();
    return new File([blob], file.name, { type: blob.type && blob.type !== 'application/octet-stream' ? blob.type : (file.mimeType || '') });
  }

  // Muat turun selari (4 serentak), kekal ikut turutan
  async function downloadAll(files, key, onProgress) {
    const out = new Array(files.length); let done = 0, i = 0;
    async function worker() {
      while (i < files.length) {
        const k = i++;
        out[k] = await download(files[k], key);
        done++; onProgress && onProgress(`Memuat turun ${done}/${files.length}…`);
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    return out;
  }

  root.CamarDrive = { parseLinks, listImages, downloadAll, kind };
})(window);
