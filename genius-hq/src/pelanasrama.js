// Ukuran dan kedudukan asrama staf, dikongsi oleh bangunan (asrama.js) dan peta laluan (laluan.js)
import { ASR } from './pelantepi.js';
export const LB = 4, DB = 5.6, KD = 2, LJ = 9, F0 = 171.5; // lebar & dalam bilik, lebar koridor, lajur, garis dinding hadapan
export const DLM = DB * 2 + KD, SL = LB * LJ / 2, K1 = F0 + DB, K2 = K1 + KD, FB = F0 + DLM;
export const RUMAH = { asramal: { x: (ASR.lelaki.x1 + ASR.lelaki.x2) / 2, nama: 'ASRAMA LELAKI', w: '#24478f', w2: '#1b3670', aks: ['#7fb2ff', '#8fd6c4', '#ffcf7a', '#b7a6ff', '#9ad0f5', '#ffb38a'] }, asramap: { x: (ASR.wanita.x1 + ASR.wanita.x2) / 2, nama: 'ASRAMA PEREMPUAN', w: '#8a3560', w2: '#6f284c', aks: ['#ffb3cb', '#d6b8ff', '#ffd3a6', '#a9dcd0', '#ffc2dc', '#f7e08e'] } };
export const MOTOR_ASRAMA = [6.1, 7.25, 8.4, 9.55]; // petak motor di halaman asrama, jarak dari garis tengah
