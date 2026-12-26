// Tetapan: satu helaian di tengah skrin, senarai bahagian macam iPhone. Semua disimpan dalam peranti ini sahaja.
import { MY, LAIN } from './wilayah.js';
import * as M from './masa.js';
import { tetapBos, simpanBos, anakBos } from './keluarga.js';
import { LS, SS, kekalkan, duaKali } from './data.js';
const $ = s => document.querySelector(s), op = (L, k) => L.map(x => { const o = document.createElement('option'); o.value = o.textContent = x; o.selected = x === k; return o; });
export const tv = () => { const p = M.pautan(); return p.laman ? p.url : ''; }; // URL berupa laman: dipapar terus pada TV
const TAJUK = { utama: 'Tetapan', akaun: 'Semua peranti', openbot: 'Sambung OpenBot', solat: 'Smart Solat TV', masa: 'Masa & wilayah', agent: 'Nama & jawatan', bos: 'Bos & keluarga', imej: 'Imej' };
let asal = 'utama';
export function hlm(h) { document.querySelectorAll('#set .hlm').forEach(x => { x.hidden = x.dataset.h !== h; }); $('#setTajuk').textContent = TAJUK[h]; $('#setBalik').hidden = h === 'utama'; $('#set').scrollTop = 0; asal = h; ringkas(); if (h === 'masa') isiMasa(); if (h === 'solat') isiSolat(); if (h === 'bos') isiBos(); if (h === 'agent') isiAgent(); }
export const segarHlm = () => { if (!$('#set').hidden && !document.activeElement?.matches('#set input, #set select')) { const y = $('#set').scrollTop; hlm(asal); $('#set').scrollTop = y; } };
let alat = {};
function ringkas() { alat.papar(); $('#rSolat').textContent = M.pautan().url ? 'Tersambung' : 'Belum'; $('#rMasa').textContent = M.teksJam(); const t = tetapBos(); $('#rBos').textContent = t.hidup ? t.nama : 'Tutup'; $('#rImej').textContent = alat.imej(); $('#rAgent').textContent = alat.agent().length + ' orang'; }
// ---- nama dan jawatan setiap agent
function isiAgent() {
  $('#senaraiNama').replaceChildren(...alat.agent().map(a => { const d = document.createElement('div'), g = document.createElement('div'), buat = (n, v, m, p) => { const i = document.createElement('input'); i.value = v; i.maxLength = m; i.placeholder = p; i.setAttribute('aria-label', n + ' ' + (a.label || a.nama)); return i; }; d.className = 'org2'; d.style.setProperty('--w', a.warna); if (a.potret) { const c = document.createElement('canvas'); c.width = c.height = a.potret.width; c.getContext('2d').drawImage(a.potret, 0, 0); d.append(c); } const n = buat('Nama', a.label || a.nama, 26, a.nama), j = buat('Jawatan', alat.jawatan(a), 40, a.tugas || 'Jawatan'); n.onchange = j.onchange = () => { alat.setNama(a, n.value, j.value); if (!n.value.trim()) n.value = a.label || a.nama; if (!j.value.trim()) j.value = alat.jawatan(a); }; const k = document.createElement('select'); k.setAttribute('aria-label', 'Kenderaan ' + (a.label || a.nama)); k.append(new Option('Kenderaan: automatik', '')); for (const [m, [t]] of Object.entries(alat.KEND)) k.append(new Option('Kenderaan: gaya ' + t, m)); k.value = alat.ingatKend(a) || ''; k.onchange = () => alat.tukarKend(a, k.value); g.append(n, j, k); d.append(g); return d; }));
  $('#aLapor').checked = alat.laporHidup(); keadaanLapor();
}
function keadaanLapor() { const L = alat.lapor, p = $('#aKeadaan'); p.className = L.keadaan === 'ok' ? 'ok' : ''; p.textContent = !alat.laporHidup() ? 'Dimatikan.' : !alat.live() ? 'Sambung OpenBot dulu.' : L.keadaan === 'ok' ? 'Hidup. Kali terakhir dihantar ' + Math.max(0, Math.round((Date.now() - L.masa) / 1000)) + ' saat lalu.' : L.keadaan === 'lama' ? 'Program Genius HQ di PC perlu dipasang semula sekali.' : L.keadaan === 'gagal' ? 'Program Genius HQ di PC tak menjawab.' : 'Menunggu…'; }
// ---- masa & wilayah
function isiMasa() {
  const t = M.T; $('#mAuto').checked = t.auto; const N = ['Malaysia', ...Object.keys(LAIN)]; $('#mNegara').replaceChildren(...op(N, t.negara)); const G = t.negara === 'Malaysia' ? Object.keys(MY) : Object.keys(LAIN[t.negara] || {}).filter(x => x !== 'Z'); const g = G.includes(t.negeri) ? t.negeri : G[0]; $('#mNegeri').replaceChildren(...op(G, g)); const D = t.negara === 'Malaysia' ? MY[g].flatMap(z => z.slice(3)) : [g]; $('#mDaerah').replaceChildren(...op(D, D.includes(t.daerah) ? t.daerah : D[0])); $('#mDaerah').closest('label').hidden = t.negara !== 'Malaysia'; $('#lNegeri').textContent = t.negara === 'Malaysia' ? 'Negeri' : 'Bandar';
  const Z = $('#mZon'), L = Intl.supportedValuesOf?.('timeZone') || ['Asia/Kuala_Lumpur', 'Asia/Jakarta', 'Asia/Riyadh', 'Europe/London', 'UTC']; if (!Z.options.length) Z.replaceChildren(...op(L.includes(M.zon()) ? L : [M.zon(), ...L], M.zon())); Z.value = M.zon(); Z.disabled = t.auto; document.querySelectorAll('#mJam button').forEach(b => b.classList.toggle('pilih', (b.dataset.j === '24') === !!t.jam24)); $('#mTarikh').value = M.jamDinding().d.toISOString().slice(0, 16); $('#mSebenar').hidden = !t.anjak; detik();
}
function detik() { if ($('#set').hidden) return; if (asal === 'utama') $('#rMasa').textContent = M.teksJam(); if (asal === 'agent') keadaanLapor(); if (asal !== 'masa') return; $('#mKini').textContent = M.teksJam(M.kini(), true); $('#mHari').textContent = M.teksTarikh() + ' · ' + M.lokasi().nama; }
const ubah = o => { M.simpanMasa(o); isiMasa(); };
// ---- waktu solat
function isiSolat() { const p = M.pautan(); $('#sUrl').value = p.url || ''; $('#sKey').value = ''; $('#sKey').placeholder = p.key ? 'Key dah disimpan. Isi untuk tukar.' : 'Kosongkan kalau tiada'; $('#sBuang').hidden = !p.url; }
// ---- bos & keluarga
function isiBos() {
  const t = tetapBos(); $('#bHidup').checked = t.hidup; $('#bsNama').value = t.nama; $('#bIsteri').checked = t.isteri; $('#bsIsteri').value = t.namaIsteri; $('#bsMula').value = t.mula; $('#isiIsteri').hidden = !t.isteri; $('#isiBos').hidden = !t.hidup; alat.watak($('#bsWatak'), t.watak, true, m => { simpanBos({ watak: m }); alat.keluarga(); }); alat.watak($('#bsWatakIsteri'), t.watakIsteri, false, m => { simpanBos({ watakIsteri: m }); alat.keluarga(); });
  const { ada, depan } = anakBos(), f = d => d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }); $('#bsAnak').textContent = !t.isteri ? '' : !t.mula ? 'Pilih tarikh mula dulu. Anak lahir seorang setiap genap setahun dari tarikh itu, ikut kalendar sebenar.' : (ada.length ? 'Anak sekarang: ' + ada.length + ' orang. ' : 'Belum ada anak. ') + (depan ? 'Anak ' + (ada.length ? 'seterusnya' : 'pertama') + ' lahir pada ' + f(depan.lahir) + '.' : '');
}
export function pasang(a) {
  alat = a; document.querySelectorAll('#set [data-ke]').forEach(b => b.onclick = () => hlm(b.dataset.ke)); $('#setBalik').onclick = () => hlm('utama'); setInterval(detik, 500); M.bilaUbah(() => { ringkas(); });
  $('#mAuto').onchange = e => ubah({ auto: e.target.checked, zon: e.target.checked ? '' : M.lokasi().zon }); $('#mNegara').onchange = e => { const n = e.target.value, g = n === 'Malaysia' ? 'Wilayah Persekutuan' : Object.keys(LAIN[n]).find(x => x !== 'Z'); ubah({ negara: n, negeri: g, daerah: n === 'Malaysia' ? 'Kuala Lumpur' : g, gps: null, zon: '' }); }; $('#mNegeri').onchange = e => { const g = e.target.value; ubah({ negeri: g, daerah: M.T.negara === 'Malaysia' ? MY[g][0][3] : g, gps: null, zon: '' }); }; $('#mDaerah').onchange = e => ubah({ daerah: e.target.value, gps: null }); $('#mZon').onchange = e => ubah({ zon: e.target.value }); document.querySelectorAll('#mJam button').forEach(b => b.onclick = () => ubah({ jam24: b.dataset.j === '24' }));
  $('#mTarikh').onchange = e => { const v = Date.parse(e.target.value + ':00Z'); if (!v) return; ubah({ anjak: (M.T.anjak || 0) + Math.round((v - +M.jamDinding().d) / 6e4) }); }; $('#mSebenar').onclick = () => ubah({ anjak: 0 });
  $('#mGps').onclick = () => { const r = $('#mHasil'); if (!navigator.geolocation) { r.textContent = 'Peranti ini tiada lokasi.'; return; } r.textContent = 'Mencari lokasi…'; navigator.geolocation.getCurrentPosition(p => { const d = M.dekat(p.coords.latitude, p.coords.longitude); ubah({ ...d, gps: { lat: p.coords.latitude, lon: p.coords.longitude }, auto: true, zon: '' }); r.textContent = 'Siap: ' + d.daerah + ', ' + (d.negara === 'Malaysia' ? d.negeri : d.negara) + '.'; }, () => { r.textContent = 'Lokasi tak dibenarkan. Pilih negeri dan daerah sendiri.'; }, { timeout: 12000 }); };
  $('#borangSolat').onsubmit = async e => {
    e.preventDefault(); const r = $('#sHasil'), b = e.target.querySelector('button[type=submit]'), u = $('#sUrl').value.trim(), l = M.pautan(), k = $('#sKey').value.trim() || (u === l.url ? l.key || '' : ''), simpan = o => { M.simpanPautan({ url: u, key: k, ...o }); kekalkan(); }; r.className = ''; r.textContent = 'Menyambung…'; b.disabled = true;
    try { await M.semakApi({ url: u, key: k }); simpan(); await M.kemasApi(true); r.className = 'ok'; r.textContent = 'Siap. TV dalam bilik solat dah papar waktu dari sistem kau, dan agent Muslim solat ikut waktu tu.'; }
    catch (x) {
      if (x.laman) { simpan({ laman: 1 }); r.className = 'ok'; r.textContent = 'Disimpan. Klik TV dalam bilik solat untuk tengok skrin sistem kau. Agent belum boleh baca waktunya dari URL ini, sebab ia paparan dan bukan data API.'; }
      else if (x.salah) { r.className = 'ralat'; r.textContent = x.message + (l.url ? ' Sambungan yang lama masih disimpan.' : ''); }
      else { simpan(); r.textContent = 'URL dan key dah disimpan, tak payah isi lagi. Waktu belum dapat dibaca: ' + x.message + ' App akan cuba lagi sendiri.'; }
    }
    b.disabled = false; $('#sBuang').hidden = !M.pautan().url; if (M.pautan().key) { $('#sKey').value = ''; $('#sKey').placeholder = 'Key dah disimpan. Isi untuk tukar.'; } alat.tv();
  };
  duaKali($('#sBuang'), () => { M.simpanPautan({}); isiSolat(); $('#sHasil').textContent = 'Sambungan dibuang. TV kosong semula.'; alat.tv(); });
  $('#aLapor').onchange = e => { alat.setLapor(e.target.checked); keadaanLapor(); };
  $('#bHidup').onchange = e => { simpanBos({ hidup: e.target.checked }); isiBos(); alat.keluarga(); }; $('#bIsteri').onchange = e => { simpanBos({ isteri: e.target.checked }); isiBos(); alat.keluarga(); }; $('#bsNama').onchange = e => { simpanBos({ nama: e.target.value.trim().slice(0, 20) || 'Izzul' }); isiBos(); alat.keluarga(); }; $('#bsIsteri').onchange = e => { simpanBos({ namaIsteri: e.target.value.trim().slice(0, 20) || 'Salwani' }); isiBos(); alat.keluarga(); }; $('#bsMula').onchange = e => { simpanBos({ mula: e.target.value }); isiBos(); alat.keluarga(); };
}
