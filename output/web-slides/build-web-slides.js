const fs = require('fs');
const R = __dirname + '/deckroot/project/';
const A = { ink:'cd1ba72ce9be84d7721ffd949dbd30dc', chalk:'7f19d18ecc055317dac08a3ecc7e6f6b', resDark:'b980d2c88ad9842ce49344ad7223c908', res:'f126295fa5e6ef3bdecfb3ab4cefd705', cover:'853137bc16576d2add6f1d56bc3944bf', closing:'1b11c68c2eeb2138a9a4825b48cc59cc', panel:'604722f675bf60a5e38546d56c0a3e5f', pixA:'bba665a93d1960c2b27b7c495e966c80', pixB:'b49439d8e5386a58fd90cce8e8a6998d', blobs:'0279b097ab6b1980a629b237b095cfd4', chalkmap:'654e10dcd8db4aabe56fafc38711b3ae', paper:'d9fbe12fffe6a5c94bada0d51b4348e4',
  qr:['f27e3e4b964d87b925a3e89014ee5fae','21a31e53e81fdd04b2402425e40cf4a0','65c765c112ad31ccb6a0a65cfa7ecb0e','f6e9c8b469a2573524f6101e68dd2a4a','c8fce91c22acd1f321631107e229d875','2730e48079e2bfc8aac3415d2b93eaa7','0fa7bed8e796e92fc0189463d462d501','a76b912c7c9ef0b74aa91a4852f74b57','69b19f74aa4712e0900230c8f332e293'],
  poster:['de536cd9446750af52b4178edeb896a4','edf368bbdcaed952632dad4c389592ba','7f1492b7cfbdb6cedab385a6289d84e0','48cd96b6f076bde176e8107f0c02340c','7209f74f8be2e4e908799f64f535cc4b'] };
const b = id => '/_blob/' + id;
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// per-letter title: lines = [[ [word, cls], ... ], ...]
function letters(lines, cls, start = 150, step = 45) {
  let d = start, out = '';
  for (const line of lines) {
    out += `<div class="lt">`;
    for (const [word, wc] of line) {
      out += `<div class="word">`;
      for (const ch of [...word]) { out += `<p class="ch ${cls} ${wc || ''}" style="--d:${d}">${esc(ch)}</p>`; d += step; }
      out += `</div>`;
    }
    out += `</div>`;
  }
  return out;
}
// per-word title
function words(text, cls, start = 150, step = 70, hl = {}) {
  let d = start;
  return `<div class="tt">` + text.split(' ').map((w, i) => { const s = `<p class="w ${cls} ${hl[i] || ''}" style="--d:${d}">${esc(w)}</p>`; d += step; return s; }).join('') + `</div>`;
}
const kick = (t, color, d = 0) => `<p class="kick af" style="--d:${d};color:${color}">${esc(t)}</p>`;
const pg = (cls = '') => `<p class="pg ${cls}"></p>`;
const notes = t => `<aside>${esc(t)}</aside>`;
const S = {};
const order = [];
function slide(id, cls, body, note = '') { order.push(id); S[id] = `<section id="${id}" class="${cls}" data-transition="fade">\n${body}\n${note ? notes(note) : ''}\n</section>\n`; }

// 1 Cover
slide('cover', 'dark hero', `
<img class="bg" src="${b(A.ink)}" alt="">
<img class="art af" style="--d:0" src="${b(A.cover)}" alt="Seni piksel yang bertukar menjadi bulatan organik: AI kepada manusia">
<div class="herobox">
${kick('LITERASI AI  ·  UNTUK PELAJAR & GURU', '#C4B5FD', 0)}
${letters([[['AI','ai'],['Bijak','ai']],[['ke','hu'],['Kita','hu kita'],['Bijak?','hu']]], 'huge', 200, 55)}
<p class="lead a" style="--d:1500">Memahami kuasa sebenar Kecerdasan Buatan — dan kenapa kecerdasannya bermula daripada kita.</p>
</div>
${pg('pl')}`, 'Soalan pembuka: bila AI beri jawapan yang hebat, siapa sebenarnya yang bijak — AI atau orang yang menggunakannya?');

// 2 Agenda
const toc = [['01','Apa itu AI?','Definisi dan peranannya dalam kerja harian','t-ai','#6C3BFF'],['02','AI vs otak manusia','Kenapa kecerdasan AI bermula daripada pengguna','t-hu','#D97706'],['03','AI dalam pendidikan','Cara AI membantu pelajar dan guru','t-edu','#059669'],['04','Apa kata kajian?','Bukti sahih daripada Harvard, Wharton, MIT & Microsoft','t-hu','#0E7490']];
slide('agenda', 'light', `
${kick('KANDUNGAN', '#D97706')}
${words('Apa yang kita bincangkan hari ini', 'w-hu')}
<div class="toc">
${toc.map(([n,t,d,f,c],i)=>`<div class="row ar${i?' rule':''}" style="--d:${600+i*180}"><p class="tocn" style="color:${c}">${n}</p><p class="toct ${f}">${esc(t)}</p><p class="tocd">${esc(d)}</p></div>`).join('\n')}
</div>
${pg()}`);

// 3 Apa itu AI
const work = [['01','Automasi tugas rutin','Kerja berulang seperti menyusun data, menaip draf dan menjawab soalan lazim.'],['02','Analisis data pantas','Mencari corak dan ringkasan daripada data besar dalam beberapa saat.'],['03','Tingkatkan produktiviti','Masa dijimatkan untuk kerja yang perlukan pemikiran dan sentuhan manusia.']];
slide('apa-itu-ai', 'light split', `
<div class="vbg"></div>
<img class="pixa" src="${b(A.pixA)}" alt="">
<div class="vpanel">
${kick('01  ·  APA ITU AI', '#E9E3FF')}
${words('Apa itu AI (Kecerdasan Buatan)?', 'w-ai white', 150, 90)}
<p class="def a" style="--d:800">Teknologi komputer yang <span class="gold"><b>meniru keupayaan manusia</b></span> untuk berfikir, belajar dan menyelesaikan masalah — dengan mempelajari corak daripada data yang sangat banyak.</p>
</div>
<div class="rcol">
${kick('DALAM PEKERJAAN, AI BERFUNGSI UNTUK', '#6C3BFF', 300)}
${work.map(([n,t,d],i)=>`<div class="wrow aL${i?' rule':''}" style="--d:${900+i*200}"><p class="wnum">${n}</p><div class="wtx"><p class="wt">${esc(t)}</p><p class="wd">${esc(d)}</p></div></div>`).join('\n')}
</div>
${pg()}`);

// 4 AI vs Manusia
const aiL = ['Meramal jawapan daripada corak data — bukan benar-benar faham','Tiada pengalaman hidup, nilai atau niat sendiri','Boleh “berhalusinasi”: fakta salah disampaikan dengan yakin','Hasil bergantung sepenuhnya pada arahan yang diberi'];
const huL = ['Faham konteks, emosi dan budaya','Menilai betul atau salah, wajar atau tidak','Mencipta idea baharu daripada pengalaman sebenar','Bertanggungjawab atas keputusan yang dibuat'];
slide('ai-vs-manusia', 'light', `
<div class="hbg hbl"></div>
<img class="himg hil" src="${b(A.pixB)}" alt="">
<div class="hbg hbr"></div>
<img class="himg hir" src="${b(A.blobs)}" alt="">
${kick('02  ·  AI VS OTAK MANUSIA', '#D97706')}
${words('AI belum mampu menandingi otak manusia', 'w-hu')}
<div class="half hl">
${letters([[['AI','ai white']]], 'giant', 500, 120)}
${aiL.map((t,i)=>`<p class="li white a" style="--d:${900+i*160}">—  ${esc(t)}</p>`).join('\n')}
</div>
<div class="half hr2">
${letters([[['Manusia','hu inkc']]], 'giant2', 600, 70)}
${huL.map((t,i)=>`<p class="li a" style="--d:${1000+i*160}">—  ${esc(t)}</p>`).join('\n')}
</div>
<div class="vs ap" style="--d:400"><p class="vst">vs</p></div>
${pg()}`);

// 5 Quote
slide('siapa-bijak', 'light', `
${kick('02  ·  SIAPA YANG BIJAK?', '#D97706')}
${words('Siapa sebenarnya yang menjadikan AI bijak?', 'w-hu')}
<div class="quote">
<p class="qm ap" style="--d:500">“</p>
${words('Kecerdasan AI bermula daripada kecerdasan pengguna itu sendiri — bukan secara tiba-tiba.', 'qw', 700, 90, {4:'violet it',5:'violet it'})}
</div>
<p class="sub a" style="--d:1900">AI menghasilkan kualiti mengikut arahan dan maklumat yang manusia beri.</p>
<div class="flow rule">
${[['Arahan','APA YANG KITA MINTA'],['Konteks','MAKLUMAT & CONTOH'],['Semakan','KITA NILAI & BETULKAN'],['Hasil berkualiti','OUTPUT DIPERCAYAI']].map(([t,c],i)=>`<div class="fstep a" style="--d:${2100+i*200}"><p class="fst${i==3?' violet':''}">${t}</p><p class="fsc">${c}</p></div>${i<3?`<div class="chev af" style="--d:${2200+i*200}"><x-shape kind="arrow-right" class="arw"></x-shape></div>`:''}`).join('\n')}
</div>
${pg()}`, 'Konsep “garbage in, garbage out”: arahan kabur menghasilkan jawapan kabur.');

// 6 Stairs
const steps = [['01','Ajar','Beri latar belakang, contoh hasil yang dikehendaki dan format jawapan.','#EDE9FE','#140C2E',200],['02','Minta analisis','Suruh AI pecahkan tugasan, terangkan langkah dan kenal pasti jurang.','#C4B5FD','#140C2E',300],['03','Ulang kaji & semak','Minta AI semak semula; kita sahkan fakta dan betulkan kesilapan.','#8B5CF6','#FBFAFF',400],['04','AI membantu kita','Barulah AI jadi pembantu yang tepat. Kita pemandu, AI pembantu.','#6C3BFF','#FBFAFF',500]];
slide('ajar-ai', 'light', `
${kick('01  ·  CARA GUNA AI', '#6C3BFF')}
${words('AI boleh buat kerja kita — tapi perlu diajar dahulu', 'w-ai')}
<div class="stairs">
${steps.map(([n,t,d,bg,fc,h],i)=>`<div class="scol"><p class="sd af" style="--d:${900+i*300}">${esc(d)}</p><div class="sblk rise2" style="--d:${700+i*300};background:${bg};height:${h}px"><p class="sn" style="color:${fc}">${n}</p><p class="stl" style="color:${fc}">${esc(t)}</p></div></div>`).join('\n')}
</div>
${pg()}`);

// 7 Chalk mind map
const pel = [['Penerangan mudah faham','Memecahkan topik rumit atau soalan latihan kepada langkah kecil yang lebih jelas.','#FDE68A',128,250],['Latihan ikut tahap','Menyesuaikan soalan dan tahap kesukaran berdasarkan kekuatan serta kelemahan pelajar.','#F9A8D4',1212,250],['Ringkasan & nota','Meringkaskan artikel panjang, membina rangka esei dan menyediakan kuiz ulang kaji.','#67E8F9',128,680],['Bantuan luar waktu kelas','Sokongan belajar bila-bila masa — contohnya guna ChatGPT untuk menguji kefahaman.','#86EFAC',1212,680]];
slide('pelajar', 'chalk', `
<img class="bg" src="${b(A.chalk)}" alt="">
<img class="bg af" style="--d:700" src="${b(A.chalkmap)}" alt="Peta minda lukisan kapur yang menghubungkan pelajar kepada empat cara AI membantu">
${kick('03  ·  AI DALAM PENDIDIKAN', '#86EFAC')}
${words('Cara AI membantu pelajar', 'w-edu', 150, 90)}
<p class="ctr ap" style="--d:600">Pelajar</p>
<p class="ctr2 ap" style="--d:800">+ AI</p>
${pel.map(([t,d,c,x,y],i)=>`<div class="mm ap" style="--d:${1100+i*250};left:${x}px;top:${y}px"><p class="mmt" style="color:${c}">${esc(t)}</p><p class="mmd">${esc(d)}</p></div>`).join('\n')}
${pg('pl')}`, 'Tip: minta AI menerangkan langkah dan menguji anda, bukan sekadar memberi jawapan akhir.');

// 8 Guru paper
const guru = [['Penyediaan bahan','Merangka rancangan mengajar, lembaran kerja, soalan latihan dan slaid dengan lebih pantas.'],['Pemantauan & maklum balas','Mengenal pasti jurang pembelajaran dan menyusun strategi sesuai untuk setiap murid.'],['Kebolehcapaian','Menyokong terjemahan bahasa dan alat pembelajaran interaktif untuk semua murid.']];
slide('guru', 'chalk', `
<img class="bg" src="${b(A.chalk)}" alt="">
<img class="paperimg ap" style="--d:500" src="${b(A.paper)}" alt="">
${kick('03  ·  AI DALAM PENDIDIKAN', '#86EFAC')}
${words('Cara AI membantu guru & pembelajaran', 'w-edu', 150, 90)}
<p class="gl a" style="--d:700">Guru tetap pakar di dalam kelas —</p>
<p class="gl gold a" style="--d:950">AI pembantu di sebelah.</p>
<p class="gsrc af" style="--d:1200">Rujukan: ClassPoint Blog; Komuniti Malaysia Mendidik</p>
<div class="paper ap" style="--d:500">
<p class="ph af" style="--d:800">Senarai semak guru</p>
${guru.map(([t,d],i)=>`<div class="gi aL" style="--d:${1100+i*250}"><x-icon name="CheckCircle" class="gck"></x-icon><div class="gtx"><p class="gt">${esc(t)}</p><p class="gd">${esc(d)}</p></div></div>`).join('\n')}
</div>
${pg('pl')}`);

// 9 Research section
slide('kajian', 'resdark', `
<img class="bg" src="${b(A.resDark)}" alt="">
<p class="qbig ap" style="--d:200">?</p>
<div class="secbox">
${kick('04  ·  BUKTI SAINTIFIK', '#67E8F9', 100)}
${letters([[['Apa','hu white'],['kata','hu white'],['kajian?','hu white']]], 'sect', 300, 50)}
<p class="lead2 a" style="--d:1200">AI boleh menjadikan kita lebih bijak — atau lebih malas berfikir. Ini buktinya.</p>
<div class="studies">${['Harvard','Wharton','MIT','Microsoft'].map((s,i)=>`<p class="study ap" style="--d:${1500+i*150}">${s}</p>`).join('')}</div>
</div>
${pg('pl')}`);

// 10 Harvard
slide('harvard', 'res', `
<img class="bg" src="${b(A.res)}" alt="">
${kick('KAJIAN 1  ·  HARVARD UNIVERSITY', '#0E7490')}
${words('Bila direka dengan betul, AI meningkatkan pembelajaran', 'w-hu')}
<div class="hgrid">
<div class="hl2"><p class="two ap" style="--d:700">2×</p><p class="hdesc a" style="--d:1100">peningkatan pembelajaran (median) berbanding kelas pembelajaran aktif biasa</p><p class="hsm a" style="--d:1300">Ujian terkawal rawak · 194 pelajar fizik</p></div>
<div class="hr3">
<div class="hrow aL" style="--d:1000"><p class="hbig">49 min</p><p class="hs">berbanding 60 min — belajar lebih banyak dalam masa lebih singkat</p></div>
<div class="hrow aL rule" style="--d:1250"><p class="hbig2">Lebih terlibat</p><p class="hs">pelajar melaporkan rasa lebih bermotivasi</p></div>
<div class="hkey a rule" style="--d:1500"><p class="kick2">KUNCINYA</p><p class="hk">Tutor AI direka oleh guru untuk membimbing langkah demi langkah — bukan memberi jawapan terus.</p></div>
</div>
</div>
<p class="src af" style="--d:1700">Kestin et al., Scientific Reports (2025)</p>
${pg()}`);

// 11 Wharton
const bar = (v, c, d, lab) => `<div class="bcol"><p class="bval">${lab}</p><div class="bar grow" style="--d:${d};height:${Math.abs(v)*3}px;background:${c}"></div></div>`;
slide('wharton', 'res', `
<img class="bg" src="${b(A.res)}" alt="">
${kick('KAJIAN 2  ·  WHARTON / PNAS', '#0E7490')}
${words('Tanpa panduan, AI jadi “tongkat” — markah jatuh', 'w-hu')}
<div class="wgrid">
<div class="chart">
<div class="legend af" style="--d:500"><div class="lg" style="background:#EF4444"></div><p class="lgt">ChatGPT biasa</p><div class="lg" style="background:#6C3BFF"></div><p class="lgt">Tutor AI berpanduan</p></div>
<div class="plot">
<div class="grp">${bar(48,'#EF4444',700,'+48%')}${bar(127,'#6C3BFF',900,'+127%')}</div>
<div class="grp">${bar(0,'#EF4444',1100,'')}${bar(0,'#6C3BFF',1300,'0%')}</div>
</div>
<div class="base"></div>
<div class="neg"><div class="ngrp"><p class="cat cat1">Sesi latihan (dengan AI)</p></div><div class="ngrp"><div class="nbar af" style="--d:1100"><div class="bar" style="height:51px;background:#EF4444"></div><p class="bval">−17%</p></div><p class="cat">Peperiksaan (tanpa AI)</p></div></div>
</div>
<div class="wside">
<p class="m17 ap" style="--d:1500">−17%</p>
<p class="ws a" style="--d:1700">markah peperiksaan kumpulan ChatGPT biasa apabila AI ditarik balik</p>
${['~1,000 pelajar sekolah menengah di Turki','Ketika latihan, markah naik kerana AI yang buat kerja','Tutor yang beri petunjuk (bukan jawapan) tidak merosakkan pembelajaran'].map((t,i)=>`<p class="wl rule aL" style="--d:${1900+i*200}">${esc(t)}</p>`).join('')}
</div>
</div>
<p class="src af" style="--d:2400">Bastani et al., PNAS (2025) — Generative AI Without Guardrails Can Harm Learning</p>
${pg()}`);

// 12 MIT
const grp = [['Otak sahaja',100,'#10B981','paling kuat & meluas'],['Enjin carian',60,'#F59E0B','sederhana'],['ChatGPT',26,'#EF4444','paling lemah']];
slide('mit', 'res', `
<img class="bg" src="${b(A.res)}" alt="">
${kick('KAJIAN 3  ·  MIT MEDIA LAB', '#0E7490')}
${words('Bila AI berfikir untuk kita, otak jadi “senyap”', 'w-hu')}
<p class="msub a" style="--d:600">Kajian EEG  ·  54 peserta  ·  menulis esei dalam 3 kumpulan</p>
<div class="bars">
${grp.map(([l,v,c,t],i)=>`<div class="brow"><p class="bl a" style="--d:${800+i*200}">${l}</p><div class="hbar growX" style="--d:${900+i*250};width:${v*9.4}px;background:${c}"></div><p class="bt af" style="--d:${1300+i*250}">${t}</p></div>`).join('\n')}
<p class="cap af" style="--d:1800">Kekuatan sambungan otak — ilustrasi kedudukan relatif, bukan nilai sebenar</p>
</div>
<div class="finds rule">
${['Rasa “milik” terhadap esei paling rendah dalam kumpulan ChatGPT','Ramai sukar memetik semula ayat daripada esei sendiri','Fikir dahulu, baru guna AI — otak kekal lebih aktif'].map((t,i)=>`<div class="fd a" style="--d:${2000+i*200}"><p class="fdn">0${i+1}</p><p class="fdt">${esc(t)}</p></div>`).join('')}
</div>
<p class="src af" style="--d:2600">Kosmyna et al., MIT Media Lab (2025), arXiv:2506.08872 — pra-cetak, sampel kecil</p>
${pg()}`);

// 13 Microsoft
slide('microsoft', 'res', `
<img class="bg" src="${b(A.res)}" alt="">
${kick('KAJIAN 4  ·  MICROSOFT RESEARCH & CARNEGIE MELLON', '#0E7490')}
${words('Terlalu yakin pada AI, kurang berfikir kritis', 'w-hu')}
<div class="cmp">
${[['arrow-down','#DC2626','Yakin pada AI','MENURUN'],['arrow-up','#059669','Yakin pada diri sendiri','MENINGKAT']].map(([k,c,t,v],i)=>`<div class="cside"><div class="arrbox ap" style="--d:${600+i*500}"><x-shape kind="${k}" class="bigarr" style="background:${c}"></x-shape></div><div class="ctx"><p class="ct a" style="--d:${800+i*500}">${t}</p><p class="cs a" style="--d:${900+i*500}">usaha berfikir kritis</p><p class="cv ap" style="--d:${1050+i*500};color:${c}">${v}</p></div></div>`).join('\n')}
</div>
<div class="stats rule">
<p class="sn2 ap" style="--d:1800">319</p><p class="sl a" style="--d:1900">pekerja berpengetahuan dikaji</p>
<p class="sn2 ap" style="--d:2000">936</p><p class="sl a" style="--d:2100">contoh tugasan sebenar dengan AI</p>
<p class="sr a" style="--d:2300"><b>Saranan:</b> kekalkan kemahiran asas mencari maklumat dan menyelesaikan masalah supaya tidak terlalu bergantung pada AI.</p>
</div>
<p class="src af" style="--d:2500">Lee et al., Microsoft Research & Carnegie Mellon, CHI 2025 (kajian korelasi)</p>
${pg()}`);

// 14 Tips
const tips = [['Fikir dahulu','Cuba jawab sendiri sebelum bertanya AI'],['Beri konteks jelas','Arahan, contoh dan format yang tepat'],['Semak & sahkan','Fakta AI mesti disemak dengan sumber sahih'],['Minta penerangan','Suruh AI bimbing, bukan beri jawapan terus'],['Guna secara beretika','Jujur, jaga privasi dan akui bantuan AI']];
slide('lima-cara', 'light', `
<div class="mbg ar2" style="--d:500"></div>
<img class="mart ar2" style="--d:500" src="${b(A.panel)}" alt="Seni piksel-organik">
${kick('PENUTUP  ·  APA KITA PERLU BUAT?', '#D97706')}
${words('5 cara untuk kekal lebih bijak daripada AI', 'w-hu')}
<div class="tips">
${tips.map(([t,d],i)=>`<div class="tip ar${i?' rule':''}" style="--d:${700+i*200}"><p class="tn">${i+1}</p><p class="tt2">${t}</p><p class="td">${d}</p></div>`).join('\n')}
</div>
<div class="mpanel ar2" style="--d:500">
<p class="mk">KONTEKS MALAYSIA</p>
<p class="mt">Kurikulum Persekolahan 2027 memperkenalkan asas AI, dengan penekanan literasi digital serta penggunaan AI yang selamat & beretika.</p>
<p class="ms">UNESCO turut menyarankan pendekatan AI yang berpusatkan manusia.</p>
</div>
<p class="src af" style="--d:1900">KPM / Berita RTM (2026); UNESCO (2023)</p>
${pg()}`);

// 15 Closing
slide('kesimpulan', 'dark hero', `
<img class="bg" src="${b(A.ink)}" alt="">
<img class="art af" style="--d:0" src="${b(A.closing)}" alt="Seni bulatan organik bertukar menjadi piksel">
<div class="herobox">
${kick('KESIMPULAN', '#C4B5FD', 0)}
${letters([[['AI','ai'],['hanya','hu'],['bijak','hu']],[['bila','hu'],['kita','hu kita'],['bijak.','hu']]], 'huge2', 200, 50)}
<p class="lead a" style="--d:1600">AI ialah cermin kepada kecerdasan penggunanya — jadikan ia pembantu, bukan pengganti otak kita.</p>
<p class="srcs af" style="--d:2000">Sumber: Kestin et al. (Scientific Reports, 2025) · Bastani et al. (PNAS, 2025) · Kosmyna et al. (MIT Media Lab, 2025) · Lee et al. (Microsoft & CMU, CHI 2025) · UNESCO (2023) · KPM Kurikulum 2027</p>
</div>
${pg('pl')}`);

// 16-18 QR
const groups = [['hasil-website','HASIL KERJA  ·  01  ·  LAMAN WEB','Hasil website',[['Genius Digital','https://geniusdigital.space'],['Nadwah Pahang','https://nadwahpahang.org'],['Temu Homestay','https://temuhomestay.com']]],
 ['hasil-aplikasi','HASIL KERJA  ·  02  ·  APLIKASI AWAM','Hasil aplikasi awam',[['Genius Digital FlashLink','https://genius-digital-flashlink-40bc9-5effc.web.app'],['Solat Digital MY','https://solat-digital-my.web.app'],['Lunara Music','https://lunara-music.web.app']]],
 ['hasil-video','HASIL KERJA  ·  03  ·  VIDEO','Hasil video',[['Video 1 · @1bnuyazid_','https://www.tiktok.com/@1bnuyazid_/video/7681382607694859527'],['Video 2 · @1bnuyazid_','https://www.tiktok.com/@1bnuyazid_/video/7675413497844370705'],['Video 3 · @permatacamarofficial','https://www.tiktok.com/@permatacamarofficial/video/7710810358427946258']]]];
groups.forEach(([id,k,t,items],g)=>slide(id, 'dark', `
<img class="bg" src="${b(A.ink)}" alt="">
<div class="qhead"><div class="qh1">${kick(k, '#C4B5FD')}${words(t, 'w-ai white')}</div><p class="qnote af" style="--d:600">Imbas kod QR atau klik pautan</p></div>
<div class="qgrid">
${items.map(([n,u],i)=>`<div class="qcol"><div class="plate ap" style="--d:${700+i*250}"><img class="qimg" src="${b(A.qr[g*3+i])}" alt="Kod QR untuk ${u}"></div><p class="qn a" style="--d:${950+i*250}"><span class="gold">0${i+1}</span>  ${esc(n)}</p><p class="ql af" style="--d:${1150+i*250}"><a href="${u}">${u}</a></p></div>`).join('\n')}
</div>
${pg('pl')}`));

// 19 Gallery
const P = A.poster;
slide('hasil-poster', 'dark', `
<img class="bg" src="${b(A.ink)}" alt="">
${kick('HASIL KERJA  ·  04  ·  GAMBAR & POSTER', '#C4B5FD')}
${words('Hasil gambar & poster', 'w-ai white')}
<div class="gal">
<img class="g1 ap" style="--d:600" src="${b(P[2])}" alt="Poster Dewan Permata Camar — pakej perkahwinan">
<div class="gc2"><img class="g2 ap" style="--d:850" src="${b(P[4])}" alt="Poster 1 Rabi'ul Awwal 1448H"><img class="g3 ap" style="--d:1100" src="${b(P[1])}" alt="Banner hadis anak yatim — Permata Camar"></div>
<div class="gc3"><img class="g4 ap" style="--d:1350" src="${b(P[0])}" alt="Banner hadis anak yatim — PEKAYA Pahang"><img class="g4 ap" style="--d:1600" src="${b(P[3])}" alt="Banner SPM 2026 — PEKAYA Pahang">
<p class="gcap a" style="--d:1900">Poster & banner untuk <span class="gold">PEKAYA Pahang</span> dan <span class="gold">Permata Camar</span> — promosi, hadis, ucapan peperiksaan dan sambutan Islam.</p></div>
</div>
${pg('pl')}`);

// write
for (const id of order) fs.writeFileSync(R + 'slides/' + id + '.html', S[id]);
const deck = { v:5, createdOnFiles:{ v:1, at:new Date().toISOString().replace(/\.\d+Z$/,'Z') }, lists:'css', format:{ v:1, shared:['project/deck.css'] },
  title:'AI Bijak ke Kita Bijak?', cover:'cover', order,
  sections:{ s1:{description:'Pembukaan dan kandungan', start:'cover'}, s2:{description:'Apa itu AI dan siapa yang menjadikannya bijak', start:'apa-itu-ai'}, s3:{description:'Cara AI membantu pelajar dan guru', start:'pelajar'}, s4:{description:'Bukti kajian tentang AI dan pemikiran', start:'kajian'}, s5:{description:'Cara kekal bijak dan kesimpulan', start:'lima-cara'}, s6:{description:'Hasil kerja: website, aplikasi, video dan poster', start:'hasil-website'} },
  faces:{ 'chakra-petch':{family:'Chakra Petch', href:'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&display=swap'},
    'dm-serif-display':{family:'DM Serif Display', href:'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&display=swap'},
    'patrick-hand':{family:'Patrick Hand', href:'https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap'},
    'poppins':{family:'Poppins', href:'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,600;0,700;1,400&display=swap'} },
  designSystems:[] };
fs.writeFileSync(R + 'deck.json', JSON.stringify(deck, null, 1));
console.log(order.length, order.join(' '));
