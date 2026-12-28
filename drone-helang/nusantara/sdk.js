// Drone NUSANTARA
import { pasangDrone as p } from '../sdk.js';
export { pasangArmada, klien } from '../sdk.js';
export const pasangDrone = o => p({ ...o, model: 'nusantara' });
