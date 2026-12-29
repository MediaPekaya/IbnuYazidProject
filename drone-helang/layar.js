// Skrin: telefon dan tablet sentiasa melintang dan skrin penuh. Dimuat sebelum aplikasi supaya tiada kelipan menegak.
(() => {
  const Q = new URLSearchParams(location.search), mm = q => matchMedia(q).matches, el = document.documentElement;
  const sentuh = Q.has('sentuh') || mm('(pointer:coarse)') || (navigator.maxTouchPoints > 1 && /Android|iPhone|iPad|Macintosh/.test(navigator.userAgent));
  // pusing: peranti dipegang menegak dan sistem tidak membenarkan kunci orientasi (contoh iPhone), jadi seluruh paparan diputar 90 darjah
  const apl = !!window.HelangApk || navigator.standalone === true || mm('(display-mode: fullscreen)'); // aplikasi yang dipasang sudah sedia skrin penuh
  const L = window.LYR = { sentuh, apl, pusing: false, w: innerWidth, h: innerHeight,
    titik: e => L.pusing ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY],
    kotak(e) { const b = e.getBoundingClientRect(); return L.pusing ? { left: b.top, top: innerWidth - b.right, width: b.height, height: b.width, bottom: innerWidth - b.left } : b; } };
  // jenis peranti dan skala antara muka: semua butang mengecil atau membesar ikut skrin, jadi tiada yang bertindih
  const ua = navigator.userAgent, jenis = () => { const kecil = Math.min(innerWidth, innerHeight); if (/iPhone|iPod/.test(ua)) return 'iPhone'; if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad'; if (sentuh) return kecil < 600 ? 'Telefon' : 'Tablet'; return /Mac/.test(ua) ? 'Mac' : 'PC'; };
  const had = (v, a, b) => Math.max(a, Math.min(b, v)), skalaUI = (w, h) => !sentuh ? had(Math.min(w / 1240, h / 720), .68, 1.25) : h < 520 ? had(Math.min(w / 780, h / 385), .76, 1.12) : had(Math.min(w / 1100, h / 740), .9, 1.3);
  const menulis = () => { const a = document.activeElement; return !!a && a.matches('textarea,input:not([type=range]):not([type=checkbox]):not([type=color])'); };
  const atur = () => { if (menulis()) return; /* papan kekunci mengecilkan skrin: jangan ubah arah */ const p = sentuh && innerHeight > innerWidth; L.pusing = p; L.w = p ? innerHeight : innerWidth; L.h = p ? innerWidth : innerHeight; el.classList.toggle('sentuh', sentuh); el.classList.toggle('pusing', p); el.classList.toggle('pendek', L.h < 520); el.classList.toggle('sempit', L.w < 980); L.peranti = jenis(); L.u = skalaUI(L.w, L.h); el.style.setProperty('--u', L.u.toFixed(3)); if (document.body) document.body.dataset.peranti = L.peranti; el.style.setProperty('--lw', L.w + 'px'); el.style.setProperty('--lh', L.h + 'px'); };
  atur(); addEventListener('resize', atur); addEventListener('orientationchange', () => { atur(); setTimeout(atur, 300); }); addEventListener('focusout', () => setTimeout(() => { atur(); dispatchEvent(new Event('helang-layar')); }, 250));
  const ada = () => document.fullscreenElement || document.webkitFullscreenElement, kunci = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); p && p.catch(() => {}); } catch { /* tidak disokong: guna putaran */ } };
  let sibuk = false; L.bolehPenuh = !apl && !!(el.requestFullscreen || el.webkitRequestFullscreen);
  L.penuh = async () => { if (sibuk || (document.body.classList.contains('masuk') && !document.querySelector('#masuk.sambut'))) return; /* sentuhan pada skrin masuk diperlukan oleh tetingkap Google */ if (ada() || !L.bolehPenuh) { if (sentuh) kunci(); return; } sibuk = true; try { await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); } catch { /* pelayar menolak: cuba lagi pada sentuhan seterusnya */ } sibuk = false; if (sentuh) kunci(); };
  L.tukarPenuh = () => ada() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : L.penuh();
  if (sentuh) { kunci(); for (const n of ['touchend', 'click']) addEventListener(n, () => { if (!menulis() && !ada()) L.penuh(); }, { capture: true, passive: true }); }
})();
