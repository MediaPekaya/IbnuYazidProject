/* ============================================================
   Penjana teks MedSoc Permata Camar (tanpa AI — sentiasa berfungsi luar talian)
   - Copywriting Facebook / TikTok / WhatsApp (semua sebut laman web)
   - Berita 5W1H (Apa, Siapa, Bila, Di mana, Mengapa, Bagaimana)
   - Baca tentatif (teks dari PDF / gambar) → isi 5W1H secara automatik
   ============================================================ */
(function (root) {
  'use strict';
  const ORG = 'Kompleks Anak Yatim Permata Camar';
  const SHORT = 'Permata Camar';
  const web = () => ((root.CAMAR_CONFIG || {}).website || {}).url || 'https://permatacamar.org';
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const noDot = (t) => clean(t).replace(/[.。\s]+$/, '');
  const cap = (t) => { t = clean(t); return t ? t[0].toUpperCase() + t.slice(1) : t; };
  // huruf kecil di awal hanya jika ia bukan nama khas (Tajuk Bergaya Huruf Besar / gelaran / singkatan)
  const low1 = (t) => {
    t = clean(t); if (!t) return t;
    if (/^[A-Z]{2,}/.test(t) || /^(YB|YBhg|YAB|Dato|Datuk|Tan Sri|Tuan|Puan|Encik|Ustaz|Ustazah|Dr|Prof|Allah|Rasulullah|Kompleks|Permata)\b/.test(t)) return t;
    const w = t.split(' ').slice(1, 5).filter(x => /^\p{L}/u.test(x) && !/^(dan|di|ke|dari|bersama|untuk|bagi|oleh|yang|serta|dengan)$/i.test(x));
    if (w.length >= 2 && w.filter(x => /^\p{Lu}/u.test(x)).length >= w.length * 0.6) return t;   // nama program
    return t[0].toLowerCase() + t.slice(1);
  };
  const titleCase = (t) => clean(t).toLowerCase().split(' ').map(x => /\d/.test(x) || /^(saw|swt|kl|yb|pibg|ngo|sdn|bhd)\.?$/i.test(x) ? x.toUpperCase().replace(/^SDN$/, 'Sdn').replace(/^BHD/, 'Bhd') : /^(dan|di|ke|dari|bersama|untuk|bagi|oleh|yang|serta|dengan)$/.test(x) ? x : x.replace(/^(\p{L})/u, c => c.toUpperCase())).join(' ');
  const pick = (arr, seed) => arr[Math.abs(seed | 0) % arr.length];
  const tagify = (t) => clean(t).replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 4).map(w => w[0].toUpperCase() + w.slice(1)).join('');

  /* ---------- Media sosial (dari footer aplikasi) ---------- */
  function socialLines(socials, style) {
    const s = (socials || []).filter(x => x.enabled !== false && clean(x.handle));
    if (!s.length) return '';
    if (style === 'wa') return s.map(x => `▫️ ${x.label}: ${x.handle}`).join('\n');
    return s.map(x => `${x.label}: ${x.handle}`).join(' | ');
  }

  /* ============================================================
     COPYWRITING
     d = { jenis, tajuk, pihak, tarikh, masa, tempat, isi, sasaran, cta, hashtag }
     jenis: 'hebahan' | 'laporan' | 'derma' | 'terima-kasih'
     ============================================================ */
  const JENIS = {
    hebahan: { label: 'Hebahan program (sebelum)' },
    laporan: { label: 'Laporan / liputan (selepas program)' },
    derma: { label: 'Kempen derma / sumbangan' },
    'terima-kasih': { label: 'Ucapan terima kasih' }
  };
  function detailLines(d, wa) {
    const b = (t) => wa ? `*${t}*` : t;
    const L = [];
    if (clean(d.tarikh)) L.push(`📅 ${b('Tarikh')}: ${clean(d.tarikh)}`);
    if (clean(d.masa)) L.push(`⏰ ${b('Masa')}: ${clean(d.masa)}`);
    if (clean(d.tempat)) L.push(`📍 ${b('Tempat')}: ${clean(d.tempat)}`);
    if (clean(d.sasaran)) L.push(`👥 ${b('Penyertaan')}: ${clean(d.sasaran)}`);
    return L.join('\n');
  }
  function ctaText(d, short) {
    const c = clean(d.cta);
    if (c) return c;
    return {
      hebahan: short ? 'Orang ramai dialu-alukan hadir.' : 'Orang ramai dialu-alukan hadir. Hebahan ini boleh dikongsi kepada keluarga dan rakan-rakan.',
      laporan: short ? 'Terima kasih kepada semua yang terlibat.' : 'Terima kasih kepada semua pihak yang hadir dan memberi sokongan.',
      derma: short ? 'Sumbangan boleh disalurkan melalui laman web.' : 'Sumbangan boleh disalurkan melalui laman web kami. Setiap sumbangan digunakan untuk keperluan harian anak-anak di bawah jagaan kompleks.',
      'terima-kasih': short ? 'Jazakumullahu khairan.' : 'Jazakumullahu khairan kepada semua yang menyumbang.'
    }[d.jenis] || 'Ikuti perkembangan kami.';
  }
  function hashtags(d, n) {
    const own = clean(d.hashtag).split(/[\s,]+/).filter(Boolean).map(h => h.startsWith('#') ? h : '#' + h);
    const base = ['#PermataCamar', '#AnakYatim', '#KompleksAnakYatimPermataCamar'];
    const by = { hebahan: ['#ProgramAmal', '#Hebahan'], laporan: ['#LiputanProgram', '#AktivitiPermataCamar'], derma: ['#Sedekah', '#InfaqAnakYatim', '#Derma'], 'terima-kasih': ['#TerimaKasih', '#JazakumullahuKhairan'] }[d.jenis] || [];
    const t = tagify(d.tajuk); const extra = t ? ['#' + t] : [];
    return [...new Set([...own, ...base, ...extra, ...by, '#fyp'])].slice(0, n || 8).join(' ');
  }
  function hook(d, seed) {
    const T = clean(d.tajuk) || 'program istimewa kami';
    const H = {
      hebahan: [`📢 Hebahan: ${T}`, `🗓️ ${T}`, `Jemputan ke ${T}`],
      laporan: [`📸 Imbasan ${T}`, `${T}`, `Catatan program: ${T}`],
      derma: [`${T}`, `🤲 ${T}`, `Kempen sumbangan: ${T}`],
      'terima-kasih': [`Penghargaan: ${T}`, `🙏 Terima kasih, ${T}`, `Ucapan terima kasih: ${T}`]
    }[d.jenis] || [`✨ ${T}`];
    return pick(H, seed);
  }

  // Isi pendek pengguna (contoh "bersihkan kawasan asrama") → ayat penuh
  function isiAyat(d) {
    const t = noDot(d.isi); if (!t) return '';
    if (/^\p{Lu}/u.test(t) && t.split(' ').length > 6) return t + '.';
    const x = low1(t);
    return ({ hebahan: `Program ini akan diisi dengan ${x}.`, derma: `Sumbangan ini akan digunakan untuk ${x}.` }[d.jenis]) || `Sepanjang program, anak-anak bersama-sama ${x}.`;
  }
  function facebook(d, socials, seed = 0) {
    const T = clean(d.tajuk);
    const P = /^(kompleks anak yatim )?permata camar$/i.test(noDot(d.pihak)) ? '' : noDot(d.pihak);
    const HADIS = 'Sabda Rasulullah SAW: "Aku dan orang yang menanggung anak yatim di syurga seperti ini." (HR al-Bukhari)';
    const intro = {
      hebahan: pick([`Dengan nama Allah, kami di Permata Camar ingin berkongsi ${T || 'program yang akan datang'}${P ? ` bersama ${P}` : ''}.`,
                     `Anak-anak Permata Camar bakal melalui ${T || 'satu program istimewa'}${P ? ` bersama ${P}` : ''}. Kami menjemput sahabat-sahabat Permata Camar untuk sama-sama hadir.`], seed),
      laporan: pick([`Alhamdulillah, terima kasih kepada ${P || 'semua pihak'} yang meluangkan masa bersama anak-anak Permata Camar dalam ${T || 'program baru-baru ini'}.`,
                     `${HADIS}\n\nAlhamdulillah, anak-anak Permata Camar telah melalui ${T || 'satu program yang bermanfaat'}${P ? ` bersama ${P}` : ''}.`,
                     `Syukur ke hadrat Allah SWT atas kelancaran ${T || 'program'} di Permata Camar${P ? `. Terima kasih kepada ${P} atas kunjungan dan sokongan` : ''}.`], seed),
      derma: pick([`${HADIS}\n\nKami membuka ruang sumbangan untuk ${T || 'keperluan anak-anak Permata Camar'}.`,
                   `Setiap hari, keperluan anak-anak Permata Camar terus berjalan: makan minum, persekolahan dan kelas agama. Melalui ${T || 'kempen ini'}, kami mengajak sahabat-sahabat untuk sama-sama membantu.`], seed),
      'terima-kasih': pick([`Alhamdulillah, jutaan terima kasih kepada ${P || 'semua penyumbang, sukarelawan dan rakan'} yang menyokong ${T || 'anak-anak Permata Camar'}.`,
                            `Penghargaan ikhlas daripada kami di Permata Camar kepada ${P || 'semua pihak'} atas sokongan dalam ${T || 'program kami'}.`], seed)
    }[d.jenis];
    const doa = pick(['Semoga Allah SWT membalas setiap kebaikan dengan ganjaran yang berlipat ganda.', 'Semoga setiap kebaikan ini menjadi saham akhirat buat semua yang terlibat.', 'Moga Allah memberkati rezeki dan memudahkan urusan semua yang membantu.'], seed);
    const isi = clean(d.isi), pihak = noDot(d.pihak);
    const det = detailLines(d);
    const soc = socialLines(socials);
    return [
      hook(d, seed), '',
      intro,
      isi ? '\n' + isiAyat(d) : '',
      det ? '\n' + det : '',
      '', ctaText(d) + (d.jenis === 'hebahan' ? '' : ' ' + doa),
      '', `🌐 Maklumat lanjut: ${web()}`,
      soc ? `📲 Ikuti kami: ${soc}` : '',
      '', hashtags(d, 8)
    ].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function tiktok(d, socials, seed = 0) {
    const T = clean(d.tajuk);
    const isi = clean(d.isi);
    const line2 = {
      hebahan: [clean(d.tarikh) && `📅 ${clean(d.tarikh)}`, clean(d.tempat) && `📍 ${clean(d.tempat)}`].filter(Boolean).join(' · '),
      laporan: pick(['Antara aktiviti yang diadakan bersama anak-anak.', 'Sedikit imbasan program.'], seed),
      derma: 'Untuk keperluan anak-anak di bawah jagaan kompleks.',
      'terima-kasih': 'Sumbangan anda telah disalurkan kepada anak-anak.'
    }[d.jenis];
    const short = isi ? cap(isi.split(/(?<=[.!?])\s/)[0]).slice(0, 150) : '';
    return [
      hook(d, seed + 1),
      line2 || '',
      short,
      ctaText(d, true),
      `🔗 ${web()}`,
      '', hashtags(d, 7)
    ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n').trim();
  }

  function whatsapp(d, socials, seed = 0) {
    const T = clean(d.tajuk) || 'Program Permata Camar';
    const head = {
      hebahan: `*📢 JEMPUTAN: ${T.toUpperCase()}*`,
      laporan: `*${T.toUpperCase()}*`,
      derma: `*🤲 ${T.toUpperCase()}*`,
      'terima-kasih': `*TERIMA KASIH: ${T.toUpperCase()}*`
    }[d.jenis] || `*${T}*`;
    const salam = 'Assalamualaikum w.b.t.';
    const body = {
      hebahan: `Dengan hormatnya, ${ORG} menjemput tuan/puan ke _${T}_.`,
      laporan: `Alhamdulillah, _${T}_ di Permata Camar telah berlangsung dengan baik.`,
      derma: `${ORG} memohon sokongan tuan/puan untuk _${T}_ demi kebajikan anak-anak yatim.`,
      'terima-kasih': `${ORG} merakamkan jutaan terima kasih atas sokongan dalam _${T}_.`
    }[d.jenis];
    const isi = clean(d.isi), pihak = noDot(d.pihak);
    const det = detailLines(d, true);
    const soc = socialLines(socials, 'wa');
    return [
      head, '', salam, '', body + (pihak ? (d.jenis === 'hebahan' ? ` Program ini bersama ${pihak}.` : ` Terima kasih kepada ${pihak} atas kunjungan dan sokongan.`) : ''),
      isi ? '\n' + isiAyat(d) : '',
      det ? '\n' + det : '',
      '', ctaText(d),
      '', `🌐 *Laman web:* ${web()}`,
      soc ? '\n*Media sosial:*\n' + soc : '',
      '', '_Sila kongsikan. Terima kasih._'
    ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function copywriting(d, socials, seed = 0) {
    d = Object.assign({ jenis: 'hebahan' }, d);
    return { facebook: facebook(d, socials, seed), tiktok: tiktok(d, socials, seed), whatsapp: whatsapp(d, socials, seed) };
  }

  /* ============================================================
     BERITA 5W1H
     w = { apa, siapa, bila, dimana, mengapa, bagaimana, tajuk?, tentatif? }
     ============================================================ */
  const FIELDS = [
    { k: 'apa', l: 'Apa', q: 'Apakah program / peristiwa?', ex: 'Majlis Berbuka Puasa dan Sumbangan Duit Raya bersama 120 anak yatim' },
    { k: 'siapa', l: 'Siapa', q: 'Siapa penganjur, tetamu & peserta?', ex: 'Kompleks Anak Yatim Permata Camar dengan kerjasama Syarikat ABC Sdn. Bhd.; dirasmikan oleh YB Dato\' Ahmad' },
    { k: 'bila', l: 'Bila', q: 'Tarikh & masa?', ex: 'Sabtu, 14 Mac 2026, jam 6.30 petang' },
    { k: 'dimana', l: 'Di mana', q: 'Lokasi / tempat?', ex: 'Dewan Serbaguna Kompleks Anak Yatim Permata Camar, Kuala Lumpur' },
    { k: 'mengapa', l: 'Mengapa', q: 'Tujuan / objektif?', ex: 'untuk menyantuni anak-anak yatim serta mengeratkan silaturahim antara penyumbang dan komuniti' },
    { k: 'bagaimana', l: 'Bagaimana', q: 'Bagaimana program berjalan? (aturcara / aktiviti)', ex: 'Program dimulakan dengan bacaan Yasin, diikuti tazkirah, berbuka puasa bersama, solat Maghrib berjemaah dan penyampaian duit raya' }
  ];

  function joinList(items) {
    items = items.map(clean).filter(Boolean);
    if (items.length <= 1) return items[0] || '';
    return items.slice(0, -1).join(', ') + ' dan ' + items[items.length - 1];
  }
  function headline(w) {
    if (clean(w.tajuk)) return cap(noDot(w.tajuk));
    const apa = noDot(w.apa);
    if (!apa) return `${SHORT}: Aktiviti Terkini`;
    const t = apa.split(/\s+/).slice(0, 12).join(' ');
    return cap(t) + (/permata camar/i.test(t) ? '' : ` di ${SHORT}`);
  }
  /* Baris tarikh berita (format karangan berita): NAMA TEMPAT (huruf besar), tarikh/hari – */
  const BANDAR_DL = ['Kuala Lumpur', 'Kuala Terengganu', 'Kuala Lipis', 'Kota Bharu', 'Kota Kinabalu', 'Johor Bahru', 'Alor Setar', 'Shah Alam', 'Petaling Jaya', 'Cameron Highlands', 'Indera Mahkota', 'Seri Iskandar', 'Kuantan', 'Pekan', 'Temerloh', 'Bentong', 'Raub', 'Jerantut', 'Rompin', 'Maran', 'Gambang', 'Beserah', 'Putrajaya', 'Ipoh', 'Georgetown', 'Melaka', 'Seremban', 'Kangar', 'Kuching', 'Cyberjaya', 'Bangi', 'Gombak'];
  const BLN_DL = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const HARI_DL = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];
  // "12 Dis" / "12 Dis." / "12 Dec" → "12 Disember" (nama bulan sentiasa penuh)
  const SINGKAT = { jan: 0, feb: 1, mac: 2, mar: 2, apr: 3, mei: 4, may: 4, jun: 5, jul: 6, ogo: 7, ogos: 7, aug: 7, sep: 8, sept: 8, okt: 9, oct: 9, nov: 10, dis: 11, dec: 11 };
  const bulanPenuh = (t) => String(t || '').replace(/\b(\d{1,2})(\s+)(jan|feb|mac|mar|apr|mei|may|jun|jul|ogos?|aug|sept?|okt|oct|nov|dis|dec)\b(\.)?(?=\s*(.?))/gi,
    (m0, d, sp, b, dot, nx) => d + sp + BLN_DL[SINGKAT[b.toLowerCase()]] + (dot && !/^[a-z,]$/.test(nx || '') ? '.' : ''));   // titik singkatan dibuang, titik akhir ayat dikekalkan
  function dateline(w) {
    const where = [w.dimana, w.apa, w.siapa].map(clean).join(' ');
    const town = BANDAR_DL.find(b => new RegExp('\\b' + b + '\\b', 'i').test(where)) || 'Kuantan';
    const bila = clean(w.bila);
    let when = '';
    const m = bila.match(/(\d{1,2})\s*(jan|feb|mac|apr|mei|jun|jul|ogo|sep|okt|nov|dis)[a-z]*/i);
    if (m) when = `${+m[1]} ${BLN_DL.find(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase())}`;
    else { const n = bila.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-]\d{2,4})?/); if (n && +n[2] >= 1 && +n[2] <= 12) when = `${+n[1]} ${BLN_DL[+n[2] - 1]}`; }
    if (!when) { const h = HARI_DL.find(x => new RegExp('\\b' + x + '\\b', 'i').test(bila)); if (h) when = h; }
    return town.toUpperCase() + (when ? ', ' + when : '') + ' –';
  }
  function berita(w, seed = 0) {
    w = Object.assign({}, w);
    const apa = noDot(w.apa), siapa = noDot(w.siapa), bila = noDot(w.bila), di = noDot(w.dimana), why = noDot(w.mengapa), how = noDot(w.bagaimana);
    const tempat = di ? (/^(di|ke|dalam|pada)\b/i.test(di) ? di : 'di ' + di) : '';
    const masa = bila ? (/^(pada|semalam|hari ini|baru-baru ini)\b/i.test(bila) ? bila : 'pada ' + bila) : 'baru-baru ini';
    const sp = siapa.split(/\s*;\s*/);
    const penganjur = sp[0] || ORG, tambahan = sp.slice(1).map(noDot).filter(Boolean);
    // Perenggan 1 (teras): Siapa + Apa + Bila + Di mana
    const p1 = apa
      ? pick([
          `${cap(penganjur)} telah menganjurkan ${low1(apa)} ${tempat} ${masa}.`,
          `${cap(apa)} anjuran ${penganjur} telah berlangsung ${tempat} ${masa}.`
        ], seed) + (tambahan.length ? ` Majlis tersebut ${low1(tambahan.join(', serta '))}.` : '')
      : `${cap(penganjur)} telah mengadakan satu program ${tempat} ${masa}.`;
    // Perenggan 2: Mengapa
    const p2 = why
      ? (/^(untuk|bagi|sebagai|demi)\b/i.test(why) ? `Program ini diadakan ${low1(why)}.` : /^bertujuan\b/i.test(why) ? `Program ini ${low1(why)}.` : `Program ini bertujuan ${low1(why)}.`)
      : '';
    // Perenggan 3: Bagaimana
    let p3 = '';
    if (how) p3 = /[.!?]/.test(how.slice(0, -1)) || /^(program|majlis|aktiviti|acara)\b/i.test(how) ? cap(how) + '.' : `Sepanjang program, ${low1(how)}.`;
    // Perenggan aturcara dari tentatif (jika ada)
    const ag = (w.aturcara || []).filter(x => x && x.acara);
    let p4 = '';
    if (ag.length >= 2 && !how) {
      const acts = ag.map(x => low1(noDot(x.acara)));
      p4 = `Aturcara bermula ${ag[0].masa ? 'seawal ' + ag[0].masa + ' ' : ''}dengan ${acts[0]}, diikuti ${joinList(acts.slice(1, -1)) || acts[1]}${acts.length > 2 ? ', sebelum diakhiri dengan ' + acts[acts.length - 1] : ''}.`;
    }
    const tutup = pick([
      `Program seumpama ini diharap dapat diteruskan bagi memastikan kebajikan anak-anak yatim di bawah jagaan ${ORG} sentiasa terpelihara.`,
      `${ORG} merakamkan penghargaan kepada semua pihak yang terlibat dan menyokong kelancaran program ini.`
    ], seed);
    const info = `Maklumat lanjut mengenai aktiviti dan sumbangan boleh didapati di laman web rasmi ${web()}.`;
    const tajuk = headline(w);
    const isi = [dateline(w) + ' ' + p1, p2, p3, p4, tutup, info].filter(Boolean).map(p => p.replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1')).join('\n\n');
    return { tajuk, isi, teks: `${tajuk.toUpperCase()}\n\n${isi}` };
  }

  /* ============================================================
     BACA TENTATIF → 5W1H (heuristik)
     ============================================================ */
  const BULAN = 'jan(?:uari)?|feb(?:ruari)?|mac|mar(?:ch)?|apr(?:il)?|mei|may|jun(?:e)?|jul(?:ai|y)?|ogos|aug(?:ust)?|sep(?:t(?:ember)?)?|okt(?:ober)?|oct(?:ober)?|nov(?:ember)?|dis(?:ember)?|dec(?:ember)?';
  const HARI = 'isnin|selasa|rabu|khamis|jumaat|sabtu|ahad|monday|tuesday|wednesday|thursday|friday|saturday|sunday';
  const RE_DATE = new RegExp(`((?:(?:${HARI}),?\\s*)?\\d{1,2}(?:\\s*[-–&]\\s*\\d{1,2})?\\s+(?:${BULAN})\\.?\\s+\\d{4}(?:\\s*(?:M|H))?|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|(?:${HARI}),?\\s+\\d{1,2}\\s+\\w+)`, 'i');
  const RE_TIME = /(\d{1,2}(?:[.:]\d{2})?\s*(?:pagi|petang|tengah\s*hari|malam|a\.?m\.?|p\.?m\.?)(?:\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?\s*(?:pagi|petang|tengah\s*hari|malam|a\.?m\.?|p\.?m\.?))?)/i;
  const RE_TIMEROW = /^\s*(\d{1,2}[.:]\d{2}\s*(?:pagi|petang|tengah\s*hari|malam|am|pm|a\.m\.|p\.m\.)?(?:\s*[-–]\s*\d{1,2}[.:]\d{2}\s*(?:pagi|petang|tengah\s*hari|malam|am|pm|a\.m\.|p\.m\.)?)?)\s*[:\-–|)]?\s*(.{3,})$/i;
  const after = (line, keys) => { const m = line.match(new RegExp(`^\\s*(?:${keys})\\s*[:：\\-–]\\s*(.+)$`, 'i')); return m ? clean(m[1]) : ''; };

  function parseTentatif(text) {
    const lines = String(text || '').split(/\r?\n/).map(l => l.replace(/[|•·▪►●◦*_]+/g, ' ').replace(/\s+/g, ' ').trim()).filter(l => l.length > 1);
    // gabung baris sambungan (huruf kecil di awal, bukan label / baris masa) dengan baris sebelumnya
    for (let i = lines.length - 1; i > 0; i--) {
      if (/^\p{Ll}/u.test(lines[i]) && !RE_TIMEROW.test(lines[i]) && !/[:：]/.test(lines[i].slice(0, 25)) && !RE_TIMEROW.test(lines[i - 1]) && /[:：]/.test(lines[i - 1])) {
        lines[i - 1] += ' ' + lines[i]; lines.splice(i, 1);
      }
    }
    const w = { apa: '', siapa: '', bila: '', dimana: '', mengapa: '', bagaimana: '', aturcara: [] };
    let date = '', time = '', siapa = [];
    for (const l of lines) {
      const v = (k) => after(l, k);
      if (!w.apa && v('program|nama program|majlis|acara|aktiviti|tajuk|event')) w.apa = v('program|nama program|majlis|acara|aktiviti|tajuk|event');
      if (!w.dimana && v('tempat|lokasi|venue|alamat|di')) w.dimana = v('tempat|lokasi|venue|alamat|di');
      if (!date && v('tarikh|date|hari\\s*/\\s*tarikh|hari dan tarikh')) date = v('tarikh|date|hari\\s*/\\s*tarikh|hari dan tarikh');
      if (!time && v('masa|waktu|time')) time = v('masa|waktu|time');
      if (w.apa && w.apa === w.apa.toUpperCase()) w.apa = titleCase(w.apa);
      const who = v('anjuran|penganjur|dianjurkan oleh|organi[sz]er|dengan kerjasama|kerjasama|perasmian|perasmi|dirasmikan oleh|disempurnakan oleh|tetamu kehormat|penceramah|peserta|sasaran');
      if (who) siapa.push((/^(dengan kerjasama|kerjasama)/i.test(l) ? 'dengan kerjasama ' : /^(perasmi|dirasmikan)/i.test(l) ? 'dirasmikan oleh ' : /^(penceramah)/i.test(l) ? 'bersama penceramah ' : /^(peserta|sasaran)/i.test(l) ? 'melibatkan ' : '') + who);
      if (!w.mengapa && v('objektif|tujuan|matlamat|objective')) w.mengapa = v('objektif|tujuan|matlamat|objective');
      const tr = l.match(RE_TIMEROW);
      if (tr && !/^(tarikh|masa|waktu)/i.test(l)) w.aturcara.push({ masa: clean(tr[1]), acara: clean(tr[2]).replace(/^[-–:]\s*/, '') });
    }
    const all = lines.join('\n');
    if (!date) { const m = all.match(RE_DATE); if (m) date = clean(m[1]); }
    if (!time) { const m = all.match(RE_TIME); if (m) time = clean(m[1]); }
    w.bila = [date, time && !date.includes(time) ? 'jam ' + time.replace(/^jam\s*/i, '') : ''].filter(Boolean).join(', ');
    if (!w.apa) {
      // baris tajuk: baris awal yang bukan label/masa, paling "tajuk" (huruf besar / kata kunci program)
      const cand = lines.slice(0, 8).filter(l => !/^(tentatif|aturcara|atur cara|jadual|tarikh|masa|tempat|lokasi)\b/i.test(l) && !RE_TIMEROW.test(l) && l.length >= 6 && l.length <= 120);
      const kw = cand.find(l => /(majlis|program|karnival|sambutan|kem|ceramah|bengkel|lawatan|jamuan|iftar|berbuka|gotong|kursus|seminar|hari|kenduri|tahlil|qiyam|sukan)/i.test(l));
      w.apa = kw || cand[0] || '';
      // tajuk huruf besar yang pecah 2 baris: sambung baris huruf besar seterusnya
      const ai = lines.indexOf(w.apa);
      if (w.apa && w.apa === w.apa.toUpperCase() && ai >= 0) {
        for (let j = ai + 1; j < Math.min(lines.length, ai + 3); j++) {
          const n = lines[j];
          if (n === n.toUpperCase() && /\p{L}/u.test(n) && n.length <= 60 && !/[:：]/.test(n) && !RE_TIMEROW.test(n) && !/^(tentatif|aturcara|atur cara|jadual|anjuran|tarikh|tempat|kompleks anak yatim)/i.test(n)) w.apa += ' ' + n; else break;
        }
      }
      if (w.apa === w.apa.toUpperCase()) w.apa = titleCase(w.apa);
    }
    const PRE = /^(dengan kerjasama|dirasmikan|bersama|melibatkan)/;
    const uniq = [...new Set(siapa)];
    let main = joinList(uniq.filter(x => !PRE.test(x)));
    const kerj = uniq.filter(x => /^dengan kerjasama/.test(x)), lain = uniq.filter(x => PRE.test(x) && !/^dengan kerjasama/.test(x));
    if (!main) main = ORG;
    w.siapa = [main + (kerj.length ? ' ' + kerj.join(' ') : ''), ...lain].join('; ');
    if (!uniq.length) w.siapa = '';
    if (w.aturcara.length >= 2 && !w.bagaimana) {
      const acts = w.aturcara.map(x => low1(noDot(x.acara)));
      w.bagaimana = `Program dimulakan dengan ${acts[0]}, diikuti ${joinList(acts.slice(1, -1)) || acts[1]}${acts.length > 2 ? ', sebelum diakhiri dengan ' + acts[acts.length - 1] : ''}`;
    }
    return w;
  }

  root.CamarTeks = { dateline, bulanPenuh, JENIS, FIELDS, copywriting, facebook, tiktok, whatsapp, berita, parseTentatif, web };
})(typeof window !== 'undefined' ? window : globalThis);
