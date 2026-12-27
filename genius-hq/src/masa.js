// Jam pejabat: satu sumber masa untuk jam dinding, langit, solat dan jadual tidur.
// Waktu solat hanya daripada URL dan API key sistem Smart Solat TV milik pengguna.
import { LS, SS } from './data.js';
import { MY, LAIN } from './wilayah.js';
const PI = Math.PI, ZP = 'Asia/Kuala_Lumpur', peranti = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ZP; } catch { return ZP; } };
export const NAMA = ['Subuh', 'Syuruk', 'Zohor', 'Asar', 'Maghrib', 'Isyak'];
const ASAL = { auto: true, negara: 'Malaysia', negeri: 'Wilayah Persekutuan', daerah: 'Kuala Lumpur', zon: '', jam24: false, anjak: 0 };
export let T = { ...ASAL, ...(LS('masa') || {}) };
export const muatMasa = () => { T = { ...ASAL, ...(LS('masa') || {}) }; zonKini = undefined; bezaPada = -1e15; segar(); }, lupaApi = () => { SS('solatApiData', null); SS('solatAzan', null); for (const k in api) delete api[k]; segar(); };
export const simpanMasa = o => { T = { ...T, ...o }; SS('masa', T); segar(); };
let lok, zonKini, beza = 0, bezaPada = -1e15; const pendengar = new Set(); export const bilaUbah = f => pendengar.add(f);
// lokasi -> { lat, lon, kod, zon, nama }
export function lokasi() {
  if (lok) return lok; if (T.negara === 'Malaysia') { const N = MY[T.negeri] || MY['Wilayah Persekutuan'], z = N.find(x => x.includes(T.daerah)) || N[0]; lok = { kod: z[0], lat: z[1], lon: z[2], zon: ZP, nama: (z.includes(T.daerah) ? T.daerah : z[3]) + ', ' + T.negeri }; }
  else { const N = LAIN[T.negara], k = N?.[T.negeri] ? T.negeri : Object.keys(N || {})[1], b = N?.[k] || [3.139, 101.687]; lok = { kod: '', lat: b[0], lon: b[1], zon: b[2] || N?.Z || ZP, nama: k + ', ' + T.negara }; }
  if (T.gps) Object.assign(lok, T.gps); return lok;
}
export const zon = () => zonKini ??= T.auto ? peranti() : T.zon || lokasi().zon;
export function segar() { lok = zonKini = null; bezaPada = -1e15; kira = {}; for (const f of pendengar) f(); }
// beza zon masa daripada UTC (ms), disemak setiap minit supaya tukar musim ikut betul
const bezaZon = (z, d) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(d).map(x => [x.type, x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(+d / 1000) * 1000; };
let uji = 0; export const anjakUji = ms => { uji = ms; bezaPada = -1e15; };
export const kini = () => new Date(Date.now() + (T.anjak || 0) * 6e4 + uji);
const offs = d => { if (Math.abs(+d - bezaPada) > 6e4) { bezaPada = +d; try { beza = bezaZon(zon(), d); } catch { beza = 288e5; } } return beza; };
// bahagian jam di dinding: { j, m, s, d (Date yang bacaan UTC-nya = waktu tempatan) }
export const jamDinding = (d = kini()) => { const x = new Date(+d + offs(d)); return { j: x.getUTCHours(), m: x.getUTCMinutes(), s: x.getUTCSeconds(), d: x }; };
export const teksJam = (d = kini(), saat) => { const { j, m, s } = jamDinding(d), n = x => String(x).padStart(2, '0'), a = ':' + n(m) + (saat ? ':' + n(s) : ''); return T.jam24 ? n(j) + a : (j % 12 || 12) + a + ' ' + (j < 12 ? 'pagi' : j < 13 ? 'tgh' : j < 19 ? 'ptg' : 'mlm'); };
const BLN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], HR = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
export const teksTarikh = (d = kini()) => { const x = jamDinding(d).d; return HR[x.getUTCDay()] + ', ' + x.getUTCDate() + ' ' + BLN[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); };
const HJ = ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijah'];
export const teksHijrah = (d = kini()) => { try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(jamDinding(d).d).map(x => [x.type, x.value])); return p.day + ' ' + HJ[p.month - 1] + ' ' + parseInt(p.year); } catch { return ''; } };

// ---- waktu solat datang daripada sistem pengguna sahaja. Tiada URL = tiada waktu.
let kira = {}; const api = LS('solatApiData') || {}; // { 'YYYY-MM-DD': { Subuh: 'HH:MM', … } }
const hariTeks = d => jamDinding(d).d.toISOString().slice(0, 10);
const hariWaktu = (h, d) => { const A = pautan().url && api[h]; if (!A) return null; const H0 = Date.parse(h + 'T00:00:00Z') - offs(d), w = { hari: h }; for (const k of NAMA) if (A[k]) { const [j, m] = A[k].split(':'); w[k] = new Date(H0 + j * 36e5 + m * 6e4); } return w; };
export function waktuSolat(d = kini()) { const h = hariTeks(d); if (kira.hari !== h) kira = hariWaktu(h, d) || {}; return kira.hari ? kira : null; }
export function waktuKini(d = kini()) {
  const w = waktuSolat(d); if (!w) return { nama: '', kunci: '', w: null }; if (d < w.Subuh) return { nama: 'Isyak', kunci: new Date(Date.parse(w.hari) - 864e5).toISOString().slice(0, 10) + 'Isyak', w }; if (w.Syuruk && d >= w.Syuruk && d < w.Zohor) return { nama: '', kunci: '', w };
  const n = ['Isyak', 'Maghrib', 'Asar', 'Zohor', 'Subuh'].find(k => d >= w[k]); return { nama: n, kunci: w.hari + n, w, mula: w[n] };
}
export function waktuDepan(d = kini()) { const w = waktuSolat(d); if (!w) return null; for (const k of NAMA) if (w[k] > d) return { nama: k, pada: w[k], kunci: w.hari + k }; const e = hariWaktu(hariTeks(new Date(+d + 864e5)), d); return e ? { nama: 'Subuh', pada: e.Subuh, kunci: e.hari + 'Subuh' } : null; }

// ---- API waktu solat milik pengguna
export const pautan = () => LS('solatApi') || {};
export const simpanPautan = o => { SS('solatApi', o); lupaApi(); };
const KATA = { Subuh: /^(subuh|fajr|fajar|shubuh)$/i, Syuruk: /^(syuruk|sunrise|shuruq|syuruq|terbit)$/i, Zohor: /^(zohor|zuhur|dhuhr|zuhr|dzuhur|duhr|jumaat)$/i, Asar: /^(asar|asr|ashar)$/i, Maghrib: /^(maghrib|magrib)$/i, Isyak: /^(isyak|isya|isha|isyaa|ishaa)$/i };
const jam = v => { if (typeof v === 'number' || /^\d{10,13}$/.test(v)) { const n = +v, d = new Date(n < 2e10 ? n * 1000 : n), x = new Date(+d + offs(d)); return { hari: x.toISOString().slice(0, 10), t: x.toISOString().slice(11, 16) }; } const s = String(v).trim(); if (/^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:?\d\d)$/.test(s)) { const d = new Date(s); return +d ? jam(+d) : null; } const m = s.match(/(?:^|[T\s])(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(am|pm|pagi|ptg|petang|mlm|malam|tgh)?/i); if (!m) return null; let h = +m[1]; const p = (m[3] || '').toLowerCase(); if (/pm|ptg|petang|mlm|malam/.test(p) && h < 12) h += 12; if (/am|pagi/.test(p) && h === 12) h = 0; return h < 24 && +m[2] < 60 ? { t: String(h).padStart(2, '0') + ':' + m[2] } : null; };
const BL3 = { jan: 0, feb: 1, mar: 2, mac: 2, apr: 3, may: 4, mei: 4, jun: 5, jul: 6, aug: 7, ogo: 7, sep: 8, oct: 9, okt: 9, nov: 10, dec: 11, dis: 11 };
const tarikh = (o, asal) => { for (const k of ['date', 'tarikh', 'gregorian', 'day', 'hari', 'readable']) { let v = o?.[k]; if (v && typeof v === 'object') v = v.gregorian?.date || v.date || v.readable; if (v == null) continue; const s = String(v); let m; if ((m = s.match(/(\d{4})-(\d\d)-(\d\d)/))) return m[0]; if ((m = s.match(/(\d{1,2})[-/ ]([A-Za-z]{3})[a-z]*[-/ ](\d{4})/)) && BL3[m[2].toLowerCase()] != null) return `${m[3]}-${String(BL3[m[2].toLowerCase()] + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`; if ((m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/))) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; if (/^\d{1,2}$/.test(s) && asal) return asal.slice(0, 8) + s.padStart(2, '0'); } return null; };
// cari waktu dalam apa-apa bentuk JSON: { fajr: "05:58" }, { nama, waktu }, senarai hari, epoch…
export function hurai(j, hari) {
  const H = {}, letak = (h, k, v) => { const t = v && typeof v === 'object' ? jam(v.time ?? v.waktu ?? v.masa ?? v.start ?? v.azan ?? v.adhan ?? '') : jam(v); if (t) (H[t.hari || h] ??= {})[k] ??= t.t; };
  const jelajah = (o, h, dl) => { if (!o || typeof o !== 'object' || dl > 8) return; if (Array.isArray(o)) { for (const x of o) jelajah(x, h, dl + 1); return; } h = tarikh(o, hari) || h; for (const [k, v] of Object.entries(o)) for (const n of NAMA) if (KATA[n].test(k)) letak(h, n, v); const nm = o.name ?? o.nama ?? o.prayer ?? o.solat ?? o.waktuSolat; if (typeof nm === 'string') for (const n of NAMA) if (KATA[n].test(nm.trim())) letak(h, n, o.time ?? o.waktu ?? o.masa ?? o.start ?? o.azan ?? o.adhan); for (const v of Object.values(o)) if (v && typeof v === 'object') jelajah(v, h, dl + 1); };
  jelajah(j, hari, 0); for (const h in H) if (NAMA.filter(k => k !== 'Syuruk' && H[h][k]).length < 5) delete H[h]; return H;
}
// link audio azan dalam jawapan API: satu untuk semua waktu, atau berlainan ikut waktu. Azan hanya dari sini
export function cariAzan(j, asal) {
  const A = {}, AU = /\.(mp3|m4a|m4b|aac|ogg|oga|opus|wav|webm)(\?|#|$)/i, BUKAN = /iqam|ikam|doa|dua\b|alarm|notif|zikir|selawat|tarhim/i, LAIN = /\.(png|jpe?g|svg|webp|gif|mp4|html?|css|js|json|php)(\?|#|$)/i, CARI = { Subuh: /subuh|fajr|fajar|shubuh/i, Zohor: /zohor|zuhur|dh?uhr|jumaat/i, Asar: /asar|asr|ashar/i, Maghrib: /mag?h?rib/i, Isyak: /isyak|isya|isha/i };
  const letak = (v, L, nm) => { if (typeof v !== 'string' || v.length > 2000 || !/^(https?:)?\/\/|^\.{0,2}\/|^[\w-]+(\/|\.)/.test(v)) return; const k = L.join(' '); if (BUKAN.test(k) || (!AU.test(v) && (LAIN.test(v) || !/(azan|adhan|athan|adzan)/i.test(k) || !/^(https?:)?\/\/|^\//.test(v)))) return; let u; try { u = new URL(v, asal); } catch { return; } if (u.protocol !== 'https:') return; const t = nm + ' ' + k, w = Object.keys(CARI).find(q => CARI[q].test(t)) || Object.keys(CARI).find(q => CARI[q].test(u.pathname)); A[w || 'umum'] ??= u.href; };
  const jelajah = (o, L, nm, dl) => { if (!o || typeof o !== 'object' || dl > 8) return; const q = o.name ?? o.nama ?? o.prayer ?? o.solat ?? o.waktuSolat; if (typeof q === 'string') nm = q; for (const [k, v] of Object.entries(o)) typeof v === 'object' ? jelajah(v, [...L, k], nm, dl + 1) : letak(v, [...L, k], nm); };
  jelajah(j, [], '', 0); return A;
}
export const audioAzan = n => { const A = pautan().url && LS('solatAzan'); return A ? A[n] || (n !== 'Subuh' && (A.umum || A.Zohor || A.Asar || A.Maghrib || A.Isyak)) || A.umum || '' : ''; };
export function binaUrl(u, d = kini()) { const L = lokasi(), x = jamDinding(d).d, p = pautan(), G = { zon: L.kod, zone: L.kod, lat: L.lat, lon: L.lon, lng: L.lon, tarikh: hariTeks(d), date: hariTeks(d), tahun: x.getUTCFullYear(), year: x.getUTCFullYear(), bulan: x.getUTCMonth() + 1, month: x.getUTCMonth() + 1, hari: x.getUTCDate(), day: x.getUTCDate(), negeri: T.negeri, daerah: T.daerah, negara: T.negara, key: p.key || '' }; return u.replace(/\{(\w+)\}/g, (a, k) => G[k.toLowerCase()] != null ? encodeURIComponent(G[k.toLowerCase()]) : a); }
export async function semakApi(o = pautan()) {
  if (!/^https:\/\//i.test(o.url || '')) throw Object.assign(Error('Link mesti bermula dengan https://'), { salah: 1 }); const h = hariTeks(kini()), u = binaUrl(o.url.replace(/\{key\}/gi, encodeURIComponent(o.key || '')));
  const cuba = async k => { const r = await fetch(u, { headers: k, referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout?.(15000) }); if (r.status === 401 || r.status === 403) throw Object.assign(Error('Key ditolak oleh aplikasi solat (' + r.status + ').'), { http: 1, salah: 1 }); if (!r.ok) throw Object.assign(Error('Aplikasi solat jawab ralat ' + r.status + '.'), { http: 1 }); return r.json().catch(() => { throw Object.assign(Error('Laman web, bukan data.'), { http: 1, laman: 1 }); }); };
  let j, e1; const guna = o.key && !/\{key\}/i.test(o.url), L = guna ? [{ Authorization: 'Bearer ' + o.key }, { 'X-Api-Key': o.key }] : [{}]; for (const k of L) { try { j = await cuba(k); break; } catch (e) { e1 = e1?.http ? e1 : e; } }
  if (!j) throw e1?.http ? e1 : Object.assign(Error('Data waktu solat tak dapat dibaca dari sini.'), { laman: 1 });
  const H = hurai(j, h); if (!H[h]) throw Error('Jawapan diterima tapi waktu solat hari ini tak dijumpai di dalamnya.'); Object.assign(api, H); for (const k in api) if (k < h) delete api[k]; SS('solatApiData', api); const azan = cariAzan(j, u); SS('solatAzan', azan); segar(); return { hari: H[h], bil: Object.keys(H).length, azan: Object.keys(azan).length };
}
let akhirApi = 0; export async function kemasApi(paksa) { const p = pautan(), h = hariTeks(kini()); if (!p.url || p.laman || (api[h] && LS('solatAzan')) || (!paksa && Date.now() - akhirApi < 6e5)) return; akhirApi = Date.now(); try { await semakApi(p); } catch (e) { console.warn('API solat:', e.message); } }
// ---- cari daerah terdekat daripada GPS
export function dekat(lat, lon) { let b, bd = 1e9; const c = (n, g, d, a, o) => { const q = Math.hypot(a - lat, (o - lon) * Math.cos(lat * PI / 180)); if (q < bd) { bd = q; b = { negara: n, negeri: g, daerah: d }; } }; for (const g in MY) for (const z of MY[g]) c('Malaysia', g, z[3], z[1], z[2]); for (const n in LAIN) for (const k in LAIN[n]) if (k !== 'Z') c(n, k, k, ...LAIN[n][k]); return b; }
