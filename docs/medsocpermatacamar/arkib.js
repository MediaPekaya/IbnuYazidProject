/* ============================================================
   Arkib gambar ikut BULAN — repo GitHub PRIVATE
   Struktur dalam repo arkib:
     2026-12/index.json                      ← senarai sesi + bilangan gambar bulan itu
     2026-12/<sesi>/slaid.json               ← susunan slaid (layout, tajuk, zum, kedudukan)
     2026-12/<sesi>/gambar/01-nama.jpg       ← gambar asal (dioptimumkan, maks 4000px)
     2026-12/<sesi>/kecil/01.jpg             ← lakaran kecil untuk paparan arkib
   Token GitHub (fine-grained, Contents: Read & write, repo arkib sahaja) disimpan
   dalam localStorage pelayar ini sahaja — TIDAK dimasukkan ke repo.
   ============================================================ */
(function (root) {
  'use strict';
  const API = 'https://api.github.com';
  const KEY = 'camar.ghtoken';
  const cfg = () => Object.assign({ owner: 'GeniusDigitalDeveloper', repo: 'medsoc-camar-arkib', branch: 'main' }, (root.CAMAR_CONFIG || {}).archive || {});
  const token = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const setToken = (t) => { try { t ? localStorage.setItem(KEY, t.trim()) : localStorage.removeItem(KEY); } catch (e) { /* abaikan */ } };
  const R = () => `/repos/${cfg().owner}/${cfg().repo}`;

  async function gh(path, opt = {}) {
    const t = token();
    if (!t) throw new Error('Token arkib GitHub belum ditetapkan.');
    const r = await fetch(API + path, Object.assign({}, opt, {
      headers: Object.assign({ Authorization: 'Bearer ' + t, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
        opt.body ? { 'Content-Type': 'application/json' } : {}, opt.headers || {})
    }));
    if (!r.ok) {
      let m = ''; try { m = (await r.json()).message || ''; } catch (e) { /* abaikan */ }
      const err = new Error(
        r.status === 401 ? 'Token GitHub tidak sah atau sudah tamat tempoh.' :
        r.status === 403 ? 'Token tiada kebenaran "Contents: Read and write" untuk repo arkib.' :
        r.status === 404 ? `Repo arkib ${cfg().owner}/${cfg().repo} tidak dijumpai, atau token tidak diberi akses kepadanya.` :
        `GitHub ${r.status}: ${m}`);
      err.status = r.status; throw err;
    }
    return r;
  }
  const j = async (path, opt) => (await gh(path, opt)).json();

  // Fail mentah (Blob) dari repo — sokong fail sehingga 100 MB
  async function getFile(path) {
    const r = await gh(`${R()}/contents/${encodeURI(path)}?ref=${cfg().branch}`, { headers: { Accept: 'application/vnd.github.raw' } });
    return r.blob();
  }
  async function getJson(path) {
    try { return JSON.parse(await (await getFile(path)).text()); } catch (e) { if (e.status === 404) return null; throw e; }
  }

  // Semak sambungan: repo wujud, private, token boleh tulis
  async function check() {
    const info = await j(R());
    return { full: info.full_name, private: info.private, canWrite: !!(info.permissions && (info.permissions.push || info.permissions.admin)) };
  }

  const b64 = async (blob) => {
    const u8 = new Uint8Array(await blob.arrayBuffer()); let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const blobOf = async (blob) => (await j(`${R()}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: await b64(blob), encoding: 'base64' }) })).sha;
  const textBlob = (o) => new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' });

  // Bulan-bulan yang ada dalam arkib, terbaru dahulu: [{ month, images, batches }]
  async function listMonths() {
    let items = [];
    try { items = await j(`${R()}/contents/?ref=${cfg().branch}`); } catch (e) { if (e.status === 404) return []; throw e; }
    const months = items.filter(x => x.type === 'dir' && /^\d{4}-\d{2}$/.test(x.name)).map(x => x.name).sort().reverse();
    return Promise.all(months.map(async (m) => {
      const idx = await getJson(`${m}/index.json`) || { batches: [] };
      return { month: m, batches: idx.batches || [], images: (idx.batches || []).reduce((a, b) => a + (b.images || 0), 0) };
    }));
  }
  const readIndex = (month) => getJson(`${month}/index.json`);
  const readBatch = (month, id) => getJson(`${month}/${id}/slaid.json`);

  /* Simpan satu sesi (sekumpulan slaid) ke folder bulannya — SATU commit.
     batch = { id, month:'YYYY-MM', created, slides: [{ layout, title, subtitle, images: [im] }] }
     im = { name, zoom, x, y, ark?: { path, sha, thumb, thumbSha }, blob: async()=>Blob, thumbBlob: async()=>Blob }
     Gambar yang sudah ada di arkib (im.ark dalam folder sesi ini) tidak dimuat naik semula.
     Fail lama sesi ini yang tidak lagi digunakan (slaid dipadam) dibuang dari repo.
     im.ark dikemas kini. Pulang: { month, dir, images, slides }. */
  async function saveBatch(batch, onProgress) {
    const c = cfg(), month = batch.month || batch.created.slice(0, 7), dir = `${month}/${batch.id}`;
    const imgs = [];
    batch.slides.forEach(sl => sl.images.forEach(im => { if (im && (im.blob || im.ark)) imgs.push(im); }));
    const reuse = (im) => im.ark && im.ark.sha && im.ark.path && im.ark.path.startsWith(dir + '/');
    const used = new Set(imgs.filter(reuse).map(im => im.ark.path));
    // nama fail baharu: NN-nama.jpg (unik dalam folder sesi)
    const plan = [];
    imgs.forEach((im, i) => {
      if (reuse(im)) return;
      const safe = (im.name || 'gambar').replace(/\.[^.]+$/, '').normalize('NFKD').replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 50) || 'gambar';
      let k = i + 1, path;
      do { path = `${dir}/gambar/${String(k).padStart(2, '0')}-${safe}`; k += 100; } while ([...used].some(u => u.startsWith(path + '.')));
      used.add(path + '.x'); plan.push({ im, base: path, n: String(i + 1).padStart(2, '0') });
    });
    let done = 0;
    const jobs = plan.map(({ im, base }) => async () => {
      const blob = await im.blob();
      const ext = /png/.test(blob.type) ? 'png' : /webp/.test(blob.type) ? 'webp' : 'jpg';
      const thumbPath = base.replace('/gambar/', '/kecil/') + '.jpg';
      const tb = im.thumbBlob ? await im.thumbBlob() : null;
      im.ark = { path: `${base}.${ext}`, sha: await blobOf(blob), thumb: tb ? thumbPath : null, thumbSha: tb ? await blobOf(tb) : null };
      done++; onProgress && onProgress(`Menyimpan gambar lama ke arkib ${done}/${plan.length}…`);
    });
    let qi = 0; await Promise.all([0, 1, 2].map(async () => { while (qi < jobs.length) await jobs[qi++](); }));
    const keep = new Set(), entries = [];
    for (const im of imgs) {
      entries.push({ path: im.ark.path, mode: '100644', type: 'blob', sha: im.ark.sha }); keep.add(im.ark.path);
      if (im.ark.thumb) { entries.push({ path: im.ark.thumb, mode: '100644', type: 'blob', sha: im.ark.thumbSha }); keep.add(im.ark.thumb); }
    }
    const now = new Date().toISOString();
    // Projek: nama + copywriting + berita disimpan bersama gambar (fail teks mudah dibaca di GitHub)
    const pj = batch.projek || null, tx = (pj && pj.teks) || {}, cp = tx.copy || {}, nw = tx.berita || {};
    const tFb = String(cp.cpFb || '').trim(), tTt = String(cp.cpTt || '').trim(), tWa = String(cp.cpWa || '').trim(), tNw = String(nw.nwOut || '').trim();
    const copyTxt = [['FACEBOOK', tFb], ['TIKTOK', tTt], ['WHATSAPP', tWa]].filter(([, v]) => v).map(([l, v]) => `===== ${l} =====\n${v}`).join('\n\n');
    const slaid = {
      id: batch.id, month, created: batch.created, updated: now, ...(pj ? { projek: { nama: pj.nama || '', teks: tx } } : {}),
      slides: batch.slides.map(sl => ({ layout: sl.layout, title: sl.title || '', subtitle: sl.subtitle || '',
        images: sl.images.map(im => im && im.ark ? { path: im.ark.path, sha: im.ark.sha, thumb: im.ark.thumb, thumbSha: im.ark.thumbSha, name: im.name || '', zoom: im.zoom || 1, x: im.x || 0, y: im.y || 0 } : {}) }))
    };
    const slaidSha = await blobOf(textBlob(slaid));
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        onProgress && onProgress('Mengemas kini folder bulan ' + month + '…');
        const ref = await j(`${R()}/git/ref/heads/${c.branch}`);
        const head = await j(`${R()}/git/commits/${ref.object.sha}`);
        const idx = await readIndex(month) || { month, batches: [] };
        const prev = (idx.batches || []).find(b => b.id === batch.id);
        const titles = [...new Set(batch.slides.map(s => s.title).filter(Boolean))].slice(0, 3);
        const entry = { id: batch.id, created: batch.created, updated: now, titles, slides: batch.slides.length, images: imgs.length,
          ...(pj && pj.nama ? { nama: pj.nama } : {}), ...(copyTxt ? { copy: true } : {}), ...(tNw ? { berita: true } : {}),
          files: imgs.map(im => ({ path: im.ark.path, thumb: im.ark.thumb, name: im.name || '' })) };
        idx.batches = (idx.batches || []).filter(b => b.id !== batch.id).concat([entry]).sort((a, b) => a.created < b.created ? 1 : -1);
        idx.month = month; idx.images = idx.batches.reduce((a, b) => a + (b.images || 0), 0); idx.updated = now;
        const tree = entries.slice();
        tree.push({ path: `${dir}/slaid.json`, mode: '100644', type: 'blob', sha: slaidSha });
        if (copyTxt) tree.push({ path: `${dir}/copywriting.txt`, mode: '100644', type: 'blob', sha: await blobOf(new Blob([copyTxt + '\n'], { type: 'text/plain' })) });
        else if (prev && prev.copy) tree.push({ path: `${dir}/copywriting.txt`, mode: '100644', type: 'blob', sha: null });
        if (tNw) tree.push({ path: `${dir}/berita.txt`, mode: '100644', type: 'blob', sha: await blobOf(new Blob([tNw + '\n'], { type: 'text/plain' })) });
        else if (prev && prev.berita) tree.push({ path: `${dir}/berita.txt`, mode: '100644', type: 'blob', sha: null });
        tree.push({ path: `${month}/index.json`, mode: '100644', type: 'blob', sha: await blobOf(textBlob(idx)) });
        if (prev) for (const f of prev.files || []) for (const p of [f.path, f.thumb]) if (p && !keep.has(p)) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });
        const t = await j(`${R()}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: head.tree.sha, tree }) });
        const msg = `Arkib ${month}: ${pj && pj.nama ? pj.nama + ' — ' : ''}${batch.id} (${imgs.length} gambar, ${batch.slides.length} slaid${copyTxt ? ', copywriting' : ''}${tNw ? ', berita' : ''})`;
        const cm = await j(`${R()}/git/commits`, { method: 'POST', body: JSON.stringify({ message: msg, tree: t.sha, parents: [ref.object.sha] }) });
        await j(`${R()}/git/refs/heads/${c.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: cm.sha }) });
        return { month, dir, images: imgs.length, slides: batch.slides.length };
      } catch (e) {
        if ((e.status === 422 || e.status === 409) && attempt < 3) continue;   // commit lain serentak: cuba semula
        throw e;
      }
    }
  }

  root.CamarArkib = { token, setToken, cfg, check, listMonths, readIndex, readBatch, getFile, saveBatch };
})(window);
