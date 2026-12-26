const EMU = location.hostname === 'localhost' && localStorage.emu === '1', PELAYAN = EMU ? 'http://localhost:47822/' : '/api/hq';
const LS = k => { try { return JSON.parse(localStorage.getItem('hq_' + k)); } catch { return null; } }, SIMPAN = [], SS = (k, v) => { try { const n = 'hq_' + k, s = v == null ? null : JSON.stringify(v); if (s === localStorage.getItem(n)) return; s == null ? localStorage.removeItem(n) : localStorage.setItem(n, s); } catch { return; } SIMPAN.forEach(f => f(k)); };
// minta pelayar jangan buang simpanan ini sendiri bila ruang peranti sempit
const kekalkan = () => { try { navigator.storage?.persist?.().catch(() => { }); } catch { } };
// butang buang: perlu ditekan dua kali supaya sambungan tak terpadam sebab tersilap tekan
const duaKali = (b, f) => { const asal = b.textContent; let tm; b.onclick = () => { if (tm) { clearTimeout(tm); tm = 0; b.textContent = asal; f(); return; } b.textContent = 'Betul nak buang? Tekan sekali lagi'; tm = setTimeout(() => { tm = 0; b.textContent = asal; }, 5000); }; };
export { LS, SS, SIMPAN, kekalkan, duaKali };
export const ASAL = [
  { id: 'ketua', nama: 'Ketua Pejabat', tugas: 'Agih kerja dan gabung laporan' }, { id: 'admin', nama: 'Admin', tugas: 'Jadual, fail dan dokumen' }, { id: 'marketing', nama: 'Marketing', tugas: 'Ayat jualan dan kempen' },
  { id: 'penyelidik', nama: 'Penyelidik', tugas: 'Cari maklumat dan sumber' }, { id: 'media', nama: 'Media', tugas: 'Poster, video dan suara' }, { id: 'thalhah', nama: 'Thalhah', tugas: 'Ahli pasukan' },
];
export const bersih = s => String(s || '').replace(/```[\s\S]*?```/g, ' (kod) ').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>|]+/g, '').replace(/^\s*[-•]\s*/gm, '').replace(/[A-Z]:\\\S+/g, '(fail)').replace(/\s+/g, ' ').trim();

// Semua peranti ambil mesej dari pelayan yang sama (fungsi/index.js). Tiada peranti utama, dan PC office tak perlu terbuka.
export class Sambungan {
  constructor(cb) { this.cb = cb; this.gagal = 0; this.kosong(); }
  kosong() { this.siri = 0; this.v = ''; this.ada = !!LS('kunci'); }
  static urai(url, kunci) { const m = String(url).match(/(mcp-[A-Za-z0-9_-]{10,80})/); const k = String(kunci).trim().replace(/^(Authorization:\s*)?Bearer\s+/i, ''); if (!m) throw Error('Alamat MCP tak betul. Ia bermula dengan https://signal.openbot.run/v1/mcp/mcp-…'); if (k.length < 12 || /\s/.test(k)) throw Error('Kunci tak lengkap.'); return { id: m[1], k }; }
  async minta(q, isi) {
    let r, j; try { r = await fetch(PELAYAN + q, { method: isi ? 'POST' : 'GET', headers: isi ? { 'Content-Type': 'application/json' } : undefined, body: isi && JSON.stringify(isi), signal: AbortSignal.timeout?.(30000), referrerPolicy: 'no-referrer', cache: 'no-store' }); j = await r.json(); } catch { throw Error('Tiada internet atau pelayan sibuk.'); }
    if (!r.ok) throw Object.assign(Error(j.ralat || 'Pelayan sibuk.'), { tolak: j.tolak || r.status === 400 }); return j;
  }
  // simpan sekali dari mana-mana peranti; semua peranti terus dapat
  async simpan(c) { const j = await this.minta('', { ...c, nama: LS('nama') || {} }); SS('kunci', c); this.kosong(); this.ada = true; this.mula(); return j; }
  mula() { this.henti(); if (new URLSearchParams(location.search).get('uji') && !EMU) { this.cb.status('tiada'); return; } this.hidup = true; if (!this.v) this.cb.status('sambung'); this.pusing(); }
  henti() { this.hidup = false; clearTimeout(this.tm); this.n = (this.n || 0) + 1; }
  segera() { if (this.hidup && !this.sibuk) { clearTimeout(this.tm); this.pusing(); } }
  async pusing() {
    const n = this.n; this.sibuk = true; try { const o = await this.minta('?v=' + this.v); if (n !== this.n) return; await this.terima(o); this.gagal = 0; } catch (e) { if (n !== this.n) return; this.gagal++; if (this.gagal > 1) this.cb.status('putus', e.message); } finally { if (n === this.n) this.sibuk = false; }
    if (this.hidup && n === this.n) this.tm = setTimeout(() => this.pusing(), this.gagal ? Math.min(120000, 6000 * 1.7 ** Math.min(6, this.gagal)) : document.hidden ? 60000 : Date.now() - (this.akhir || 0) < 6e5 ? 8000 : 20000);
  }
  async terima(o) {
    // peranti yang masih menyimpan kunci dari versi lama: naikkan sendiri, sekali sahaja
    const lama = LS('kunci'); if ((!o.ada || o.keadaan === 'tolak') && lama?.k && this.dihantar !== lama.k) { this.dihantar = lama.k; try { await this.minta('', { ...lama, nama: LS('nama') || {} }); this.ada = true; this.cb.status('sambung'); return; } catch { } }
    this.ada = o.ada; if (o.ahli) { this.v = o.v; this.cb.ahli(o.ahli); const ms = o.mesej.map(x => ({ ...x, teks: bersih(x.teks) })), baru = ms.filter(x => x.siri > this.siri), awal = !this.siri; if (ms.length) { this.siri = Math.max(this.siri, ms[ms.length - 1].siri); this.akhir = +new Date(ms[ms.length - 1].masa) || 0; } if (baru.length) this.cb.mesej(baru, awal); }
    this.pada = o.pada; this.cb.status(!o.ada ? 'tiada' : o.keadaan === 'ok' ? 'live' : o.keadaan === 'tolak' ? 'tolak' : 'lama', o.pada);
  }
}
