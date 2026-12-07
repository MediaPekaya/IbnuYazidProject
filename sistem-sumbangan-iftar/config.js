/* Tetapan sistem. Kosongkan SUPABASE_* = mod DEMO (data disimpan dalam pelayar sahaja).
 * Isi SUPABASE_URL + SUPABASE_ANON_KEY (kunci "anon/publishable", BUKAN service_role) untuk mod sebenar.
 * Lihat README.md dan supabase.sql. */
window.IFTAR_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  // Kod zon JAKIM e-Solat. PHG02 = Kuantan, Pekan, Rompin, Muadzam Shah (Pahang)
  ZONE: "PHG02",

  // true = tarikh hanya boleh dipilih dalam bulan Ramadan (ikut kalendar Hijri JAKIM)
  RAMADAN_ONLY: true,

  // Mod demo sahaja: PIN admin. Mod sebenar guna e-mel + kata laluan Supabase.
  DEMO_ADMIN_PIN: "1234",

  // Nombor WhatsApp admin (format antarabangsa, tanpa +)
  WHATSAPP: "60179588575"
};
