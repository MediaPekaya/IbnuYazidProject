/* Kad ucapan bergambar daripada admin (contoh Selamat Tahun Baru): keluar sekali apabila aplikasi dibuka, kemudian kekal dalam peti
   notifikasi. Gambarnya disimpan dalam dokumen notis (pengguna yang log masuk sahaja) dan dilukis sebagai latar, bukan <img>:
   tiada butang muat turun, tiada pautan fail dan tiada menu "Simpan gambar" apabila ditekan lama. Tangkapan skrin tidak boleh disekat. */
import { D, dengar, slot } from './awan.js';
import { h, $, butang, helaian, adaHelaian } from './ui.js';
import { _t, KOD } from './bahasa.js';
import { ambil, bukaBaharu, dilihat } from './makluman.js';
const kunci = () => 'kn_ucapan' + slot, TEMPOH = 10 * 864e5;
export const adaGambar = (x) => x?.jenis === 'ucapan' && /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(x.gb || '');
const teks = (x) => x[KOD] || x.ms || x.en;
export function gambarUcapan(x, tekan) { const e = h('div.ucapan-gambar', { role: 'button', tabIndex: 0, 'aria-label': _t`Lihat kad ucapan: ${teks(x).tajuk}`, onclick: tekan, onkeydown: (q) => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); tekan(); } }, oncontextmenu: (q) => q.preventDefault() }); e.style.backgroundImage = `url("${x.gb}")`; return e; }
/** seluruh skrin; pada telefon yang ditegakkan kad diputar supaya tulisannya besar */
function besarkan(x) { const s = helaian({ lebar: 4000, kelas: '.ucapan-besar', isi: gambarUcapan(x, () => s.tutup()) }); }
export function bukaUcapan(x) {
  if ($('.helai.ucapan')) return; if (x.masa > (+localStorage[kunci()] || 0)) localStorage[kunci()] = x.masa; const t = teks(x);
  const s = helaian({ lebar: 780, kelas: '.ucapan', isi: [gambarUcapan(x, () => besarkan(x)), h('h3', t.tajuk), h('p', t.isi), butang('semak', _t('Terima kasih'), () => s.tutup(), '.penuh.utama')] });
}
/* keluar sendiri sekali bagi setiap akaun, tanpa mengganggu pengguna yang sedang menulis atau membuka helaian lain */
let ke = 0; function tunjuk(ms = 2200) {
  clearTimeout(ke); ke = setTimeout(() => {
    if (!D.sedia) return; const x = [...D.notis.values()].filter((q) => adaGambar(q) && q.masa > (+localStorage[kunci()] || 0) && Date.now() - q.masa < TEMPOH).sort((a, b) => b.masa - a.masa)[0];
    if (!x || Date.now() - (D.profil.dicipta || 0) < 6e5) return; if (document.hidden || adaHelaian() || $('.editor')) return tunjuk(); bukaUcapan(x);
  }, ms);
}
dengar('notis', () => tunjuk());
/** notifikasi kemas kini atau ucapan ditekan pada bar notifikasi */
export async function bukaMakluman(id) {
  const L = await ambil(), x = id ? L.find((q) => q.id === id) : L[0]; if (!x?.ucapan) return bukaBaharu(); dilihat(x.id);
  for (let i = 0; i < 40; i++) { const n = D.notis.get('kk-' + x.id); if (n) return adaGambar(n) ? bukaUcapan(n) : undefined; await new Promise((r) => setTimeout(r, 250)); }
}
