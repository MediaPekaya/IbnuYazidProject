; Selepas pemasangan: cipta folder "Data Sistem Siasatan" dalam Documents pengguna
; (dengan subfolder PDF, Word dan Gambar) serta pintasan folder itu di Desktop.
!macro customInstall
  CreateDirectory "$DOCUMENTS\Data Sistem Siasatan"
  CreateDirectory "$DOCUMENTS\Data Sistem Siasatan\PDF"
  CreateDirectory "$DOCUMENTS\Data Sistem Siasatan\Word"
  CreateDirectory "$DOCUMENTS\Data Sistem Siasatan\Gambar"
  CreateShortCut "$DESKTOP\Data Sistem Siasatan.lnk" "$DOCUMENTS\Data Sistem Siasatan"
!macroend

; Bila aplikasi dibuang, fail laporan pengguna TIDAK dipadam; hanya pintasan Desktop dibuang.
!macro customUnInstall
  Delete "$DESKTOP\Data Sistem Siasatan.lnk"
!macroend
