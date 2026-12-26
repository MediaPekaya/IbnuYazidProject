// Ayat sembang santai (simulasi) dan belon dialog gaya manga.
export const SEMBANG = [
  [['a', 'Eh, kau dah makan ke belum?'], ['b', 'Belum lagi! Kerja banyak sangat.'], ['a', 'Jom pantri. Aku belanja nasi goreng!'], ['b', 'SERIUS?! Jom jom jom!', 'jerit']],
  [['a', 'Idea semalam tu aku suka lah.'], ['b', 'Yang mana satu?'], ['a', 'Yang kau lukis atas tisu tu.'], ['b', 'Hahaha! Itu pun kau simpan?', 'gelak']],
  [['a', 'Kopi kali ini sedap betul.'], ['b', 'Aku yang bancuh tadi.'], ['a', 'Patutlah pahit macam deadline!', 'gelak'], ['b', 'WOI!', 'jerit']],
  [['a', 'Kau perasan tak langit hari ini?'], ['b', 'Cantik kan. Macam dalam anime.'], ['a', 'Kita ni memang dalam anime pun.'], ['b', 'Eh... betul juga.', 'fikir']],
  [['a', 'Boleh tolong semak kerja aku nanti?'], ['b', 'Boleh. Hantar je, aku tengok.'], ['a', 'Terima kasih! Kau memang terbaik.'], ['b', 'Hehe, sama-sama.']],
  [['a', 'Tadi aku tertidur kejap.'], ['b', 'Aku tahu. Kau berdengkur.'], ['a', 'MANA ADA!', 'jerit'], ['b', 'Hahaha, aku ada rakaman!', 'gelak']],
  [['a', 'Apa plan kau lepas kerja?'], ['b', 'Regangkan badan, lepas tu baca buku.'], ['a', 'Rajinnya. Aku nak tengok kucing.'], ['b', 'Kucing pun penting.']],
  [['a', 'Jom regang badan sekejap.'], ['b', 'Betul, pinggang dah berbunyi.'], ['a', 'Umur kau berapa bulan je pun!', 'gelak'], ['b', 'Umur robot kira lain!', 'jerit']],
  [['a', 'Bos ada mesej tak?'], ['b', 'Belum. Kita siap sedia je.'], ['a', 'Ok. Meja aku pun dah kemas.'], ['b', 'Bagus. Semangat!', 'jerit']],
  [['a', 'Kalau dapat cuti, kau nak pergi mana?'], ['b', 'Pantai. Nak dengar bunyi ombak.'], ['a', 'Laptop tinggal tau.'], ['b', 'Yang itu susah sikit...', 'fikir']],
];
export const KATA = {
  makan: ['Sedapnya~', 'Nyam nyam!', 'Perut dah senyum.'], minum: ['Ahh, segar!', 'Kopi dulu, baru laju.'], tidur: ['Ngantuknya... rehat sekejap.', 'Lima minit je...'], bangun: ['Fuh, segar balik!', 'Selamat pagi dunia!'],
  regang: ['Regang sikit, lenguh.', 'Satu, dua, tiga!'], kerja: ['Fokus, fokus.', 'Hmm, bahagian ini boleh kemas lagi.', 'Sikit lagi siap!'], tingkap: ['Cantiknya bandar dari sini.', 'Tarik nafas panjang~'], papan: ['Catat dulu, nanti lupa.', 'Hah, dapat idea!'], santai: ['Duduk sekejap.', 'Sofa ini bahaya, sedap sangat.'], masuk: ['Hai semua! Aku ahli baru!'], sambut: ['Selamat datang!', 'Wah, kawan baru!', 'Jom, aku tunjuk meja kau!'],
};
export const pilih = a => a[Math.floor(Math.random() * a.length)];
const el = (k, c, t) => { const e = document.createElement(k); if (c) e.className = c; if (t != null) e.textContent = t; return e; };

export class Belon {
  constructor(wadah) { this.w = wadah; this.a = []; }
  // gaya: biasa | jerit | gelak | fikir | live
  buat(ag, teks, gaya = 'biasa', lama) {
    this.buang(ag); const live = gaya === 'live', b = el('div', 'belon ' + gaya), n = el('span', 'nm', ag.nama); b.style.transform = 'scale(0)'; n.style.background = ag.warna; const p = el('p'); if (live) b.append(el('i', 'tanda', 'DARI CHANNEL')); b.append(n, p); this.w.append(b);
    teks = teks.length > 190 ? teks.slice(0, 186).replace(/\s+\S*$/, '') + '…' : teks; const kl = live ? 55 : 26, taip = teks.length / kl;
    p.append(el('span', 'nampak'), el('span', 'sorok', teks)); const o = { ag, b, p, teks, t: 0, kl, taip, tamat: lama || taip + 1.5 + teks.length * .028, n: 0 }; this.a.push(o); if (gaya !== 'fikir') ag.badan.cakap = 1; ag.belon = o; return o;
  }
  buang(ag) { const o = ag.belon; if (o) { o.b.remove(); this.a = this.a.filter(x => x !== o); ag.belon = null; ag.badan.cakap = 0; } }
  sfx(ag, teks, warna = '#ff4f8b') { const e = el('div', 'sfx', teks); e.style.color = warna; e.style.transform = 'scale(0)'; e.style.setProperty('--r', (Math.random() * 24 - 12) + 'deg'); this.w.append(e); this.a.push({ ag, b: e, t: 0, tamat: 1.25, sfx: 1, dx: Math.random() * 50 - 25 }); }
  maju(dt, papar) {
    const kotak = [];
    for (const o of [...this.a]) { o.t += dt; if (!o.sfx) { const n = Math.min(o.teks.length, Math.floor(o.t * o.kl)); if (n !== o.n) { o.n = n; o.p.children[0].textContent = o.teks.slice(0, n); o.p.children[1].textContent = o.teks.slice(n); } if (o.t > o.taip) o.ag.badan.cakap = 0; }
      if (o.t > o.tamat) { o.b.remove(); this.a = this.a.filter(x => x !== o); if (o.ag.belon === o) o.ag.belon = null; continue; }
      const s = papar(o.ag, o.sfx ? .16 : .3); o.b.style.display = s ? '' : 'none'; if (!s) continue;
      if (o.sfx) { o.b.style.transform = `translate(${s.x + o.dx}px,${s.y - 10 - o.t * 34}px) translate(-50%,-100%) rotate(var(--r)) scale(${Math.min(1, o.t * 7)})`; o.b.style.opacity = Math.min(1, (o.tamat - o.t) * 3); continue; }
      const w = o.b.offsetWidth, h = o.b.offsetHeight; let x = Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, s.x)), y = Math.max(h + 74, s.y); for (const k of kotak) if (Math.abs(k.x - x) < (k.w + w) / 2 && y > k.y - k.h - 12 && y - h < k.y + 12) y = Math.max(h + 74, k.y - k.h - 20); kotak.push({ x, y, w, h });
      o.b.style.setProperty('--ekor', Math.max(-w / 2 + 26, Math.min(w / 2 - 26, s.x - x)) + 'px'); const sk = Math.min(1, o.t * 6), e = sk < 1 ? 1 + Math.sin(sk * 3.14) * .12 : 1; o.b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${sk * e})`; o.b.style.opacity = Math.min(1, (o.tamat - o.t) * 5); }
  }
}
