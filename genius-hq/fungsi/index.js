// Pelayan GENIUS DIGITAL HQ (Cloud Function 'hq', dipanggil melalui Hosting di /api/hq). Semua peranti ambil mesej dari sini; tiada peranti utama.
// Kunci OpenBot disimpan dalam Firestore 'rahsia/hq' yang ditutup kepada semua pelayar, dan tidak pernah dihantar balik. Baca sahaja: tiga alat bacaan OpenBot.
import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp(); const db = getFirestore(), dok = db.doc('rahsia/hq'), OB = process.env.OB_UJI || 'https://signal.openbot.run/v1/mcp/', JEDA = 6500, ASAS = { kunci: null, calon: null, ch: null, nama: {}, kali: 0, isi: null, v: '', keadaan: 'tiada', pada: 0, cuba: 0 };
const baca = async () => ({ ...ASAS, ...(await dok.get()).data() });
// tulis hanya jika 'syarat' masih benar; pulangkan isi terkini
const tukar = (syarat, o) => db.runTransaction(async x => { const d = { ...ASAS, ...(await x.get(dok)).data() }; if (!syarat(d)) return [false, d]; const n = { ...d, ...o }; x.set(dok, n); return [true, n]; });
class Ralat extends Error { constructor(jenis) { super(jenis); this.jenis = jenis; } }
async function panggil(c, name, args = {}) {
  let r, t;
  try {
    r = await fetch(OB + c.id, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-11-25', Authorization: 'Bearer ' + c.k }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) });
    t = await r.text();
  } catch { throw new Ralat('tutup'); }
  if (r.status === 401 || r.status === 403 || r.status === 404) throw new Ralat('tolak'); if (!r.ok) throw new Ralat('tutup');
  const b = t.trimStart().startsWith('{') ? t : (t.split('\n').filter(x => x.startsWith('data:')).pop() || '').slice(5);
  let j; try { j = JSON.parse(b); } catch { throw new Ralat('lain'); } if (j.error || j.result?.isError) throw new Ralat('lain'); return j.result?.structuredContent || {};
}
const pilih = (s) => s.channels?.find((x) => /genius/i.test(x.name)) || s.channels?.[0];
const potong = (s, n) => String(s ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
async function ambil(c, d) {
  const nama = { ...d.nama }, penuh = d.kali % 5 === 0 || !d.ch, [s, a] = await Promise.all([panggil(c, 'list_channels'), penuh ? panggil(c, 'list_agents').catch(() => ({ agents: [] })) : { agents: [] }]);
  const ch = pilih(s); if (!ch) throw new Ralat('lain'); for (const x of a.agents || []) nama[x.id] = { nama: potong(x.name, 40), tugas: potong(x.title, 60) };
  const m = await panggil(c, 'read_channel', { channelId: ch.id, limit: 30 }), ms = (m.messages || []).sort((p, q) => p.sequence - q.sequence), L = (ch.members || []).slice(0, 60).map((x) => x.agentId);
  // ahli yang kunci tak nampak namanya: padankan dengan nama penulis mesej
  const tahu = new Set(L.map(i => nama[i]?.nama).filter(Boolean)), tiada = L.filter(i => !nama[i]), penulis = [...new Set(ms.map((x) => x.author))].filter((x) => x && !tahu.has(x) && !/^(you|owner|user|anda|bos)$/i.test(x) && !/^MCP/i.test(x)); if (tiada.length === 1 && penulis.length === 1) nama[tiada[0]] = { nama: potong(penulis[0], 40), tugas: '' };
  return { ch: ch.id, nama, isi: { ahli: L.map(i => ({ id: i, nama: nama[i]?.nama || 'Agent ' + i.slice(-4).toUpperCase(), tugas: nama[i]?.tugas || 'Ahli baru', ketua: i === ch.leadAgentId })), mesej: ms.filter((x) => x.text?.trim()).map((x) => ({ siri: x.sequence, siapa: potong(x.author, 60), teks: String(x.text).slice(0, 2500), masa: x.createdAt })) } };
}
const cap = async (o) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(o))))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
async function segar(d) {
  // satu permintaan sahaja menyegarkan dalam satu masa; yang lain dapat salinan terakhir
  const kini = Date.now(); if (kini - d.cuba < JEDA) return d; const [dapat, m] = await tukar(d => kini - d.cuba >= JEDA, { cuba: kini }); if (!dapat) return m; d = m;
  const cuba = async c => { const x = await ambil(c, d); return { ...x, v: await cap(x.isi), kali: d.kali + 1, keadaan: 'ok', pada: Date.now() }; };
  // jangan timpa jika kunci ditukar semasa bacaan ini berjalan
  const simpan = async o => (await tukar(d => d.cuba === kini, o))[1];
  if (d.calon) { try { return await simpan({ ...await cuba(d.calon), kunci: d.calon, calon: null }); } catch (e) { if (e.jenis === 'tolak') d = await simpan({ calon: null }); } }
  try { return await simpan(await cuba(d.kunci)); } catch (e) { return await simpan({ keadaan: e.jenis || 'lain' }); }
}
// had kecil supaya kekal dalam kuota percuma walaupun ada yang memanggilnya bertubi-tubi
export const hq = onRequest({ region: 'asia-southeast1', memory: '256MiB', cpu: 'gcf_gen1', maxInstances: 3, timeoutSeconds: 60, invoker: 'public' }, async (q, r) => {
  const balas = (o, s = 200) => { r.status(s).json(o); }; r.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  const asal = q.get('origin'); if (asal && asal !== 'https://genius-digital-hq.web.app' && !process.env.OB_UJI) return balas({ ralat: 'Asal tidak dibenarkan' }, 403);
  try {
    if (q.method === 'GET') { let d = await baca(); if (d.kunci) d = await segar(d); return balas({ ada: !!d.kunci, keadaan: d.keadaan, pada: d.pada || null, v: d.v, ...(d.isi && q.query.v !== d.v ? d.isi : {}) }); }
    if (q.method !== 'POST') return balas({ ralat: 'Tidak sah' }, 405);
    const j = q.body, c = { id: String(j?.id), k: String(j?.k) }; if ((q.rawBody?.length || 0) > 20000) return balas({ ralat: 'Terlalu besar' }, 413); if (!/^mcp-[A-Za-z0-9_-]{10,80}$/.test(c.id) || !/^[\x21-\x7e]{12,600}$/.test(c.k)) return balas({ ralat: 'Alamat atau kunci tak lengkap.' }, 400);
    const d = await baca(), nama = { ...d.nama }; if (!d.kunci) for (const [i, x] of Object.entries(j.nama || {}).slice(0, 60)) if (/^[A-Za-z0-9-]{8,64}$/.test(i)) nama[i] = { nama: potong(x?.nama, 40), tugas: potong(x?.tugas, 60) };
    try { const ch = pilih(await panggil(c, 'list_channels')); if (!ch) return balas({ ralat: 'Kunci betul, tapi tiada channel yang dikongsi. Tick channel Genius Digital HQ semasa buat sambungan.' }, 400); await tukar(() => true, { kunci: c, calon: null, nama, kali: 0, ch: null, keadaan: 'ok', cuba: 0 }); return balas({ ada: true, channel: potong(ch.name, 60) }); }
    catch (e) {
      const s = e.jenis; if (s !== 'tutup') return balas({ ralat: s === 'tolak' ? 'Kunci ditolak oleh OpenBot. Semak alamat dan kunci tu.' : 'OpenBot beri jawapan yang tak difahami.', tolak: s === 'tolak' }, 400);
      // OpenBot tidak menjawab: simpan dulu. Kunci lama kekal sampai yang baru terbukti betul.
      await tukar(() => true, d.kunci && d.keadaan !== 'tolak' ? { calon: c } : { kunci: c, nama, kali: 0, ch: null, keadaan: 'tutup' }); return balas({ ada: true, tutup: true });
    }
  } catch (e) { console.error('hq', e.code || e.name); return balas({ ralat: 'Pelayan sibuk. Cuba lagi.' }, 500); }
});
