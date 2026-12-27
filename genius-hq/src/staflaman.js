// Staf pejabat laman web: 19 orang seorang satu laman, dan seorang penyelia. URL laman disegerakkan ke semua peranti;
// API key kekal dalam peranti ini sahaja (tidak dihantar ke Firestore, sebab simpanan itu boleh dibuka sesiapa yang ada link).
import { LS, SS } from './data.js';
import { LAMAN, PENYELIA } from './datalaman.js';
const L_ = ['lelaki-hakim', 'lelaki-jubah', 'lelaki-adam', 'lelaki-ridak', 'lelaki-hakim', 'lelaki-adam', 'lelaki-kafiyeh'], P_ = ['muslimah-raya', 'muslimah-biru', 'muslimah-salju', 'muslimah-puteri', 'muslimah-sakura'];
let l = 0, p = 0; export const ORANG_LAMAN = [...LAMAN, PENYELIA].map(o => ({ id: o.id, nama: o.nama, laman: o.laman, lelaki: o.lelaki, warna: o.warna, noMeja: o.penyelia ? 25 : o.no, penyelia: !!o.penyelia, watakAsal: o.penyelia ? 'lelaki-ridak' : o.lelaki ? L_[l++ % 7] : P_[p++ % 5], baju: o.penyelia ? '#f3e2b8' : o.lelaki ? ['#cfe0ff', '#ffffff', '#ffe0c2', '#e8f4ee', '#f7d4dc', '#d9f2e4', '#ffffff', '#fbe7a9', '#e6dcff', '#c9ecf5'][l % 10] : '', tugas: o.penyelia ? 'Penyelia pejabat laman web' : 'Jaga ' + o.laman }));
const HIDUP = {}, DATA = {}; let siap = () => { }, sibuk = false;
export const urlLaman = id => (LS('laman') || {})[id] || '', asalUrl = u => { try { return new URL(u).origin; } catch { return ''; } };
// key terikat pada alamat asal masa ia diisi. Kalau URL ditukar dari peranti lain, key lama tidak akan dihantar ke alamat baharu itu
export const kunciLaman = id => { const q = (LS('lamanKunci') || {})[id]; return q && q.asal === asalUrl(urlLaman(id)) ? q.k : ''; };
export function kemasUrl(u) { u = String(u || '').trim(); if (!u) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; let q; try { q = new URL(u); } catch { throw Error('URL tak betul.'); } if (q.protocol !== 'https:') throw Error('URL mesti bermula dengan https://'); if (q.username || q.password) throw Error('Jangan letak kata laluan dalam URL.'); return q.href.slice(0, 160); }
export function simpanLaman(id, url, key) {
  const A = LS('laman') || {}, K = LS('lamanKunci') || {}; if (url) A[id] = url; else delete A[id]; if (key && url) K[id] = { k: key, asal: asalUrl(url) }; else if (!url || K[id]?.asal !== asalUrl(url)) delete K[id];
  SS('laman', Object.keys(A).length ? A : null); SS('lamanKunci', Object.keys(K).length ? K : null); delete HIDUP[id]; delete DATA[id]; siap(); return semakSatu(id).then(siap);
}
// keadaan sebenar: laman menjawab atau tidak. Dengan API key, jawapan JSON dibaca terus dan angka sebenarnya keluar di TV
async function semakSatu(id) {
  const u = urlLaman(id), k = kunciLaman(id); if (!u) { delete HIDUP[id]; delete DATA[id]; return; } if (!navigator.onLine) return; const had = () => AbortSignal.timeout?.(15000);
  try { await fetch(u, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: had() }); HIDUP[id] = true; } catch { HIDUP[id] = false; } delete DATA[id]; if (!k || !HIDUP[id]) return;
  for (const h of [{ Authorization: 'Bearer ' + k }, { 'X-Api-Key': k }]) try { const r = await fetch(u, { headers: h, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error', signal: had() }); if (!r.ok) continue; const j = await r.json(), L = ringkas(j); if (L.length) { DATA[id] = L; return; } } catch { }
}
// ambil sampai tiga nombor daripada jawapan API, terus dengan nama medannya. Tiada angka rekaan
export function ringkas(j) { const L = [], cari = (o, n) => { if (L.length > 2 || !o || typeof o !== 'object' || n > 2) return; if (Array.isArray(o)) { if (!L.length) L.push(['rekod', o.length]); return; } for (const [k, v] of Object.entries(o)) { if (L.length > 2) return; if (typeof v === 'number' && Number.isFinite(v) && !/id$|time|stamp|code|status|versi|lat|lon/i.test(k)) L.push([k.replace(/_/g, ' ').slice(0, 14), v]); else if (Array.isArray(v)) L.push([k.replace(/_/g, ' ').slice(0, 14), v.length]); else cari(v, n + 1); } }; cari(j, 0); return L; }
export async function semakSemua() { if (sibuk || document.hidden) return; sibuk = true; try { const I = ORANG_LAMAN.map(o => o.id).filter(urlLaman); await Promise.all([0, 1, 2, 3].map(async () => { while (I.length) await semakSatu(I.shift()); })); } finally { sibuk = false; } siap(); }
export const keadaanLaman = id => !urlLaman(id) ? '' : HIDUP[id] === true ? 'Dalam talian' : HIDUP[id] === false ? 'Tak dapat dicapai' : 'Sedang disemak';
// isi TV dan papan nama di setiap bilik
export function lukisSemuaLaman(W, nama) { const L = LAMAN.map(o => ({ ...o, nama: nama(o), url: urlLaman(o.id), hidup: HIDUP[o.id], data: DATA[o.id] })); L.penyelia = { nama: nama(PENYELIA) }; W.pj.zon.web.tulisLaman(L); }
export function mulaLaman(f) { siap = f; siap(); semakSemua(); setInterval(semakSemua, 3e5); document.addEventListener('visibilitychange', () => { if (!document.hidden) semakSemua(); }); }
