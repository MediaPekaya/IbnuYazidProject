/* Versi Pro: halaman pengenalan (AKAN DATANG), pilihan pelan, kod promo dan tetingkap naik taraf apabila fungsi Pro disentuh.
   Pembayaran belum dibuka, jadi tiada butang bayar yang aktif dan tiada maklumat pembayaran diminta. */
import { D, dengar } from './awan.js';
import { h, $, $$, ikon, butang, bulatBtn, helaian, toast, gerak } from './ui.js';
import { _t, INGGERIS } from './bahasa.js';
import { cfg, pro, ringgit, semakKod, kemasKod } from './pelan.js';
import { REKA_NOTA } from './reka-senarai.js';
import { FON } from './fon-senarai.js';
import { urlLakar } from './lakaran.js';
export const lencanaPro = () => h('i.lencana-pro', { html: ikon('mahkota', 12) + 'PRO' });
/* susunan templat bertindih di kepala halaman Pro */
const kipas = () => h('div.kipas', { 'aria-hidden': 'true' }, ['p-ungu', 'p-raya', 'p-navy', 'p-matahari', 'p-hitam'].map((id, i) => h('img', { src: urlLakar(id), alt: '', width: 640, height: 905, decoding: 'async', draggable: false, style: { '--i': i - 2 } })));
const tarikh = (t) => new Date(t).toLocaleDateString(INGGERIS ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
/** sepanduk AKAN DATANG (halaman Nota); boleh ditutup pada setiap peranti */
export function sepandukPro() {
  if (pro() || localStorage.kn_sepanduk === '1') return null;
  const e = h('div.sepanduk-pro', h('button.sepanduk-isi', { type: 'button', onclick: () => bukaPro() }, h('span.sp-teks', h('small', _t('AKAN DATANG')), h('b', _t('Kalendar Nota Pro')), h('span', _t`${REKA_NOTA.length} templat, ${FON.length} fon, pautan dan justify`)), kipas()), bulatBtn('tutup', _t('Tutup'), async () => { localStorage.kn_sepanduk = '1'; await gerak(e, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], 240, 'ease').finished; e.remove(); }, '.kecil')); return e;
}
/** kad dalam Tetapan */
export const kadPro = () => h('section.set-kad.kaca.kad-pro#set-pro', h('h2', { html: ikon('mahkota', 21) + _t('Versi Pro') }, !pro() && h('i.pita-datang', _t('AKAN DATANG'))), pro() ? h('p.ok', { html: ikon('benar', 18) + (D.admin ? _t('Akaun admin: semua fungsi Pro dibuka') : D.langganan?.sehingga ? _t`Pro aktif sehingga ${tarikh(D.langganan.sehingga)}` : _t('Pro aktif')) }) : h('p.lembut', _t('Semua templat, semua fon, pautan dan perenggan justify. Langganan akan dibuka tidak lama lagi.')), butang('mahkota', _t('Lihat Versi Pro'), () => bukaPro(), '.penuh'));

const SEBAB = {
  reka: (r) => [r.nama, _t('Templat ini untuk pengguna Pro. Templat percuma boleh terus digunakan seperti biasa.')],
  fon: (f) => [f, _t('Fon ini untuk pengguna Pro. Fon percuma boleh terus digunakan seperti biasa.')],
  pautan: () => [_t('Pautan pada teks dan gambar'), _t('Letakkan pautan pada mana-mana perkataan atau gambar dalam nota. Fungsi ini untuk pengguna Pro.')],
  justify: () => [_t('Justify'), _t('Kedua-dua tepi perenggan menjadi lurus dan kemas. Fungsi ini untuk pengguna Pro.')],
};
let buka = null;
/** sebab: ['reka', reka] | ['fon', nama] | ['justify'] | ['pautan'] → menerangkan fungsi yang disentuh; tanpa sebab = halaman penuh */
export function bukaPro(sebab) {
  if (buka) return; const c = cfg(), H = c.harga; let pelan = localStorage.kn_pelan === 'bulan' ? 'bulan' : 'tahun', promo = null;
  const harga = h('div.harga-pro', { 'aria-live': 'polite' }), ralat = h('p.ralat', { role: 'alert' });
  const inp = h('input#kod-promo', { type: 'text', maxLength: 24, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: ' ', oninput: () => { ralat.textContent = ''; if (promo) { promo = null; lukis(); } } });
  const borang = h('form.promo-borang', { noValidate: true, onsubmit: async (e) => { e.preventDefault(); const b = $('button', borang); if (b.disabled) return; ralat.textContent = ''; const k = kemasKod(inp.value); if (!k) { ralat.textContent = _t('Masukkan kod promo dahulu.'); return inp.focus(); } b.disabled = true; try { promo = await semakKod(k); inp.value = promo.kod; toast(_t('Kod promo diterima'), { ik: 'benar' }); } catch (x) { promo = null; ralat.textContent = { tiada: _t('Kod promo itu tidak sah.'), tamat: _t('Kod promo itu sudah tamat tempoh.'), baharu: _t('Kod promo itu untuk akaun baharu sahaja.') }[x.message] || _t('Kod tidak dapat disemak sekarang. Cuba lagi apabila ada internet.'); } b.disabled = false; lukis(); } }, h('div.medan', inp, h('label', { htmlFor: 'kod-promo' }, _t('Kod promo'))), h('button.btn', { type: 'submit' }, _t('Guna kod')));
  const tab = h('div.tab2.tab-pelan', { role: 'tablist', 'aria-label': _t('Tempoh langganan') }, [['bulan', _t('Bulanan')], ['tahun', _t('Tahunan')]].map(([v, t]) => h('button', { type: 'button', role: 'tab', 'data-v': v, onclick: () => { if (pelan === v) return; pelan = v; localStorage.kn_pelan = v; lukis(true); } }, t)), h('i'));
  function lukis(anim) {
    const penuh = H[pelan], potong = promo ? Math.min(penuh, promo[pelan]) : 0, seunit = pelan === 'bulan' ? _t('sebulan') : _t('setahun'), kali = pelan === 'bulan' ? _t('bulan pertama') : _t('tahun pertama');
    for (const b of $$('[data-v]', tab)) b.setAttribute('aria-selected', b.dataset.v === pelan); $('i', tab).style.transform = `translateX(${pelan === 'bulan' ? 0 : 100}%)`;
    harga.replaceChildren(h('div.harga-besar', potong > 0 && h('s', ringgit(penuh)), h('b', ringgit(penuh - potong)), h('span', potong ? kali : seunit)), h('p.lembut', potong ? _t`Kod ${promo.kod}: diskaun ${ringgit(potong)}. Sambungan seterusnya ${ringgit(penuh)} ${seunit}.` : pelan === 'tahun' ? _t`Bersamaan ${ringgit(penuh / 12)} sebulan.` : _t`Atau ${ringgit(H.tahun)} setahun dengan pelan tahunan.`)); if (anim) gerak(harga, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 300);
  }
  const ada = pro(), sb = sebab && SEBAB[sebab[0]]?.(sebab[1]), ya = (t) => h('li', { html: ikon('semak', 17) + `<span>${t}</span>` });
  /* ciri Pro sebagai senarai ringkas */
  const ciri = h('section.ciri-pro', h('h3', { html: ikon('mahkota', 19) + _t('Apa yang anda dapat dengan Pro') }), h('ul', [['reka', _t`${REKA_NOTA.length} templat nota`, _t('Semua reka bentuk dibuka, termasuk buku spiral.')], ['fon', _t`${FON.length} fon pilihan`, _t('Fon berlainan untuk tajuk, subtajuk dan isi.')], ['jpenuh', _t('Perenggan justify'), _t('Kedua-dua tepi tulisan lurus dan kemas.')], ['pautan', _t('Pautan pada teks dan gambar'), _t('Satu sentuhan terus ke laman yang anda pilih.')], ['pena', _t('Taip atau tulis dengan pen'), _t('Templat yang sama untuk kedua-dua cara.')], ['pdf', _t('PDF dan cetakan'), _t('Keluar sama seperti templat yang dipilih.')], ['peranti', _t('Satu langganan, semua peranti'), _t('Telefon, tablet dan komputer dengan akaun yang sama.')]].map(([ik, t, k]) => h('li', h('span.ciri-ik', { html: ikon(ik, 21) }), h('span', h('b', t), h('small', k))))), h('p.lembut', _t('Dirancang: penjejak tabiat, statistik, kalendar kongsi dan nota pintar AI.')));
  const percuma = h('section.kekal-percuma', h('h3', _t('Kekal percuma')), h('ul', ya(_t`${c.reka.length} templat nota`), ya(_t`${c.fon.length} fon`), ya(_t('Kalendar, peringatan, tarikh Hijrah dan waktu solat')), ya(_t('Pen, gambar, PDF dan cetakan'))));
  buka = helaian({ lebar: 640, kelas: '.helai-pro', onTutup: () => { buka = null; }, tajuk: _t('Versi Pro'), isi: [
    h('div.wira-pro', h('div.wp-teks', !ada && h('i.pita-datang', _t('AKAN DATANG')), h('h3', _t('Kalendar Nota Pro')), h('p', ada ? _t('Semua fungsi Pro sudah dibuka untuk akaun anda.') : _t('Nota yang lebih cantik, kemas dan peribadi.'))), kipas()),
    sb && h('div.sebab-pro', sebab[0] === 'reka' ? h('img', { src: urlLakar(sebab[1].id), alt: '', width: 640, height: 905 }) : h('div.lencana-k', { html: ikon({ fon: 'fon', pautan: 'pautan' }[sebab[0]] || 'jpenuh', 24) }), h('div', h('b', sebab[0] === 'fon' ? { style: { 'font-family': `"${sebab[1]}"` } } : {}, sb[0]), h('p', sb[1]))),
    ciri, !ada && h('section.kotak-harga', tab, harga, borang, ralat, h('button.btn.utama.penuh.bayar', { type: 'button', disabled: true }, _t('Langganan dibuka tidak lama lagi')), h('p.lembut.tengah-teks', _t('Tiada bayaran diambil sekarang. Kami akan memaklumkan anda sebaik sahaja langganan dibuka.'))),
    percuma, butang('', sb && !ada ? _t('Teruskan dengan pelan Percuma') : _t('Tutup'), () => buka.tutup(), '.penuh')] }); if (!ada) lukis();
}
dengar('pelan', () => { const k = $('#set-pro'); if (k) k.replaceWith(kadPro()); });
