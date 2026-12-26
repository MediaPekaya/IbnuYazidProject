// Satu akaun, semua peranti sama. Tetapan yang diubah di satu peranti sampai ke peranti lain serta-merta.
// Setiap tetapan ada cap masa; yang terbaru menang. Peranti yang baru log masuk ikut apa yang sudah ada dalam akaun.
import { LS, SS, SIMPAN } from './data.js';
export const KONGSI = ['bos', 'label', 'jawatan', 'watak', 'kend', 'jantina', 'tambah', 'masa', 'solatApi', 'kunci'];
export const AKAUN = { email: '', sedia: false, masa: 0, ralat: '' };
let A, uid = '', cb, tm, dah = false, akhir = '', pada = 0; const beratur = new Set(), mentah = k => { try { return localStorage.getItem('hq_' + k); } catch { return null; } }, letak = (k, v) => { try { v == null ? localStorage.removeItem('hq_' + k) : localStorage.setItem('hq_' + k, v); } catch { } };
SIMPAN.push(k => { if (!KONGSI.includes(k)) return; const c = LS('cap') || {}; c[k] = Math.max(Date.now(), (c[k] || 0) + 1); SS('cap', c); if (dah) { beratur.add(k); clearTimeout(tm); tm = setTimeout(hantar, 400); } });
async function hantar() {
  if (!uid || !beratur.size) return; const c = LS('cap') || {}, K = [...beratur], d = {}, t = {}; beratur.clear(); for (const k of K) { d[k] = mentah(k); t[k] = c[k]; }
  try { await A.tulis('tetapan', { d, t }, true); AKAUN.ralat = ''; AKAUN.masa = Date.now(); } catch (e) { AKAUN.ralat = 'Belum dapat disegerakkan (' + (e.code || 'ralat') + '). Akan cuba lagi.'; K.forEach(k => beratur.add(k)); clearTimeout(tm); tm = setTimeout(hantar, 15000); } cb.akaun();
}
function terima(o) {
  const d = o?.d || {}, t = o?.t || {}, c = LS('cap') || {}, baru = LS('awan') !== uid, ubah = [];
  for (const k of KONGSI) { const j = t[k] || 0, s = baru ? 0 : c[k] || 0, m = mentah(k); if (j > s) { c[k] = j; const v = d[k] ?? null; if (v !== m) { letak(k, v); ubah.push(k); } } else if (s > j || (!j && m != null)) { c[k] = s || Date.now(); beratur.add(k); } }
  SS('cap', c); SS('awan', uid); dah = true; AKAUN.masa = Date.now(); AKAUN.ralat = ''; hantar(); if (ubah.length) cb.terap(ubah); cb.akaun();
}
// peranti yang nampak OpenBot (PC) menyalin ahli dan 30 mesej terakhir ke akaun, supaya peranti lain papar benda yang sama
export function salin(o) { if (!uid) return; const j = JSON.stringify(o); if (j === akhir && Date.now() - pada < 3e5) return; akhir = j; pada = Date.now(); A.tulis('langsung', { ...o, pada }).catch(() => { akhir = ''; }); }
export async function mula(x) {
  cb = x; try { A = await import(new URL('awan.js', location.href)); } catch { AKAUN.ralat = 'Tiada internet.'; setTimeout(() => mula(x), 30000); cb.akaun(); return; }
  A.pantau({ akaun(u) { uid = u?.uid || ''; dah = false; akhir = ''; AKAUN.sedia = true; AKAUN.email = u?.email || ''; cb.akaun(); if (!u) cb.langsung(null); }, tetapan: terima, langsung: o => cb.langsung(o), ralat(k) { AKAUN.ralat = 'Akaun tak dapat dibaca (' + k + ').'; cb.akaun(); } });
}
export const buat = (apa, ...a) => A ? A[apa](...a) : Promise.reject(Error('Tiada internet. Cuba lagi.'));
