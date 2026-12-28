// SDK: letak drone dalam mana-mana bandar three.js. Gunakan THREE yang sama dengan bandar.
const asal = new URL('./', import.meta.url).href;
const inti = async o => { if (!o || !o.THREE || !o.scene || !o.renderer || !o.camera) throw new Error('Drone perlukan THREE, scene, renderer dan camera.'); if (+o.THREE.REVISION < 160) throw new Error('Drone perlukan three.js r160 atau lebih baharu.'); globalThis.__HELANG_THREE = o.THREE; return import('./sdk-inti.js'); };
// url drone (contoh .../kilat) menentukan jenis drone
const dariUrl = o => { if (!o.url || o.model) return o; const m = new URL(o.url, asal).pathname.split('/').filter(Boolean)[0]; return m ? { ...o, model: m } : o; };
export async function pasangDrone(o) { const { Pasang } = await inti(o); return Pasang.bina({ asas: asal, ...dariUrl(o) }); }
// beberapa drone serentak: drone: [{ url, kunci, pos, yaw }, ...]
export async function pasangArmada({ drone = [], ...kongsi }) {
  await inti(kongsi); const D = []; for (const d of drone) D.push(await pasangDrone({ ...kongsi, ...d })); // satu demi satu supaya bandar tidak tersangkut
  return { drone: D, get aktif() { return D.find(d => d.S.masuk) || null; }, dt(t) { let d = t; for (const q of D) d = q.dt(t); return d; }, lukis(fn) { if (!D.length) fn(); for (const q of D) q.lukis(fn); }, buang() { for (const q of D.splice(0)) q.buang(); } };
}
export async function klien(kunci) { return (await import('./klien.js')).klien(kunci); }
