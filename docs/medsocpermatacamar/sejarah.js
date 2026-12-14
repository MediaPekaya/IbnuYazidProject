/* ============================================================
   MedSoc Permata Camar — Sejarah (macam senarai sembang di sisi Claude)
   - PROJEK: setiap projek ada nama (contoh "RMC Club Motor") dan menyimpan
     gambar templat + copywriting + berita. Disimpan automatik dalam peranti
     (IndexedDB, storan kekal) dan ikut serta ke arkib GitHub bulanan jika disambung.
   - NAME TAG: ikut tarikh sahaja — tarikh + senarai nama yang dijana (PDF).
   ============================================================ */
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const note = (m) => { const t = $('toast'); if (!t) return; $('toastMsg').textContent = m; $('toastUndo').hidden = true; t.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => t.classList.remove('on'), 2600); };
  const newId = (p) => (p || 'pj') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const TPL = () => root.__camarTpl, TX = () => root.__camarText;

  /* ---------------- IndexedDB ---------------- */
  const db = (() => {
    let p = null;
    const open = () => p || (p = new Promise((res, rej) => {
      const r = indexedDB.open('camar-sejarah', 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('projek', { keyPath: 'id' }); d.createObjectStore('blobs'); d.createObjectStore('nametag', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('Storan disekat'));
    }));
    const run = (st, mode, fn) => open().then(d => new Promise((res, rej) => {
      const t = d.transaction(st, mode), q = fn(t.objectStore(st));
      t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Storan penuh'));
    }));
    return {
      open,
      get: (st, k) => run(st, 'readonly', s => s.get(k)),
      put: (st, v, k) => run(st, 'readwrite', s => k === undefined ? s.put(v) : s.put(v, k)),
      del: (st, k) => run(st, 'readwrite', s => s.delete(k)),
      all: (st) => run(st, 'readonly', s => s.getAll()),
      keys: (st) => run(st, 'readonly', s => s.getAllKeys()),
      has: (st, k) => run(st, 'readonly', s => s.count(k)).then(n => n > 0)
    };
  })();
  const ready = db.open().then(() => true, () => false);

  /* ---------------- Keadaan ---------------- */
  const CUR = 'camar.projek';
  let cur = (() => { try { return localStorage.getItem(CUR) || null; } catch (e) { return null; } })();
  let curName = '', lastSig = null, loading = false, chain = Promise.resolve(), pendingName = null, persisted = false;
  const savedBlobs = new Set();
  const setCur = (id) => { cur = id || null; try { cur ? localStorage.setItem(CUR, cur) : localStorage.removeItem(CUR); } catch (e) { /* abaikan */ } };

  const fmtDay = (d) => `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
  const fmtShort = (iso) => { const d = new Date(iso); return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtTime = (iso) => { const d = new Date(iso); let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0'); const ap = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam'; h = h % 12 || 12; return `${h}.${m} ${ap}`; };
  const dayKey = (iso) => { const d = new Date(iso); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  function groupLabel(iso) {
    const diff = Math.round((dayKey(new Date().toISOString()) - dayKey(iso)) / 864e5), d = new Date(iso);
    if (diff <= 0) return 'Hari ini';
    if (diff === 1) return 'Semalam';
    if (diff < 7) return '7 hari lepas';
    if (diff < 30) return '30 hari lepas';
    return `${BULAN[d.getMonth()]} ${d.getFullYear()}`;
  }

  /* ---------------- Snapshot projek semasa ---------------- */
  function snapshot() {
    const t = TPL().snap(), x = TX().get(), files = {};
    const slides = t.slides.map(sl => ({ layout: sl.layout, title: sl.title || '', subtitle: sl.subtitle || '',
      images: sl.images.map(im => {
        if (im && im.id && im.file) { files[im.id] = im.file; return { id: im.id, name: im.name || '', zoom: +im.zoom || 1, x: +im.x || 0, y: +im.y || 0, ark: im.ark || null }; }
        return { zoom: 1, x: 0, y: 0 };
      }) }));
    return { tpl: { cur: t.cur || 0, session: t.session || null, slides }, teks: x, files };
  }
  const sigOf = (s) => JSON.stringify([s.tpl.slides.map(sl => [sl.layout, sl.title, sl.subtitle, sl.images.map(i => i.id ? [i.id, +(+i.zoom).toFixed(3), +(+i.x).toFixed(3), +(+i.y).toFixed(3)] : 0)]), s.teks]);
  const nImg = (tpl) => ((tpl && tpl.slides) || []).reduce((a, s) => a + s.images.filter(i => i.id).length, 0);
  const hasText = (x) => !!x && [x.copy, x.berita].some(o => o && Object.entries(o).some(([k, v]) => k !== 'cpJenis' && String(v || '').trim()));
  const oneLine = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  function autoName(s) {
    const c = (s.teks && s.teks.copy) || {}, b = (s.teks && s.teks.berita) || {};
    const t = [s.tpl.slides[0] && s.tpl.slides[0].title, c.cpTajuk, b.nwTajuk, b.w_apa].map(oneLine).find(Boolean) || '';
    return t.length > 60 ? t.slice(0, 58).trimEnd() + '…' : t;
  }
  function firstImage(tpl) { for (const s of tpl.slides) for (const i of s.images) if (i.id) return i.id; return null; }

  async function saveCurrent(force) {
    if (loading || !TPL() || !TX()) return;
    const s = snapshot(), sig = sigOf(s);
    if (sig === lastSig && !force && pendingName == null) return;
    const empty = !nImg(s.tpl) && !hasText(s.teks) && !s.tpl.slides.some(sl => oneLine(sl.title));
    let p = cur ? await db.get('projek', cur).catch(() => null) : null;
    if (!p) {
      if (empty && pendingName == null) { lastSig = sig; return; }
      p = { id: newId(), nama: '', named: false, created: new Date().toISOString() };
      setCur(p.id);
    }
    for (const [id, f] of Object.entries(s.files)) {
      if (savedBlobs.has(id)) continue;
      if (!(await db.has('blobs', id))) await db.put('blobs', f, id);
      savedBlobs.add(id);
    }
    if (sig !== lastSig || !p.updated) p.updated = new Date().toISOString();
    p.tpl = s.tpl; p.teks = s.teks;
    p.stats = { img: nImg(s.tpl), copy: !!oneLine(s.teks.copy && s.teks.copy.cpFb), berita: !!oneLine(s.teks.berita && s.teks.berita.nwOut) };
    if (pendingName != null) { p.nama = pendingName; p.named = true; pendingName = null; }
    if (!p.named) p.nama = autoName(s) || p.nama || ('Projek ' + fmtShort(p.created));
    const fi = firstImage(s.tpl);
    if (p.thumbId !== fi) { p.thumb = fi ? TPL().thumb(fi) : null; p.thumbId = fi; }
    await db.put('projek', p);
    curName = p.nama; lastSig = sig;
    if (!persisted && navigator.storage && navigator.storage.persist) { persisted = true; navigator.storage.persist().catch(() => {}); }
    renderNow(); render();
  }
  const queue = (fn) => (chain = chain.then(fn, fn).catch(() => {}));
  const flush = () => queue(() => saveCurrent());
  let autoT;
  addEventListener('camar:ubah', () => { clearTimeout(autoT); autoT = setTimeout(flush, 900); });

  /* ---------------- Operasi projek ---------------- */
  const setStatus = (h) => { const el = $('sjStatus'); if (el) el.innerHTML = h || ''; };
  async function archiveCurrent() {
    if (!TPL().archiveQuiet) return;
    setStatus('<span class="spin"></span>Menyimpan projek semasa ke arkib GitHub…');
    try { await TPL().archiveQuiet((t) => setStatus('<span class="spin"></span>' + esc(t))); } catch (e) { /* sejarah tempatan tetap ada */ }
    setStatus('');
  }
  async function openProject(id) {
    if (id === cur) { close(); return; }
    if (root.__camarBusy) { note('Tunggu proses semasa selesai dahulu'); return; }
    await flush(); await archiveCurrent();
    const p = await db.get('projek', id).catch(() => null);
    if (!p) { note('Projek tidak dijumpai'); render(); return; }
    setStatus('<span class="spin"></span>Membuka projek…');
    loading = true;
    try {
      await TPL().load(p.tpl || { slides: [] }, (bid) => db.get('blobs', bid));
      TX().set(p.teks || {});
      setCur(id); curName = p.nama;
    } catch (e) { setStatus(`<span class="warn">${esc(e.message || e)}</span>`); }
    finally { loading = false; }
    lastSig = sigOf(snapshot());
    setStatus(''); renderNow(); render(); close();
    note(`📁 ${p.nama} dibuka`);
  }
  async function newProject() {
    if (root.__camarBusy) { note('Tunggu proses semasa selesai dahulu'); return; }
    await flush(); await archiveCurrent();
    loading = true;
    try { TPL().clear(); TX().clear(); setCur(null); curName = ''; } finally { loading = false; }
    lastSig = sigOf(snapshot());
    renderNow(); render(); close();
    if (root.__camarTab) root.__camarTab('gambar');
    note('＋ Projek baharu dimulakan. Projek lama kekal dalam Sejarah.');
  }
  async function renameProject(id) {
    const p = await db.get('projek', id).catch(() => null); if (!p) return;
    const v = prompt('Nama projek (contoh: RMC Club Motor):', p.nama);
    if (v == null) return;
    const n = oneLine(v).slice(0, 80); if (!n) return;
    p.nama = n; p.named = true; await db.put('projek', p);
    if (id === cur) curName = n;
    renderNow(); render();
  }
  async function deleteProject(id) {
    const p = await db.get('projek', id).catch(() => null); if (!p) return;
    if (!confirm(`Padam projek "${p.nama}" dari Sejarah?\n\nGambar, copywriting & berita projek ini dibuang dari peranti. (Salinan di arkib GitHub, jika ada, tidak dipadam.)`)) return;
    await db.del('projek', id);
    if (id === cur) {
      loading = true;
      try { TPL().clear(); TX().clear(); setCur(null); curName = ''; } finally { loading = false; }
      lastSig = sigOf(snapshot());
    }
    await gc(); renderNow(); render();
    note('Projek dipadam');
  }
  async function gc() {
    try {
      const used = new Set();
      for (const p of await db.all('projek')) for (const s of (p.tpl && p.tpl.slides) || []) for (const i of s.images || []) if (i.id) used.add(i.id);
      for (const e of await db.all('nametag')) for (const id of Object.values((e.settings && e.settings.img) || {})) if (id) used.add(id);
      if (root.__camarNametag) root.__camarNametag.images().forEach(id => used.add(id));
      if (TPL()) for (const s of TPL().snap().slides) for (const i of s.images) if (i && i.id) used.add(i.id);
      for (const k of await db.keys('blobs')) if (!used.has(k)) { await db.del('blobs', k); savedBlobs.delete(k); }
    } catch (e) { /* abaikan */ }
  }

  /* ---- Cangkuk untuk Templat Gambar & arkib ---- */
  // Gambar baharu dimasukkan sedangkan projek ini sudah ada gambar → tanya: projek baharu atau ganti?
  async function askImport() {
    if (!TPL() || !TPL().hasImages()) return 'same';
    await flush();
    const nm = curName || 'projek semasa';
    const ok = confirm(`Gambar baharu ini untuk PROJEK BAHARU?\n\nOK = mula projek baharu ("${nm}" kekal dalam Sejarah bersama gambar, copywriting & berita)\nBatal = ganti gambar dalam projek "${nm}"`);
    return ok ? 'new' : 'same';
  }
  function fork() {
    loading = true;
    try { TX().clear(); TPL().clearTitles(); setCur(null); curName = ''; } finally { loading = false; }
    lastSig = null; renderNow(); render();
  }
  // Sesi dari arkib GitHub dibuka semula: projek semasa disimpan, kemudian sesi itu jadi projek
  async function detach(sessionId) {
    await flush();
    const all = await db.all('projek').catch(() => []);
    const hit = all.find(p => p.tpl && p.tpl.session && p.tpl.session.id === sessionId);
    loading = true; setCur(hit ? hit.id : null); curName = hit ? hit.nama : ''; lastSig = null;
  }
  function adopt(projek) {
    try {
      TX().set((projek && projek.teks) || {});
      if (projek && projek.nama) pendingName = projek.nama;
    } finally { loading = false; }
    queue(() => saveCurrent(true));
  }
  const info = () => ({ nama: curName || '', teks: TX() ? TX().get() : {} });

  /* ---------------- Sejarah Name Tag (ikut tarikh) ---------------- */
  async function addNametag(e) {
    const all = await db.all('nametag').catch(() => []);
    const now = new Date().toISOString();
    const same = all.find(x => dayKey(x.at) === dayKey(now) && JSON.stringify(x.names) === JSON.stringify(e.names) && x.prog === e.prog);
    const rec = Object.assign(same || { id: newId('nt') }, e, { at: now, kali: ((same && same.kali) || 0) + 1 });
    await db.put('nametag', rec);
    renderNt();
  }
  async function useNametag(id) {
    const e = await db.get('nametag', id).catch(() => null); if (!e || !root.__camarNametag) return;
    if (root.__camarTab) root.__camarTab('nametag');
    await root.__camarNametag.load(e);
    close(); note(`🏷️ ${e.names.length} nama (${fmtShort(e.at)}) dimuatkan`);
  }
  async function deleteNametag(id) {
    const e = await db.get('nametag', id).catch(() => null); if (!e) return;
    if (!confirm(`Padam rekod name tag ${fmtDay(new Date(e.at))} (${e.names.length} nama)?`)) return;
    await db.del('nametag', id); await gc(); renderNt();
  }

  /* ---------------- UI: laci sisi ---------------- */
  const dr = document.createElement('div');
  dr.id = 'sjDrawer'; dr.className = 'sj'; dr.setAttribute('role', 'complementary'); dr.setAttribute('aria-label', 'Sejarah'); dr.setAttribute('aria-hidden', 'true');
  dr.innerHTML = `
    <div class="sj-hd"><span class="sj-ico">🕘</span><div class="sj-ttl"><b>Sejarah</b><small id="sjSub">Disimpan automatik</small></div><span class="sp"></span><button id="sjClose" title="Tutup panel" aria-label="Tutup panel">✕</button></div>
    <div class="sj-tabs" role="tablist"><button data-sj="projek" class="on" role="tab">📁 Projek</button><button data-sj="nametag" role="tab">🏷️ Name Tag</button></div>
    <div class="sj-body" id="sjPgProjek">
      <button class="primary sj-new" id="sjBaru">＋ Projek baharu</button>
      <div class="sj-cari"><span aria-hidden="true">🔍</span><input type="text" id="sjCari" placeholder="Cari nama projek…" autocomplete="off"></div>
      <div id="sjList" class="sj-list"></div>
      <p class="small sj-foot">Setiap projek menyimpan <b>gambar templat, copywriting &amp; berita</b> secara automatik dalam peranti ini. Jika arkib GitHub disambung, salinan juga disimpan ikut bulan.</p>
    </div>
    <div class="sj-body" id="sjPgNt" hidden>
      <div id="sjNtList" class="sj-list"></div>
      <p class="small sj-foot">Direkod setiap kali PDF name tag dijana: <b>tarikh</b> dan <b>nama yang dijana</b>. Tekan rekod untuk guna semula senarai nama itu.</p>
    </div>
    <p class="small" id="sjStatus"></p>`;
  document.body.append(dr);
  let page = 'projek';
  // Panel kekal (arahan user): hanya tutup bila tekan ✕ / ☰. Skrin lebar → panel menolak kandungan ke kanan.
  const OPEN_KEY = 'camar.sjOpen';
  const dock = () => { document.body.classList.toggle('sj-dock', dr.classList.contains('on') && innerWidth >= 760); };
  const relayout = () => setTimeout(() => dispatchEvent(new Event('resize')), 320);
  function open(pg, quiet) {
    if (pg) setPage(pg);
    const was = dr.classList.contains('on');
    dr.classList.add('on'); dr.setAttribute('aria-hidden', 'false');
    try { localStorage.setItem(OPEN_KEY, '1'); } catch (e) { /* abaikan */ }
    dock(); if (!was) relayout();
    if ($('sjBtn')) $('sjBtn').setAttribute('aria-expanded', 'true');
    render(); renderNt();
    if (!quiet) setTimeout(() => { if (page === 'projek' && innerWidth > 1100) $('sjCari').focus({ preventScroll: true }); }, 60);
  }
  function close() {
    dr.classList.remove('on'); dr.setAttribute('aria-hidden', 'true');
    try { localStorage.setItem(OPEN_KEY, '0'); } catch (e) { /* abaikan */ }
    dock(); relayout();
    if ($('sjBtn')) $('sjBtn').setAttribute('aria-expanded', 'false');
  }
  addEventListener('resize', dock);
  // tinggi sebenar kepala aplikasi (berubah bila panel menolak & kepala jadi 2 baris)
  const hdr = document.querySelector('header.top');
  if (hdr && 'ResizeObserver' in root) new ResizeObserver(() => document.documentElement.style.setProperty('--hh', Math.round(hdr.getBoundingClientRect().height) + 'px')).observe(hdr);
  function setPage(pg) {
    page = pg === 'nametag' ? 'nametag' : 'projek';
    dr.querySelectorAll('.sj-tabs button').forEach(b => b.classList.toggle('on', b.dataset.sj === page));
    $('sjPgProjek').hidden = page !== 'projek'; $('sjPgNt').hidden = page !== 'nametag';
  }
  $('sjClose').onclick = close;
  dr.querySelector('.sj-tabs').onclick = (e) => { const b = e.target.closest('button[data-sj]'); if (b) { setPage(b.dataset.sj); b.dataset.sj === 'nametag' ? renderNt() : render(); } };
  $('sjBaru').onclick = newProject;
  $('sjCari').oninput = () => render();

  async function render() {
    const box = $('sjList'); if (!box || !dr.classList.contains('on')) return;
    let all = await db.all('projek').catch(() => null);
    if (!all) { box.innerHTML = '<p class="small warn">Storan pelayar tidak dapat dibuka (mod peribadi?). Sejarah tidak dapat disimpan.</p>'; return; }
    const q = oneLine($('sjCari').value).toLowerCase();
    all.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
    if (q) all = all.filter(p => (p.nama || '').toLowerCase().includes(q) || oneLine(p.teks && p.teks.copy && p.teks.copy.cpTajuk).toLowerCase().includes(q));
    let html = '', grp = '';
    if (!cur) html += `<div class="sj-it on draft"><span class="th ph">✦</span><div class="tx"><b>Projek baharu</b><span>Belum disimpan · disimpan sendiri bila ada gambar / teks</span></div></div>`;
    for (const p of all) {
      const g = groupLabel(p.updated || p.created);
      if (g !== grp) { grp = g; html += `<div class="sj-grp">${esc(g)}</div>`; }
      const st = p.stats || {};
      const bits = [fmtShort(p.updated || p.created), st.img ? `🖼 ${st.img}` : '', st.copy ? '✍️' : '', st.berita ? '📰' : ''].filter(Boolean).join(' · ');
      html += `<div class="sj-it${p.id === cur ? ' on' : ''}" data-id="${esc(p.id)}" tabindex="0" role="button">
        ${p.thumb ? `<img class="th" src="${p.thumb}" alt="">` : '<span class="th ph">📁</span>'}
        <div class="tx"><b>${esc(p.nama || 'Tanpa nama')}</b><span>${esc(bits)}</span></div>
        <button class="ic" data-act="ren" title="Tukar nama" aria-label="Tukar nama">✎</button><button class="ic" data-act="del" title="Padam" aria-label="Padam">🗑</button></div>`;
    }
    if (!all.length && cur) html += '<p class="small">Tiada projek sepadan.</p>';
    if (!all.length && !cur && !q) html += '<p class="small">Belum ada projek. Masukkan gambar atau tulis copywriting, ia akan disimpan di sini secara automatik.</p>';
    box.innerHTML = html;
    const n = q ? null : all.length;
    if (n != null && $('sjSub')) $('sjSub').textContent = n ? `${n} projek · disimpan automatik` : 'Disimpan automatik';
  }
  $('sjList').addEventListener('click', (e) => {
    const it = e.target.closest('.sj-it[data-id]'); if (!it) return;
    const act = e.target.closest('[data-act]');
    if (act) { e.stopPropagation(); act.dataset.act === 'ren' ? renameProject(it.dataset.id) : deleteProject(it.dataset.id); return; }
    openProject(it.dataset.id);
  });
  $('sjList').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.sj-it[data-id]')) openProject(e.target.dataset.id); });

  async function renderNt() {
    const box = $('sjNtList'); if (!box || !dr.classList.contains('on')) return;
    const all = (await db.all('nametag').catch(() => [])).sort((a, b) => b.at.localeCompare(a.at));
    if (!all.length) { box.innerHTML = '<p class="small">Belum ada rekod. Rekod dibuat bila anda jana PDF di tab 🏷️ Name Tag.</p>'; return; }
    let html = '', day = '';
    for (const e of all) {
      const dl = fmtDay(new Date(e.at));
      if (dl !== day) { day = dl; html += `<div class="sj-grp">${esc(dl)}</div>`; }
      const shown = e.names.slice(0, 12).map(n => esc(n.split('|')[0].trim())).join(', ');
      html += `<div class="sj-it nt" data-id="${esc(e.id)}" tabindex="0" role="button">
        <div class="tx"><b>${esc(fmtTime(e.at))} · ${e.names.length} nama${e.kali > 1 ? ` · dijana ${e.kali}×` : ''}</b><span>${esc(e.prog || '')}</span><i>${shown}${e.names.length > 12 ? ` … +${e.names.length - 12} lagi` : ''}</i></div>
        <button class="ic" data-act="del" title="Padam rekod" aria-label="Padam rekod">🗑</button></div>`;
    }
    box.innerHTML = html;
  }
  $('sjNtList').addEventListener('click', (e) => {
    const it = e.target.closest('.sj-it[data-id]'); if (!it) return;
    if (e.target.closest('[data-act="del"]')) { e.stopPropagation(); deleteNametag(it.dataset.id); return; }
    useNametag(it.dataset.id);
  });

  // Nama projek semasa di kepala aplikasi
  function renderNow() {
    const el = $('sjNow'); if (!el) return;
    el.querySelector('span').textContent = curName || 'Projek baharu';
    el.title = (curName ? `Projek: ${curName}` : 'Projek baharu (belum disimpan)') + ' — tekan untuk lihat Sejarah';
  }
  if ($('sjBtn')) $('sjBtn').onclick = () => (dr.classList.contains('on') ? close() : open());
  if ($('sjNow')) $('sjNow').onclick = () => open('projek');

  /* ---------------- Mula ---------------- */
  try { if (localStorage.getItem(OPEN_KEY) === '1') open(null, true); } catch (e) { /* abaikan */ }
  root.CamarSejarah = { db, ready, open, close, flush, newProject, openProject, askImport, fork, detach, adopt, info, addNametag, gc };
  (async () => {
    await ready;
    await new Promise(res => { const ck = () => (TPL() && TX()) ? res() : setTimeout(ck, 80); ck(); });
    if (cur) {
      const p = await db.get('projek', cur).catch(() => null);
      if (!p) setCur(null);
      else {
        curName = p.nama;
        // Pulih sendiri: jika templat / teks semasa hilang (storan sesi dibersihkan), ambil semula dari Sejarah
        const s = snapshot(), lostImg = nImg(p.tpl) > 0 && !nImg(s.tpl), lostTxt = hasText(p.teks) && !hasText(s.teks);
        if (lostImg || lostTxt) {
          loading = true;
          try { if (lostImg) await TPL().load(p.tpl, (bid) => db.get('blobs', bid)); if (lostTxt) TX().set(p.teks); }
          catch (e) { /* abaikan */ } finally { loading = false; }
        }
      }
    }
    renderNow();
    await flush();            // kerja sedia ada (sebelum ciri Sejarah) terus jadi projek pertama
    setTimeout(gc, 4000);
  })();
})(window);
