// Simpanan media dalam peranti (IndexedDB + OPFS). Tidak dihantar ke mana-mana melainkan pengguna hidupkan awan.
let P; const buka = () => P || (P = new Promise((a, b) => { const r = indexedDB.open('helang', 1); r.onupgradeneeded = () => r.result.createObjectStore('media', { keyPath: 'id' }); r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); }));
const buat = async (mod, f) => { const d = await buka(); return new Promise((a, b) => { const t = d.transaction('media', mod), r = f(t.objectStore('media')); t.oncomplete = () => a(r && r.result); t.onerror = () => b(t.error); t.onabort = () => b(t.error); }); };
export const idBaru = () => new Date().toISOString().replace(/\D/g, '').slice(0, 14) + '-' + Math.random().toString(36).slice(2, 7);
export async function simpan(m) { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); const r = { id: idBaru(), pada: Date.now(), ...m }; if (r.opfs) delete r.blob; await buat('readwrite', s => s.put(r)); dispatchEvent(new CustomEvent('helang-media', { detail: r })); return r; }
export const senarai = async () => (await buat('readonly', s => s.getAll())).sort((a, b) => b.pada - a.pada);
export const ubah = async (id, x) => { const r = await buat('readonly', s => s.get(id)); if (r) await buat('readwrite', s => s.put({ ...r, ...x })); };
export async function fail(r) { if (!r.opfs) return r.blob; return (await (await navigator.storage.getDirectory()).getFileHandle(r.opfs)).getFile(); }
export async function padam(r) { if (r.opfs) try { await (await navigator.storage.getDirectory()).removeEntry(r.opfs); } catch { /* sudah tiada */ } await buat('readwrite', s => s.delete(r.id)); dispatchEvent(new CustomEvent('helang-media')); }
export const namaFail = r => `HELANG-X_${r.id}.${r.jenis === 'video' ? 'mp4' : 'jpg'}`;
export async function muatTurun(r) { const b = await fail(r), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = namaFail(r); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
export const saizTeks = n => n > 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1e3) + ' KB';
