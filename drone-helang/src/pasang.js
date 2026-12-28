// Pasang HELANG X sebagai aplikasi: Windows, Mac, Chromebook, iPad, iPhone, tablet dan telefon Android.
export const APK = 'https://mediapekaya.github.io/IbnuYazidProject/helang-x/HelangX.apk';
const ua = navigator.userAgent, ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), ios = ipad || /iPhone|iPod/.test(ua);
export const dalamApk = !!window.HelangApk, sudahPasang = () => dalamApk || navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches);
const peranti = ios ? (ipad ? 'ipad' : 'iphone') : /Android/.test(ua) ? 'android' : /CrOS/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : 'windows';
let minta = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); minta = e; dispatchEvent(new Event('helang-pasang')); }); addEventListener('appinstalled', () => { minta = null; dispatchEvent(new Event('helang-pasang')); });
const KAD = {
  windows: ['PC dan laptop Windows', ['Buka laman ini dalam Chrome atau Edge.', 'Tekan ikon pasang di hujung bar alamat, kemudian Install.', 'HELANG X muncul dalam menu Start dan desktop.']],
  mac: ['Mac', ['Safari: menu File, kemudian Add to Dock.', 'Chrome: tekan ikon pasang di hujung bar alamat.']],
  ipad: ['iPad', ['Buka laman ini dalam Safari.', 'Tekan butang Kongsi (petak dengan anak panah ke atas).', 'Pilih Add to Home Screen, kemudian Add.']],
  iphone: ['iPhone', ['Buka laman ini dalam Safari.', 'Tekan butang Kongsi (petak dengan anak panah ke atas).', 'Pilih Add to Home Screen, kemudian Add.']],
  android: ['Tablet dan telefon Android', ['Muat turun fail APK di bawah dan buka fail itu.', 'Benarkan pemasangan jika telefon bertanya.'], 'apk'],
};
export function binaPasang({ $, mesej }) {
  const tab = $('#tab [data-h=pasang]'), tanda = () => { tab.hidden = sudahPasang(); if (document.body.dataset.hal === 'pasang') papar(); };
  const papar = () => {
    const kad = k => { const [n, L, a] = KAD[k], ini = k === peranti; return `<div class="kad${ini ? ' ini' : ''}"><h3>${n}</h3>${ini && minta ? '<button class="bt u" data-p="terus">Pasang sekarang</button>' : `<ol>${L.map(x => `<li>${x}</li>`).join('')}</ol>`}${a ? `<a class="bt${ini && minta ? '' : ' u'}" href="${APK}" download>Muat turun APK</a>` : ''}</div>`; };
    $('#pasangI').innerHTML = sudahPasang() ? '<div class="kepala"><h2>HELANG X sudah dipasang</h2><p>Aplikasi mengemas kini dirinya sendiri setiap kali ada versi baharu.</p></div>' : `<div class="kepala"><h2>Pasang HELANG X</h2><p>Percuma. Dibuka dalam tetingkap sendiri, boleh diterbangkan tanpa internet, dan mengemas kini dirinya sendiri.</p></div><div class="kadkad">${[peranti, ...Object.keys(KAD).filter(k => k !== peranti)].map(kad).join('')}</div>`;
  };
  $('#pasang').onclick = async e => { if (e.target.dataset.p !== 'terus' || !minta) return; const m = minta; minta = null; m.prompt(); const { outcome } = await m.userChoice; if (outcome === 'accepted') mesej('HELANG X dipasang.'); papar(); };
  addEventListener('helang-pasang', tanda); matchMedia('(display-mode: standalone)').addEventListener?.('change', tanda); tanda(); return { papar };
}
// simpan fail: aplikasi Android menerima keping base64 dan menulisnya ke folder HELANG X; pelayar guna muat turun biasa
export async function simpanFail(b, nama) {
  const A = window.HelangApk; if (!A) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return; }
  const id = A.mula(nama, b.type || 'application/octet-stream'); if (!id) throw new Error('Storan telefon tidak dapat dibuka'); const S = 1572864; for (let i = 0; i < b.size; i += S) { const t = await new Promise((ya, x) => { const r = new FileReader(); r.onload = () => ya(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => x(r.error); r.readAsDataURL(b.slice(i, i + S)); }); if (!A.keping(id, t)) { A.batal(id); throw new Error('Storan telefon penuh'); } } if (!A.siap(id)) throw new Error('Fail tidak dapat disimpan');
}
