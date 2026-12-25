/* Data hari penting. Nama: [Melayu, Inggeris]. Cuti umum pula datang daripada data-lokasi.js / API cuti. */

/* Hari pertama setiap bulan Hijrah di Malaysia, dikira daripada data waktu solat JAKIM (e-Solat). Digunakan apabila data JAKIM bulan itu belum dimuat (cth luar talian); data langsung sentiasa didahulukan.
   Tambah baris baharu apabila JAKIM menerbitkan tahun berikutnya; selepas baris terakhir, taqwim Umm al-Qura digunakan dan ditanda "anggaran". */
export const MULA_HIJRI = [
  ['1447-07', '2025-12-22'], ['1447-08', '2026-01-20'], ['1447-09', '2026-02-19'], ['1447-10', '2026-03-21'], ['1447-11', '2026-04-19'], ['1447-12', '2026-05-18'],
  ['1448-01', '2026-06-17'], ['1448-02', '2026-07-16'], ['1448-03', '2026-08-14'], ['1448-04', '2026-09-13'], ['1448-05', '2026-10-12'], ['1448-06', '2026-11-11'],
  ['1448-07', '2026-12-11'], ['1448-08', '2027-01-10'], ['1448-09', '2027-02-08'], ['1448-10', '2027-03-10'], ['1448-11', '2027-04-09'], ['1448-12', '2027-05-08'],
  ['1449-01', '2027-06-06'], ['1449-02', '2027-07-06'], ['1449-03', '2027-08-04'], ['1449-04', '2027-09-02'], ['1449-05', '2027-10-02'], ['1449-06', '2027-10-31'],
  ['1449-07', '2027-11-30'], ['1449-08', '2027-12-29'],
];

/* [bulan Hijrah, hari, nama, cuti umum yang sama (elak nama berulang)] */
export const HIJRAH = [
  [1, 1, ['Awal Muharam (Maal Hijrah)', 'Awal Muharram (Islamic New Year)'], /muharr?am/i],
  [1, 9, ['Hari Tasua', 'Day of Tasua']],
  [1, 10, ['Hari Asyura', 'Day of Ashura']],
  [3, 12, ['Maulidur Rasul', "Prophet Muhammad's Birthday"], /maulid|nabi muhammad|prophet/i],
  [7, 27, ['Israk dan Mikraj', 'Israk and Mikraj'], /isra/i],
  [8, 15, ['Nisfu Syaaban', 'Nisfu Shaban']],
  [9, 1, ['Hari pertama puasa', 'First day of fasting']],
  [9, 17, ['Nuzul Al-Quran', 'Nuzul Al-Quran'], /nuzul/i],
  [9, 20, ['Pembukaan Kota Makkah (8H)', 'Conquest of Makkah (8 AH)']],
  [10, 1, ['Hari Raya Aidilfitri', 'Hari Raya Aidilfitri'], /aidilfitri|raya puasa/i],
  [12, 8, ['Hari Tarwiyah', 'Day of Tarwiyah']],
  [12, 9, ['Hari Arafah', 'Day of Arafah'], /arafah/i],
  [12, 10, ['Hari Raya Aidiladha', 'Hari Raya Aidiladha'], /aidiladha|qurban|haji/i],
  [12, 11, ['Hari Tasyrik', 'Day of Tashriq'], /qurban|aidiladha/i],
  [12, 12, ['Hari Tasyrik', 'Day of Tashriq'], /qurban|aidiladha/i],
  [12, 13, ['Hari Tasyrik', 'Day of Tashriq'], /qurban|aidiladha/i],
];
/* singkatan bulan Hijrah untuk petak kecil pada telefon */
export const HIJRI_PENDEK = [['Muharam', 'Muharram'], ['Safar', 'Safar'], ['R.Awal', 'Rabi I'], ['R.Akhir', 'Rabi II'], ['J.Awal', 'Jumada I'], ['J.Akhir', 'Jumada II'], ['Rejab', 'Rajab'], ['Syaaban', 'Shaban'], ['Ramadan', 'Ramadan'], ['Syawal', 'Shawwal'], ['Zkaedah', 'Qadah'], ['Zhijah', 'Hijjah']];

/* [bulan Masihi, hari atau 'minggu ke-:hari' (0 = Ahad), nama, cuti umum yang sama, true = Malaysia sahaja] */
export const MASIHI = [
  [1, 1, ['Tahun Baharu', "New Year's Day"], /^tahun baharu$|new year's day/i],
  [2, 1, ['Hari Wilayah Persekutuan', 'Federal Territory Day'], /wilayah|federal territory/i, true],
  [2, 20, ['Tarikh kemerdekaan diisytiharkan (1956)', 'Independence date announced (1956)'], /tarikh kemerdekaan|independence date/i, true],
  [2, 21, ['Hari Bahasa Ibunda Antarabangsa', 'International Mother Language Day']],
  [3, 1, ['Hari Tentera Darat', 'Malaysian Army Day'], null, true],
  [3, 8, ['Hari Wanita Antarabangsa', "International Women's Day"]],
  [3, 22, ['Hari Air Sedunia', 'World Water Day']],
  [3, 25, ['Hari Polis', 'Malaysian Police Day'], null, true],
  [4, 7, ['Hari Kesihatan Sedunia', 'World Health Day']],
  [4, 22, ['Hari Bumi', 'Earth Day']],
  [4, 23, ['Hari Buku Sedunia', 'World Book Day']],
  [4, 27, ['Hari Tentera Laut', 'Malaysian Navy Day'], null, true],
  [5, 1, ['Hari Pekerja', 'Labour Day'], /pekerja|labour/i],
  [5, '2:0', ['Hari Ibu', "Mother's Day"]],
  [5, 12, ['Hari Jururawat Antarabangsa', 'International Nurses Day']],
  [5, 16, ['Hari Guru', "Teachers' Day"], null, true],
  [6, 1, ['Hari Tentera Udara', 'Malaysian Air Force Day'], null, true],
  [6, 5, ['Hari Alam Sekitar Sedunia', 'World Environment Day']],
  [6, '3:0', ['Hari Bapa', "Father's Day"]],
  [7, 22, ['Hari Sarawak (1963)', 'Sarawak Day (1963)'], /sarawak/i, true],
  [7, 31, ['Hari Pahlawan', "Malaysian Warriors' Day"], null, true],
  [8, 8, ['Hari ASEAN (1967)', 'ASEAN Day (1967)']],
  [8, 25, ['Hari Wanita Kebangsaan', "National Women's Day"], null, true],
  [8, 31, ['Hari Kebangsaan (1957)', 'National Day (1957)'], /kebangsaan|national day/i, true],
  [9, 16, ['Hari Malaysia (1963)', 'Malaysia Day (1963)'], /malaysia/i, true],
  [9, 17, ['Malaya menyertai PBB (1957)', 'Malaya joined the UN (1957)'], null, true],
  [10, 10, ['Angkasawan pertama negara ke angkasa (2007)', 'First Malaysian in space (2007)'], null, true],
  [10, 16, ['Hari Makanan Sedunia', 'World Food Day']],
  [10, 24, ['Hari PBB', 'United Nations Day']],
  [11, 20, ['Hari Kanak-kanak Sedunia', "World Children's Day"]],
  [12, 3, ['Hari OKU Antarabangsa', 'International Day of Persons with Disabilities']],
  [12, 10, ['Hari Hak Asasi Manusia', 'Human Rights Day']],
  [12, 18, ['Hari Bahasa Arab Sedunia', 'World Arabic Language Day']],
  [12, 25, ['Hari Krismas', 'Christmas Day'], /krismas|christmas/i],
];
