/* Simpan fail: pelayar biasa, iPhone/iPad (kongsi), dan APK Android (folder Muat Turun). */
export async function simpanFail(nama, blob) {
  nama = nama.replace(/[\\/:*?"<>|\n]+/g, ' ').trim() || 'fail';
  if (window.KNApp?.failMula) { const id = 'f' + Date.now(), u = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob); }); window.KNApp.failMula(id, nama, blob.type); for (let i = 0; i < u.length; i += 400000) window.KNApp.failIsi(id, u.slice(i, i + 400000)); window.KNApp.failTamat(id); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), f = new File([blob], nama, { type: blob.type });
  if (ios && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
