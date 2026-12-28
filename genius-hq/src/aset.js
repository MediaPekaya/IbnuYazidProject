// alamat aset bercap: sw.js dan pelayar menyimpannya terus, jadi bukaan seterusnya tidak menunggu internet
import { CAP } from './asetcap.js';
export const aset = f => 'aset/' + f + (CAP[f] ? '?h=' + CAP[f] : '');
