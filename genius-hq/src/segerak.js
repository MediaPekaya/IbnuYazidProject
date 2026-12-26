// Buka link office sahaja, semua peranti terus sama: tiada log masuk, tiada kebenaran (keputusan pengguna).
// Setiap tetapan ada cap masa; yang terbaru menang. Kunci OpenBot tidak dihantar ke sini, sebab simpanan ini boleh dibuka oleh sesiapa yang ada alamat;
// hanya PC Windows yang memerlukannya, dan peranti lain menerima mesej melalui 'langsung'.
import { LS, SS, SIMPAN } from './data.js';
export const KONGSI = ['bos', 'label', 'jawatan', 'watak', 'kend', 'jantina', 'tambah', 'masa', 'solatApi'];
export const AWAN = { masa: 0, ralat: '' };
let A, cb, tm, dah = false, akhir = '', pada = 0; const beratur = new Set(), mentah = k => { try { return localStorage.getItem('hq_' + k); } catch { return null; } }, letak = (k, v) => { try { v == null ? localStorage.removeItem('hq_' + k) : localStorage.setItem('hq_' + k, v); } catch { } };
SIMPAN.push(k => { if (!KONGSI.includes(k)) return; const c = LS('cap') || {}; c[k] = Math.max(Date.now(), (c[k] || 0) + 1); SS('cap', c); if (dah) { beratur.add(k); clearTimeout(tm); tm = setTimeout(hantar, 400); } });
async function hantar() {
  if (!beratur.size) return; const c = LS('cap') || {}, K = [...beratur], d = {}, t = {}; beratur.clear(); for (const k of K) { d[k] = mentah(k); t[k] = c[k]; }
  try { await A.tulis('tetapan', { d, t }, true); AWAN.ralat = ''; AWAN.masa = Date.now(); } catch (e) { AWAN.ralat = 'Belum dapat disegerakkan (' + (e.code || 'ralat') + '). Akan cuba lagi.'; K.forEach(k => beratur.add(k)); clearTimeout(tm); tm = setTimeout(hantar, 15000); } cb.papar();
}
function terima(o) {
  const d = o?.d || {}, t = o?.t || {}, c = LS('cap') || {}, ubah = [];
  for (const k of KONGSI) { const m = mentah(k), j = t[k] || 0, s = c[k] || (m == null ? 0 : 1); if (j > s) { c[k] = j; const v = d[k] ?? null; if (v !== m) { letak(k, v); ubah.push(k); } } else if (s > j) { c[k] = s; beratur.add(k); } }
  SS('cap', c); dah = true; AWAN.masa = Date.now(); AWAN.ralat = ''; hantar(); if (ubah.length) cb.terap(ubah); cb.papar();
}
// peranti yang nampak OpenBot (PC) menyalin ahli dan 30 mesej terakhir ke awan, supaya peranti lain papar benda yang sama
export function salin(o) { if (!A) return; const j = JSON.stringify(o); if (j === akhir && Date.now() - pada < 3e5) return; akhir = j; pada = Date.now(); A.tulis('langsung', { ...o, pada }).catch(() => { akhir = ''; }); }
function sambung() {
  A.pantau({ tetapan: terima, langsung: o => cb.langsung(o), ralat() { AWAN.ralat = 'Simpanan tak dapat dibaca. Akan cuba lagi.'; setTimeout(sambung, 20000); cb.papar(); } });
  const lama = LS('pejabat'); if (lama) A.buangLama(lama).then(() => SS('pejabat', null)).catch(() => { });
}
export async function mula(x) { cb = x; cb.papar(); try { A ??= await import(new URL('awan.js', location.href)); sambung(); } catch { AWAN.ralat = 'Tiada internet. Akan cuba lagi.'; setTimeout(() => mula(x), 20000); } cb.papar(); }
