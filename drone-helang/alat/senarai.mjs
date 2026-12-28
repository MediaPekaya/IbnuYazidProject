// Senarai armada untuk aplikasi lain (menara drone GENIUS DIGITAL HQ): armada.json dijana daripada src/model.js setiap kali dibina,
// supaya drone baharu keluar sendiri di menara tanpa ubah aplikasi itu.
import { writeFile, readFile } from 'node:fs/promises';
import { MODEL } from '../src/model.js';
const VARIAN = { obsidian: ['#33353a', '#1b1c20', '#e2b36f', '#ffb45e'], mutiara: ['#e9e5dc', '#24252a', '#dba863', '#fff1dc'], titanium: ['#8b9299', '#1b1d21', '#c9ced6', '#7fd6ff'], zamrud: ['#0f5a47', '#0d1614', '#e6bd72', '#8dffcf'], marun: ['#741527', '#1d0f12', '#eabf7d', '#ffb08a'] };
const TETAP = { Titan: '#a3a19f', Kuprum: '#c9793c', Gelap: '#1e1e21', Getah: '#1b1b1d', KacaHitam: '#0b0c10', Bilah: '#24252a', LensaDalam: '#1a1236', LEDMerah: '#ff3a28', Lampu: '#fff3df', Mutiara: '#e9e6df', Merah: '#c4170f', Kuning: '#e8a512', Kulit: '#2a2627', Karbon: '#26282c', Bara: '#ff6a1e' };
const drone = Object.entries(MODEL).filter(([, m]) => m.dok && m.dok.fail /* drone diraja tidak dihantar ke menara HQ kecuali diminta */).map(([id, m]) => { const [Cat, CatGelap, Emas, LED] = VARIAN[m.varian] || VARIAN.mutiara; return { id, nama: m.nama, ket: m.jenis, fail: m.fail, dok: m.dok.fail, h: m.dok.h, x: m.dok.x, z: m.dok.z, t: m.tapak, buka: m.dok.buka, putar: m.dok.putar ? 1 : 0, warna: { Cat, CatGelap, Emas, LED, LEDPusar: LED, ...TETAP } }; });
const f = new URL('../armada.json', import.meta.url), s = JSON.stringify({ drone }); if (await readFile(f, 'utf8').catch(() => '') !== s) await writeFile(f, s); console.log(drone.length, 'drone dalam armada.json');
