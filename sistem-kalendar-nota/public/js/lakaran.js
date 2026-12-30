/* Gambar kertas dan lakaran siap jana (alat/lakaran.mjs) daripada enjin yang sama. Skrin, senarai, PDF dan cetakan guna gambar yang sama, jadi hasilnya sentiasa serupa. */
import { h, muatImej } from './ui.js';
/* naikkan VL setiap kali gambar dijana semula: webp disimpan kekal oleh service worker */
const VL = 2;
export const KERTAS_W = 1920, KERTAS_H = 2715;
export const urlKertas = (id) => `aset/kertas/${id}.webp?${VL}`, urlLakar = (id, mod = 'kertas') => `aset/lakaran/${id}-${mod === 'latar' ? 'l' : 'k'}.webp?${VL}`;
/** <img> lakaran kecil: dimuat hanya apabila hampir kelihatan, dinyahkod di luar laluan utama */
export const lakar = (id, mod = 'kertas', kelas = '') => { const [w, t] = mod === 'latar' ? [720, 450] : [640, 905]; return h('img' + kelas, { loading: 'lazy', decoding: 'async', width: w, height: t, alt: '', draggable: false, src: urlLakar(id, mod) }); };
/* templat baharu ialah gambar siap: jika belum pernah dimuat dan tiada internet, guna kertas polos bertepi warna templat. Gambar sebenar dicuba semula pada bukaan seterusnya. */
async function kertasPolos(id) { const { cariReka } = await import('./reka-senarai.js'), r = cariReka(id), c = h('canvas', { width: 960, height: 1358 }), g = c.getContext('2d'), w = g.createLinearGradient(0, 0, 960, 0); r.jalur.forEach((x, i) => w.addColorStop(i, x)); g.fillStyle = '#fffefb'; g.fillRect(0, 0, 960, 1358); g.fillStyle = w; g.fillRect(0, 0, 960, 34); g.fillRect(0, 1324, 960, 34); const b = await new Promise((ok) => c.toBlob(ok, 'image/png')); return { src: URL.createObjectURL(b), i: c }; }
/** gambar kertas penuh: {src, i}. Luar talian dan belum pernah dimuat → dilukis oleh enjin. */
const ada = new Map();
export function kertasSedia(id) {
  if (!ada.has(id)) { if (ada.size > 3) ada.delete(ada.keys().next().value); ada.set(id, (async () => { try { const i = await muatImej(urlKertas(id)); await i.decode().catch(() => {}); return { src: i.src, i }; } catch { ada.delete(id); if (id.startsWith('p-')) return kertasPolos(id); const [{ pegun }, { sediaReka }] = await Promise.all([import('./latar.js'), import('./dokumen.js')]); await sediaReka(id); const c = pegun(id, 1280, 1810), b = await new Promise((r) => c.toBlob(r, 'image/webp', .92)); const src = URL.createObjectURL(b); return { src, i: c }; } })()); }
  return ada.get(id);
}
