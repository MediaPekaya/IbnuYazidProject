import { Awan } from './awan.js';
// Kawal drone dari mana-mana laman: const d = await klien('hlx_...'); await d.hantar('naik');
export const klien = kunci => new Awan(kunci).sambung();
export { Awan } from './awan.js';
