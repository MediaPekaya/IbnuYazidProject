// Staf pejabat laman web: seorang staf jaga satu laman. URL dan API key diisi oleh pengguna dalam Tetapan.
export const LAMAN = [
  ['dewan-permata', 'Dewan Permata Camar', 'Hakim', 'l'], ['flash-link', 'Flash Link', 'Irfan', 'l'], ['smart-solat', 'Smart Solat Digital', 'Zubair', 'l'], ['permata-camar', 'Permata Camar', 'Aisyah', 'w'], ['lagu-nasyid', 'Lagu dan Nasyid', 'Luqman', 'l'],
  ['lunara-muzik', 'Lunara Muzik', 'Luna', 'w'], ['medsoc-camar', 'Template MedSoc Camar', 'Sofea', 'w'], ['temu', 'Temu', 'Ammar', 'l'], ['register-asset', 'Register Asset', 'Harith', 'l'], ['invoice-quotation', 'Invoice Digital Quotation', 'Maryam', 'w'],
  ['pemarkahan', 'Sistem Pemarkahan Akademik', 'Safiyyah', 'w'], ['laporan-siasatan', 'Laporan Siasatan', 'Khalid', 'l'], ['data-dewan', 'Data Dewan', 'Nurin', 'w'], ['nadwah-pahang', 'Nadwah Pahang', 'Umar', 'l'], ['image-tools', 'Malaysia Image Tools', 'Hana', 'w'],
  ['pdf-tools', 'Malaysia PDF Tools', 'Faris', 'l'], ['codelab', 'CodeLab Developer', 'Danish', 'l'], ['sumayah-dental', 'Sumayah Dental Clinic', 'Sumayah', 'w'], ['calendar-note', 'Calendar Note', 'Balqis', 'w'],
].map(([id, laman, nama, j], i) => ({ id: 'web-' + id, laman, nama, lelaki: j === 'l', warna: ['#3d8bfd', '#e0568f', '#2fae8a', '#8a5cf0', '#e08a2c', '#c9455c', '#2f9fc4'][i % 7], no: i }));
export const PENYELIA = { id: 'web-penyelia', laman: 'Semua laman web', nama: 'Yusuf', lelaki: true, warna: '#7a2f45', penyelia: 1, no: 19 };
