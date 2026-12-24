/* Lokasi, cuti umum, hujung minggu, waktu solat & cuaca — semua daripada sumber sebenar, disegarkan sendiri. */
import { NEGERI, CUTI_ASAS, SEKOLAH_ASAS, REHAT_DUNIA } from './data-lokasi.js';
import { D, siar, simpanProfil } from './awan.js';
export { NEGERI };
export const LALAI = { negara: 'MY', negeri: 'kuala-lumpur', daerah: 'Kuala Lumpur', auto: false };
const API = { cuti: 'https://mycal-api.huijun00100101.workers.dev/v1', solat: 'https://api.waktusolat.app', met: 'https://api.data.gov.my/weather/forecast/', dunia: 'https://date.nager.at/api/v3', geo: 'https://geocoding-api.open-meteo.com/v1/search', cuacaD: 'https://api.open-meteo.com/v1/forecast' };
export const lok = () => ({ ...LALAI, ...(D.profil?.lokasi || {}) });
export const my = () => lok().negara === 'MY';
export const negeriKini = () => NEGERI.find((n) => n.id === lok().negeri) || NEGERI.find((n) => n.id === 'kuala-lumpur');
export const daerahKini = () => { const n = negeriKini(); return n.daerah.find((d) => d[0] === lok().daerah) || n.daerah[0]; };
const namaNegara = (() => { let d; return (c) => { try { return (d ||= new Intl.DisplayNames(['ms'], { type: 'region' })).of(c); } catch { return c; } }; })(); export { namaNegara };
export const zonMasa = () => (my() ? 'Asia/Kuala_Lumpur' : lok().tz || Intl.DateTimeFormat().resolvedOptions().timeZone);
export const labelLokasi = () => (my() ? `${daerahKini()[0]}, ${negeriKini().nama}` : [lok().bandar, namaNegara(lok().negara)].filter(Boolean).join(', '));

/* ---------- tarikh ---------- */
export const p2 = (n) => String(n).padStart(2, '0');
export const iso = (y, m, d) => `${y}-${p2(m + 1)}-${p2(d)}`;
export const keTarikh = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const drTarikh = (d) => iso(d.getFullYear(), d.getMonth(), d.getDate());
export const tambahHari = (s, n) => { const d = keTarikh(s); d.setDate(d.getDate() + n); return drTarikh(d); };
export const hariIni = () => { const o = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zonMasa(), year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value])); return `${o.year}-${o.month}-${o.day}`; };
export const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
export const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
export const teksTarikh = (s, hari = true) => { const d = keTarikh(s); return (hari ? HARI[d.getDay()] + ', ' : '') + `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; };
const HIJRI = ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijah'];
export const teksHijri = (h) => { const [y, m, d] = h.split('-').map(Number); return `${d} ${HIJRI[m - 1]} ${y}H`; };

/* ---------- hujung minggu & hari pertama minggu ---------- */
export function rehat(tarikh = hariIni()) { if (!my()) return REHAT_DUNIA[lok().negara] || [0, 6]; const w = negeriKini().rehat; return (w.find((x) => tarikh >= x[0]) || w.at(-1))[1]; }
const gantiHari = (tarikh) => { const w = negeriKini().rehat; return (w.find((x) => tarikh >= x[0]) || w.at(-1))[2]; };
/* minggu bermula pada hari bekerja/sekolah pertama selepas cuti hujung minggu */
export function hariMula(tarikh = hariIni()) { const r = new Set(rehat(tarikh)); let b = 1, pj = -1; for (let d = 0; d < 7; d++) { if (r.has(d) || !r.has((d + 6) % 7)) continue; let n = 0; while (n < 7 && !r.has((d + n) % 7)) n++; if (n > pj) { pj = n; b = d; } } return b; }

/* ---------- simpanan sementara ---------- */
const sim = { baca(k, jam) { try { const o = JSON.parse(localStorage['kn_' + k]); return !jam || Date.now() - o.t < jam * 36e5 ? o.d : null; } catch { return null; } }, tulis(k, d) { try { localStorage['kn_' + k] = JSON.stringify({ t: Date.now(), d }); } catch { for (const x of Object.keys(localStorage)) if (/^kn_(cuti|solat|cuaca|sek)/.test(x)) localStorage.removeItem(x); } } };
const ambil = async (u) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return r.status === 204 ? [] : await r.json(); } finally { clearTimeout(t); } };
const sedang = new Map(), sekali = (k, f) => { if (!sedang.has(k)) sedang.set(k, f().finally(() => sedang.delete(k))); return sedang.get(k); };

/* ---------- cuti umum ---------- */
const kunciCuti = (y) => 'cuti_' + (my() ? 'MY' : lok().negara) + y;
function mentah(y) { const s = sim.baca(kunciCuti(y)); if (s) return s; return my() ? CUTI_ASAS[y] || [] : []; }
export async function segarCuti(y, paksa) {
  const k = kunciCuti(y), m = my(), n = lok().negara; if (!paksa && sim.baca(k, 6)) return; return sekali(k, async () => { try {
    const d = m ? (await ambil(`${API.cuti}/holidays?year=${y}`)).data?.filter((h) => h.isPublicHoliday).map((h) => [h.date, h.name.ms, h.states.includes('*') ? 0 : h.states, h.status === 'tentative' ? 1 : 0]) : (await ambil(`${API.dunia}/PublicHolidays/${y}/${n}`)).filter((h) => h.global !== false && (!h.types || h.types.includes('Public'))).map((h) => [h.date, h.localName, 0, 0]);
    if (d && (d.length > 10 || !m || !CUTI_ASAS[y])) { sim.tulis(k, d); sim.tulis('kemas', 1); siar('lokasi'); } } catch (e) { console.warn('cuti', e.message); } });
}
export function cutiTahun(y) { /* Map tarikh → [{nama, ganti, tentatif}] mengikut negeri */
  const M = new Map(), t = (d, o) => { if (!M.has(d)) M.set(d, []); if (!M.get(d).some((x) => x.nama === o.nama)) M.get(d).push(o); }, id = lok().negeri;
  const L = mentah(y).filter((h) => !my() || !h[2] || h[2].includes(id)); for (const [d, n, , tt] of L) t(d, { nama: n, tentatif: !!tt });
  if (my()) for (const [d, n] of L.map((x) => [...x]).sort((a, b) => a[0].localeCompare(b[0]))) { if (keTarikh(d).getDay() !== gantiHari(d)) continue; let g = tambahHari(d, 1); for (let i = 0; i < 9 && (M.has(g) || rehat(g).includes(keTarikh(g).getDay())); i++) g = tambahHari(g, 1); if (![...(M.get(g) || [])].some((x) => x.ganti)) t(g, { nama: 'Cuti ganti ' + n, ganti: true }); }
  return M;
}
const cc = new Map(); export function cuti(tarikh) { const y = +tarikh.slice(0, 4), k = [y, lok().negara, lok().negeri, localStorage['kn_' + kunciCuti(y)]?.length].join(); if (!cc.has(k)) { if (cc.size > 12) cc.clear(); cc.set(k, cutiTahun(y)); } return cc.get(k).get(tarikh) || []; }
export function segarSekolah(y) { if (!my() || sim.baca('sek' + y, 24)) return; return sekali('sek' + y, async () => { try { const L = []; for (const g of ['A', 'B']) for (const h of (await ambil(`${API.cuti}/school/holidays?year=${y}&group=${g}`)).data || []) L.push([g, h.startDate, h.endDate, h.name.ms]); if (L.length || y !== 2026) sim.tulis('sek' + y, L); siar('lokasi'); } catch {} }); }
export const cutiSekolah = (t) => { if (!my()) return null; const y = +t.slice(0, 4), L = sim.baca('sek' + y) || (y === 2026 ? SEKOLAH_ASAS : []), g = negeriKini().kum; return L.find((h) => h[0] === g && t >= h[1] && t <= h[2])?.[3] || null; };

/* ---------- waktu solat JAKIM + hijri ---------- */
export function solat(y, m) { return my() ? sim.baca(`solat_${daerahKini()[1]}_${y}_${m}`) : null; }
export function segarSolat(y, m) { if (!my()) return; const z = daerahKini()[1], k = `solat_${z}_${y}_${m}`; if (sim.baca(k, 24)) return; return sekali(k, async () => { try { const d = await ambil(`${API.solat}/v2/solat/${z}?year=${y}&month=${m + 1}`); if (d.year !== y || d.month_number !== m + 1) return; sim.tulis(k, Object.fromEntries(d.prayers.map((p) => [p.day, { h: p.hijri, w: [p.fajr, p.syuruk, p.dhuhr, p.asr, p.maghrib, p.isha] }]))); siar('lokasi'); } catch (e) { console.warn('solat', e.message); } }); }
export const NAMA_SOLAT = ['Subuh', 'Syuruk', 'Zohor', 'Asar', 'Maghrib', 'Isyak'];
export const jam = (s) => new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: zonMasa() }).format(new Date(s * 1000)).replace(/am/i, 'pagi').replace(/(\d+):(\d+)\s*pm/i, (_, a, b) => `${a}:${b} ${+a === 12 || +a < 2 ? 'tgh' : +a < 7 ? 'ptg' : 'mlm'}`);

/* ---------- cuaca (MET Malaysia / Open-Meteo) ---------- */
const kc = () => 'cuaca_' + (my() ? daerahKini()[2] : `${lok().lat},${lok().lon}`);
export const cuaca = () => sim.baca(kc(), 12);
const WMO = (c) => (c === 0 ? 'Cerah' : c < 3 ? 'Separa berawan' : c < 50 ? 'Berawan / berkabus' : c < 68 ? 'Hujan' : c < 78 ? 'Salji' : c < 83 ? 'Hujan lebat' : 'Ribut petir');
export function segarCuaca(paksa) { const k = kc(); if (!paksa && sim.baca(k, 1)) return; if (!my() && lok().lat == null) return; return sekali(k, async () => { try { let d; if (my()) { const L = await ambil(`${API.met}?contains=${daerahKini()[2]}@location__location_id&limit=12`), t = hariIni(), h = L.find((x) => x.date === t) || L.sort((a, b) => a.date.localeCompare(b.date))[0]; d = h && { teks: h.summary_forecast, bila: h.summary_when, min: h.min_temp, maks: h.max_temp, sumber: 'MET Malaysia' }; } else { const r = await ambil(`${API.cuacaD}?latitude=${lok().lat}&longitude=${lok().lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`); d = { teks: WMO(r.current.weather_code), kini: Math.round(r.current.temperature_2m), min: Math.round(r.daily.temperature_2m_min[0]), maks: Math.round(r.daily.temperature_2m_max[0]), sumber: 'Open-Meteo' }; } if (d) { sim.tulis(k, d); siar('lokasi'); } } catch (e) { console.warn('cuaca', e.message); } }); }

/* ---------- GPS & carian bandar ---------- */
export async function kesanGPS(senyap) {
  if (!navigator.geolocation) throw new Error('Peranti ini tiada GPS');
  const p = await new Promise((ok, x) => navigator.geolocation.getCurrentPosition(ok, (e) => x(new Error(e.code === 1 ? 'Kebenaran lokasi ditolak. Benarkan lokasi dalam tetapan peranti.' : 'Lokasi tidak dapat dikesan')), { enableHighAccuracy: false, timeout: 20000, maximumAge: 6e5 })), la = p.coords.latitude.toFixed(3), lo = p.coords.longitude.toFixed(3);
  let r; try { r = await ambil(`${API.solat}/zones/${la}/${lo}`); } catch { r = null; } if (!r?.zone) { if (senyap) return false; throw new Error('Lokasi di luar Malaysia atau zon tidak dijumpai. Pilih secara manual.'); }
  const semua = NEGERI.flatMap((n) => n.daerah.filter((d) => d[1] === r.zone).map((d) => [n, d])), nm = (r.district || '').toLowerCase(); const [n, d] = semua.find(([, d]) => nm && (d[0].toLowerCase().includes(nm) || nm.includes(d[0].toLowerCase().split(' (')[0]))) || semua[0];
  const l = lok(); if (l.negara === 'MY' && l.negeri === n.id && l.daerah === d[0]) return false; tukarLokasi({ negara: 'MY', negeri: n.id, daerah: d[0] }); return `${d[0]}, ${n.nama}`;
}
export const cariBandar = async (q) => (await ambil(`${API.geo}?name=${encodeURIComponent(q)}&count=8&language=en`)).results || [];
export const senaraiNegara = async () => { let L = sim.baca('negara', 720); if (!L) try { L = (await ambil(`${API.dunia}/AvailableCountries`)).map((x) => x.countryCode); sim.tulis('negara', L); } catch { L = Object.keys(REHAT_DUNIA).concat(['SG', 'ID', 'TH', 'US', 'GB', 'AU', 'JP', 'KR', 'CN', 'TR', 'DE', 'FR', 'NZ', 'CA']); } L = [...new Set([...L, ...Object.keys(REHAT_DUNIA)])].filter((x) => x !== 'MY').map((c) => [c, namaNegara(c)]).sort((a, b) => a[1].localeCompare(b[1], 'ms')); return [['MY', 'Malaysia'], ...L]; };
export function tukarLokasi(u) { const l = { ...lok(), ...u }; simpanProfil({ lokasi: l }); siar('lokasi'); segar(true); }
export function segar(paksa) { const [y, m] = hariIni().split('-').map(Number); segarCuti(y, paksa); segarCuti(y + 1); segarSekolah(y); segarSolat(y, m - 1); segarCuaca(paksa); }
setInterval(() => { if (!document.hidden && D.sedia) segar(); }, 3e5);
let gpsAkhir = 0; export async function autoGPS() { if (!lok().auto || Date.now() - gpsAkhir < 6e5) return; gpsAkhir = Date.now(); try { return await kesanGPS(true); } catch { return false; } }
