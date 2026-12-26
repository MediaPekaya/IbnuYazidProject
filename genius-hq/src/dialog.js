// Belon dialog gaya manga. Ayat dalam belon hanyalah mesej sebenar dari channel.
export const pilih = a => a[Math.floor(Math.random() * a.length)];
// pecahkan mesej panjang jadi beberapa belon ikut ayat
export function pecah(t, had = 170, maks = 4) { const L = []; let k = ''; for (const a of t.match(/[^.!?…]+[.!?…]*\s*/g) || [t]) { for (const s of a.length > had ? a.match(new RegExp(`.{1,${had - 10}}(\\s|$)`, 'g')) || [a] : [a]) { if ((k + s).length > had && k) { L.push(k.trim()); k = ''; } k += s; } } if (k.trim()) L.push(k.trim()); if (L.length > maks) { L.length = maks; L[maks - 1] += ' Selebihnya dalam Mesej.'; } return L; }
const el = (k, c, t) => { const e = document.createElement(k); if (c) e.className = c; if (t != null) e.textContent = t; return e; };

export class Belon {
  constructor(wadah) { this.w = wadah; this.a = []; }
  // gaya: biasa | jerit | gelak | fikir | live
  buat(ag, teks, gaya = 'biasa', lama) {
    this.buang(ag); const live = gaya === 'live', b = el('div', 'belon ' + gaya), n = el('span', 'nm', ag.label || ag.nama); b.style.transform = 'scale(0)'; n.style.background = ag.warna; const p = el('p'); if (live) b.append(el('i', 'tanda', 'DARI CHANNEL')); b.append(n, p); this.w.append(b);
    const kl = live ? 55 : 26, taip = teks.length / kl;
    p.append(el('span', 'nampak'), el('span', 'sorok', teks)); const o = { ag, b, p, teks, t: 0, kl, taip, tamat: lama || taip + 1.5 + teks.length * .028, n: 0, tajuk(x) { if (x && live) b.querySelector('.tanda').textContent = x; } }; this.a.push(o); if (gaya !== 'fikir') ag.badan.cakap = 1; ag.belon = o; return o;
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
