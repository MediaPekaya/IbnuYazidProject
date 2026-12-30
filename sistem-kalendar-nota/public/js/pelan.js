/* Pelan Percuma / Pro: tetapan, status langganan dan apa yang dibenarkan.
   Tetapan boleh diubah oleh admin (umum/pelan). Status Pro (langganan/{uid}) hanya boleh ditulis oleh admin; firestore.rules menguatkuasakannya, bukan fail ini. */
import { D, F, dok, siar } from './awan.js';
import { PELAN } from './konfig.js';
const no = (v, a) => (Number.isFinite(+v) && +v >= 0 ? +v : a);
export function cfg() { const p = D.pelan || {}, g = p.harga || {}, a = PELAN.harga; return { reka: Array.isArray(p.reka) && p.reka.length ? p.reka : PELAN.reka, fon: Array.isArray(p.fon) && p.fon.length ? p.fon : PELAN.fon, justify: !!p.justify, pautan: !!p.pautan, harga: { bulan: no(g.bulan, a.bulan), tahun: no(g.tahun, a.tahun) } }; }
export const pro = () => D.admin || (!!D.langganan && (!D.langganan.sehingga || D.langganan.sehingga > Date.now()));
export const bolehReka = (id) => !String(id).startsWith('p-') || pro() || cfg().reka.includes(id);
export const bolehFon = (f) => !f || pro() || cfg().fon.includes(f);
export const bolehJustify = () => pro() || cfg().justify;
/* pautan pada teks dan gambar; pautan yang sudah ada dalam nota kekal dan boleh dibuka atau dibuang */
export const bolehPautan = () => pro() || cfg().pautan;
/** templat untuk salinan atau pemulihan nota apabila templat asalnya terkunci */
export const rekaGanti = (id) => (bolehReka(id) ? id : cfg().reka[0]);
export const ringgit = (n) => 'RM' + n.toFixed(2);
/* ---------- kod promo: disimpan di pelayan sahaja, tidak pernah ditulis dalam kod aplikasi ---------- */
export const kemasKod = (s) => String(s || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
/** → { kod, bulan, tahun } (diskaun RM) atau melontar 'tiada' | 'tamat' | 'baharu' | 'talian' */
export async function semakKod(teks) {
  const kod = kemasKod(teks); if (kod.length < 4) throw new Error('tiada'); let s; try { s = await F.getDoc(dok('promo', kod)); } catch (e) { throw new Error(e.code === 'permission-denied' ? 'tiada' : 'talian'); }
  if (!s.exists()) { if (s.metadata.fromCache) throw new Error('talian'); throw new Error('tiada'); } const p = s.data(); if (p.aktif === false || (p.tamat && p.tamat < Date.now())) throw new Error('tamat'); if (p.sejak && (D.profil.dicipta || 0) < p.sejak && !D.admin) throw new Error('baharu');
  return { kod, bulan: no(p.bulan, 0), tahun: no(p.tahun, 0) };
}
export async function salinTeks(t) { try { if (window.KNApp?.salin) { window.KNApp.salin(t); return true; } await navigator.clipboard.writeText(t); return true; } catch { const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; document.body.append(e); e.select(); let v = false; try { v = document.execCommand('copy'); } catch { /* pelayar menolak */ } e.remove(); return v; } }
export { siar };
