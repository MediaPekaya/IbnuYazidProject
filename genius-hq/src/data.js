// Data sebenar dari OpenBot melalui penghantar baca-sahaja. Kunci kekal dalam pelayar ini sahaja.
const RELAY = 'http://localhost:47821/'; // program kecil di PC pengguna (pc/hq.ps1), baca sahaja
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

export class Sambungan {
  constructor(cb) { this.cb = cb; this.siri = 0; this.nama = LS('nama') || {}; this.gagal = 0; }
  get kunci() { return LS('kunci'); }
  static urai(url, kunci) { const m = String(url).match(/(mcp-[A-Za-z0-9_-]{10,80})/); const k = String(kunci).trim().replace(/^(Authorization:\s*)?Bearer\s+/i, ''); if (!m) throw Error('Alamat MCP tak betul. Ia bermula dengan https://signal.openbot.run/v1/mcp/mcp-…'); if (k.length < 12 || /\s/.test(k)) throw Error('Kunci tak lengkap.'); return { id: m[1], k }; }
  async panggil(alat, arg = {}, c = this.kunci) {
    if (!/Windows/i.test(navigator.userAgent)) throw Error('Mesej sebenar dibaca oleh PC Windows kau. Log masuk akaun yang sama di PC dan di peranti ini (Tetapan > Akaun & peranti), dan ia keluar di sini juga.');
    let r; try { r = await fetch(RELAY, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.k, 'X-Hq-Mcp': c.id }, body: JSON.stringify({ alat, arg }), signal: AbortSignal.timeout?.(20000), referrerPolicy: 'no-referrer', cache: 'no-store' }); } catch { throw Error('Program Genius HQ di PC ni tak dijumpai. Pasang dulu, dan tekan Benarkan kalau pelayar minta akses rangkaian tempatan. Mesej sebenar hanya keluar di PC yang ada program tu.'); }
    if (r.status === 401 || r.status === 403) throw Object.assign(Error('Kunci ditolak oleh OpenBot.'), { tolak: 1 }); if (!r.ok) throw Error('OpenBot tak menjawab (' + r.status + ').'); const j = await r.json(); if (j.error || j.result?.isError) throw Error(j.error?.message || j.result?.content?.[0]?.text || 'Ralat OpenBot'); return j.result.structuredContent || {};
  }
  async uji(c) { const s = await this.panggil('list_channels', {}, c); if (!s.channels?.length) throw Error('Kunci betul, tapi tiada channel yang dikongsi. Tick channel Genius Digital HQ semasa buat sambungan.'); return s.channels; }
  mula() { this.henti(); this.sudah = true; this.dekat = false; if (!this.kunci) { if (!this.pakaiAwan()) this.cb.status('tiada'); return; } if (!this.pakaiAwan()) this.cb.status('sambung'); this.hidup = true; this.pusing(); }
  henti() { this.hidup = false; clearTimeout(this.tm); }
  async pusing() {
    if (!this.hidup) return; try { await this.ambil(); this.gagal = 0; if (this.hidup) { this.dekat = true; this.cb.status('live'); } } catch (e) { this.gagal++; this.dekat = false; if (!this.pakaiAwan()) this.cb.status(e.tolak ? 'tolak' : 'putus', e.message); }
    if (this.hidup) this.tm = setTimeout(() => this.pusing(), Math.min(120000, (document.hidden ? 45000 : 6000) * Math.pow(1.7, Math.min(5, this.gagal))));
  }
  // salinan daripada PC melalui akaun: dipakai bila peranti ini sendiri tidak nampak OpenBot
  terimaAwan(o) { this.awan = o; if (this.sudah && !this.dekat) { if (!this.pakaiAwan()) this.cb.status(this.kunci ? 'sambung' : 'tiada'); } }
  pakaiAwan() {
    const o = this.awan; if (!o) return false; clearTimeout(this.tl); this.tl = setTimeout(() => { if (!this.dekat) this.pakaiAwan(); }, 60000);
    const baru = o.mesej.filter(x => x.siri > this.siri), awal = !this.siri; this.cb.ahli(o.ahli); if (o.mesej.length) this.siri = Math.max(this.siri, o.mesej[o.mesej.length - 1].siri); if (baru.length) this.cb.mesej(baru, awal);
    this.cb.status(Date.now() - o.pada < 72e4 ? 'awan' : 'lama', o.pada); return true;
  }
  async ambil() {
    const n = this.kali = (this.kali || 0) + 1;
    if (n % 5 === 1) { const [c, a] = await Promise.all([this.panggil('list_channels'), this.panggil('list_agents').catch(() => ({ agents: [] }))]); const ch = c.channels?.find(x => /genius/i.test(x.name)) || c.channels?.[0]; if (!ch) throw Error('Tiada channel dikongsi.'); this.ch = ch; for (const x of a.agents || []) this.nama[x.id] = { nama: x.name, tugas: x.title || '' }; }
    const m = await this.panggil('read_channel', { channelId: this.ch.id, limit: 30 }), ms = (m.messages || []).sort((a, b) => a.sequence - b.sequence);
    // ahli yang kunci tak nampak namanya: padankan dengan nama penulis mesej
    const ahli = this.ch.members.map(x => x.agentId), tahu = new Set(ahli.map(i => this.nama[i]?.nama).filter(Boolean)), tiada = ahli.filter(i => !this.nama[i]), penulis = [...new Set(ms.map(x => x.author))].filter(x => x && !tahu.has(x) && !/^(you|owner|user|anda|bos)$/i.test(x) && !/^MCP/i.test(x)); if (tiada.length === 1 && penulis.length === 1) this.nama[tiada[0]] = { nama: penulis[0], tugas: '' }; SS('nama', this.nama);
    const orang = ahli.map(i => ({ id: i, nama: this.nama[i]?.nama || 'Agent ' + i.slice(-4).toUpperCase(), tugas: this.nama[i]?.tugas || 'Ahli baru', ketua: i === this.ch.leadAgentId })); this.cb.ahli(orang); this.cb.salin?.({ ahli: orang, mesej: ms.filter(x => x.text?.trim()).map(x => ({ siri: x.sequence, siapa: x.author, teks: bersih(x.text).slice(0, 2000), masa: x.createdAt })) });
    const baru = ms.filter(x => x.sequence > this.siri && x.text?.trim()).map(x => ({ siri: x.sequence, siapa: x.author, teks: bersih(x.text), masa: x.createdAt })), awal = !this.siri; if (ms.length) this.siri = Math.max(this.siri, ms[ms.length - 1].sequence); if (baru.length) this.cb.mesej(baru, awal);
  }
}
