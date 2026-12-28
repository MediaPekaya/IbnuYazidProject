// Halaman API: setiap drone ada URL dan API key sendiri; sambungan awan, contoh kod untuk bandar AI.
import { LAMAN, REST } from './konfig.js';
import { MODEL, SENARAI, modelSah } from './model.js';
import { VARIAN, sahWarna } from './bahan.js';
import { warnaModel, simpanWarna } from './warna.js';
const RE = /hlx_[A-Za-z0-9]{40}/g;
export function binaApi(x) {
  const { $, ls, mesej, simpan, terbang: f, S, dunia } = x, P = { awan: null, mod: null, akhir: 0, siri: 0 }, modul = async () => P.mod || (P.mod = await import('./awan.js')), url = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin : LAMAN;
  // key HELANG X kekal di tempat asal supaya sambungan yang sudah dibuat tidak putus
  const nk = k => k === 'helang' ? 'kunci' : 'kunci_' + k, kunci = k => ls.get(nk(k), null), alamat = k => `${url}/${k}`;
  const siapkanKunci = M => { let baru = false; for (const k of SENARAI) if (!M.sahKunci(kunci(k))) { ls.set(nk(k), M.kunciBaru()); baru = true; } return baru; };
  const keadaan = () => ({ terbang: f.terbang, status: f.keadaan, x: +f.p.x.toFixed(1), y: +f.p.y.toFixed(1), z: +f.p.z.toFixed(1), tinggi: +(f.p.y - f.rumah.y).toFixed(1), laju: +(Math.hypot(f.v.x, f.v.y, f.v.z) * 3.6).toFixed(1), hala: Math.round((-f.yaw * 57.2958 + 360) % 360), bateri: Math.round(f.bateri), lensa: Math.round(f.f), rakam: !!S.rakam, pandangan: S.v, langit: dunia.L.nama, drone: S.model, mod: f.mod });
  const n = v => { v = +v; if (!Number.isFinite(v)) throw new Error('Nombor tidak sah'); return v; };
  const jalankan = async (j, d) => { if (S.hal !== 'terbang') x.pergiHal('terbang'); const o = { naik: () => f.naik(), mendarat: () => f.mendarat(), pulang: () => f.pulang(), pergi: () => f.pergi(n(d.x), n(d.y), n(d.z), d.laju ? n(d.laju) : undefined), lihat: () => d.x == null ? f.lihat() : f.lihat(n(d.x), n(d.y), n(d.z)), gambar: () => x.ambilGambar(), rakam: () => { x.mulaRakam(d.mutu); if (d.saat) setTimeout(() => x.hentiRakam(), Math.min(300, n(d.saat)) * 1000); }, henti: () => x.hentiRakam(), pandangan: () => ['kokpit', 'gimbal', 'ekor', 'orbit', 'tanah'].includes(d.nama) && x.setPandang(d.nama), zum: () => { f.fS = Math.max(18, Math.min(240, n(d.lensa))); }, langit: () => x.setCuaca(d.nama), lampu: () => { S.lampu = d.hidup !== false; }, mod: () => f.tukarMod(d.nama), warna: () => { const w = { ...warnaModel(ls, S.model) }; if (VARIAN[d.varian]) { w.varian = d.varian; delete w.badan; delete w.aksen; delete w.led; } for (const [a, b] of [['badan', 'badan'], ['bingkai', 'aksen'], ['lampu', 'led']]) if (sahWarna(d[a])) w[b] = d[a]; x.B.set(w); simpanWarna(ls, S.model, w); } }[j]; if (o) await o(); };
  const sambung = async () => { const siri = ++P.siri; P.awan && P.awan.tamat(); P.awan = null; const m = S.model, k = kunci(m); if (!k || !ls.get('awan', true)) { tanda(); return; } let a; try { const M = await modul(); a = await new M.Awan(k).sambung(); if (siri !== P.siri) return; a.tukar = tanda; P.awan = a; await a.pegang(MODEL[m].nama, jalankan, m); if (siri !== P.siri) { a.tamat(); return; } await segerakWarna(); } catch (e) { P.ralat = e; console.warn('awan', e.message || e); } tanda(); };
  // hantar warna yang berubah sahaja (jimat kuota percuma)
  const segerakWarna = async () => { if (!ls.get('awan', true)) return; const M = await modul(); for (const m of SENARAI) { const w = ls.get('warna_' + m, null), k = kunci(m); if (!w || !k) continue; const t = JSON.stringify([w, k.slice(-6)]); if (ls.get('wh_' + m, '') === t) continue; const a = m === S.model && P.awan ? P.awan : await new M.Awan(k).sambung(); await a.tulisWarna(m, w).then(() => ls.set('wh_' + m, t), () => {}); } };
  let tW; addEventListener('helang-warna', () => { clearTimeout(tW); tW = setTimeout(() => segerakWarna().catch(() => {}), 1500); });
  const tanda = () => { const e = $('#apiS'); if (!e) return; const a = P.awan, on = ls.get('awan', true); e.className = 'lap ' + (a && a.ok ? 'ok' : a && a.ralat ? 'salah' : ''); e.textContent = !on ? 'Awan dimatikan' : a && a.ok ? `${MODEL[S.model].nama} bersambung` : a && a.ralat ? 'Tidak dapat bersambung: ' + (a.ralat.code || a.ralat.message) : 'Menyambung'; };
  const salin = async (t, apa = 'Disalin.') => { try { await navigator.clipboard.writeText(t); mesej(apa); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); mesej(apa); } };
  const esc = s => s.replace(/[&<]/g, c => c === '&' ? '&amp;' : '&lt;'), sorok = k => k.slice(0, 8) + '•'.repeat(14), teks = k => `${MODEL[k].nama}\nURL: ${alamat(k)}\nAPI key: ${kunci(k)}`;
  const kod = (m = 'kilat') => `import { pasangDrone } from '${alamat(m)}/sdk.js';

const drone = await pasangDrone({
  THREE, scene, renderer, camera,      // dunia bandar anda
  kunci: 'API_KEY_${MODEL[m].nama.replace(/\W/g, '_')}',${' '.repeat(Math.max(1, 13 - MODEL[m].nama.length))}// API key drone ini
  pos: [0, 0, 0],                      // puncak tiang atau tapak drone
  aras: (x, z) => 0,                   // paras tanah bandar di titik x, z
});

const jam = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = drone.dt(jam.getDelta()); // guna dt ini untuk semua gerakan bandar
  kemaskiniBandar(dt);
  drone.lukis(() => renderer.render(scene, camera));
});`, kodA = `import { pasangArmada } from '${url}/sdk.js';

const armada = await pasangArmada({
  THREE, scene, renderer, camera,
  aras: (x, z) => 0,
  drone: [                             // satu tiang satu drone
    { url: 'URL_DRONE_1', kunci: 'API_KEY_1', pos: [0, 12, 0] },
    { url: 'URL_DRONE_2', kunci: 'API_KEY_2', pos: [30, 12, 0] },
    { url: 'URL_DRONE_3', kunci: 'API_KEY_3', pos: [60, 12, 0] },
    { url: 'URL_DRONE_4', kunci: 'API_KEY_4', pos: [90, 12, 0] },
    { url: 'URL_DRONE_5', kunci: 'API_KEY_5', pos: [120, 12, 0] },
    { url: 'URL_DRONE_6', kunci: 'API_KEY_6', pos: [150, 12, 0] },
  ],
});

const jam = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = armada.dt(jam.getDelta());
  kemaskiniBandar(dt);
  armada.lukis(() => renderer.render(scene, camera));
});`, kodK = `import { klien } from '${url}/klien.js';

const d = await klien('API_KEY_DRONE');   // key menentukan drone yang dikawal
await d.hantar('naik');
await d.hantar('pergi', { x: 40, y: 35, z: -20 });
await d.hantar('rakam', { mutu: '4k60', saat: 8 });
d.pantau(s => console.log(s.keadaan));   // kedudukan, bateri, laju
const media = await d.media();           // senarai gambar dan video
const fail = await d.fail(media[0]);     // fail penuh`;
  const papar = async () => {
    const M = await modul(); if (siapkanKunci(M)) sambung(); const kod1 = kod(S.model);
    $('#apiI').innerHTML = `<div class="kepala"><h2>URL dan API key setiap drone</h2><p>Setiap drone ada URL dan API key sendiri. Salin kedua-duanya dan isi dalam bandar AI, satu drone satu tempat. Gambar dan video yang dirakam di bandar masuk ke Galeri di sini.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="bt u" data-c="semua">Salin semua ${SENARAI.length} drone</button></div>
      <div class="dr">${SENARAI.map(k => `<div class="kad${k === S.model ? ' ini' : ''}" data-m="${k}"><div class="kp"><img src="aset/armada/${k}.webp?2" alt="" loading="lazy"><div><h3>${MODEL[k].nama}</h3><small>${MODEL[k].jenis}</small></div></div>
        <div class="kotak"><code>${alamat(k)}</code><button class="bt" data-c="url">Salin URL</button></div><div class="kotak"><code class="kk">${sorok(kunci(k))}</code><button class="bt" data-c="kunci">Salin key</button></div>
        <div class="kaki"><button class="bt u" data-c="dua">Salin kedua-dua</button><button class="bt" data-c="tunjuk">Tunjuk key</button><button class="bt" data-c="baru">Tukar key</button></div></div>`).join('')}</div>
      <p style="margin-top:14px">Simpan API key seperti kata laluan: sesiapa yang memilikinya boleh mengawal drone itu dan melihat medianya. Key ini disimpan dalam peranti ini.</p><p>Awan percuma menyimpan 400 MB untuk HELANG X dan 50 MB untuk setiap drone lain. Bila penuh, yang paling lama dibuang dahulu; video yang lebih besar kekal dalam peranti yang merakamnya.</p>
      <h3>Guna key yang sama di peranti lain</h3><p>Tekan Salin semua di peranti ini, kemudian tampal di sini pada peranti yang satu lagi.</p><textarea id="ki" spellcheck="false" autocomplete="off" placeholder="Tampal di sini"></textarea><div><button class="bt" data-c="guna">Guna key ini</button></div>
      <h3>Sambungan</h3><p><span id="apiS" class="lap"></span></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bt" data-c="awan">${ls.get('awan', true) ? 'Matikan awan' : 'Hidupkan awan'}</button><button class="bt" data-c="uji">Uji: ${MODEL[S.model].nama} berlepas melalui API</button></div>
      <h3>Letak satu drone dalam bandar 3D (three.js)</h3><pre>${esc(kod1)}</pre><button class="bt" data-c="kod">Salin kod</button>
      <h3>Letak beberapa drone, satu tiang satu drone</h3><pre>${esc(kodA)}</pre><button class="bt" data-c="koda">Salin kod</button>
      <h3>Kawal dari jauh</h3><pre>${esc(kodK)}</pre><button class="bt" data-c="kodk">Salin kod</button>
      <h3>Arahan</h3><table>${[['naik', 'Berlepas dari rumah atau tanah'], ['mendarat', 'Mendarat di tempat semasa'], ['pulang', 'Balik dan mendarat dalam rumah'], ['pergi {x, y, z, laju}', 'Terbang ke titik, meter'], ['lihat {x, y, z}', 'Kunci kamera pada satu titik, kosongkan untuk lepas'], ['gambar', 'Ambil gambar 4K'], ['rakam {mutu, saat}', 'Rakam video, mutu 4k60 atau 1080p120'], ['henti', 'Henti rakam dan simpan'], ['pandangan {nama}', 'kokpit, gimbal, ekor, orbit'], ['zum {lensa}', '18 hingga 240 mm'], ['lampu {hidup}', 'Lampu suluh'], ['mod {nama}', 'sinema, biasa, sukan, turbo'], ['warna {badan, bingkai, lampu}', 'Tukar warna, contoh #a80f16']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
      <h3>REST</h3><p>Untuk sistem tanpa JavaScript. GET memulangkan keadaan drone, POST ke arahan menghantar arahan. Maklumat setiap drone dalam JSON ada di URL drone diikuti /info.json.</p><div class="kotak"><code>GET ${REST}/drone/SHA-256(API key)</code><button class="bt" data-c="rest">Salin alamat ${MODEL[S.model].nama}</button></div>`;
    $('#apiI').onclick = async e => { const b = e.target, c = b.dataset.c, kad = b.closest('[data-m]'), k = kad && kad.dataset.m; if (!c) return; ({ semua: () => salin(SENARAI.map(teks).join('\n\n'), `URL dan API key ${SENARAI.length} drone disalin.`), url: () => salin(alamat(k), `URL ${MODEL[k].nama} disalin.`), kunci: () => salin(kunci(k), `API key ${MODEL[k].nama} disalin.`), dua: () => salin(teks(k), `URL dan API key ${MODEL[k].nama} disalin.`), tunjuk: () => { const t = b.textContent === 'Tunjuk key'; kad.querySelector('.kk').textContent = t ? kunci(k) : sorok(kunci(k)); b.textContent = t ? 'Sorok key' : 'Tunjuk key'; }, kod: () => salin(kod1), koda: () => salin(kodA), kodk: () => salin(kodK), rest: async () => salin(`${REST}/drone/${await M.cap(kunci(S.model))}`), awan: () => { ls.set('awan', !ls.get('awan', true)); sambung(); papar(); }, uji: async () => { if (!P.awan || !P.awan.ok) return mesej('Awan belum bersambung.'); await P.awan.hantar('naik'); mesej('Arahan dihantar.'); }, baru: () => { if (!b.dataset.p) { b.dataset.p = 1; b.textContent = 'Key lama akan terputus. Tekan lagi'; return; } ls.set(nk(k), M.kunciBaru()); if (k === S.model) sambung(); papar(); mesej(`${MODEL[k].nama} ada API key baharu.`); }, guna: () => { const v = $('#ki').value; let j = 0; for (const [, m, q] of v.matchAll(/\/([a-z]+)\/?\s[^/]*?(hlx_[A-Za-z0-9]{40})/g)) if (modelSah(m) === m) { ls.set(nk(m), q); j++; } if (!j) { const q = v.match(RE); if (q && q.length === 1) { ls.set(nk(S.model), q[0]); j = 1; } } if (!j) return mesej('Tiada API key yang sah. Key bermula dengan hlx_.'); sambung(); papar(); mesej(j === 1 ? 'API key digunakan.' : `${j} API key digunakan.`); } })[c]?.(); }; tanda();
  };
  if (kunci(S.model)) sambung();
  const semua = async () => { if (!ls.get('awan', true)) return []; const K = SENARAI.map(kunci).filter(Boolean); if (!K.length) return []; const M = await modul(); return Promise.all(K.map(k => new M.Awan(k).sambung())); };
  return { papar, awan: semua, kini: () => P.awan, tukar: () => sambung(), api: { telemetri() { const t = Date.now(); if (P.awan && t - P.akhir > 1000) { P.akhir = t; P.awan.lapor(keadaan()); } }, async media(r) { if (!r || !P.awan || !P.awan.ok) return; try { await P.awan.muatNaik(r, await simpan.fail(r)); } catch (e) { console.warn('awan', e); } } } };
}
