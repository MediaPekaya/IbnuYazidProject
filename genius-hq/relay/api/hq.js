// Penghantar baca-sahaja: aplikasi GENIUS DIGITAL HQ -> OpenBot MCP.
// Tidak menyimpan atau merekod kunci dan mesej. Hanya 3 alat bacaan dibenarkan.
const ASAL = 'https://mediapekaya.github.io', ALAT = { list_channels: [], list_agents: [], read_channel: ['channelId', 'limit'] };
module.exports = async (req, res) => {
  res.setHeader('Vary', 'Origin'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.headers.origin !== ASAL) return res.status(403).json({ error: { message: 'Asal tidak dibenarkan' } });
  res.setHeader('Access-Control-Allow-Origin', ASAL);
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods', 'POST'); res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type, x-hq-mcp'); res.setHeader('Access-Control-Max-Age', '86400'); return res.status(204).end(); }
  if (req.method !== 'POST') return res.status(405).json({ error: { message: 'POST sahaja' } });
  const id = String(req.headers['x-hq-mcp'] || ''), auth = String(req.headers.authorization || ''), b = req.body && typeof req.body === 'object' ? req.body : {};
  if (!/^mcp-[A-Za-z0-9_-]{10,80}$/.test(id) || !/^Bearer [\x21-\x7e]{12,600}$/.test(auth) || !Object.hasOwn(ALAT, b.alat)) return res.status(400).json({ error: { message: 'Permintaan tidak sah' } });
  const args = {}; for (const k of ALAT[b.alat]) if (b.arg && b.arg[k] != null) args[k] = k === 'limit' ? Math.max(1, Math.min(50, Number(b.arg[k]) || 20)) : String(b.arg[k]).slice(0, 80);
  try {
    const r = await fetch('https://signal.openbot.run/v1/mcp/' + id, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(18000), headers: { Authorization: auth, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-11-25' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: b.alat, arguments: args } }) });
    let t = await r.text(); if (/event-stream/.test(r.headers.get('content-type') || '')) t = (t.match(/^data: ?(.+)$/m) || [])[1] || '{}';
    let j; try { j = JSON.parse(t); } catch { j = { error: { message: 'Jawapan OpenBot tidak difahami' } }; }
    return res.status(r.status).json(j);
  } catch { return res.status(502).json({ error: { message: 'OpenBot tidak dapat dihubungi' } }); }
};
