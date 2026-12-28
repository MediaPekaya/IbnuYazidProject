// Satu alamat setiap drone: /<model>/ (aplikasi terus dengan drone itu), /<model>/sdk.js dan /<model>/info.json. Dijalankan oleh terbit.sh selepas versi dicop.
import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { MODEL, lajuMaks } from '../src/model.js'; import { LAMAN, REST } from '../src/konfig.js';
const h = await readFile('index.html', 'utf8');
for (const [k, M] of Object.entries(MODEL)) {
  await mkdir(k, { recursive: true }); const u = `${LAMAN}/${k}`;
  await writeFile(`${k}/index.html`, h.replace('<meta charset="utf-8">', `<meta charset="utf-8"><base href="/"><meta name="drone" content="${k}"><link rel="alternate" type="application/json" href="/${k}/info.json">`).replace('<title>HELANG X</title>', `<title>${M.nama}</title>`));
  await writeFile(`${k}/sdk.js`, `// Drone ${M.nama}\nimport { pasangDrone as p } from '../sdk.js';\nexport { pasangArmada, klien } from '../sdk.js';\nexport const pasangDrone = o => p({ ...o, model: '${k}' });\n`);
  await writeFile(`${k}/info.json`, JSON.stringify({ nama: M.nama, model: k, jenis: M.jenis, url: u, lajuMaksKmj: Math.round(lajuMaks(M) * 3.6), spesifikasi: Object.fromEntries(M.spek), sdk: `${u}/sdk.js`, klien: `${LAMAN}/klien.js`, glb: `${LAMAN}/aset/${M.fail}.glb`, glbRingan: `${LAMAN}/aset/${M.fail}-ringan.glb`, rumah: { nama: M.dok.nama, glb: M.dok.fail ? `${LAMAN}/aset/${M.dok.fail}.glb` : null, tinggiPelantarMeter: M.dok.h },
    rest: { keadaan: `GET ${REST}/drone/{sha256(API key)}`, arahan: `POST ${REST}/drone/{sha256(API key)}/arahan` }, arahan: ['naik', 'mendarat', 'pulang', 'pergi {x,y,z,laju}', 'lihat {x,y,z}', 'gambar', 'rakam {mutu,saat}', 'henti', 'pandangan {nama}', 'zum {lensa}', 'lampu {hidup}', 'mod {nama}', 'warna {badan,bingkai,lampu}'], kunci: 'API key drone ini diberi oleh pemilik (bermula dengan hlx_). Jangan letak dalam URL.',
    contoh: `import { pasangDrone } from '${u}/sdk.js'; const drone = await pasangDrone({ THREE, scene, renderer, camera, kunci: 'API_KEY', pos: [0, 0, 0], aras: (x, z) => 0 }); /* setiap bingkai: */ const dt = drone.dt(jam.getDelta()); drone.lukis(() => renderer.render(scene, camera));` }, null, 1));
}
console.log(Object.keys(MODEL).length, 'alamat drone');
