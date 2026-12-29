// Penjaga: aplikasi mesti boleh dibuka pada semua peranti. Jika kali lepas aplikasi tertutup sendiri semasa di skrin (memori grafik penuh), bukaan seterusnya lebih jimat.
// JAGA.aras: 0 penuh, 1 jimat, 2 paling jimat. Dimuat sebelum aplikasi.
(() => {
  const Q = new URLSearchParams(location.search), K = 'hlx_jaga', sentuh = !!(window.LYR && window.LYR.sentuh), had = n => Math.max(0, Math.min(2, n | 0)), awas = !Q.has('uji') || Q.has('jaga');
  let s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch { /* mod peribadi */ } if (!s || typeof s !== 'object') s = {};
  const simpan = () => { try { localStorage.setItem(K, JSON.stringify(s)); } catch { /* mod peribadi */ } }, J = window.JAGA = { aras: 0, jatuh: false };
  if (awas && sentuh && s.hidup) { s.a = had((s.a | 0) + 1); J.jatuh = true; }
  // memori peranti (GB) seperti dilaporkan pelayar; iPhone dan iPad tidak melaporkannya. Tetingkap WebView (APK) berkongsi memori grafik dengan aplikasi, jadi sentiasa jimat
  const m = navigator.deviceMemory || 8, apk = !!window.HelangApk; J.aras = Math.max(awas ? had(s.a) : 0, sentuh && awas ? (m <= 2 ? 2 : apk ? 1 : 0) : 0, had(+Q.get('jimat')));
  // tanda "sedang hidup" hanya semasa di skrin: ditutup atau ditukar ke aplikasi lain secara biasa tidak dikira
  const tanda = h => { if (!awas || !sentuh) return; s.hidup = h ? 1 : 0; simpan(); }; tanda(!document.hidden);
  document.addEventListener('visibilitychange', () => tanda(!document.hidden)); addEventListener('pagehide', () => tanda(false)); addEventListener('pageshow', e => { if (e.persisted) tanda(true); });
  J.naik = () => { s.a = had(Math.max(s.a | 0, J.aras) + 1); s.hidup = 0; simpan(); }; // muat semula: pulangkan memori grafik dahulu, jika tidak laman lama dan baharu memegangnya serentak dan telefon boleh menutup aplikasi
  J.muat = (t = 0) => setTimeout(() => { J.pergi = true; try { if (!document.body.classList.contains('masuk') || (window.DEPAN && window.DEPAN.tekan)) sessionStorage.setItem('hlx_terus', '1'); } catch { /* mod peribadi */ } /* muat semula di tengah permainan (kemas kini): terus masuk, tanpa halaman depan */ dispatchEvent(new Event('hlx-lepas')); setTimeout(() => location.reload(), 150); }, t);
  J.semula = () => { s.a = 0; simpan(); };
})();
