// "AI Bijak ke Kita Bijak?" — reka bentuk editorial (motif piksel ↔ organik)
const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require("/home/user/IbnuYazidProject/.claude/skills/pptx/scripts/apply_theme.js");

const OUT = process.argv[2] || "AI-Bijak-ke-Kita-Bijak.pptx";
const F = { ai: "Chakra Petch", human: "DM Serif Display", edu: "Patrick Hand", res: "Zilla Slab", body: "Poppins" };
const THEME = {
  name: "AI Bijak Kita Bijak", headFontFace: F.human, bodyFontFace: F.body,
  colors: { dk1: "140C2E", lt1: "FFFFFF", dk2: "4B4468", lt2: "F3F0FF", accent1: "6C3BFF", accent2: "F59E0B",
    accent3: "10B981", accent4: "EF4444", accent5: "A78BFA", accent6: "0E7490", hlink: "6C3BFF", folHlink: "4B4468" },
};
const H = THEME.colors;
const INK = H.dk1, VIOLET = H.accent1, AMBER = H.accent2, TEAL = H.accent6, CHALK = "1E3A2F", WARM = "FFF1D6";

const pres = new pptxgen();
pres.defineLayout({ name: "FHD", width: 20, height: 11.25 });
pres.layout = "FHD";
pres.theme = { headFontFace: F.human, bodyFontFace: F.body };
pres.title = "AI Bijak ke Kita Bijak?";
const C = pres.SchemeColor;
const PX = 96; // px per inch

// ---------- art ----------
async function png(svg) { return "image/png;base64," + (await sharp(Buffer.from(svg)).png().toBuffer()).toString("base64"); }
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = (c, i) => parseInt(c.slice(i, i + 2), 16);
  return "#" + [0, 2, 4].map(i => Math.round(lerp(p(c1, i), p(c2, i), t)).toString(16).padStart(2, "0")).join("");
}
// Grid of cells morphing from crisp pixels (AI) to soft circles (human)
function pixelOrganic(wIn, hIn, cell, seed, flip) {
  const w = wIn * PX, h = hIn * PX, r = rng(seed), cols = Math.floor(w / cell), rows = Math.floor(h / cell);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let t = j / (rows - 1); if (flip) t = 1 - t;
    if (r() < 0.12 + 0.18 * Math.abs(0.5 - t)) continue;
    const size = cell * lerp(0.35, 0.92, r()) * lerp(0.95, 0.8, t);
    const cx = i * cell + cell / 2 + (r() - 0.5) * cell * 0.25 * t, cy = j * cell + cell / 2 + (r() - 0.5) * cell * 0.25 * t;
    const col = t < 0.5 ? mix("A78BFA", "6C3BFF", r()) : mix("F59E0B", "FBBF24", r());
    const c = t > 0.35 && t < 0.65 ? mix("8B5CF6", "F59E0B", (t - 0.35) / 0.3) : col;
    s += `<rect x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" rx="${(size / 2) * Math.min(1, t * 1.4)}" fill="${c}" fill-opacity="${lerp(0.55, 1, r())}"/>`;
  }
  return png(s + "</svg>");
}
function pixelTexture(wIn, hIn, seed) {
  const w = wIn * PX, h = hIn * PX, r = rng(seed), cell = 40;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`;
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    const v = r(); if (v < 0.55) continue;
    s += `<rect x="${x + 4}" y="${y + 4}" width="${cell - 8}" height="${cell - 8}" fill="#FFFFFF" fill-opacity="${v > 0.95 ? 0.22 : 0.06}"/>`;
  }
  return png(s + "</svg>");
}
function blobs(wIn, hIn, seed) {
  const w = wIn * PX, h = hIn * PX, r = rng(seed);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`;
  for (let i = 0; i < 9; i++) s += `<circle cx="${r() * w}" cy="${h * 0.35 + r() * h * 0.8}" r="${60 + r() * 220}" fill="${r() > 0.5 ? "#F59E0B" : "#FBBF24"}" fill-opacity="${0.08 + r() * 0.12}"/>`;
  return png(s + "</svg>");
}
const chalkFilter = `<filter id="ch"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/><feComponentTransfer><feFuncA type="table" tableValues="0 .85 .6 .9"/></feComponentTransfer></filter>`;

const BG = {};
async function buildBackgrounds() {
  const W = 1920, HH = 1080, o = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HH}">`;
  BG.ink = await png(`${o}<defs><radialGradient id="v" cx=".8" cy=".3" r=".7"><stop offset="0" stop-color="#3B1D99" stop-opacity=".7"/><stop offset="1" stop-color="#140C2E" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${HH}" fill="#140C2E"/><rect width="${W}" height="${HH}" fill="url(#v)"/></svg>`);
  BG.chalk = await png(`${o}<defs><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter>
    <radialGradient id="s" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="#2F5A47" stop-opacity=".9"/><stop offset="1" stop-color="#2F5A47" stop-opacity="0"/></radialGradient>
    <radialGradient id="s2" cx=".8" cy=".85" r=".5"><stop offset="0" stop-color="#3A6B55" stop-opacity=".6"/><stop offset="1" stop-color="#3A6B55" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${HH}" fill="#${CHALK}"/><rect width="${W}" height="${HH}" fill="url(#s)"/><rect width="${W}" height="${HH}" fill="url(#s2)"/><rect width="${W}" height="${HH}" filter="url(#n)"/></svg>`);
  let g = "";
  for (let x = 0; x <= W; x += 48) g += `<line x1="${x}" y1="0" x2="${x}" y2="${HH}" stroke="#0E7490" stroke-opacity="${x % 240 ? .045 : .09}"/>`;
  for (let y = 0; y <= HH; y += 48) g += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#0E7490" stroke-opacity="${y % 240 ? .045 : .09}"/>`;
  BG.res = await png(`${o}<rect width="${W}" height="${HH}" fill="#FFFFFF"/>${g}</svg>`);
  let g2 = "";
  for (let x = 0; x <= W; x += 60) g2 += `<line x1="${x}" y1="0" x2="${x}" y2="${HH}" stroke="#fff" stroke-opacity=".05"/>`;
  for (let y = 0; y <= HH; y += 60) g2 += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#fff" stroke-opacity=".05"/>`;
  const r = rng(11); let dots = "";
  for (let i = 0; i < 26; i++) dots += `<circle cx="${1000 + r() * 880}" cy="${80 + r() * 920}" r="${4 + r() * 10}" fill="#67E8F9" fill-opacity="${0.2 + r() * 0.5}"/>`;
  BG.resDark = await png(`${o}<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B2540"/><stop offset="1" stop-color="#0E4C61"/></linearGradient></defs><rect width="${W}" height="${HH}" fill="url(#g)"/>${g2}${dots}</svg>`);
}
async function icon(Comp, hex) { return png(RDS.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: "256" }))); }

// ---------- helpers ----------
function txt(slide, text, o) { slide.addText(text, Object.assign({ isTextBox: true, margin: 0, color: C.text1, fontSize: 20, valign: "top", fontFace: F.body }, o)); }
function kicker(slide, label, color, x = 1, y = 0.5, w = 14) { txt(slide, label, { x, y, w, h: 0.45, fontFace: F.ai, fontSize: 16, bold: true, color, charSpacing: 4, objectName: "Label bahagian" }); }
function rule(slide, x, y, w, color = "E4DFF0", name = "Garis pemisah") { slide.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: 1.25 }, objectName: name }); }
function rect(slide, x, y, w, h, color, name, extra = {}) { slide.addShape(pres.shapes.RECTANGLE, Object.assign({ x, y, w, h, fill: { color }, line: { type: "none" }, objectName: name }, extra)); }
function source(slide, t, color, x = 8, w = 10.1) { txt(slide, t, { x, y: 10.5, w, h: 0.4, fontSize: 12, italic: true, color: color || C.text2, align: "right", objectName: "Sumber" }); }

function layout(title, bg, ph, numColor = "4B4468", extraObjects = []) {
  const objects = [...extraObjects];
  if (ph) objects.push({ placeholder: { options: Object.assign({ name: "title", type: "title", valign: "top", align: "left", margin: 0, color: C.text1 }, ph), text: "" } });
  const def = { title, objects, slideNumber: { x: 18.6, y: 10.5, w: 0.5, h: 0.4, fontFace: F.body, fontSize: 13, color: numColor, align: "right" } };
  def.background = typeof bg === "string" && bg.length === 6 ? { color: bg } : { data: bg };
  pres.defineSlideMaster(def);
}

(async () => {
  await buildBackgrounds();
  const std = { x: 1, y: 0.95, w: 18, h: 1.3, fontSize: 50, valign: "middle" };
  layout("COVER", BG.ink, { x: 1, y: 2.3, w: 11.6, h: 5.4, fontFace: F.human, fontSize: 108, color: C.background1, valign: "bottom" }, "A99BD8");
  layout("LIGHT_HUMAN", "FFFFFF", Object.assign({ fontFace: F.human }, std));
  layout("LIGHT_AI", "FFFFFF", Object.assign({ fontFace: F.ai, bold: true }, std));
  layout("AI_SPLIT", "FFFFFF", { x: 1, y: 1.3, w: 7.4, h: 2.6, fontFace: F.ai, bold: true, fontSize: 50, color: C.background1, valign: "top" }, "4B4468",
    [{ rect: { x: 0, y: 0, w: 9.2, h: 11.25, fill: { color: VIOLET } } }]);
  layout("CHALK", BG.chalk, Object.assign({ fontFace: F.edu, color: "FFFFFF", fontSize: 60 }, std), "CFE3D6");
  layout("RES", BG.res, Object.assign({ fontFace: F.res, bold: true }, std));
  layout("RES_SECTION", BG.resDark, { x: 1.2, y: 2.9, w: 11, h: 3.0, fontFace: F.res, bold: true, fontSize: 96, color: C.background1, valign: "bottom" }, "BDEFF7");

  // ===== 1. Cover =====
  pres.addSection({ title: "Pembukaan" });
  let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Pembukaan" });
  s.addImage({ data: await pixelOrganic(7.2, 11.25, 72, 21, false), x: 12.8, y: 0, w: 7.2, h: 11.25, altText: "Seni piksel bertukar menjadi bulatan organik: AI kepada manusia", objectName: "Seni piksel-organik" });
  kicker(s, "LITERASI AI  ·  UNTUK PELAJAR & GURU", "C4B5FD", 1, 1.6, 11);
  s.addText([
    { text: "AI Bijak", options: { fontFace: F.ai, bold: true, color: "C4B5FD", breakLine: true } },
    { text: "ke ", options: { color: "FFFFFF" } },
    { text: "Kita", options: { color: "FBBF24", italic: true } },
    { text: " Bijak?", options: { color: "FFFFFF" } },
  ], { placeholder: "title" });
  txt(s, "Memahami kuasa sebenar Kecerdasan Buatan — dan kenapa kecerdasannya bermula daripada kita.", { x: 1, y: 8.1, w: 10.2, h: 1.4, fontSize: 24, color: "D6CCFF" });
  s.addNotes("Soalan pembuka: bila AI beri jawapan yang hebat, siapa sebenarnya yang bijak — AI atau orang yang menggunakannya?");

  // ===== 2. Kandungan =====
  s = pres.addSlide({ masterName: "LIGHT_HUMAN", sectionTitle: "Pembukaan" });
  kicker(s, "KANDUNGAN", AMBER);
  s.addText("Apa yang kita bincangkan hari ini", { placeholder: "title" });
  const toc = [
    ["01", "Apa itu AI?", "Definisi dan peranannya dalam kerja harian", F.ai, VIOLET, true, 38],
    ["02", "AI vs otak manusia", "Kenapa kecerdasan AI bermula daripada pengguna", F.human, AMBER, false, 42],
    ["03", "AI dalam pendidikan", "Cara AI membantu pelajar dan guru", F.edu, H.accent3, false, 50],
    ["04", "Apa kata kajian?", "Bukti sahih daripada Harvard, Wharton, MIT & Microsoft", F.res, TEAL, true, 42],
  ];
  for (let i = 0; i < 4; i++) {
    const [n, t, d, font, col, bold, fs] = toc[i], y = 2.75 + i * 1.85;
    if (i) rule(s, 1, y - 0.05, 18);
    txt(s, n, { x: 1, y, w: 2.4, h: 1.7, fontFace: F.human, fontSize: 88, color: col, valign: "middle" });
    txt(s, t, { x: 3.7, y, w: 7.4, h: 1.7, fontFace: font, fontSize: fs, bold, valign: "middle" });
    txt(s, d, { x: 11.6, y, w: 7.4, h: 1.7, fontSize: 20, color: C.text2, valign: "middle" });
  }

  // ===== 3. Apa itu AI (split) =====
  pres.addSection({ title: "Apa itu AI" });
  s = pres.addSlide({ masterName: "AI_SPLIT", sectionTitle: "Apa itu AI" });
  s.addImage({ data: await pixelTexture(9.2, 11.25, 4), x: 0, y: 0, w: 9.2, h: 11.25, altText: "Corak piksel", objectName: "Tekstur piksel" });
  kicker(s, "01  ·  APA ITU AI", "E9E3FF", 1, 0.7, 7.5);
  s.addText("Apa itu AI (Kecerdasan Buatan)?", { placeholder: "title" });
  txt(s, [
    { text: "Teknologi komputer yang ", options: {} },
    { text: "meniru keupayaan manusia", options: { bold: true, color: "FDE68A" } },
    { text: " untuk berfikir, belajar dan menyelesaikan masalah — dengan mempelajari corak daripada data yang sangat banyak.", options: {} },
  ], { x: 1, y: 4.4, w: 7.3, h: 5.2, fontSize: 28, color: C.background1 });
  txt(s, "DALAM PEKERJAAN, AI BERFUNGSI UNTUK", { x: 10.3, y: 1.4, w: 8.7, h: 0.5, fontFace: F.ai, fontSize: 18, bold: true, color: C.accent1, charSpacing: 3 });
  const work = [
    ["01", "Automasi tugas rutin", "Kerja berulang seperti menyusun data, menaip draf dan menjawab soalan lazim."],
    ["02", "Analisis data pantas", "Mencari corak dan ringkasan daripada data besar dalam beberapa saat."],
    ["03", "Tingkatkan produktiviti", "Masa dijimatkan untuk kerja yang perlukan pemikiran dan sentuhan manusia."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.4 + i * 2.75;
    if (i) rule(s, 10.3, y - 0.2, 8.7);
    txt(s, work[i][0], { x: 10.3, y, w: 1.9, h: 1.1, fontFace: F.ai, fontSize: 60, bold: true, color: "C4B5FD" });
    txt(s, work[i][1], { x: 12.4, y: y + 0.05, w: 6.6, h: 0.8, fontFace: F.ai, fontSize: 30, bold: true });
    txt(s, work[i][2], { x: 12.4, y: y + 0.95, w: 6.6, h: 1.3, fontSize: 19, color: C.text2 });
  }

  // ===== 4. AI vs Manusia (versus) =====
  s = pres.addSlide({ masterName: "LIGHT_HUMAN", sectionTitle: "Apa itu AI" });
  kicker(s, "02  ·  AI VS OTAK MANUSIA", AMBER);
  s.addText("AI belum mampu menandingi otak manusia", { placeholder: "title" });
  rect(s, 0, 2.7, 10, 8.55, VIOLET, "Separuh AI");
  s.addImage({ data: await pixelTexture(10, 8.55, 9), x: 0, y: 2.7, w: 10, h: 8.55, altText: "Corak piksel", objectName: "Tekstur AI" });
  rect(s, 10, 2.7, 10, 8.55, WARM, "Separuh Manusia");
  s.addImage({ data: await blobs(10, 8.55, 5), x: 10, y: 2.7, w: 10, h: 8.55, altText: "Bentuk organik", objectName: "Tekstur organik" });
  txt(s, "AI", { x: 1, y: 3.0, w: 8, h: 2.0, fontFace: F.ai, bold: true, fontSize: 130, color: C.background1, valign: "middle" });
  txt(s, "Manusia", { x: 11.2, y: 3.0, w: 8, h: 2.0, fontFace: F.human, fontSize: 120, color: C.text1, valign: "middle" });
  const aiL = ["Meramal jawapan daripada corak data — bukan benar-benar faham", "Tiada pengalaman hidup, nilai atau niat sendiri", "Boleh “berhalusinasi”: fakta salah disampaikan dengan yakin", "Hasil bergantung sepenuhnya pada arahan yang diberi"];
  const huL = ["Faham konteks, emosi dan budaya", "Menilai betul atau salah, wajar atau tidak", "Mencipta idea baharu daripada pengalaman sebenar", "Bertanggungjawab atas keputusan yang dibuat"];
  for (let j = 0; j < 4; j++) {
    const y = 5.45 + j * 1.2;
    txt(s, "—", { x: 1, y, w: 0.6, h: 1.0, fontFace: F.ai, fontSize: 22, bold: true, color: "FDE68A" });
    txt(s, aiL[j], { x: 1.7, y, w: 7.3, h: 1.1, fontSize: 20, color: C.background1 });
    txt(s, "—", { x: 11.2, y, w: 0.6, h: 1.0, fontFace: F.human, fontSize: 22, color: "B45309" });
    txt(s, huL[j], { x: 11.9, y, w: 7.1, h: 1.1, fontSize: 20, color: C.text1 });
  }
  s.addShape(pres.shapes.OVAL, { x: 9.25, y: 3.25, w: 1.5, h: 1.5, fill: { color: INK }, line: { color: "FFFFFF", width: 5 }, objectName: "Lencana VS" });
  txt(s, "vs", { x: 9.25, y: 3.25, w: 1.5, h: 1.5, fontFace: F.human, fontSize: 40, italic: true, color: C.background1, align: "center", valign: "middle" });

  // ===== 5. Petikan besar =====
  s = pres.addSlide({ masterName: "LIGHT_HUMAN", sectionTitle: "Apa itu AI" });
  kicker(s, "02  ·  SIAPA YANG BIJAK?", AMBER);
  s.addText("Siapa sebenarnya yang menjadikan AI bijak?", { placeholder: "title" });
  txt(s, "“", { x: 0.7, y: 2.0, w: 2.2, h: 3.2, fontFace: F.human, fontSize: 280, color: AMBER });
  txt(s, [
    { text: "Kecerdasan AI bermula daripada ", options: {} },
    { text: "kecerdasan pengguna", options: { italic: true, color: VIOLET } },
    { text: " itu sendiri — bukan secara tiba-tiba.", options: {} },
  ], { x: 2.8, y: 2.7, w: 15.6, h: 3.6, fontFace: F.human, fontSize: 58, valign: "middle" });
  txt(s, "AI menghasilkan kualiti mengikut arahan dan maklumat yang manusia beri.", { x: 2.8, y: 6.4, w: 15.6, h: 0.6, fontSize: 22, color: C.text2 });
  rule(s, 1, 7.55, 18);
  const flow = [["Arahan", "apa yang kita minta"], ["Konteks", "maklumat & contoh"], ["Semakan", "kita nilai & betulkan"], ["Hasil berkualiti", "output yang dipercayai"]];
  for (let i = 0; i < 4; i++) {
    const x = 1 + i * 4.6;
    txt(s, flow[i][0], { x, y: 8.0, w: 3.9, h: 0.95, fontFace: F.human, fontSize: 38, color: i === 3 ? VIOLET : INK });
    txt(s, flow[i][1].toUpperCase(), { x, y: 8.95, w: 3.9, h: 0.5, fontFace: F.ai, fontSize: 15, bold: true, color: C.text2, charSpacing: 2 });
    if (i < 3) s.addShape(pres.shapes.CHEVRON, { x: x + 3.95, y: 8.2, w: 0.4, h: 0.55, fill: { color: AMBER }, line: { type: "none" }, objectName: "Anak panah " + (i + 1) });
  }
  s.addNotes("Konsep 'garbage in, garbage out': arahan kabur menghasilkan jawapan kabur.");

  // ===== 6. Tangga langkah =====
  s = pres.addSlide({ masterName: "LIGHT_AI", sectionTitle: "Apa itu AI" });
  kicker(s, "01  ·  CARA GUNA AI", VIOLET);
  s.addText("AI boleh buat kerja kita — tapi perlu diajar dahulu", { placeholder: "title" });
  const steps = [
    ["01", "Ajar", "Beri latar belakang, contoh hasil yang dikehendaki dan format jawapan.", "EDE9FE", INK],
    ["02", "Minta analisis", "Suruh AI pecahkan tugasan, terangkan langkah dan kenal pasti jurang.", "C4B5FD", INK],
    ["03", "Ulang kaji & semak", "Minta AI semak semula; kita sahkan fakta dan betulkan kesilapan.", "8B5CF6", "FFFFFF"],
    ["04", "AI membantu kita", "Barulah AI jadi pembantu yang tepat. Kita pemandu, AI pembantu.", VIOLET, "FFFFFF"],
  ];
  const base = 10.3;
  for (let i = 0; i < 4; i++) {
    const [n, t, d, fill, fc] = steps[i], x = 1 + i * 4.55, hgt = 2.2 + i * 1.15, top = base - hgt;
    rect(s, x, top, 4.3, hgt, fill, "Anak tangga " + n);
    txt(s, n, { x: x + 0.35, y: top + 0.2, w: 3.6, h: 0.95, fontFace: F.ai, fontSize: 52, bold: true, color: fc });
    txt(s, t, { x: x + 0.35, y: top + 1.15, w: 3.7, h: 0.9, fontFace: F.ai, fontSize: 25, bold: true, color: fc });
    txt(s, d, { x, y: top - 1.75, w: 4.2, h: 1.55, fontSize: 18, color: C.text2, valign: "bottom" });
  }

  // ===== 7. Pelajar — peta minda kapur =====
  pres.addSection({ title: "AI dalam Pendidikan" });
  s = pres.addSlide({ masterName: "CHALK", sectionTitle: "AI dalam Pendidikan" });
  kicker(s, "03  ·  AI DALAM PENDIDIKAN", "86EFAC");
  s.addText("Cara AI membantu pelajar", { placeholder: "title" });
  const cx = 960, cy = 610;
  const chalkSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs>${chalkFilter}</defs><g filter="url(#ch)" fill="none" stroke="#F8FAFC" stroke-width="5" stroke-linecap="round">
    <ellipse cx="${cx}" cy="${cy}" rx="200" ry="125"/><ellipse cx="${cx + 4}" cy="${cy - 3}" rx="206" ry="130" stroke-opacity=".5" stroke-width="3"/>
    <path d="M ${cx - 170} ${cy - 70} Q ${cx - 260} ${cy - 160} 720 395"/><path d="M ${cx + 170} ${cy - 70} Q ${cx + 260} ${cy - 160} 1200 395"/>
    <path d="M ${cx - 170} ${cy + 70} Q ${cx - 260} ${cy + 160} 720 815"/><path d="M ${cx + 170} ${cy + 70} Q ${cx + 260} ${cy + 160} 1200 815"/></g></svg>`;
  s.addImage({ data: await png(chalkSvg), x: 0, y: 0, w: 20, h: 11.25, altText: "Peta minda lukisan kapur", objectName: "Peta minda kapur" });
  txt(s, "Pelajar", { x: cx / PX - 2, y: cy / PX - 0.75, w: 4, h: 0.9, fontFace: F.edu, fontSize: 54, color: "FFFFFF", align: "center", valign: "middle" });
  txt(s, "+ AI", { x: cx / PX - 2, y: cy / PX + 0.1, w: 4, h: 0.6, fontFace: F.edu, fontSize: 32, color: "FDE68A", align: "center", valign: "middle" });
  const pel = [
    ["Penerangan mudah faham", "Memecahkan topik rumit atau soalan latihan kepada langkah kecil yang lebih jelas.", "FDE68A", 1, 2.65, "left"],
    ["Latihan ikut tahap", "Menyesuaikan soalan dan tahap kesukaran berdasarkan kekuatan serta kelemahan pelajar.", "F9A8D4", 12.6, 2.65, "left"],
    ["Ringkasan & nota", "Meringkaskan artikel panjang, membina rangka esei dan menyediakan kuiz ulang kaji.", "67E8F9", 1, 7.1, "left"],
    ["Bantuan luar waktu kelas", "Sokongan belajar bila-bila masa — contohnya guna ChatGPT untuk menguji kefahaman.", "86EFAC", 12.6, 7.1, "left"],
  ];
  for (const [t, d, col, x, y] of pel) {
    txt(s, t, { x, y, w: 6.4, h: 0.9, fontFace: F.edu, fontSize: 44, color: col });
    txt(s, d, { x, y: y + 1.0, w: 6.2, h: 1.9, fontSize: 19, color: "E6EFE9" });
  }
  s.addNotes("Tip: minta AI menerangkan langkah dan menguji anda, bukan sekadar memberi jawapan akhir.");

  // ===== 8. Guru — kertas buku nota =====
  s = pres.addSlide({ masterName: "CHALK", sectionTitle: "AI dalam Pendidikan" });
  kicker(s, "03  ·  AI DALAM PENDIDIKAN", "86EFAC");
  s.addText("Cara AI membantu guru & pembelajaran", { placeholder: "title" });
  txt(s, "Guru tetap pakar di dalam kelas —", { x: 1, y: 3.0, w: 5.6, h: 1.8, fontFace: F.edu, fontSize: 44, color: "FFFFFF" });
  txt(s, "AI pembantu di sebelah.", { x: 1, y: 4.8, w: 5.6, h: 1.0, fontFace: F.edu, fontSize: 44, color: "FDE68A" });
  txt(s, "Rujukan: ClassPoint Blog; Komuniti Malaysia Mendidik", { x: 1, y: 9.6, w: 5.6, h: 0.6, fontSize: 13, italic: true, color: "CFE3D6" });
  let lines = "";
  for (let y = 150; y < 760; y += 52) lines += `<line x1="0" y1="${y}" x2="1114" y2="${y}" stroke="#93C5FD" stroke-opacity=".55" stroke-width="2"/>`;
  const paper = await png(`<svg xmlns="http://www.w3.org/2000/svg" width="1114" height="760"><rect width="1114" height="760" fill="#FFFDF7"/>${lines}<line x1="110" y1="0" x2="110" y2="760" stroke="#F87171" stroke-opacity=".7" stroke-width="3"/></svg>`);
  s.addImage({ data: paper, x: 7.4, y: 2.5, w: 11.6, h: 7.9, altText: "Kertas buku nota", objectName: "Kertas nota", shadow: { type: "outer", color: "000000", opacity: 0.4, blur: 16, offset: 6, angle: 90 } });
  rect(s, 12.4, 2.3, 1.8, 0.45, "FFFFFF", "Pita pelekat", { fill: { color: "FFFFFF", transparency: 40 }, rotate: -3 });
  txt(s, "Senarai semak guru", { x: 8.8, y: 2.85, w: 9.6, h: 0.9, fontFace: F.edu, fontSize: 44, color: "B91C1C" });
  const guru = [
    ["Penyediaan bahan", "Merangka rancangan mengajar, lembaran kerja, soalan latihan dan slaid dengan lebih pantas."],
    ["Pemantauan & maklum balas", "Mengenal pasti jurang pembelajaran dan menyusun strategi sesuai untuk setiap murid."],
    ["Kebolehcapaian", "Menyokong terjemahan bahasa dan alat pembelajaran interaktif untuk semua murid."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 4.0 + i * 2.05;
    s.addImage({ data: await icon(fa.FaRegCheckSquare, "6C3BFF"), x: 8.8, y: y + 0.1, w: 0.65, h: 0.65, altText: "Tanda semak", objectName: "Tanda semak " + (i + 1) });
    txt(s, guru[i][0], { x: 9.7, y, w: 8.8, h: 0.8, fontFace: F.edu, fontSize: 36, color: "1E293B" });
    txt(s, guru[i][1], { x: 9.7, y: y + 0.8, w: 8.8, h: 1.1, fontSize: 18, color: "334155" });
  }

  // ===== 9. Seksyen kajian =====
  pres.addSection({ title: "Apa Kata Kajian" });
  s = pres.addSlide({ masterName: "RES_SECTION", sectionTitle: "Apa Kata Kajian" });
  txt(s, "?", { x: 12.2, y: 0.6, w: 7, h: 10, fontFace: F.res, bold: true, fontSize: 600, color: "15607A", align: "center", valign: "middle" });
  kicker(s, "04  ·  BUKTI SAINTIFIK", "67E8F9", 1.2, 2.2, 10);
  s.addText("Apa kata kajian?", { placeholder: "title" });
  txt(s, "AI boleh menjadikan kita lebih bijak — atau lebih malas berfikir. Ini buktinya.", { x: 1.2, y: 6.2, w: 10, h: 1.5, fontSize: 26, color: "BDEFF7" });
  txt(s, "Harvard   ·   Wharton   ·   MIT   ·   Microsoft", { x: 1.2, y: 8.5, w: 11, h: 0.7, fontFace: F.res, fontSize: 30, bold: true, color: "FFFFFF" });

  // ===== 10. Harvard =====
  s = pres.addSlide({ masterName: "RES", sectionTitle: "Apa Kata Kajian" });
  kicker(s, "KAJIAN 1  ·  HARVARD UNIVERSITY", TEAL);
  s.addText("Bila direka dengan betul, AI meningkatkan pembelajaran", { placeholder: "title" });
  txt(s, "2×", { x: 0.7, y: 2.2, w: 8.6, h: 5.0, fontFace: F.res, bold: true, fontSize: 330, color: VIOLET, valign: "middle" });
  txt(s, "peningkatan pembelajaran (median) berbanding kelas pembelajaran aktif biasa", { x: 1, y: 7.4, w: 7.8, h: 1.4, fontSize: 24 });
  txt(s, "Ujian terkawal rawak · 194 pelajar fizik", { x: 1, y: 8.95, w: 7.8, h: 0.6, fontSize: 18, italic: true, color: C.text2 });
  txt(s, "49 min", { x: 10.2, y: 2.6, w: 4.4, h: 1.4, fontFace: F.res, bold: true, fontSize: 80, color: AMBER, valign: "middle" });
  txt(s, "berbanding 60 min — belajar lebih banyak dalam masa lebih singkat", { x: 14.7, y: 2.6, w: 4.3, h: 1.4, fontSize: 18, color: C.text2, valign: "middle" });
  rule(s, 10.2, 4.45, 8.8);
  txt(s, "Lebih terlibat", { x: 10.2, y: 4.85, w: 4.4, h: 1.2, fontFace: F.res, bold: true, fontSize: 48, color: AMBER, valign: "middle" });
  txt(s, "pelajar melaporkan rasa lebih bermotivasi", { x: 14.7, y: 4.85, w: 4.3, h: 1.2, fontSize: 18, color: C.text2, valign: "middle" });
  rule(s, 10.2, 6.5, 8.8);
  txt(s, "KUNCINYA", { x: 10.2, y: 6.95, w: 8.8, h: 0.5, fontFace: F.ai, fontSize: 18, bold: true, color: TEAL, charSpacing: 3 });
  txt(s, "Tutor AI direka oleh guru untuk membimbing langkah demi langkah — bukan memberi jawapan terus.", { x: 10.2, y: 7.5, w: 8.8, h: 2.2, fontFace: F.res, fontSize: 32 });
  source(s, "Kestin et al., Scientific Reports (2025)");

  // ===== 11. Wharton =====
  s = pres.addSlide({ masterName: "RES", sectionTitle: "Apa Kata Kajian" });
  kicker(s, "KAJIAN 2  ·  WHARTON / PNAS", TEAL);
  s.addText("Tanpa panduan, AI jadi “tongkat” — markah jatuh", { placeholder: "title" });
  s.addChart(pres.charts.BAR, [
    { name: "ChatGPT biasa", labels: ["Sesi latihan (dengan AI)", "Peperiksaan (tanpa AI)"], values: [48, -17] },
    { name: "Tutor AI berpanduan", labels: ["Sesi latihan (dengan AI)", "Peperiksaan (tanpa AI)"], values: [127, 0] },
  ], {
    x: 0.8, y: 2.5, w: 11.8, h: 7.7, barDir: "col", barGrouping: "clustered", barGapWidthPct: 55,
    chartColors: [H.accent4, VIOLET], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0\"%\";-0\"%\";0\"%\"",
    dataLabelFontSize: 22, dataLabelFontFace: "+mn-lt", dataLabelFontBold: true, dataLabelColor: INK,
    catAxisLabelFontSize: 18, catAxisLabelFontFace: "+mn-lt", catAxisLabelColor: H.dk2,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    showLegend: true, legendPos: "t", legendFontSize: 18, legendFontFace: "+mn-lt", legendColor: INK,
    showTitle: false, objectName: "Carta kajian Wharton",
  });
  txt(s, "−17%", { x: 13.4, y: 2.5, w: 5.8, h: 2.0, fontFace: F.res, bold: true, fontSize: 130, color: "DC2626", valign: "middle" });
  txt(s, "markah peperiksaan kumpulan ChatGPT biasa apabila AI ditarik balik", { x: 13.4, y: 4.6, w: 5.6, h: 1.3, fontSize: 19, color: C.text2 });
  const wh = ["~1,000 pelajar sekolah menengah di Turki", "Ketika latihan, markah naik kerana AI yang buat kerja", "Tutor yang beri petunjuk (bukan jawapan) tidak merosakkan pembelajaran"];
  for (let i = 0; i < 3; i++) {
    const y = 6.25 + i * 1.3;
    rule(s, 13.4, y - 0.12, 5.6);
    txt(s, wh[i], { x: 13.4, y, w: 5.6, h: 1.15, fontSize: 18, valign: "middle" });
  }
  source(s, "Bastani et al., PNAS (2025) — Generative AI Without Guardrails Can Harm Learning");

  // ===== 12. MIT =====
  s = pres.addSlide({ masterName: "RES", sectionTitle: "Apa Kata Kajian" });
  kicker(s, "KAJIAN 3  ·  MIT MEDIA LAB", TEAL);
  s.addText("Bila AI berfikir untuk kita, otak jadi “senyap”", { placeholder: "title" });
  txt(s, "Kajian EEG  ·  54 peserta  ·  menulis esei dalam 3 kumpulan", { x: 1, y: 2.45, w: 18, h: 0.6, fontFace: F.res, fontSize: 26, color: TEAL });
  const grp = [["Otak sahaja", 100, H.accent3, "paling kuat & meluas"], ["Enjin carian", 60, AMBER, "sederhana"], ["ChatGPT", 26, H.accent4, "paling lemah"]];
  for (let i = 0; i < 3; i++) {
    const y = 3.4 + i * 1.3;
    txt(s, grp[i][0], { x: 1, y, w: 3.6, h: 1.0, fontFace: F.res, bold: true, fontSize: 32, valign: "middle" });
    const bw = 9.8 * grp[i][1] / 100;
    rect(s, 4.8, y + 0.1, bw, 0.8, grp[i][2], "Bar " + grp[i][0]);
    txt(s, grp[i][3], { x: 4.8 + bw + 0.3, y, w: 4.0, h: 1.0, fontSize: 20, color: C.text2, valign: "middle" });
  }
  txt(s, "Kekuatan sambungan otak — ilustrasi kedudukan relatif, bukan nilai sebenar", { x: 4.8, y: 7.3, w: 14, h: 0.45, fontSize: 14, italic: true, color: C.text2 });
  rule(s, 1, 7.95, 18);
  const mit = ["Rasa “milik” terhadap esei paling rendah dalam kumpulan ChatGPT", "Ramai sukar memetik semula ayat daripada esei sendiri", "Fikir dahulu, baru guna AI — otak kekal lebih aktif"];
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 6.1;
    txt(s, "0" + (i + 1), { x, y: 8.25, w: 1.2, h: 0.9, fontFace: F.res, bold: true, fontSize: 44, color: TEAL });
    txt(s, mit[i], { x: x + 1.3, y: 8.3, w: 4.5, h: 1.6, fontSize: 18 });
  }
  source(s, "Kosmyna et al., MIT Media Lab (2025), arXiv:2506.08872 — pra-cetak, sampel kecil");

  // ===== 13. Microsoft =====
  s = pres.addSlide({ masterName: "RES", sectionTitle: "Apa Kata Kajian" });
  kicker(s, "KAJIAN 4  ·  MICROSOFT RESEARCH & CARNEGIE MELLON", TEAL);
  s.addText("Terlalu yakin pada AI, kurang berfikir kritis", { placeholder: "title" });
  const side = [
    [pres.shapes.DOWN_ARROW, "DC2626", "Yakin pada AI", "MENURUN", 1],
    [pres.shapes.UP_ARROW, "059669", "Yakin pada diri sendiri", "MENINGKAT", 10.5],
  ];
  for (const [shape, col, t, v, x] of side) {
    s.addShape(shape, { x, y: 2.7, w: 2.3, h: 4.6, fill: { color: col }, line: { type: "none" }, objectName: "Anak panah " + v });
    txt(s, t, { x: x + 2.8, y: 2.8, w: 5.8, h: 1.9, fontFace: F.res, bold: true, fontSize: 46, valign: "bottom" });
    txt(s, "usaha berfikir kritis", { x: x + 2.8, y: 4.9, w: 5.8, h: 0.7, fontSize: 22, color: C.text2 });
    txt(s, v, { x: x + 2.8, y: 5.6, w: 5.8, h: 1.2, fontFace: F.ai, bold: true, fontSize: 58, color: col, valign: "middle" });
  }
  rule(s, 1, 7.9, 18);
  txt(s, "319", { x: 1, y: 8.2, w: 2.6, h: 1.3, fontFace: F.res, bold: true, fontSize: 72, color: TEAL, valign: "middle" });
  txt(s, "pekerja berpengetahuan dikaji", { x: 3.7, y: 8.2, w: 2.6, h: 1.3, fontSize: 17, color: C.text2, valign: "middle" });
  txt(s, "936", { x: 6.6, y: 8.2, w: 2.6, h: 1.3, fontFace: F.res, bold: true, fontSize: 72, color: TEAL, valign: "middle" });
  txt(s, "contoh tugasan sebenar dengan AI", { x: 9.3, y: 8.2, w: 2.7, h: 1.3, fontSize: 17, color: C.text2, valign: "middle" });
  txt(s, [{ text: "Saranan: ", options: { bold: true, color: INK } }, { text: "kekalkan kemahiran asas mencari maklumat dan menyelesaikan masalah supaya tidak terlalu bergantung pada AI.", options: {} }],
    { x: 12.5, y: 8.1, w: 6.5, h: 1.6, fontSize: 18, color: C.text2, valign: "middle" });
  source(s, "Lee et al., Microsoft Research & Carnegie Mellon, CHI 2025 (kajian korelasi)");

  // ===== 14. 5 cara =====
  pres.addSection({ title: "Penutup" });
  s = pres.addSlide({ masterName: "LIGHT_HUMAN", sectionTitle: "Penutup" });
  kicker(s, "PENUTUP  ·  APA KITA PERLU BUAT?", AMBER);
  s.addText("5 cara untuk kekal lebih bijak daripada AI", { placeholder: "title" });
  const tips = [["Fikir dahulu", "Cuba jawab sendiri sebelum bertanya AI"], ["Beri konteks jelas", "Arahan, contoh dan format yang tepat"], ["Semak & sahkan", "Fakta AI mesti disemak dengan sumber sahih"], ["Minta penerangan", "Suruh AI bimbing, bukan beri jawapan terus"], ["Guna secara beretika", "Jujur, jaga privasi dan akui bantuan AI"]];
  for (let i = 0; i < 5; i++) {
    const y = 2.6 + i * 1.5;
    if (i) rule(s, 1, y - 0.06, 10.6);
    txt(s, String(i + 1), { x: 1, y, w: 1.0, h: 1.35, fontFace: F.human, fontSize: 64, color: AMBER, valign: "middle" });
    txt(s, tips[i][0], { x: 2.2, y, w: 4.6, h: 1.35, fontFace: F.human, fontSize: 34, valign: "middle" });
    txt(s, tips[i][1], { x: 7.0, y, w: 4.6, h: 1.35, fontSize: 18, color: C.text2, valign: "middle" });
  }
  rect(s, 12.6, 2.6, 7.4, 7.6, INK, "Panel Malaysia");
  s.addImage({ data: await pixelOrganic(7.4, 2.6, 46, 33, true), x: 12.6, y: 2.6, w: 7.4, h: 2.6, altText: "Seni piksel-organik", objectName: "Seni panel" });
  txt(s, "KONTEKS MALAYSIA", { x: 13.2, y: 5.55, w: 6.3, h: 0.5, fontFace: F.ai, bold: true, fontSize: 16, color: "C4B5FD", charSpacing: 3 });
  txt(s, "Kurikulum Persekolahan 2027 memperkenalkan asas AI, dengan penekanan literasi digital serta penggunaan AI yang selamat & beretika.", { x: 13.2, y: 6.15, w: 6.2, h: 2.4, fontFace: F.human, fontSize: 26, color: C.background1 });
  txt(s, "UNESCO turut menyarankan pendekatan AI yang berpusatkan manusia.", { x: 13.2, y: 8.65, w: 6.2, h: 1.1, fontSize: 16, color: "D6CCFF" });
  source(s, "KPM / Berita RTM (2026); UNESCO (2023)", null, 1, 10.6);

  // ===== 15. Kesimpulan =====
  s = pres.addSlide({ masterName: "COVER", sectionTitle: "Penutup" });
  s.addImage({ data: await pixelOrganic(7.2, 11.25, 72, 21, true), x: 12.8, y: 0, w: 7.2, h: 11.25, altText: "Seni bulatan organik bertukar menjadi piksel", objectName: "Seni penutup" });
  kicker(s, "KESIMPULAN", "C4B5FD", 1, 1.6, 11);
  s.addText([
    { text: "AI", options: { fontFace: F.ai, bold: true, color: "C4B5FD" } },
    { text: " hanya bijak", options: { color: "FFFFFF", breakLine: true } },
    { text: "bila ", options: { color: "FFFFFF" } },
    { text: "kita", options: { color: "FBBF24", italic: true } },
    { text: " bijak.", options: { color: "FFFFFF" } },
  ], { placeholder: "title" });
  txt(s, "AI ialah cermin kepada kecerdasan penggunanya — jadikan ia pembantu, bukan pengganti otak kita.", { x: 1, y: 8.0, w: 10.5, h: 1.3, fontSize: 24, color: "D6CCFF" });
  txt(s, "Sumber: Kestin et al. (Scientific Reports, 2025) · Bastani et al. (PNAS, 2025) · Kosmyna et al. (MIT Media Lab, 2025) · Lee et al. (Microsoft & CMU, CHI 2025) · UNESCO (2023) · KPM Kurikulum 2027 · ClassPoint · Komuniti Malaysia Mendidik",
    { x: 1, y: 9.75, w: 11.2, h: 0.9, fontSize: 12, color: "A99BD8" });

  // ===== 16–19. Hasil kerja (QR + pautan) =====
  const QRCode = require("qrcode");
  async function qr(url) {
    const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: "#140C2EFF", light: "#FFFFFFFF" } });
    return png(svg.replace("<svg ", '<svg width="900" height="900" '));
  }
  layout("SHOWCASE", BG.ink, Object.assign({ fontFace: F.ai, bold: true, color: C.background1 }, std), "A99BD8");
  pres.addSection({ title: "Hasil Kerja" });
  const groups = [
    ["HASIL KERJA  ·  01  ·  LAMAN WEB", "Hasil website", F.ai, fa.FaGlobeAsia, [
      ["Genius Digital", "https://geniusdigital.space"],
      ["Nadwah Pahang", "https://nadwahpahang.org"],
      ["Temu Homestay", "https://temuhomestay.com"]]],
    ["HASIL KERJA  ·  02  ·  APLIKASI AWAM", "Hasil aplikasi awam", F.ai, fa.FaMobileAlt, [
      ["Genius Digital FlashLink", "https://genius-digital-flashlink-40bc9-5effc.web.app"],
      ["Solat Digital MY", "https://solat-digital-my.web.app"],
      ["Lunara Music", "https://lunara-music.web.app"]]],
    ["HASIL KERJA  ·  03  ·  VIDEO", "Hasil video", F.ai, fa.FaTiktok, [
      ["Video 1  ·  @1bnuyazid_", "https://www.tiktok.com/@1bnuyazid_/video/7681382607694859527"],
      ["Video 2  ·  @1bnuyazid_", "https://www.tiktok.com/@1bnuyazid_/video/7675413497844370705"],
      ["Video 3  ·  @permatacamarofficial", "https://www.tiktok.com/@permatacamarofficial/video/7710810358427946258"]]],
  ];
  for (const [kick, title, font, ic, items] of groups) {
    s = pres.addSlide({ masterName: "SHOWCASE", sectionTitle: "Hasil Kerja" });
    kicker(s, kick, "C4B5FD");
    s.addText(title, { placeholder: "title" });
    txt(s, "Imbas kod QR atau klik pautan", { x: 11, y: 0.95, w: 8, h: 1.3, fontSize: 20, color: "D6CCFF", align: "right", valign: "middle" });
    for (let i = 0; i < 3; i++) {
      const [name, url] = items[i], x = 1 + i * 6.1;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.6, w: 4.6, h: 4.6, rectRadius: 0.3, fill: { color: "FFFFFF" }, line: { type: "none" },
        shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 20, offset: 6, angle: 90 }, objectName: "Plat QR " + (i + 1) });
      s.addImage({ data: await qr(url), x: x + 0.35, y: 2.95, w: 3.9, h: 3.9, altText: "Kod QR untuk " + url, objectName: "QR " + name, hyperlink: { url, tooltip: url } });
      txt(s, "0" + (i + 1), { x: x + 4.85, y: 2.5, w: 1.0, h: 0.9, fontFace: F.ai, bold: true, fontSize: 36, color: "FBBF24" });
      s.addImage({ data: await icon(ic, "A78BFA"), x: x + 4.95, y: 3.5, w: 0.6, h: 0.6, altText: "Ikon", objectName: "Ikon " + (i + 1) });
      txt(s, name, { x, y: 7.55, w: 5.6, h: 1.1, fontFace: F.human, fontSize: name.length > 28 ? 24 : name.length > 22 ? 28 : 34, color: C.background1, valign: "bottom" });
      txt(s, [{ text: url, options: { hyperlink: { url, tooltip: "Buka pautan" }, color: "C4B5FD", underline: { style: "sng", color: "C4B5FD" } } }],
        { x, y: 8.8, w: 5.6, h: 1.3, fontSize: url.length > 45 ? 14 : 17, objectName: "Pautan " + (i + 1) });
    }
  }
  // Galeri poster
  s = pres.addSlide({ masterName: "SHOWCASE", sectionTitle: "Hasil Kerja" });
  kicker(s, "HASIL KERJA  ·  04  ·  GAMBAR & POSTER", "C4B5FD");
  s.addText("Hasil gambar & poster", { placeholder: "title" });
  const IMG = "/tmp/claude-0/-home-user-IbnuYazidProject/37f5d641-f76c-50e6-9c26-27c90845cd0b/scratchpad/build/img/";
  const shot = () => ({ type: "outer", color: "000000", opacity: 0.4, blur: 18, offset: 6, angle: 90 });
  const gal = [
    ["3.png", 1, 2.6, 5.51, 7.8, "Poster Dewan Permata Camar — pakej perkahwinan"],
    ["5.png", 6.85, 2.6, 4.8, 4.8, "Poster 1 Rabi'ul Awwal 1448H"],
    ["2.png", 6.85, 7.7, 4.8, 2.7, "Banner hadis anak yatim — Permata Camar"],
    ["1.png", 11.95, 2.6, 7.05, 2.44, "Banner hadis anak yatim — PEKAYA Pahang"],
    ["4.png", 11.95, 5.34, 7.05, 2.44, "Banner SPM 2026 — PEKAYA Pahang"],
  ];
  for (const [f, x, y, w, h, alt] of gal) s.addImage({ path: IMG + f, x, y, w, h, altText: alt, objectName: alt, shadow: shot() });
  txt(s, [
    { text: "Poster & banner untuk ", options: {} },
    { text: "PEKAYA Pahang", options: { bold: true, color: "FBBF24" } },
    { text: " dan ", options: {} },
    { text: "Permata Camar", options: { bold: true, color: "FBBF24" } },
    { text: " — promosi, hadis, ucapan peperiksaan dan sambutan Islam.", options: {} },
  ], { x: 11.95, y: 8.2, w: 7.05, h: 2.0, fontFace: F.human, fontSize: 26, color: C.background1, valign: "bottom" });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
