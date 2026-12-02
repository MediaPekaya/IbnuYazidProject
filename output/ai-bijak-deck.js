const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require("/home/user/IbnuYazidProject/.claude/skills/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || "AI-Bijak-ke-Kita-Bijak.pptx";

const THEME = {
  name: "AI Bijak Kita Bijak",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1A1033", lt1: "FFFFFF", dk2: "4B3F72", lt2: "F2EEFF",
    accent1: "6C3BFF", accent2: "F59E0B", accent3: "10B981",
    accent4: "EF4444", accent5: "A78BFA", accent6: "FDE68A",
    hlink: "6C3BFF", folHlink: "4B3F72",
  },
};
const H = THEME.colors;

const pres = new pptxgen();
pres.defineLayout({ name: "FHD", width: 20, height: 11.25 }); // 1920 x 1080 px @96dpi
pres.layout = "FHD";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "AI Bijak ke Kita Bijak?";
const C = pres.SchemeColor;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "DARK_TITLE",
  background: { color: H.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 1.2, y: 3.3, w: 12.5, h: 3.0, fontFace: THEME.headFontFace, fontSize: 80, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 1.2, y: 6.6, w: 12, h: 1.6, fontSize: 30, color: C.accent5, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: H.lt1 },
  margin: [0.8, 1, 0.9, 1],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 1, y: 0.6, w: 18, h: 1.3, fontFace: THEME.headFontFace, fontSize: 50, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "AI Bijak ke Kita Bijak?", options: { x: 1, y: 10.45, w: 8, h: 0.4, fontSize: 14, color: C.text2, margin: 0 } } },
  ],
  slideNumber: { x: 18.4, y: 10.45, w: 0.6, h: 0.4, fontSize: 14, color: "4B3F72", align: "right" },
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: H.accent1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 1.2, y: 4.0, w: 17, h: 2.0, fontFace: THEME.headFontFace, fontSize: 66, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 1.2, y: 6.2, w: 15, h: 1.2, fontSize: 28, color: C.background2, valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 18.4, y: 10.45, w: 0.6, h: 0.4, fontSize: 14, color: "FFFFFF", align: "right" },
});

// ---------- helpers ----------
async function icon(Comp, hex, size = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}
async function iconCircle(slide, Comp, x, y, d, fill, iconHex, name) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
  const pad = d * 0.25;
  slide.addImage({ data: await icon(Comp, iconHex), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, altText: name, objectName: name + " icon" });
}
function card(slide, x, y, w, h, fill, name) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.25, fill: { color: fill }, line: { type: "none" },
    shadow: { type: "outer", color: "1A1033", opacity: 0.12, blur: 12, offset: 3, angle: 90 }, objectName: name,
  });
}
function source(slide, txt) {
  slide.addText(txt, { x: 9.5, y: 10.45, w: 8.6, h: 0.4, fontSize: 12, italic: true, color: C.text2, align: "right", margin: 0, isTextBox: true, objectName: "Sumber" });
}
function txt(slide, text, o) { slide.addText(text, Object.assign({ isTextBox: true, margin: 0, color: C.text1, fontSize: 24, valign: "top" }, o)); }

(async () => {
  // 1 ---------- Title
  pres.addSection({ title: "Pembukaan" });
  let s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Pembukaan" });
  s.addText("AI Bijak ke Kita Bijak?", { placeholder: "title" });
  s.addText("Memahami kuasa sebenar Kecerdasan Buatan dalam pembelajaran, pengajaran dan pekerjaan", { placeholder: "body" });
  s.addShape(pres.shapes.OVAL, { x: 13.6, y: 1.6, w: 5.6, h: 5.6, fill: { color: H.accent1 }, line: { type: "none" }, objectName: "Bulatan AI" });
  s.addShape(pres.shapes.OVAL, { x: 15.9, y: 5.0, w: 3.6, h: 3.6, fill: { color: H.accent2 }, line: { type: "none" }, objectName: "Bulatan Manusia" });
  s.addImage({ data: await icon(fa.FaRobot, "FFFFFF"), x: 15.1, y: 3.0, w: 2.4, h: 2.4, altText: "Robot AI", objectName: "Ikon AI" });
  s.addImage({ data: await icon(fa.FaBrain, H.dk1), x: 16.95, y: 6.05, w: 1.5, h: 1.5, altText: "Otak manusia", objectName: "Ikon Otak" });
  s.addNotes("Soalan pembuka: bila AI beri jawapan yang hebat, siapa sebenarnya yang bijak — AI atau orang yang menggunakannya?");

  // 2 ---------- Agenda
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Pembukaan" });
  s.addText("Apa yang kita bincangkan hari ini", { placeholder: "title" });
  const agenda = [
    ["01", "Apa itu AI?", "Definisi & peranannya dalam kerja harian", fa.FaMicrochip],
    ["02", "AI vs otak manusia", "Kenapa kecerdasan AI bermula dari pengguna", fa.FaBalanceScale],
    ["03", "AI dalam pendidikan", "Cara AI bantu pelajar dan guru", fa.FaGraduationCap],
    ["04", "Apa kata kajian?", "Bukti sahih: manfaat dan risiko", fa.FaFlask],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 1 + i * 4.6, y = 2.8, w = 4.1, h = 5.6;
    card(s, x, y, w, h, H.lt2, "Kad agenda " + (i + 1));
    txt(s, agenda[i][0], { x: x + 0.5, y: y + 0.5, w: 2, h: 1.0, fontSize: 54, bold: true, color: C.accent1, fontFace: THEME.headFontFace });
    await iconCircle(s, agenda[i][3], x + w - 1.7, y + 0.5, 1.2, H.accent1, "FFFFFF", "Agenda " + (i + 1));
    txt(s, agenda[i][1], { x: x + 0.5, y: y + 2.4, w: w - 1, h: 1.3, fontSize: 30, bold: true });
    txt(s, agenda[i][2], { x: x + 0.5, y: y + 3.8, w: w - 1, h: 2.0, fontSize: 22, color: C.text2 });
  }

  // 3 ---------- Apa itu AI
  pres.addSection({ title: "Apa itu AI" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa itu AI" });
  s.addText("Apa itu AI (Kecerdasan Buatan)?", { placeholder: "title" });
  card(s, 1, 2.4, 18, 2.4, H.dk1, "Kotak definisi");
  txt(s, [
    { text: "Teknologi komputer yang ", options: {} },
    { text: "meniru keupayaan manusia", options: { bold: true, color: H.accent6 } },
    { text: " untuk berfikir, belajar dan menyelesaikan masalah — dengan mempelajari corak daripada data yang sangat banyak.", options: {} },
  ], { x: 1.7, y: 2.4, w: 16.6, h: 2.4, fontSize: 32, color: C.background1, valign: "middle", fontFace: THEME.headFontFace });
  txt(s, "Dalam pekerjaan, AI berfungsi untuk:", { x: 1, y: 5.3, w: 12, h: 0.7, fontSize: 28, bold: true });
  const work = [
    [fa.FaCogs, "Automasi tugas rutin", "Kerja berulang seperti menyusun data, menaip draf dan menjawab soalan lazim"],
    [fa.FaChartLine, "Analisis data pantas", "Mencari corak dan ringkasan daripada data besar dalam beberapa saat"],
    [fa.FaRocket, "Tingkatkan produktiviti", "Masa dijimatkan untuk kerja yang perlukan pemikiran dan sentuhan manusia"],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 6.1;
    await iconCircle(s, work[i][0], x, 6.4, 1.4, H.accent1, "FFFFFF", work[i][1]);
    txt(s, work[i][1], { x: x + 1.7, y: 6.4, w: 3.9, h: 0.8, fontSize: 26, bold: true, valign: "middle" });
    txt(s, work[i][2], { x: x + 1.7, y: 7.3, w: 3.9, h: 2.4, fontSize: 20, color: C.text2 });
  }

  // 4 ---------- AI vs Otak manusia
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa itu AI" });
  s.addText("AI belum mampu menandingi otak manusia", { placeholder: "title" });
  const cols = [
    { t: "AI", ic: fa.FaRobot, fill: H.lt2, head: H.accent1, items: [
      "Meramal jawapan berdasarkan corak data, bukan benar-benar faham",
      "Tiada pengalaman hidup, nilai atau niat sendiri",
      "Boleh “berhalusinasi” — memberi fakta salah dengan yakin",
      "Hasil bergantung sepenuhnya pada arahan yang diberi",
    ] },
    { t: "Otak Manusia", ic: fa.FaBrain, fill: "FFF7E6", head: H.accent2, items: [
      "Faham konteks, emosi dan budaya",
      "Menilai betul atau salah, wajar atau tidak",
      "Mencipta idea baharu daripada pengalaman sebenar",
      "Bertanggungjawab atas keputusan yang dibuat",
    ] },
  ];
  for (let i = 0; i < 2; i++) {
    const x = 1 + i * 9.2, c = cols[i];
    card(s, x, 2.4, 8.8, 7.6, c.fill, "Kolum " + c.t);
    await iconCircle(s, c.ic, x + 0.6, 2.9, 1.3, c.head, "FFFFFF", c.t);
    txt(s, c.t, { x: x + 2.2, y: 2.9, w: 6, h: 1.3, fontSize: 38, bold: true, valign: "middle", fontFace: THEME.headFontFace });
    txt(s, c.items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < c.items.length - 1, paraSpaceAfter: 18 } })),
      { x: x + 0.6, y: 4.6, w: 7.6, h: 5.0, fontSize: 24 });
  }

  // 5 ---------- Kecerdasan AI bermula dari pengguna
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa itu AI" });
  s.addText("Kecerdasan AI bermula daripada pengguna", { placeholder: "title" });
  const flow = [
    [fa.FaKeyboard, "Arahan", "Apa yang kita minta"],
    [fa.FaLayerGroup, "Konteks", "Maklumat & contoh yang kita beri"],
    [fa.FaSearch, "Semakan", "Kita nilai & betulkan"],
    [fa.FaStar, "Hasil berkualiti", "Output yang boleh dipercayai"],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 1 + i * 4.6;
    card(s, x, 2.5, 3.9, 3.6, i === 3 ? H.accent1 : H.lt2, "Langkah " + flow[i][1]);
    await iconCircle(s, flow[i][0], x + 0.5, 2.9, 1.1, i === 3 ? H.lt1 : H.accent1, i === 3 ? H.accent1 : "FFFFFF", flow[i][1]);
    txt(s, flow[i][1], { x: x + 0.5, y: 4.2, w: 3.0, h: 0.7, fontSize: 28, bold: true, color: i === 3 ? C.background1 : C.text1 });
    txt(s, flow[i][2], { x: x + 0.5, y: 4.9, w: 3.0, h: 1.0, fontSize: 20, color: i === 3 ? C.background2 : C.text2 });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 3.95, y: 4.05, w: 0.6, h: 0.5, fill: { color: H.accent5 }, line: { type: "none" }, objectName: "Anak panah " + (i + 1) });
  }
  card(s, 1, 6.8, 18, 3.1, "FFF7E6", "Kotak kesimpulan");
  s.addImage({ data: await icon(fa.FaQuoteLeft, H.accent2), x: 1.6, y: 7.3, w: 1.0, h: 1.0, altText: "Petikan", objectName: "Ikon petikan" });
  txt(s, [
    { text: "AI menghasilkan kualiti mengikut apa yang manusia beri. ", options: {} },
    { text: "Kecerdasan AI bermula daripada kecerdasan pengguna itu sendiri — bukan secara tiba-tiba.", options: { bold: true, color: H.dk1 } },
  ], { x: 3.0, y: 7.1, w: 15.4, h: 2.5, fontSize: 30, valign: "middle", fontFace: THEME.headFontFace, color: C.text2 });
  s.addNotes("Konsep 'garbage in, garbage out': arahan kabur menghasilkan jawapan kabur.");

  // 6 ---------- Ajar AI dahulu
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa itu AI" });
  s.addText("AI boleh buat kerja kita — tapi perlu diajar dahulu", { placeholder: "title" });
  const steps = [
    ["1", "Ajar", "Beri latar belakang, contoh hasil yang dikehendaki dan format jawapan.", fa.FaChalkboardTeacher],
    ["2", "Minta analisis", "Suruh AI pecahkan tugasan, terangkan langkah dan kenal pasti jurang.", fa.FaProjectDiagram],
    ["3", "Ulang kaji & semak", "Minta AI semak semula kerjanya; kita sahkan fakta dan betulkan kesilapan.", fa.FaRedoAlt],
    ["4", "AI membantu kita", "Barulah AI jadi pembantu yang tepat — kita tetap pemandu, AI pembantu.", fa.FaHandsHelping],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 2.4 + i * 1.95;
    s.addShape(pres.shapes.OVAL, { x: 1, y, w: 1.5, h: 1.5, fill: { color: i === 3 ? H.accent2 : H.accent1 }, line: { type: "none" }, objectName: "Nombor " + steps[i][0] });
    txt(s, steps[i][0], { x: 1, y, w: 1.5, h: 1.5, fontSize: 44, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: THEME.headFontFace });
    txt(s, steps[i][1], { x: 2.9, y: y + 0.05, w: 4.6, h: 1.4, fontSize: 32, bold: true, valign: "middle" });
    txt(s, steps[i][2], { x: 7.5, y: y + 0.05, w: 8.8, h: 1.4, fontSize: 22, color: C.text2, valign: "middle" });
    s.addImage({ data: await icon(steps[i][3], H.accent5), x: 17.2, y: y + 0.25, w: 1.0, h: 1.0, altText: steps[i][1], objectName: "Ikon " + steps[i][1] });
  }

  // 7 ---------- Pelajar
  pres.addSection({ title: "AI dalam Pendidikan" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "AI dalam Pendidikan" });
  s.addText("Cara AI membantu pelajar", { placeholder: "title" });
  const pel = [
    [fa.FaLightbulb, "Penerangan mudah faham", "Memecahkan topik rumit atau soalan latihan kepada langkah kecil yang lebih jelas."],
    [fa.FaSlidersH, "Latihan ikut tahap", "Menyesuaikan soalan dan tahap kesukaran berdasarkan kekuatan serta kelemahan pelajar."],
    [fa.FaStickyNote, "Ringkasan & nota", "Meringkaskan artikel panjang, membina rangka esei dan menyediakan kuiz ulang kaji."],
    [fa.FaClock, "Bantuan luar waktu kelas", "Sokongan belajar bila-bila masa — contohnya guna ChatGPT untuk menguji kefahaman."],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 1 + (i % 2) * 9.2, y = 2.4 + Math.floor(i / 2) * 3.85;
    card(s, x, y, 8.8, 3.45, H.lt2, "Kad pelajar " + (i + 1));
    await iconCircle(s, pel[i][0], x + 0.5, y + 0.5, 1.4, H.accent1, "FFFFFF", pel[i][1]);
    txt(s, pel[i][1], { x: x + 2.3, y: y + 0.5, w: 6.1, h: 0.8, fontSize: 30, bold: true });
    txt(s, pel[i][2], { x: x + 2.3, y: y + 1.4, w: 6.1, h: 1.8, fontSize: 22, color: C.text2 });
  }
  s.addNotes("Tip: minta AI menerangkan langkah dan menguji anda, bukan sekadar memberi jawapan akhir.");

  // 8 ---------- Guru
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "AI dalam Pendidikan" });
  s.addText("Cara AI membantu guru & pembelajaran", { placeholder: "title" });
  const guru = [
    [fa.FaFolderOpen, "Penyediaan bahan", "Merangka rancangan mengajar, lembaran kerja, soalan latihan dan slaid pembentangan dengan lebih pantas."],
    [fa.FaChartBar, "Pemantauan & maklum balas", "Mengenal pasti jurang pembelajaran dan membantu menyusun strategi pengajaran yang sesuai untuk setiap murid."],
    [fa.FaUniversalAccess, "Kebolehcapaian", "Menyokong terjemahan bahasa dan alat pembelajaran interaktif supaya semua murid dapat mengikuti."],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 6.1;
    card(s, x, 2.4, 5.7, 6.9, i === 1 ? H.dk1 : H.lt2, "Kad guru " + (i + 1));
    await iconCircle(s, guru[i][0], x + 0.6, 3.0, 1.6, i === 1 ? H.accent2 : H.accent1, "FFFFFF", guru[i][1]);
    txt(s, guru[i][1], { x: x + 0.6, y: 5.0, w: 4.6, h: 1.2, fontSize: 30, bold: true, color: i === 1 ? C.background1 : C.text1 });
    txt(s, guru[i][2], { x: x + 0.6, y: 6.3, w: 4.6, h: 2.8, fontSize: 22, color: i === 1 ? C.background2 : C.text2 });
  }
  source(s, "Rujukan: ClassPoint Blog; Komuniti Malaysia Mendidik");

  // 9 ---------- Section: kajian
  pres.addSection({ title: "Apa Kata Kajian" });
  s = pres.addSlide({ masterName: "SECTION", sectionTitle: "Apa Kata Kajian" });
  s.addText("Apa kata kajian?", { placeholder: "title" });
  s.addText("Bukti sahih: AI boleh menjadikan kita lebih bijak — atau lebih malas berfikir", { placeholder: "body" });
  s.addImage({ data: await icon(fa.FaFlask, "FFFFFF"), x: 15.5, y: 1.2, w: 2.6, h: 2.6, altText: "Kajian", objectName: "Ikon kajian" });

  // 10 ---------- Harvard
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa Kata Kajian" });
  s.addText("Bila direka dengan betul, AI meningkatkan pembelajaran", { placeholder: "title" });
  card(s, 1, 2.4, 8.4, 7.4, H.accent1, "Stat utama Harvard");
  txt(s, "2×", { x: 1.6, y: 2.8, w: 7.2, h: 2.8, fontSize: 160, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
  txt(s, "peningkatan pembelajaran (median) berbanding kelas pembelajaran aktif biasa", { x: 1.6, y: 5.8, w: 7.2, h: 1.6, fontSize: 26, color: C.background2 });
  txt(s, "Ujian terkawal rawak, 194 pelajar fizik Harvard", { x: 1.6, y: 8.2, w: 7.2, h: 1.2, fontSize: 20, italic: true, color: C.background1 });
  await iconCircle(s, fa.FaStopwatch, 10.2, 2.6, 1.3, H.accent2, "FFFFFF", "Masa");
  txt(s, [{ text: "49 min", options: { bold: true, color: H.dk1, fontSize: 40 } }, { text: "  vs 60 min — pelajar belajar lebih banyak dalam masa lebih singkat", options: { fontSize: 22, color: H.dk2 } }],
    { x: 11.8, y: 2.6, w: 7.2, h: 1.4, valign: "middle" });
  await iconCircle(s, fa.FaHeart, 10.2, 4.6, 1.3, H.accent2, "FFFFFF", "Motivasi");
  txt(s, [{ text: "Lebih terlibat", options: { bold: true, color: H.dk1, fontSize: 30, breakLine: true } }, { text: "Pelajar melaporkan rasa lebih bermotivasi", options: { fontSize: 22, color: H.dk2 } }],
    { x: 11.8, y: 4.6, w: 7.2, h: 1.4, valign: "middle" });
  card(s, 10.2, 6.6, 8.8, 3.2, H.lt2, "Kunci kejayaan");
  txt(s, [{ text: "Kuncinya: ", options: { bold: true, color: H.accent1 } }, { text: "tutor AI direka oleh guru untuk membimbing langkah demi langkah — bukan memberi jawapan terus.", options: {} }],
    { x: 10.7, y: 6.6, w: 7.8, h: 3.2, fontSize: 24, valign: "middle" });
  source(s, "Kestin et al., Scientific Reports (2025)");

  // 11 ---------- Wharton chart
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa Kata Kajian" });
  s.addText("Tanpa panduan, AI jadi “tongkat” — markah jatuh", { placeholder: "title" });
  s.addChart(pres.charts.BAR, [
    { name: "ChatGPT biasa", labels: ["Sesi latihan (dengan AI)", "Peperiksaan (tanpa AI)"], values: [48, -17] },
    { name: "Tutor AI berpanduan", labels: ["Sesi latihan (dengan AI)", "Peperiksaan (tanpa AI)"], values: [127, 0] },
  ], {
    x: 1, y: 2.3, w: 10.6, h: 7.8, barDir: "col", barGrouping: "clustered",
    chartColors: [H.accent4, H.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0\"%\";-0\"%\";0\"%\"",
    dataLabelFontSize: 20, dataLabelFontFace: "+mn-lt", dataLabelColor: H.dk1,
    catAxisLabelFontSize: 18, catAxisLabelFontFace: "+mn-lt", catAxisLabelColor: H.dk2,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    showLegend: true, legendPos: "t", legendFontSize: 18, legendFontFace: "+mn-lt", legendColor: H.dk1,
    showTitle: true, title: "Perubahan markah berbanding kumpulan tanpa AI", titleFontSize: 20, titleFontFace: "+mn-lt", titleColor: H.dk1,
    objectName: "Carta kajian Wharton",
  });
  card(s, 12.3, 2.4, 6.7, 7.6, H.lt2, "Analisis Wharton");
  txt(s, "~1,000 pelajar sekolah menengah, Turki", { x: 12.8, y: 2.8, w: 5.7, h: 1.0, fontSize: 22, bold: true, color: C.accent1 });
  txt(s, [
    { text: "Ketika latihan, markah naik kerana AI yang buat kerja.", options: { bullet: true, breakLine: true, paraSpaceAfter: 16 } },
    { text: "Bila AI ditarik balik, kumpulan ChatGPT biasa skor 17% lebih rendah.", options: { bullet: true, breakLine: true, paraSpaceAfter: 16 } },
    { text: "Tutor AI yang memberi petunjuk (bukan jawapan) tidak merosakkan pembelajaran.", options: { bullet: true } },
  ], { x: 12.8, y: 3.9, w: 5.7, h: 5.8, fontSize: 22 });
  source(s, "Bastani et al., PNAS (2025) — Generative AI Without Guardrails Can Harm Learning");

  // 12 ---------- MIT
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa Kata Kajian" });
  s.addText("Bila AI berfikir untuk kita, otak jadi “senyap”", { placeholder: "title" });
  txt(s, "Kajian EEG MIT Media Lab: 54 peserta menulis esei dalam 3 kumpulan", { x: 1, y: 2.2, w: 18, h: 0.7, fontSize: 24, color: C.text2 });
  const grp = [
    ["Otak sahaja", 100, H.accent3, "Rangkaian otak paling kuat & meluas"],
    ["Enjin carian", 65, H.accent2, "Penglibatan otak sederhana"],
    ["ChatGPT", 35, H.accent4, "Sambungan otak paling lemah"],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 3.4 + i * 1.6;
    txt(s, grp[i][0], { x: 1, y, w: 3.2, h: 1.1, fontSize: 26, bold: true, valign: "middle" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.4, y: y + 0.15, w: 4.6 * grp[i][1] / 100, h: 0.8, rectRadius: 0.4, fill: { color: grp[i][2] }, line: { type: "none" }, objectName: "Bar " + grp[i][0] });
    txt(s, grp[i][3], { x: 4.4 + 4.6 * grp[i][1] / 100 + 0.3, y, w: 3.8, h: 1.1, fontSize: 20, color: C.text2, valign: "middle" });
  }
  txt(s, "Ilustrasi kedudukan relatif, bukan nilai sebenar", { x: 1, y: 8.2, w: 9, h: 0.5, fontSize: 14, italic: true, color: C.text2 });
  card(s, 13.2, 2.4, 5.8, 7.6, H.dk1, "Penemuan MIT");
  const mit = [
    [fa.FaUserSlash, "Rasa “milik” esei paling rendah dalam kumpulan ChatGPT"],
    [fa.FaQuoteRight, "Ramai sukar memetik semula ayat esei sendiri"],
    [fa.FaSortAmountUp, "Fikir dahulu, baru guna AI → otak kekal aktif"],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.9 + i * 2.35;
    s.addImage({ data: await icon(mit[i][0], H.accent6), x: 13.7, y: y + 0.1, w: 0.9, h: 0.9, altText: "Ikon", objectName: "Ikon MIT " + (i + 1) });
    txt(s, mit[i][1], { x: 14.9, y, w: 3.7, h: 2.0, fontSize: 22, color: C.background1 });
  }
  source(s, "Kosmyna et al., MIT Media Lab (2025), arXiv:2506.08872 — pra-cetak, sampel kecil");

  // 13 ---------- Microsoft CMU
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Apa Kata Kajian" });
  s.addText("Terlalu yakin pada AI, kurang berfikir kritis", { placeholder: "title" });
  const stats = [["319", "pekerja berpengetahuan dikaji"], ["936", "contoh tugasan sebenar dengan AI"]];
  for (let i = 0; i < 2; i++) {
    const x = 1 + i * 4.6;
    card(s, x, 2.4, 4.2, 3.4, H.lt2, "Stat " + stats[i][0]);
    txt(s, stats[i][0], { x: x + 0.4, y: 2.6, w: 3.4, h: 1.7, fontSize: 80, bold: true, color: C.accent1, fontFace: THEME.headFontFace, valign: "middle" });
    txt(s, stats[i][1], { x: x + 0.4, y: 4.3, w: 3.4, h: 1.3, fontSize: 22, color: C.text2 });
  }
  card(s, 1, 6.3, 8.8, 3.7, "FFF7E6", "Saranan kajian");
  txt(s, [{ text: "Saranan pengkaji: ", options: { bold: true, color: H.dk1 } }, { text: "kekalkan kemahiran asas mencari maklumat dan menyelesaikan masalah supaya tidak terlalu bergantung pada AI.", options: {} }],
    { x: 1.5, y: 6.3, w: 7.8, h: 3.7, fontSize: 24, valign: "middle", color: C.text2 });
  const cmp = [
    [fa.FaRobot, H.accent4, "Yakin pada AI", "→ usaha berfikir kritis MENURUN"],
    [fa.FaUserCheck, H.accent3, "Yakin pada diri sendiri", "→ usaha berfikir kritis MENINGKAT"],
  ];
  for (let i = 0; i < 2; i++) {
    const y = 2.4 + i * 3.9;
    card(s, 10.5, y, 8.5, 3.5, H.lt1, "Perbandingan " + (i + 1));
    await iconCircle(s, cmp[i][0], 11.0, y + 0.9, 1.7, cmp[i][1], "FFFFFF", cmp[i][2]);
    txt(s, cmp[i][2], { x: 13.1, y: y + 0.7, w: 5.6, h: 1.0, fontSize: 30, bold: true });
    txt(s, cmp[i][3], { x: 13.1, y: y + 1.7, w: 5.6, h: 1.2, fontSize: 24, bold: true, color: i === 0 ? C.accent4 : C.accent3 });
  }
  source(s, "Lee et al., Microsoft Research & Carnegie Mellon, CHI 2025 (kajian korelasi)");

  // 14 ---------- Malaysia & UNESCO + tips
  pres.addSection({ title: "Penutup" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Penutup" });
  s.addText("5 cara untuk kekal lebih bijak daripada AI", { placeholder: "title" });
  const tips = [
    [fa.FaBrain, "Fikir dahulu", "Cuba jawab sendiri sebelum bertanya AI"],
    [fa.FaComments, "Beri konteks jelas", "Arahan, contoh dan format yang tepat"],
    [fa.FaCheckDouble, "Semak & sahkan", "Fakta AI mesti disemak dengan sumber sahih"],
    [fa.FaQuestionCircle, "Minta penerangan", "Suruh AI bimbing, bukan beri jawapan terus"],
    [fa.FaShieldAlt, "Guna secara beretika", "Jujur, jaga privasi, akui bantuan AI"],
  ];
  for (let i = 0; i < 5; i++) {
    const x = 1 + i * 3.66;
    card(s, x, 2.4, 3.36, 4.9, i % 2 ? H.lt2 : "FFF7E6", "Tip " + (i + 1));
    await iconCircle(s, tips[i][0], x + 0.4, 2.8, 1.3, i % 2 ? H.accent1 : H.accent2, "FFFFFF", tips[i][1]);
    txt(s, tips[i][1], { x: x + 0.4, y: 4.3, w: 2.6, h: 1.1, fontSize: 24, bold: true });
    txt(s, tips[i][2], { x: x + 0.4, y: 5.4, w: 2.6, h: 1.7, fontSize: 19, color: C.text2 });
  }
  card(s, 1, 7.8, 18, 2.3, H.dk1, "Konteks Malaysia");
  await iconCircle(s, fa.FaSchool, 1.5, 8.3, 1.3, H.accent2, "FFFFFF", "Sekolah");
  txt(s, [
    { text: "Selari dengan hala tuju negara: ", options: { bold: true, color: H.accent6 } },
    { text: "Kurikulum Persekolahan 2027 (KPM) memperkenalkan asas AI dengan penekanan literasi digital dan penggunaan AI yang selamat & beretika. UNESCO pula menyarankan pendekatan berpusatkan manusia.", options: {} },
  ], { x: 3.2, y: 7.8, w: 15.4, h: 2.3, fontSize: 21, color: C.background1, valign: "middle" });
  source(s, "KPM / Berita RTM (2026); UNESCO Guidance for GenAI in Education (2023)");

  // 15 ---------- Kesimpulan
  s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Penutup" });
  s.addText([{ text: "AI hanya bijak", options: { breakLine: true } }, { text: "bila kita bijak.", options: { color: H.accent2 } }], { placeholder: "title" });
  s.addText("AI ialah cermin kepada kecerdasan penggunanya — jadikan ia pembantu, bukan pengganti otak kita.", { placeholder: "body" });
  s.addShape(pres.shapes.OVAL, { x: 14.6, y: 2.4, w: 4.4, h: 4.4, fill: { color: H.accent2 }, line: { type: "none" }, objectName: "Bulatan penutup" });
  s.addImage({ data: await icon(fa.FaBrain, H.dk1), x: 15.6, y: 3.4, w: 2.4, h: 2.4, altText: "Otak manusia", objectName: "Ikon penutup" });
  txt(s, "Sumber: Kestin et al. (Scientific Reports, 2025) · Bastani et al. (PNAS, 2025) · Kosmyna et al. (MIT Media Lab, 2025) · Lee et al. (Microsoft & CMU, CHI 2025) · UNESCO (2023) · KPM Kurikulum 2027 · ClassPoint · Komuniti Malaysia Mendidik",
    { x: 1.2, y: 9.5, w: 17.6, h: 1.0, fontSize: 14, color: C.accent5 });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
