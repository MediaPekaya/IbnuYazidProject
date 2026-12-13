/* ============================================================
   MedSoc Permata Camar — 3 bahagian: Templat Gambar · Copywriting · Berita 5W1H
   (Templat Gambar = skrip utama dalam index.html)
   ============================================================ */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const T = window.CamarTeks, AI = window.CamarAI;
  const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penuh */ } } };
  const socials = () => (window.__camarState && window.__camarState.socials) || (window.CAMAR_CONFIG.socials || []);
  const busy = (d) => { window.__camarBusy = Math.max(0, (window.__camarBusy || 0) + d); };
  const spin = (t) => `<span class="spin"></span>${esc(t)}`;

  /* ---------------- Tab (animasi lancar, GPU) ---------------- */
  const tabs = $('tabs'), ink = tabs.querySelector('.ink');
  const PANES = { gambar: 'pane-gambar', copy: 'pane-copy', berita: 'pane-berita' };
  function placeInk(animate) {
    const b = tabs.querySelector('button.on'); if (!b) return;
    if (!animate) ink.style.transition = 'none';
    ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translate3d(${b.offsetLeft}px,0,0)`;
    if (!animate) { ink.getBoundingClientRect(); ink.style.transition = ''; }
  }
  function show(tab, animate = true) {
    if (!PANES[tab]) tab = 'gambar';
    tabs.querySelectorAll('button').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    for (const [k, id] of Object.entries(PANES)) $(id).classList.toggle('on', k === tab);
    placeInk(animate);
    try { localStorage.setItem('camar.tab', tab); } catch (e) { /* abaikan */ }
    if (location.hash !== '#pasang') history.replaceState(null, '', tab === 'gambar' ? location.pathname + location.search : '#' + tab);
    if (tab === 'copy' && !$('cpTajuk').value) fromTemplate(true);
  }
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button[data-tab]'); if (b) show(b.dataset.tab); });
  window.addEventListener('resize', () => placeInk(false));
  if (document.fonts) document.fonts.ready.then(() => placeInk(false));

  /* ---------------- Mesej kecil ---------------- */
  let toastT;
  function note(msg) {
    const t = $('toast'); $('toastMsg').textContent = msg; $('toastUndo').hidden = true;
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    note('✓ Disalin');
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) { const v = $(b.dataset.copy).value.trim(); if (v) copyText(v); else note('Tiada teks untuk disalin'); } });
  const flash = (el) => { el = el.closest('.out') || el; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
  function saveFile(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }

  /* ---------------- Kad AI Gemini (pilihan) ---------------- */
  function aiCards() {
    const on = !!AI.aiKey();
    document.querySelectorAll('.aicard').forEach(c => {
      c.innerHTML = `<h3>AI Gemini <span class="aibadge ${on ? '' : 'off'}">${on ? '● AKTIF' : 'PILIHAN'}</span></h3>
        <p class="small">${on ? 'Penjanaan guna <b>Gemini AI</b> — lebih semula jadi, dan PDF/gambar dibaca terus oleh AI. Jika AI gagal, penjana biasa digunakan secara automatik.' : 'Tanpa key pun aplikasi tetap menjana (penjana terbina, luar talian). Masukkan key Gemini <b>percuma</b> untuk tulisan lebih semula jadi.'}</p>
        <details class="small"><summary>Tetapan Gemini API key ${on ? '✓ tersimpan' : '(belum ada)'}</summary>
          <input type="password" class="aiKeyIn" placeholder="AIza..." autocomplete="off" style="margin-top:6px">
          <div class="row" style="margin-top:6px"><button class="aiSave">Simpan</button><button class="aiClear">Padam</button></div>
          <p>Cara (percuma): buka <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> → <i>Create API key</i> → salin &amp; tampal di atas. Key disimpan dalam pelayar ini sahaja.</p>
        </details>`;
      c.querySelector('.aiSave').onclick = () => { const v = c.querySelector('.aiKeyIn').value.trim(); if (v) { AI.setAiKey(v); aiCards(); note('✓ Key Gemini disimpan'); } };
      c.querySelector('.aiClear').onclick = () => { AI.setAiKey(''); aiCards(); note('Key Gemini dipadam'); };
    });
  }
  aiCards();

  /* ================= COPYWRITING ================= */
  const CP = ['cpJenis', 'cpTajuk', 'cpTarikh', 'cpMasa', 'cpTempat', 'cpIsi', 'cpSasaran', 'cpCta', 'cpTag'];
  const CPO = ['cpFb', 'cpTt', 'cpWa'];
  for (const [k, v] of Object.entries(T.JENIS)) $('cpJenis').add(new Option(v.label, k));
  const cpData = () => ({ jenis: $('cpJenis').value, tajuk: $('cpTajuk').value, tarikh: $('cpTarikh').value, masa: $('cpMasa').value, tempat: $('cpTempat').value, isi: $('cpIsi').value, sasaran: $('cpSasaran').value, cta: $('cpCta').value, hashtag: $('cpTag').value });
  let cpT; const cpSave = () => { clearTimeout(cpT); cpT = setTimeout(() => { const o = {}; [...CP, ...CPO].forEach(k => o[k] = $(k).value); store.set('camar.copy', o); }, 300); };
  (() => { const o = store.get('camar.copy', {}); [...CP, ...CPO].forEach(k => { if (o[k] != null) $(k).value = o[k]; }); })();
  const counts = () => { [['cpFb', 'cpnFb'], ['cpTt', 'cpnTt'], ['cpWa', 'cpnWa']].forEach(([a, b]) => { const n = $(a).value.length; $(b).textContent = n ? n + ' aksara' : ''; }); };
  [...CP, ...CPO].forEach(k => $(k).addEventListener('input', () => { cpSave(); counts(); }));
  $('cpJenis').onchange = cpSave; counts();

  function fromTemplate(quiet) {
    const st = window.__camarState; const sl = st && st.slides && st.slides[st.cur];
    if (sl && sl.title) { $('cpTajuk').value = sl.title; if (!$('cpIsi').value && sl.subtitle) $('cpIsi').value = sl.subtitle; cpSave(); if (!quiet) note('✓ Tajuk diambil dari templat'); }
    else if (!quiet) note('Templat belum ada tajuk');
  }
  $('cpFromTpl').onclick = () => fromTemplate(false);
  let cpSeed = 0;
  function putCopy(r) { $('cpFb').value = r.facebook || ''; $('cpTt').value = r.tiktok || ''; $('cpWa').value = r.whatsapp || ''; counts(); cpSave(); CPO.forEach(k => flash($(k))); }
  async function genCopy() {
    const d = cpData(), st = $('cpStatus');
    if (!Object.entries(d).some(([k, v]) => k !== 'jenis' && String(v).trim())) { st.innerHTML = '<span class="amb">Isi sekurang-kurangnya tajuk atau isi utama (atau tekan "Isi contoh").</span>'; return; }
    if (AI.aiKey()) {
      st.innerHTML = spin('AI sedang menulis copywriting…'); busy(1); $('cpGen').disabled = true;
      try {
        const r = await AI.aiCopy({ d, socials: socials(), web: T.web(), berita: $('nwOut').value }, (t) => st.innerHTML = spin(t));
        if (!r.facebook) throw new Error('Jawapan AI kosong');
        putCopy(r); st.innerHTML = '<span class="ok">✓ Dijana dengan Gemini AI.</span>'; return;
      } catch (e) { st.innerHTML = `<span class="amb">AI: ${esc(e.message)} — guna penjana biasa.</span>`; }
      finally { busy(-1); $('cpGen').disabled = false; }
      putCopy(T.copywriting(d, socials(), cpSeed)); return;
    }
    putCopy(T.copywriting(d, socials(), cpSeed));
    st.innerHTML = '<span class="ok">✓ Siap untuk Facebook, TikTok &amp; WhatsApp.</span> Semak &amp; edit jika perlu, kemudian tekan Salin.';
  }
  $('cpGen').onclick = genCopy;
  $('cpAgain').onclick = () => { cpSeed++; genCopy(); };
  $('cpEx').onclick = () => {
    Object.assign($('cpJenis'), { value: 'hebahan' });
    $('cpTajuk').value = 'Majlis Berbuka Puasa 1448H'; $('cpTarikh').value = 'Sabtu, 14 Mac 2026'; $('cpMasa').value = '6.30 petang';
    $('cpTempat').value = 'Dewan Serbaguna Kompleks Anak Yatim Permata Camar';
    $('cpIsi').value = 'Program santai bersama 120 anak yatim dengan tazkirah, berbuka puasa bersama dan penyampaian duit raya.';
    $('cpSasaran').value = 'Terbuka kepada orang awam'; $('cpCta').value = ''; $('cpTag').value = '#Ramadan1448';
    cpSave(); genCopy();
  };
  $('cpClear').onclick = () => { [...CP.slice(1), ...CPO].forEach(k => $(k).value = ''); counts(); cpSave(); $('cpStatus').textContent = ''; };
  $('cpFromNews').onclick = () => {
    const w = beritaFields();
    if (!Object.values(w).some(v => v.trim()) && !$('nwOut').value.trim()) { note('Bahagian berita masih kosong'); return; }
    $('cpTajuk').value = $('nwTajuk').value || w.apa || $('cpTajuk').value;
    const m = w.bila.match(/^(.*?)(?:,\s*)?(?:jam|pukul)\s+(.+)$/i);
    $('cpTarikh').value = m ? m[1] : w.bila; $('cpMasa').value = m ? m[2] : '';
    $('cpTempat').value = w.dimana;
    $('cpIsi').value = [w.mengapa && ('Program ini ' + (/^(untuk|bagi|bertujuan)/i.test(w.mengapa) ? '' : 'bertujuan ') + w.mengapa.replace(/^\w/, c => c.toLowerCase())), w.bagaimana].filter(Boolean).join('. ');
    if ($('nwOut').value.trim()) $('cpJenis').value = 'laporan';
    cpSave(); genCopy();
  };
  $('cpWaSend').onclick = () => { const v = $('cpWa').value.trim(); if (!v) return note('Jana teks WhatsApp dahulu'); window.open('https://wa.me/?text=' + encodeURIComponent(v), '_blank', 'noopener'); };
  $('cpCopyAll').onclick = () => { const v = [['FACEBOOK', 'cpFb'], ['TIKTOK', 'cpTt'], ['WHATSAPP', 'cpWa']].filter(([, k]) => $(k).value.trim()).map(([l, k]) => `===== ${l} =====\n${$(k).value.trim()}`).join('\n\n'); v ? copyText(v) : note('Jana copywriting dahulu'); };

  /* ================= BERITA 5W1H ================= */
  const box = $('w5');
  for (const f of T.FIELDS) {
    const d = document.createElement('div'); d.className = 'w5';
    const en = { apa: 'What', siapa: 'Who', bila: 'When', dimana: 'Where', mengapa: 'Why', bagaimana: 'How' }[f.k];
    d.innerHTML = `<div class="tag"><b>${esc(f.l)}</b><span>${en}</span></div>
      <div><p class="q">${esc(f.q)}</p><textarea id="w_${f.k}" rows="${f.k === 'bagaimana' ? 3 : 2}" placeholder="Contoh: ${esc(f.ex)}"></textarea>
      <div class="ex">Contoh: <i>${esc(f.ex)}</i> · <a data-ex="${f.k}">guna contoh</a></div></div>`;
    box.append(d);
  }
  box.addEventListener('click', (e) => { const a = e.target.closest('[data-ex]'); if (a) { const f = T.FIELDS.find(x => x.k === a.dataset.ex); $('w_' + f.k).value = f.ex; nwSave(); } });
  const beritaFields = () => { const w = {}; T.FIELDS.forEach(f => w[f.k] = $('w_' + f.k).value); return w; };
  const NW = [...T.FIELDS.map(f => 'w_' + f.k), 'nwTajuk', 'nwText', 'nwOut'];
  let nwT; const nwSave = () => { clearTimeout(nwT); nwT = setTimeout(() => { const o = {}; NW.forEach(k => o[k] = $(k).value); store.set('camar.berita', o); }, 300); };
  (() => { const o = store.get('camar.berita', {}); NW.forEach(k => { if (o[k] != null) $(k).value = o[k]; }); })();
  const nwCount = () => { const n = $('nwOut').value.trim().split(/\s+/).filter(Boolean).length; $('nwCount').textContent = n ? n + ' patah perkataan' : ''; };
  NW.forEach(k => $(k).addEventListener('input', () => { nwSave(); if (k === 'nwOut') nwCount(); }));
  nwCount();

  let nwSeed = 0, aturcara = [];
  const fillFields = (w) => { let n = 0; T.FIELDS.forEach(f => { const v = String(w[f.k] || '').trim(); if (v) { $('w_' + f.k).value = v; n++; } }); if (w.tajuk && !$('nwTajuk').value) $('nwTajuk').value = w.tajuk; nwSave(); return n; };
  function putNews(tajuk, isi) { $('nwOut').value = `${String(tajuk || '').toUpperCase()}\n\n${String(isi || '').trim()}`.trim(); nwSave(); nwCount(); flash($('nwOut')); if (innerWidth < 1100) $('nwOut').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  async function genNews(opts = {}) {
    const st = opts.status || $('nwStatus'); const w = beritaFields(); w.tajuk = $('nwTajuk').value; w.aturcara = aturcara;
    const text = $('nwText').value.trim();
    if (!T.FIELDS.some(f => w[f.k].trim()) && !text && !(opts.files || []).length) { st.innerHTML = '<span class="amb">Isi sekurang-kurangnya satu bahagian (contoh: Apa), atau muat naik tentatif.</span>'; return; }
    if (AI.aiKey()) {
      st.innerHTML = spin('AI sedang menulis berita…'); busy(1);
      try {
        const r = await AI.aiBerita({ w, text, files: opts.files || [], web: T.web() }, (t) => st.innerHTML = spin(t));
        if (!r.berita) throw new Error('Jawapan AI kosong');
        if (opts.files && opts.files.length) fillFields(r);
        putNews(w.tajuk || r.tajuk, r.berita); st.innerHTML = '<span class="ok">✓ Berita dijana dengan Gemini AI.</span>'; return;
      } catch (e) { st.innerHTML = `<span class="amb">AI: ${esc(e.message)} — guna penjana biasa.</span>`; }
      finally { busy(-1); }
    }
    if (!T.FIELDS.some(f => w[f.k].trim()) && text) { const p = T.parseTentatif(text); aturcara = p.aturcara; fillFields(p); Object.assign(w, beritaFields()); w.aturcara = aturcara; }
    const r = T.berita(w, nwSeed); putNews(r.tajuk, r.isi);
    if (!AI.aiKey()) st.innerHTML = '<span class="ok">✓ Berita dijana.</span> Semak fakta &amp; edit jika perlu.';
  }
  $('nwGen').onclick = () => genNews();
  $('nwAgain').onclick = () => { nwSeed++; genNews(); };
  $('nwEx').onclick = () => { T.FIELDS.forEach(f => $('w_' + f.k).value = f.ex); nwSave(); };
  $('nwClear').onclick = () => { NW.forEach(k => $(k).value = ''); aturcara = []; files = []; listFiles(); nwSave(); nwCount(); $('nwStatus').textContent = ''; };

  // ---- Fail tentatif ----
  let files = [];
  const accept = (f) => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name) || (window.CamarDecode ? window.CamarDecode.isImageName(f.name, f.type) : /^image\//.test(f.type));
  function listFiles() {
    $('nwFiles').innerHTML = files.map((f, i) => `<li>${AI.isPdf(f) ? '📄' : '🖼'}<span>${esc(f.name)} · ${(f.size / 1024 / 1024).toFixed(1)} MB</span><button data-rm="${i}" title="Buang">✕</button></li>`).join('');
  }
  $('nwFiles').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); listFiles(); } });
  const addFiles = (list) => { const ok = [...list].filter(accept), bad = list.length - ok.length; files.push(...ok); listFiles(); if (bad) $('nwStatus').innerHTML = `<span class="amb">${bad} fail diabaikan (hanya PDF atau gambar).</span>`; };
  const drop = $('nwDrop');
  drop.onclick = () => { $('nwFile').value = ''; $('nwFile').click(); };
  drop.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop.click(); } };
  $('nwFile').onchange = (e) => addFiles(e.target.files);
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('on'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('on'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('on'); addFiles(e.dataTransfer.files); });

  // Baca fail → teks → isi 5W1H (tanpa AI). Dengan AI: fail dihantar terus.
  async function readFiles(st) {
    const out = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const t = await AI.readText(f, (m) => st.innerHTML = spin(`(${i + 1}/${files.length}) ${m}`));
      out.push(t.trim());
    }
    return out.join('\n\n');
  }
  async function readAndFill(thenGenerate) {
    const st = $('nwStatus');
    if (!files.length && !$('nwText').value.trim()) { st.innerHTML = '<span class="amb">Pilih fail PDF / gambar tentatif dahulu (atau tampal teks tentatif dalam kotak teks).</span>'; return; }
    busy(1); $('nwRead').disabled = $('nwFromFile').disabled = true;
    try {
      if (AI.aiKey() && files.length) {
        if (thenGenerate) { await genNews({ files, status: st }); return; }
        st.innerHTML = spin('AI sedang membaca fail…');
        try {
          const r = await AI.aiBerita({ w: {}, text: '', files, web: T.web() }, (t) => st.innerHTML = spin(t));
          const n = fillFields(r); st.innerHTML = `<span class="ok">✓ AI membaca fail: ${n}/6 bahagian 5W1H diisi.</span> Semak, kemudian tekan Jana berita.`; return;
        } catch (e) { st.innerHTML = `<span class="amb">AI: ${esc(e.message)} — guna pembaca biasa…</span>`; }
      }
      if (files.length) { const text = await readFiles(st); $('nwText').value = text; nwSave(); }
      const text = $('nwText').value;
      if (text.replace(/\s/g, '').length < 10) { st.innerHTML = '<span class="warn">Tiada teks dapat dibaca. Pastikan gambar jelas (tidak kabur / terlalu kecil), atau taip maklumat terus dalam 6 bahagian.</span>'; $('nwTextBox').open = true; return; }
      const p = T.parseTentatif(text); aturcara = p.aturcara;
      T.FIELDS.forEach(f => $('w_' + f.k).value = '');
      const n = fillFields(p);
      $('nwTextBox').open = n < 3;
      if (thenGenerate) { await genNews({ status: st }); st.innerHTML = `<span class="ok">✓ Tentatif dibaca (${n}/6 bahagian dikesan) & berita dijana.</span> Semak fakta &amp; lengkapkan bahagian kosong jika perlu.`; }
      else st.innerHTML = `<span class="ok">✓ Tentatif dibaca: ${n}/6 bahagian 5W1H diisi.</span> Semak &amp; lengkapkan, kemudian tekan Jana berita.`;
    } catch (e) { st.innerHTML = `<span class="warn">${esc(e.message)}</span>`; }
    finally { busy(-1); $('nwRead').disabled = $('nwFromFile').disabled = false; }
  }
  $('nwRead').onclick = () => readAndFill(false);
  $('nwFromFile').onclick = () => readAndFill(true);

  // ---- Eksport berita ----
  const stamp = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
  $('nwTxt').onclick = () => { const v = $('nwOut').value.trim(); if (!v) return note('Jana berita dahulu'); saveFile(`berita-permata-camar-${stamp()}.txt`, new Blob([v], { type: 'text/plain;charset=utf-8' })); };
  $('nwDoc').onclick = () => {
    const v = $('nwOut').value.trim(); if (!v) return note('Jana berita dahulu');
    const [h, ...rest] = v.split(/\n\s*\n/);
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Berita</title></head><body style="font-family:Arial;font-size:12pt;line-height:1.5">
      <h2 style="font-family:Georgia;color:#6E0F17">${esc(h)}</h2>${rest.map(p => `<p style="text-align:justify">${esc(p).replace(/(https?:\/\/\S+?)([.,]?)(?=\s|$)/g, '<a href="$1">$1</a>$2')}</p>`).join('')}</body></html>`;
    saveFile(`berita-permata-camar-${stamp()}.doc`, new Blob(['﻿', html], { type: 'application/msword' }));
  };
  $('nwToCopy').onclick = () => { show('copy'); $('cpFromNews').click(); };

  // ---- Mula ----
  const initial = (location.hash || '').replace('#', '');
  let saved = 'gambar'; try { saved = localStorage.getItem('camar.tab') || 'gambar'; } catch (e) { /* abaikan */ }
  show(PANES[initial] ? initial : saved, false);
  window.__camarTab = show;
})();
