// Banyak jari serentak: pelayar telefon hanya menghasilkan "click" untuk jari pertama, jadi semua butang mati selagi satu jari memegang kayu kawalan.
// Di sini setiap jari dikira sendiri: jari yang menekan butang semasa jari lain masih di skrin tetap menekan butang itu.
export function sentuhBanyak() {
  const J = new Map(); let akhir = null, masa = 0; const cari = e => e.target.closest && e.target.closest('button,label,a,[role=button],input[type=checkbox]');
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; J.set(e.pointerId, { el: cari(e), x: e.clientX, y: e.clientY, ramai: J.size > 0 }); if (J.size > 1) for (const j of J.values()) j.ramai = true; }, true);
  addEventListener('pointerup', e => { const j = J.get(e.pointerId); J.delete(e.pointerId); if (!j || !j.el || !j.ramai || j.el.disabled || !j.el.isConnected || Math.hypot(e.clientX - j.x, e.clientY - j.y) > 22) return; akhir = null; j.el.click(); akhir = j.el; masa = performance.now(); }, true);
  addEventListener('pointercancel', e => J.delete(e.pointerId), true); addEventListener('blur', () => J.clear());
  // sesetengah pelayar tetap menghantar click asal: jangan tekan dua kali
  addEventListener('click', e => { if (e.isTrusted && akhir && performance.now() - masa < 500 && akhir.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); akhir = null; } }, true);
}
