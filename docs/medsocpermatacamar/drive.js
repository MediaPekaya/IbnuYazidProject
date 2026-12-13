/* ============================================================
   Import gambar dari Google Drive (pelayar)
   - Tampal link folder / fail Drive (boleh banyak, satu baris satu link)
   - Kesan SEMUA gambar dalam folder (termasuk sub-folder). Video & fail lain diabaikan.
   - Perlu: folder dikongsi "Sesiapa yang ada pautan" + Google API key (Drive API).
     Key disimpan dalam localStorage pelayar ini sahaja — TIDAK dimasukkan ke repo.
   ============================================================ */
(function (root) {
  'use strict';
  const API = 'https://www.googleapis.com/drive/v3/files';
  const FOLDER = 'application/vnd.google-apps.folder';
  // Format yang pelayar boleh baca. HEIC/RAW tidak boleh dibuka oleh Chrome.
  const OK_MIME = /^image\/(jpeg|jpg|pjpeg|png|webp|gif|bmp|avif)$/i;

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

  async function api(path, params, key, rk) {
    const u = new URL(API + path);
    for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
    u.searchParams.set('key', key);
    u.searchParams.set('supportsAllDrives', 'true');
    const headers = rk ? { 'X-Goog-Drive-Resource-Keys': rk } : undefined;
    const r = await fetch(u, { headers });
    if (!r.ok) {
      let msg = r.status + '';
      try { const j = await r.json(); msg = (j.error && j.error.message) || msg; } catch (e) { /* abaikan */ }
      if (r.status === 404) msg = 'Folder/fail tidak dijumpai atau belum dikongsi "Sesiapa yang ada pautan".';
      if (r.status === 403 || r.status === 400) msg = 'Akses ditolak: ' + msg + ' (semak API key & perkongsian folder).';
      throw new Error(msg);
    }
    return r;
  }

  // Senarai semua gambar dalam folder (rekursif). onProgress(teks)
  async function listImages(links, key, onProgress) {
    const images = [], skipped = [];
    const visit = new Set();
    async function walkFolder(id, depth, rk) {
      if (visit.has(id) || depth > 6) return;
      visit.add(id);
      let pageToken = '';
      do {
        const params = {
          q: `'${id}' in parents and trashed = false and (mimeType contains 'image/' or mimeType = '${FOLDER}')`,
          fields: 'nextPageToken, files(id, name, mimeType, size, resourceKey, imageMediaMetadata(width,height))',
          pageSize: '1000', includeItemsFromAllDrives: 'true', orderBy: 'name_natural'
        };
        if (pageToken) params.pageToken = pageToken;
        const j = await (await api('', params, key, rk ? `${id}/${rk}` : '')).json();
        for (const f of j.files || []) {
          if (f.mimeType === FOLDER) await walkFolder(f.id, depth + 1, f.resourceKey);
          else if (OK_MIME.test(f.mimeType)) images.push(f);
          else skipped.push(f);
        }
        onProgress && onProgress(`Mengesan… ${images.length} gambar dijumpai`);
        pageToken = j.nextPageToken;
      } while (pageToken);
    }
    for (const l of links) {
      if (l.type === 'folder') { await walkFolder(l.id, 0, l.resourceKey); continue; }
      const f = await (await api('/' + l.id, { fields: 'id, name, mimeType, size, resourceKey' }, key, l.resourceKey ? `${l.id}/${l.resourceKey}` : '')).json();
      if (f.mimeType === FOLDER) await walkFolder(f.id, 0, l.resourceKey);
      else if (OK_MIME.test(f.mimeType)) images.push(f);
      else if (/^image\//.test(f.mimeType)) skipped.push(f);
    }
    // susun ikut nama (nombor dikira betul: 2 sebelum 10)
    images.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    return { images, skipped };
  }

  async function download(file, key) {
    const r = await api('/' + file.id, { alt: 'media' }, key, file.resourceKey ? `${file.id}/${file.resourceKey}` : '');
    const blob = await r.blob();
    return new File([blob], file.name, { type: file.mimeType });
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

  root.CamarDrive = { parseLinks, listImages, downloadAll };
})(window);
