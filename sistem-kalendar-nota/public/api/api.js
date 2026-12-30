/* Link satu tekan daripada AI: /api/#key=…&type=event&title=…&date=…  Tanpa log masuk; key menentukan akaun penerima.
   Bahagian selepas # tidak pernah dihantar ke pelayan laman, dan dibuang daripada bar alamat sebaik dibaca. */
import { _t, KOD } from '../js/bahasa.js';
import { API_HANTAR } from '../js/konfig.js';
const e = (id) => document.getElementById(id), q = new URLSearchParams(location.hash.slice(1)), HANTAR = localStorage.emu && location.hostname === '127.0.0.1' ? API_HANTAR.replace('https://firestore.googleapis.com', 'http://127.0.0.1:8080') : API_HANTAR;
const papar = (tajuk, isi, L = []) => { e('s-tajuk').textContent = document.title = tajuk; e('s-isi').textContent = isi; e('s-butir').replaceChildren(...L.filter((x) => x[1]).map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; })); };
async function simpan() {
  document.documentElement.lang = KOD; e('dok').hidden = true; e('simpan').hidden = false; e('s-buka').textContent = _t('Buka Kalendar Nota'); history.replaceState(null, '', location.pathname);
  const g = (k, had) => (q.get(k) || '').trim().slice(0, had), x = { key: g('key', 90), type: g('type', 10) === 'note' ? 'note' : 'event', title: g('title', 300), text: g('text', 100000), date: g('date', 10), time: g('time', 5), repeat: g('repeat', 10) }, ingat = parseInt(q.get('remind'), 10), nota = x.type === 'note';
  if (/^\d:\d\d$/.test(x.time)) x.time = '0' + x.time; if (!x.title || (!nota && !/^20\d\d-\d\d-\d\d$/.test(x.date))) return papar(_t('Link tidak lengkap'), _t('Tajuk atau tarikh tiada. Minta AI anda memberi link semula.'));
  const fields = Object.fromEntries(Object.entries(x).filter(([, v]) => v).map(([k, v]) => [k, { stringValue: v }])); if (Number.isFinite(ingat)) fields.remind = { integerValue: String(ingat) };
  const butir = [[nota ? _t('Nota') : _t('Tajuk'), x.title], [_t('Tarikh'), !nota && new Date(x.date + 'T00:00').toLocaleDateString(KOD === 'ms' ? 'ms-MY' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })], [_t('Masa'), !nota && /^\d\d:\d\d$/.test(x.time) && new Date('2027-01-01T' + x.time).toLocaleTimeString(KOD === 'ms' ? 'ms-MY' : 'en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })]];
  papar(_t('Menyimpan…'), '', butir);
  /* id daripada kandungan: menekan link yang sama dua kali tidak menghasilkan dua rekod */
  const cap = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(fields))))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  let r; try { r = await fetch(`${HANTAR}?documentId=L${cap}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }); } catch { return papar(_t('Tiada internet'), _t('Sambung internet, kemudian tekan link itu sekali lagi.'), butir); }
  if (r.ok || r.status === 409) return papar(nota ? _t('Nota disimpan') : _t('Tarikh disimpan'), nota ? _t('Nota ini sudah ada dalam Kalendar Nota anda.') : _t('Tarikh ini sudah ada dalam kalendar anda.'), butir);
  papar(_t('Tidak dapat disimpan'), r.status === 403 ? _t('API key dalam link ini tidak sah atau sudah ditukar. Salin arahan baharu dalam Tetapan dan beri kepada AI anda.') : _t('Pelayan sibuk. Cuba sekali lagi sebentar lagi.'), butir);
}
if (q.get('key')) simpan(); addEventListener('hashchange', () => { if (/key=/.test(location.hash)) location.reload(); });
