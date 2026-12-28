// Halaman API: URL dan API key drone, sambungan awan, contoh kod untuk bandar AI.
import { LAMAN, REST } from './konfig.js';
export function binaApi(x) {
  const { $, ls, mesej, simpan, terbang: f, S, dunia } = x, P = { awan: null, mod: null, akhir: 0 }; const modul = async () => P.mod || (P.mod = await import('./awan.js')); const url = location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? location.origin : LAMAN;
  const keadaan = () => ({ terbang: f.terbang, status: f.keadaan, x: +f.p.x.toFixed(1), y: +f.p.y.toFixed(1), z: +f.p.z.toFixed(1), tinggi: +(f.p.y - f.rumah.y).toFixed(1), laju: +(Math.hypot(f.v.x, f.v.y, f.v.z) * 3.6).toFixed(1), hala: Math.round((-f.yaw * 57.2958 + 360) % 360), bateri: Math.round(f.bateri), lensa: Math.round(f.f), rakam: !!S.rakam, pandangan: S.v, langit: dunia.cuaca, drone: S.model });
  const n = v => { v = +v; if (!Number.isFinite(v)) throw new Error('Nombor tidak sah'); return v; };
  const jalankan = async (j, d) => { if (S.hal !== 'terbang') x.pergiHal('terbang'); const o = { naik: () => f.naik(), mendarat: () => f.mendarat(), pulang: () => f.pulang(), pergi: () => f.pergi(n(d.x), n(d.y), n(d.z), d.laju ? n(d.laju) : undefined), lihat: () => d.x == null ? f.lihat() : f.lihat(n(d.x), n(d.y), n(d.z)), gambar: () => x.ambilGambar(), rakam: () => { x.mulaRakam(d.mutu); if (d.saat) setTimeout(() => x.hentiRakam(), Math.min(300, n(d.saat)) * 1000); }, henti: () => x.hentiRakam(), pandangan: () => ['kokpit', 'gimbal', 'ekor', 'orbit', 'tanah'].includes(d.nama) && x.setPandang(d.nama), zum: () => { f.fS = Math.max(18, Math.min(240, n(d.lensa))); }, langit: () => x.setCuaca(d.nama), lampu: () => { S.lampu = d.hidup !== false; }, mod: () => { if (['sinema', 'biasa', 'sukan'].includes(d.nama)) f.mod = d.nama; }, drone: () => x.tukarDrone(String(d.nama)) }[j]; if (o) await o(); };
  const sambung = async () => { P.awan && P.awan.tamat(); P.awan = null; const k = ls.get('kunci', null); if (!k || !ls.get('awan', true)) { tanda(); return; } try { const M = await modul(), a = await new M.Awan(k).sambung(); a.tukar = tanda; P.awan = a; await a.pegang('HELANG X', jalankan); } catch (e) { P.ralat = e; console.warn(e); } tanda(); };
  const tanda = () => { const e = $('#apiS'); if (!e) return; const a = P.awan, on = ls.get('awan', true); e.className = 'lap ' + (a && a.ok ? 'ok' : a && a.ralat ? 'salah' : ''); e.textContent = !on ? 'Awan dimatikan' : a && a.ok ? 'Bersambung' : a && a.ralat ? 'Tidak dapat bersambung: ' + (a.ralat.code || a.ralat.message) : 'Menyambung'; };
  const salin = async t => { try { await navigator.clipboard.writeText(t); mesej('Disalin.'); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); mesej('Disalin.'); } };
  const esc = s => s.replace(/[&<]/g, c => c === '&' ? '&amp;' : '&lt;');
  const papar = async () => {
    const M = await modul(); let k = ls.get('kunci', null); if (!k) { k = M.kunciBaru(); ls.set('kunci', k); sambung(); } const id = await M.cap(k), kod = `import { pasangDrone } from '${url}/sdk.js';

const drone = await pasangDrone({
  THREE, scene, renderer, camera,      // dunia bandar anda
  kunci: 'API_KEY_DRONE',              // API key di atas
  model: '${S.model}',                     // helang, pipit, layang, rajawali, enggang, camar
  pos: [0, 0, 0],                      // tempat dok drone dalam bandar
  aras: (x, z) => 0,                   // paras tanah bandar di titik x, z
});

const jam = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = drone.dt(jam.getDelta()); // guna dt ini untuk semua gerakan bandar
  kemaskiniBandar(dt);
  drone.lukis(() => renderer.render(scene, camera));
});`, kodK = `import { klien } from '${url}/klien.js';

const d = await klien('API_KEY_DRONE');
await d.hantar('naik');
await d.hantar('pergi', { x: 40, y: 35, z: -20 });
await d.hantar('rakam', { mutu: '4k60', saat: 8 });
d.pantau(s => console.log(s.keadaan));   // kedudukan, bateri, laju
const media = await d.media();           // senarai gambar dan video
const fail = await d.fail(media[0]);     // fail penuh`;
    $('#apiI').innerHTML = `<div class="kepala"><h2>Sambung drone ke bandar AI</h2><p>Masukkan URL dan API key ini dalam bandar AI. Gambar dan video yang dirakam di bandar akan masuk ke Galeri di sini.</p></div>
      <h3>URL drone</h3><div class="kotak"><code>${url}</code><button class="bt u" data-c="url">Salin</button></div>
      <h3>API key</h3><div class="kotak"><code id="kk">${k.slice(0, 8)}${'•'.repeat(28)}</code><button class="bt" data-c="tunjuk">Tunjuk</button><button class="bt u" data-c="kunci">Salin</button></div>
      <p>Simpan key ini seperti kata laluan: sesiapa yang memilikinya boleh mengawal drone dan melihat media awan.</p>
      <h3>Sambungan</h3><p><span id="apiS" class="lap"></span></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bt" data-c="awan">${ls.get('awan', true) ? 'Matikan awan' : 'Hidupkan awan'}</button><button class="bt" data-c="uji">Uji: berlepas melalui API</button><button class="bt" data-c="baru">Tukar API key</button></div>
      <div class="kotak" style="margin-top:14px"><input id="ki" placeholder="Guna API key sedia ada dari peranti lain" autocomplete="off" spellcheck="false"><button class="bt" data-c="guna">Guna</button></div>
      <h3>Letak drone dalam bandar 3D (three.js)</h3><pre>${esc(kod)}</pre><button class="bt" data-c="kod">Salin kod</button>
      <h3>Kawal dari jauh</h3><pre>${esc(kodK)}</pre><button class="bt" data-c="kodk">Salin kod</button>
      <h3>Arahan</h3><table>${[['naik', 'Berlepas dari dok atau tanah'], ['mendarat', 'Mendarat di tempat semasa'], ['pulang', 'Balik dan mendarat atas dok'], ['pergi {x, y, z, laju}', 'Terbang ke titik, meter'], ['lihat {x, y, z}', 'Kunci kamera pada satu titik, kosongkan untuk lepas'], ['gambar', 'Ambil gambar 4K'], ['rakam {mutu, saat}', 'Rakam video, mutu 4k60 atau 1080p120'], ['henti', 'Henti rakam dan simpan'], ['pandangan {nama}', 'kokpit, gimbal, ekor, orbit, tanah'], ['zum {lensa}', '18 hingga 240 mm'], ['langit {nama}', 'siang, petang, senja, malam'], ['lampu {hidup}', 'Lampu suluh'], ['mod {nama}', 'sinema, biasa, sukan'], ['drone {nama}', 'Tukar drone: helang, pipit, layang, rajawali, enggang, camar']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
      <h3>REST</h3><p>Untuk sistem tanpa JavaScript. GET memulangkan keadaan drone, POST ke arahan menghantar arahan.</p><div class="kotak"><code>GET ${REST}/drone/${id.slice(0, 6)}…</code><button class="bt" data-c="rest">Salin alamat</button></div>`;
    $('#apiI').onclick = async e => { const c = e.target.dataset.c, b = e.target; if (!c) return; ({ url: () => salin(url), kunci: () => salin(k), tunjuk: () => { const t = b.textContent === 'Tunjuk'; $('#kk').textContent = t ? k : k.slice(0, 8) + '•'.repeat(28); b.textContent = t ? 'Sorok' : 'Tunjuk'; }, kod: () => salin(kod), kodk: () => salin(kodK), rest: () => salin(`${REST}/drone/${id}`), awan: () => { ls.set('awan', !ls.get('awan', true)); sambung(); papar(); }, uji: async () => { if (!P.awan || !P.awan.ok) return mesej('Awan belum bersambung.'); await P.awan.hantar('naik'); mesej('Arahan dihantar.'); }, baru: () => { if (!b.dataset.p) { b.dataset.p = 1; b.textContent = 'Key lama akan terputus. Tekan lagi'; return; } ls.set('kunci', M.kunciBaru()); sambung(); papar(); }, guna: () => { const v = $('#ki').value.trim(); if (!M.sahKunci(v)) return mesej('API key tidak sah. Ia bermula dengan hlx_.'); ls.set('kunci', v); sambung(); papar(); mesej('API key digunakan.'); } })[c]?.(); }; tanda();
  };
  if (ls.get('kunci', null)) sambung();
  return { papar, awan: () => P.awan, api: { telemetri() { const t = Date.now(); if (P.awan && t - P.akhir > 1000) { P.akhir = t; P.awan.lapor(keadaan()); } }, async media(r) { if (!r || !P.awan || !P.awan.ok) return; try { await P.awan.muatNaik(r, await simpan.fail(r)); } catch (e) { console.warn('awan', e); } } } };
}
