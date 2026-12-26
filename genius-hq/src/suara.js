// Suara agent guna enjin suara percuma dalam pelayar/Windows. Tiada kredit, tiada kunci.
import { LS, SS } from './data.js';
const cincang = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export class Suara {
  constructor() { this.hidup = LS('suara') !== false; this.ada = 'speechSynthesis' in window; this.senarai = []; this.giat = 0; if (this.ada) { const f = () => { this.senarai = speechSynthesis.getVoices(); }; f(); speechSynthesis.addEventListener?.('voiceschanged', f); addEventListener('pagehide', () => speechSynthesis.cancel()); } }
  togol() { this.hidup = !this.hidup; SS('suara', this.hidup); if (!this.hidup && this.ada) speechSynthesis.cancel(); return this.hidup; }
  pilih(ag) { // Melayu dahulu, kemudian Indonesia. Suara lelaki/perempuan ikut watak kalau ada.
    const L = this.senarai, b = l => L.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(l)), m = b('ms'), i = b('id'), k = m.length ? m : i; if (!k.length) return null; const cari = ag.lelaki ? /osman|rizwan|ardi|andika|male/i : /yasmin|gadis|female/i, semua = m.concat(i); return k.find(v => cari.test(v.name) && !(ag.lelaki && /female/i.test(v.name))) || semua.find(v => cari.test(v.name) && !(ag.lelaki && /female/i.test(v.name))) || k[0];
  }
  get melayu() { return this.senarai.some(v => /^(ms|id)/i.test(v.lang)); }
  sebut(ag, teks, habis) {
    if (!this.hidup || !this.ada || document.hidden || navigator.userActivation?.hasBeenActive === false) return false; const s = teks.replace(/\p{Extended_Pictographic}/gu, '').replace(/https?:\/\/\S+/g, 'pautan').replace(/[~…"“”()]/g, ' ').replace(/(^|\s)\/(\s|$)/g, ' atau ').replace(/\s+/g, ' ').trim(); if (!s) return false;
    const u = new SpeechSynthesisUtterance(s), h = cincang(ag.nama), v = this.pilih(ag); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'ms-MY'; u.pitch = (ag.lelaki ? .82 : 1.12) + ((h % 7) - 3) * .045; u.rate = 1 + ((h >> 4) % 5 - 2) * .035; let siap = 0; const tamat = () => { if (!siap) { siap = 1; this.u = null; habis?.(); } }; u.onend = u.onerror = tamat; this.u = u; speechSynthesis.speak(u); return true;
  }
}
