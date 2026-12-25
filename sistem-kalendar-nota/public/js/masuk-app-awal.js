/* bahasa halaman log masuk luar aplikasi */
{ const b = new URLSearchParams(location.hash.slice(1)).get("b"); if (b) sessionStorage.kn_b = b; window.KN_B = sessionStorage.kn_b; }
