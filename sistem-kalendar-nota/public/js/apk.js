/* Link muat turun APK yang pasti versi terkini. Link utama (GitHub Pages) kadang-kadang lewat menerima fail baharu;
   jika saiznya tidak sama dengan apk.json, guna sumber terus dari repo yang sentiasa terkini. */
import { APK } from './konfig.js';
let janji; const semak = async () => { try { const j = await (await fetch('/apk.json', { cache: 'no-store' })).json(), r = await fetch(APK, { method: 'HEAD', cache: 'no-store' }); return r.ok && +r.headers.get('content-length') === j.saiz ? APK : j.url[0]; } catch { return APK; } };
export const linkApk = () => (janji ||= semak());
