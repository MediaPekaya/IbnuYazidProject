// Semua peranti sama, tanpa log masuk dan tanpa tukar link. Tetapan yang diubah di satu peranti sampai ke peranti lain serta-merta.
// Setiap tetapan ada cap masa; yang terbaru menang. Peranti yang baru dibenarkan ikut apa yang sudah ada dalam awan.
// Link office ialah alamat awam, jadi link sahaja tidak cukup untuk membuka kunci pengguna: peranti pertama yang ada kunci menjadi peranti utama
// dengan sendirinya, dan peranti lain dibenarkan sekali dari mana-mana peranti yang sudah masuk. Kod dihantar bersulit (ECDH + AES-GCM).
import { LS, SS, SIMPAN } from './data.js';
export const KONGSI = ['bos', 'label', 'jawatan', 'watak', 'kend', 'jantina', 'tambah', 'masa', 'solatApi', 'kunci'];
export const AWAN = { ada: false, masa: 0, ralat: '', tunggu: '', mula: false };
let A, kod = '', cb, tm, dah = false, akhir = '', pada = 0; const beratur = new Set(), mentah = k => { try { return localStorage.getItem('hq_' + k); } catch { return null; } }, letak = (k, v) => { try { v == null ? localStorage.removeItem('hq_' + k) : localStorage.setItem('hq_' + k, v); } catch { } };
SIMPAN.push(k => { if (!KONGSI.includes(k)) return; if (k === 'kunci' || k === 'solatApi') { setTimeout(semak, 300); cb?.papar(); } const c = LS('cap') || {}; c[k] = Math.max(Date.now(), (c[k] || 0) + 1); SS('cap', c); if (dah) { beratur.add(k); clearTimeout(tm); tm = setTimeout(hantar, 400); } });
async function hantar() {
  if (!kod || !beratur.size) return; const c = LS('cap') || {}, K = [...beratur], d = {}, t = {}; beratur.clear(); for (const k of K) { d[k] = mentah(k); t[k] = c[k]; }
  try { await A.tulis('tetapan', { d, t }, true); AWAN.ralat = ''; AWAN.masa = Date.now(); } catch (e) { AWAN.ralat = 'Belum dapat disegerakkan (' + (e.code || 'ralat') + '). Akan cuba lagi.'; K.forEach(k => beratur.add(k)); clearTimeout(tm); tm = setTimeout(hantar, 15000); } cb.papar();
}
function terima(o) {
  const d = o?.d || {}, t = o?.t || {}, c = LS('cap') || {}, baru = LS('awan') !== kod, ubah = [];
  for (const k of KONGSI) { const j = t[k] || 0, s = baru ? 0 : c[k] || 0, m = mentah(k); if (j > s) { c[k] = j; const v = d[k] ?? null; if (v !== m) { letak(k, v); ubah.push(k); } } else if (s > j || (!j && m != null)) { c[k] = s || Date.now(); beratur.add(k); } }
  SS('cap', c); SS('awan', kod); dah = true; AWAN.masa = Date.now(); AWAN.ralat = ''; hantar(); if (ubah.length) cb.terap(ubah); cb.papar();
}
// peranti yang nampak OpenBot (PC) menyalin ahli dan 30 mesej terakhir ke awan, supaya peranti lain papar benda yang sama
export function salin(o) { if (!kod || !A) return; const j = JSON.stringify(o); if (j === akhir && Date.now() - pada < 3e5) return; akhir = j; pada = Date.now(); A.tulis('langsung', { ...o, pada }).catch(() => { akhir = ''; }); }
// ---- kebenaran peranti
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), EC = { name: 'ECDH', namedCurve: 'P-256' }, rawak = n => crypto.getRandomValues(new Uint8Array(n)), cincang = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const pasangan = async () => { const p = await crypto.subtle.generateKey(EC, false, ['deriveKey']); return { p, pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)) }; }, kunciBersama = async (p, pub) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(pub), EC, false, []) }, p.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
// empat angka yang sama keluar pada kedua-dua skrin, supaya pengguna tahu peranti mana yang meminta
export const angka = async pub => { const h = await cincang(pub); return String((h[0] << 8 | h[1]) % 9000 + 1000); };
const jenis = () => { const u = navigator.userAgent; return /iPad/.test(u) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Windows/.test(u) ? 'PC Windows' : /Macintosh/.test(u) ? (navigator.maxTouchPoints > 1 ? 'iPad' : 'Mac') : (/Mobile|Phone/.test(u) ? 'Telefon' : /Android|Harmony|Tablet/i.test(u) ? 'Tablet' : 'Peranti') + (/huawei|harmony|hmscore/i.test(u) ? ' Huawei' : /Android/.test(u) ? ' Android' : ''); };
let rid = '', lepas, tmMinta; const tolak = new Set();
function henti() { clearTimeout(tmMinta); lepas?.(); lepas = null; if (rid) A.buang(rid); rid = ''; AWAN.tunggu = ''; }
async function mintaMasuk() {
  henti(); const { p, pub } = await pasangan(), r = rid = b64(rawak(16)); await A.minta(r, { pub, nama: jenis() }); if (rid !== r) return; AWAN.tunggu = await angka(pub); AWAN.ralat = ''; cb.papar();
  lepas = A.tunggu(r, async j => { if (!j || rid !== r) return; try { const k = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(j.iv) }, await kunciBersama(p, j.pub), un64(j.c))); if (k.length !== 43) throw 0; henti(); pakai(k); cb.masuk(); } catch { mintaMasuk().catch(() => { }); } });
  tmMinta = setTimeout(() => cuba(), 6e5);
}
export async function benarkan(m) { const { p, pub } = await pasangan(), iv = rawak(12), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await kunciBersama(p, m.pub), new TextEncoder().encode(kod)); tolak.add(m.id); await A.jawab(m.id, { pub, iv: b64(iv), c: b64(c) }); }
export const jangan = m => { tolak.add(m.id); A.buang(m.id); };
// peranti pertama: buat kod sendiri dan daftarkan capnya
export async function jadiUtama() { const k = b64(rawak(32)); await A.tuntut([...await cincang(k)].map(x => x.toString(16).padStart(2, '0')).join('')); AWAN.mula = false; pakai(k); }
function pakai(k) { kod = k; dah = false; akhir = ''; beratur.clear(); SS('pejabat', k); Object.assign(AWAN, { ada: true, masa: 0, ralat: '', tunggu: '' }); cb.papar(); sambung(); }
function sambung() {
  const k = kod; A.pantau(k, { tetapan: o => k === kod && terima(o), langsung: o => cb.langsung(o), minta: L => cb.minta(L.filter(m => !m.jawab && !tolak.has(m.id) && Date.now() - m.masa < 9e5)), ralat(r) { if (k !== kod) return; if (r === 'permission-denied') { kod = ''; SS('pejabat', null); AWAN.ada = false; cuba(); } else { AWAN.ralat = 'Simpanan tak dapat dibaca. Akan cuba lagi.'; setTimeout(() => k === kod && sambung(), 20000); } cb.papar(); } });
}
async function cuba() {
  try { A ??= await import(new URL('awan.js', location.href)); if (kod) { sambung(); return; } if (await A.adaPemilik()) await mintaMasuk(); else if (LS('kunci') || LS('solatApi')?.url) await jadiUtama(); else { AWAN.mula = true; clearTimeout(tmMinta); tmMinta = setTimeout(cuba, 30000); } }
  catch { AWAN.ralat = 'Tiada internet. Akan cuba lagi.'; clearTimeout(tmMinta); tmMinta = setTimeout(cuba, 20000); } cb.papar();
}
export const semak = () => { if (!kod && AWAN.mula) cuba(); };
export function mula(x) { cb = x; kod = LS('pejabat') || ''; AWAN.ada = !!kod; cb.papar(); cuba(); addEventListener('pagehide', () => { if (rid) A.buang(rid); }); addEventListener('pageshow', e => { if (e.persisted && !kod) cuba(); }); }
