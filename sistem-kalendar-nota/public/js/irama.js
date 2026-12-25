/* Irama: apabila bahagian aplikasi sedang bergerak (halaman, pop-up, leret), latar berehat sekejap supaya semua tenaga peranti diberi kepada animasi itu. */
let f = null;
export const pasangJeda = (g) => { f = g; };
export const jeda = (ms) => f?.(ms);
