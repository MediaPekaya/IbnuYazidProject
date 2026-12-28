// Warna setiap drone disimpan berasingan: { varian, badan, aksen, led }
import { MODEL } from './model.js';
export const warnaModel = (ls, k) => { const w = ls.get('warna_' + k, null); if (w) return w; /* tetapan versi lama */ const led = ls.get('led', null); return { varian: ls.get('varian_' + k, k === 'helang' ? ls.get('varian', MODEL[k].varian) : MODEL[k].varian), ...(led ? { led } : {}) }; };
export const simpanWarna = (ls, k, w) => { ls.set('warna_' + k, w); dispatchEvent(new CustomEvent('helang-warna', { detail: k })); };
