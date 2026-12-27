// Semua TV, monitor dan papan tanda boleh ditekan: cari bidang yang kena sentuh, kemudian kira kedudukan, saiz dan arahnya untuk kamera.
import * as T from 'three';
const v = [0, 1, 2, 3, 4, 5].map(() => new T.Vector3()), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), kn = new T.Vector3(), at = new T.Vector3(), c = new T.Vector3(), P = new T.Vector3();
const layak = o => { const m = o.material; return o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && m?.isMeshBasicMaterial && m.map && m.depthWrite !== false && m.blending === T.NormalBlending && !o.userData.bukanSkrin; };
const nampak = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
export class Skrin {
  constructor(sc, cam) { this.sc = sc; this.cam = cam; this.L = []; this.pada = -1e9; }
  senarai() { const t = performance.now(); if (t - this.pada > 4000) { this.pada = t; this.L = []; this.sc.traverse(o => { if (layak(o)) this.L.push(o); }); } return this.L; }
  // satu bidang = dua segi tiga berturutan (satah asal sebelum digabung)
  bidang(o, f) {
    const g = o.geometry, p = g.attributes.position, ix = g.index, s = Math.floor(f / 2) * 6; if (s + 6 > (ix ? ix.count : p.count)) return null; for (let i = 0; i < 6; i++) v[i].fromBufferAttribute(p, ix ? ix.getX(s + i) : s + i).applyMatrix4(o.matrixWorld);
    n.subVectors(v[1], v[0]).cross(a.subVectors(v[2], v[0])).normalize(); b.subVectors(v[4], v[3]).cross(a.subVectors(v[5], v[3])).normalize(); if (n.dot(b) < .98 || Math.abs(n.y) > .6) return null; if (n.dot(a.subVectors(this.cam.position, v[0])) < 0) n.negate();
    kn.set(0, 1, 0).cross(n).normalize(); at.crossVectors(n, kn); let x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9; for (const q of v) { const x = q.dot(kn), y = q.dot(at); x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
    const w = x2 - x1, h = y2 - y1; if (w < .16 || h < .1 || w / h > 16 || h / w > 4) return null; c.copy(kn).multiplyScalar((x1 + x2) / 2).addScaledVector(at, (y1 + y2) / 2).addScaledVector(n, v[0].dot(n)); return { c: c.toArray(), n: n.toArray(), w, h, m: o };
  }
  // had: tinggi minimum di skrin (piksel). Papan yang terlalu jauh dianggap sebahagian bangunan
  kena(rc, had = 13) {
    for (const { object: o, faceIndex: f, distance: d } of rc.intersectObjects(this.senarai().filter(nampak), false)) { if (o.material.opacity < .5) continue; const q = this.bidang(o, f); if (!q) continue; if (o.material.transparent && Math.abs(q.w / q.h - 1) < .06 && q.w < 2.2) continue; const px = q.h / (2 * d * Math.tan(this.cam.fov * Math.PI / 360)) * innerHeight; if (px >= had) return q; }
    return null;
  }
}
