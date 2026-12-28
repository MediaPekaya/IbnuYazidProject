// Awan HELANG X di atas Firestore pelan percuma. API key tidak pernah dihantar: dokumen dicari melalui SHA-256(key).
import { initializeApp, getApps } from 'firebase/app';
import { initializeFirestore, getFirestore, doc, collection, setDoc, getDoc, getDocs, addDoc, deleteDoc, onSnapshot, query, orderBy, limit, serverTimestamp, Bytes, Timestamp } from 'firebase/firestore';
import { PROJEK } from './konfig.js';
export const kunciBaru = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', o = []; while (o.length < 40) for (const b of crypto.getRandomValues(new Uint8Array(64))) if (b < a.length * 4 && o.length < 40) o.push(a[b % a.length]); return 'hlx_' + o.join(''); };
export const sahKunci = k => /^hlx_[A-Za-z0-9]{40}$/.test(k || '');
export const cap = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))].map(b => b.toString(16).padStart(2, '0')).join('');
export const JENIS = ['naik', 'mendarat', 'pulang', 'pergi', 'lihat', 'gambar', 'rakam', 'henti', 'pandangan', 'zum', 'langit', 'lampu', 'mod', 'warna'];
const KEPING = 900000, HADVIDEO = 90e6;
// Firestore percuma memberi 1 GB untuk semua: HELANG X 400 MB, sebelas drone lain 50 MB setiap satu
const had = m => m && m !== 'helang' ? 50e6 : 400e6;
let DB; const db = () => DB || (DB = (() => { const a = getApps().find(q => q.name === 'helang') || initializeApp({ projectId: PROJEK, apiKey: 'tidak-perlu', appId: 'helang' }, 'helang'); try { return initializeFirestore(a, { ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true }); } catch { return getFirestore(a); } })());
const keData = b => new Promise((a, x) => { const r = new FileReader(); r.onload = () => a(r.result); r.onerror = () => x(r.error); r.readAsDataURL(b); });
export class Awan {
  constructor(kunci) { this.kunci = kunci; this.peranti = Math.random().toString(36).slice(2, 12); this.ok = false; this.akhir = 0; this.lama = ''; this.lalai = []; this.pendengar = null; }
  async sambung() { if (!sahKunci(this.kunci)) throw new Error('API key tidak sah.'); this.id = await cap(this.kunci); this.D = doc(db(), 'drone', this.id); return this; }
  // ---- sisi drone (aplikasi atau SDK dalam bandar)
  async pegang(nama, jalankan, model) { this.jalankan = jalankan; this.model = model; this.dilihat = Date.now(); await setDoc(this.D, { nama: String(nama).slice(0, 80), peranti: this.peranti, ...(model ? { model } : {}), pada: serverTimestamp() }, { merge: true }); this.aktif = true; const mula = Date.now() - 4000;
    this.lalai.push(onSnapshot(this.D, s => { this.ok = true; this.dilihat = Date.now(); const x = s.data(); if (x && x.peranti && !s.metadata.hasPendingWrites) this.aktif = x.peranti === this.peranti; this.tukar && this.tukar(); }, e => { this.ok = false; this.ralat = e; this.tukar && this.tukar(); }), onSnapshot(query(collection(this.D, 'arahan'), orderBy('pada'), limit(20)), s => { for (const c of s.docChanges()) if (c.type === 'added' && this.aktif) { const a = c.doc.data({ serverTimestamps: 'estimate' }); deleteDoc(c.doc.ref).catch(() => {}); if (JENIS.includes(a.jenis) && a.pada && a.pada.toMillis() > mula - 20000) Promise.resolve(this.jalankan(a.jenis, a.data || {})).catch(console.error); } }, () => {})); }
  // warna pilihan pengguna untuk drone ini, supaya drone di bandar nampak sama
  async tulisWarna(model, w) { await setDoc(this.D, { model, warna: { varian: w.varian || '', badan: w.badan || '', aksen: w.aksen || '', led: w.led || '' }, pada: serverTimestamp() }, { merge: true }); }
  async lapor(k) { const t = Date.now(), s = JSON.stringify(k); if (this.ok && !this.aktif && t - this.dilihat > 150000) { this.dilihat = t; await setDoc(this.D, { peranti: this.peranti, pada: serverTimestamp() }, { merge: true }).catch(() => {}); } /* peranti lain sudah ditutup: ambil semula */ if (!this.aktif || !this.ok || t - this.akhir < (k.terbang ? 2500 : 15000) || (s === this.lama && t - this.akhir < 60000)) return; this.akhir = t; this.lama = s; await setDoc(this.D, { keadaan: k, pada: serverTimestamp() }, { merge: true }).catch(e => { this.ralat = e; }); }
  async muatNaik(r, blob, maju = () => {}) { const n = Math.ceil(blob.size / KEPING), m = doc(this.D, 'media', r.id), kecil = r.kecil ? await keData(r.kecil) : ''; const asas = { jenis: r.jenis, w: r.w, h: r.h, saiz: blob.size, pada: Timestamp.fromMillis(r.pada), kecil: kecil.length < 200000 ? kecil : '', info: r.info || {}, bahagian: 0, siap: false }; if (r.jenis === 'video') Object.assign(asas, { fps: r.fps, tempoh: r.tempoh }); await setDoc(m, asas); if (r.jenis === 'video' && blob.size > Math.min(HADVIDEO, had(this.model))) return false;
    let jum = blob.size; for (const x of await this.media(200)) if (x.id !== r.id && x.siap) { jum += x.saiz; if (jum > had(this.model)) await this.buang(x); }
    for (let i = 0; i < n; i++) { await setDoc(doc(m, 'keping', String(i).padStart(4, '0')), { d: Bytes.fromUint8Array(new Uint8Array(await blob.slice(i * KEPING, (i + 1) * KEPING).arrayBuffer())) }); maju((i + 1) / n); } await setDoc(m, { ...asas, bahagian: n, siap: true }); return true; }
  // ---- sisi bandar / pengawal
  async hantar(jenis, data = {}) { if (!JENIS.includes(jenis)) throw new Error('Arahan tidak dikenali: ' + jenis); await addDoc(collection(this.D, 'arahan'), { jenis, data, pada: serverTimestamp() }); }
  async keadaan() { const s = await getDoc(this.D); return s.exists() ? s.data() : null; }
  pantau(f) { const u = onSnapshot(this.D, s => f(s.data() || null)); this.lalai.push(u); return u; }
  async media(n = 60) { const s = await getDocs(query(collection(this.D, 'media'), orderBy('pada', 'desc'), limit(n))); return s.docs.map(d => ({ id: d.id, ...d.data(), pada: d.data().pada.toMillis() })); }
  async fail(m) { const s = await getDocs(query(collection(this.D, 'media', m.id, 'keping'), limit(400))); return new Blob(s.docs.sort((a, b) => a.id < b.id ? -1 : 1).map(d => d.data().d.toUint8Array()), { type: m.jenis === 'video' ? 'video/mp4' : 'image/jpeg' }); }
  async buang(m) { for (let i = 0; i < (m.bahagian || 0); i++) await deleteDoc(doc(this.D, 'media', m.id, 'keping', String(i).padStart(4, '0'))); await deleteDoc(doc(this.D, 'media', m.id)); }
  tamat() { this.lalai.forEach(f => f()); this.lalai = []; this.aktif = false; }
}
