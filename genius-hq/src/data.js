const EMU = location.hostname === 'localhost' && localStorage.emu === '1', PC = 'http://localhost:47821'; // program kecil di PC yang ada OpenBot (pc/hq.ps1)
export const diPC = /Windows/i.test(navigator.userAgent);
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

// Semua peranti, PC sekali, ambil mesej dari Firebase (office/saluran). Program di PC yang ada OpenBot menghantarnya di belakang tabir; office tak perlu terbuka di situ.
export class Sambungan {
  constructor(cb) { this.cb = cb; this.siri = 0; this.ada = false; this.pc = ''; }
  static urai(url, kunci) { const m = String(url).match(/(mcp-[A-Za-z0-9_-]{10,80})/); const k = String(kunci).trim().replace(/^(Authorization:\s*)?Bearer\s+/i, ''); if (!m) throw Error('Alamat MCP tak betul. Ia bermula dengan https://signal.openbot.run/v1/mcp/mcp-…'); if (k.length < 12 || /\s/.test(k)) throw Error('Kunci tak lengkap.'); return { id: m[1], k }; }
  async program(laluan, isi = {}) {
    let r, j; try { r = await fetch(PC + laluan, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi), signal: AbortSignal.timeout?.(25000), referrerPolicy: 'no-referrer', cache: 'no-store' }); j = await r.json(); } catch { throw Object.assign(Error('Program Genius HQ di PC ni tak menjawab.'), { tiada: 1 }); }
    if (!r.ok) throw Error(j.ralat || 'lama'); return j;
  }
  // PC sahaja: tengok program ada atau tidak, dan serahkan kunci yang dah tersimpan dalam pelayar ini
  async semak() {
    if (!diPC || this.menyemak) return; this.menyemak = true; clearTimeout(this.ts); const dulu = this.pc;
    try { const h = await this.program('/hal'), k = LS('kunci'); this.pc = 'ok'; this.diprogram = h.ada; if ((!h.ada || h.keadaan === 'tolak') && k?.k && this.dihantar !== k.k) { this.dihantar = k.k; try { await this.program('/kunci', { ...k, nama: LS('nama') || {} }); this.diprogram = true; } catch { } } }
    catch (e) { this.pc = e.tiada ? 'tiada' : 'lama'; }
    this.menyemak = false; if (dulu !== this.pc) this.cb.pc?.(); this.ts = setTimeout(() => this.semak(), this.pc === 'ok' ? 600000 : 20000); if (this.sudah) this.kira();
  }
  async simpan(c) { const j = await this.program('/kunci', { ...c, nama: LS('nama') || {} }); SS('kunci', c); this.diprogram = true; this.kira(); return j; }
  mula() { this.sudah = true; if (new URLSearchParams(location.search).get('uji') && !EMU) { this.cb.status('tiada'); return; } this.semak(); this.kira(); this.baca(); clearInterval(this.ti); this.ti = setInterval(() => this.kira(), 20000); }
  terima(o) { const dulu = this.o; this.o = o; this.dapat = true; this.tiba = dulu && o && dulu.hidup !== o.hidup ? Date.now() : this.tiba; if (this.sudah) { this.baca(); this.kira(); } }
  baca() {
    const o = this.o; if (!o?.isi || o.isi === this.akhir) return; let j; try { j = JSON.parse(o.isi); } catch { return; } this.akhir = o.isi; if (!Array.isArray(j.ahli) || !Array.isArray(j.mesej)) return;
    const S = (x, n) => String(x ?? '').slice(0, n); this.cb.ahli(j.ahli.slice(0, 60).filter(x => x?.id && x.nama).map(x => ({ id: S(x.id, 64), nama: S(x.nama, 40), tugas: S(x.tugas, 60), ketua: !!x.ketua })));
    const ms = j.mesej.slice(-40).filter(x => +x?.siri && x.teks).map(x => ({ siri: +x.siri, siapa: S(x.siapa, 60), teks: bersih(S(x.teks, 2500)), masa: x.masa })), baru = ms.filter(x => x.siri > this.siri), awal = !this.siri;
    if (ms.length) this.siri = Math.max(this.siri, ms[ms.length - 1].siri); if (baru.length) this.cb.mesej(baru, awal);
  }
  // 'hidup' ialah tanda setiap minit dari program PC. Jam peranti boleh lari, jadi tanda yang baru tiba dikira ikut masa ia tiba.
  kira() {
    const o = this.o; this.ada = !!o || !!this.diprogram; const segar = o && (Date.now() - (this.tiba || 0) < 150000 || Math.abs(Date.now() - o.hidup) < 150000), s = !this.dapat || !o && this.diprogram ? 'sambung' : !o ? 'tiada' : !segar ? 'pctutup' : o.keadaan === 'ok' ? 'live' : o.keadaan === 'tolak' ? 'tolak' : 'lama';
    this.cb.status(s, o?.pada);
  }
}
